const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { requireAuth, requireAuthority } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

function formatIssue(issue) {
  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    category: issue.category,
    status: issue.status.toLowerCase(),
    priority: issue.priority.toLowerCase(),
    location: { lat: issue.lat, lng: issue.lng, address: issue.address },
    images: issue.imageUrls,
    upvotes: issue.upvoteCount,
    upvotedByMe: issue._upvotedByMe ?? false,
    reportedBy: issue.reportedBy
      ? { id: issue.reportedBy.id, name: issue.reportedBy.name, avatar: issue.reportedBy.avatar }
      : null,
    reportedAt: issue.createdAt,
    updatedAt: issue.updatedAt,
    assignedTo: issue.assignedTo,
    remarks: issue.remarks,
    statusHistory: (issue.events ?? [])
      .filter(e => e.type === 'STATUS_CHANGE')
      .map(e => ({ status: e.newStatus?.toLowerCase(), timestamp: e.createdAt, remark: e.remark, actor: e.actor })),
  };
}

// GET /api/issues
router.get('/', async (req, res) => {
  const { status, category, priority, sort = 'upvotes', search, page = 1, limit = 50 } = req.query;
  const userId = req.headers.authorization
    ? (() => { try { return require('jsonwebtoken').verify(req.headers.authorization.slice(7), process.env.JWT_SECRET).id; } catch { return null; } })()
    : null;

  const where = {};
  if (status && status !== 'all') where.status = status.toUpperCase();
  if (category && category !== 'all') where.category = category;
  if (priority && priority !== 'all') where.priority = priority.toUpperCase();
  if (search) where.OR = [
    { title: { contains: search, mode: 'insensitive' } },
    { address: { contains: search, mode: 'insensitive' } },
  ];

  const orderBy =
    sort === 'upvotes' ? { upvoteCount: 'desc' }
    : sort === 'newest' ? { createdAt: 'desc' }
    : sort === 'oldest' ? { createdAt: 'asc' }
    : { upvoteCount: 'desc' };

  const issues = await prisma.issue.findMany({
    where,
    orderBy,
    skip: (page - 1) * limit,
    take: Number(limit),
    include: {
      reportedBy: { select: { id: true, name: true, avatar: true } },
      events: { where: { type: 'STATUS_CHANGE' }, orderBy: { createdAt: 'asc' } },
      upvotes: userId ? { where: { userId } } : false,
    },
  });

  const total = await prisma.issue.count({ where });

  res.json({
    issues: issues.map(i => ({
      ...formatIssue(i),
      upvotedByMe: userId ? i.upvotes?.length > 0 : false,
    })),
    total,
  });
});

// GET /api/issues/:id
router.get('/:id', async (req, res) => {
  const userId = req.headers.authorization
    ? (() => { try { return require('jsonwebtoken').verify(req.headers.authorization.slice(7), process.env.JWT_SECRET).id; } catch { return null; } })()
    : null;

  const issue = await prisma.issue.findUnique({
    where: { id: req.params.id },
    include: {
      reportedBy: { select: { id: true, name: true, avatar: true } },
      events: { orderBy: { createdAt: 'asc' } },
      upvotes: userId ? { where: { userId } } : false,
    },
  });
  if (!issue) return res.status(404).json({ error: 'Issue not found' });

  res.json({
    ...formatIssue(issue),
    upvotedByMe: userId ? issue.upvotes?.length > 0 : false,
    comments: issue.events
      .filter(e => e.type === 'COMMENT')
      .map(e => ({ id: e.id, text: e.remark, actor: e.actor, createdAt: e.createdAt })),
  });
});

// POST /api/issues
router.post('/', requireAuth, async (req, res) => {
  const { title, description, category, priority, lat, lng, address, imageUrls } = req.body;
  if (!title || !description || !category || lat == null || lng == null || !address) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const issue = await prisma.issue.create({
    data: {
      title, description, category,
      priority: (priority || 'medium').toUpperCase(),
      lat: Number(lat), lng: Number(lng), address,
      imageUrls: imageUrls || [],
      reportedById: req.user.id,
      events: {
        create: {
          type: 'STATUS_CHANGE',
          newStatus: 'PENDING',
          remark: 'Issue reported by citizen',
          actor: 'System',
          userId: req.user.id,
        },
      },
    },
    include: {
      reportedBy: { select: { id: true, name: true, avatar: true } },
      events: true,
    },
  });
  res.status(201).json(formatIssue(issue));
});

// PATCH /api/issues/:id/status
router.patch('/:id/status', requireAuthority, async (req, res) => {
  const { status, remark, department } = req.body;
  if (!status || !remark) return res.status(400).json({ error: 'status and remark are required' });

  const validStatus = ['PENDING', 'INPROGRESS', 'RESOLVED'];
  const newStatus = status.toUpperCase();
  if (!validStatus.includes(newStatus)) return res.status(400).json({ error: 'Invalid status' });

  const issue = await prisma.issue.update({
    where: { id: req.params.id },
    data: {
      status: newStatus,
      assignedTo: department || null,
      remarks: remark,
      events: {
        create: {
          type: 'STATUS_CHANGE',
          newStatus,
          remark,
          actor: department || req.user.name,
          userId: req.user.id,
        },
      },
    },
    include: {
      reportedBy: { select: { id: true, name: true, avatar: true } },
      events: { where: { type: 'STATUS_CHANGE' }, orderBy: { createdAt: 'asc' } },
    },
  });
  res.json(formatIssue(issue));
});

// POST /api/issues/:id/upvote  (toggle)
router.post('/:id/upvote', requireAuth, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existing = await prisma.upvote.findUnique({ where: { userId_issueId: { userId, issueId: id } } });

  if (existing) {
    await prisma.upvote.delete({ where: { userId_issueId: { userId, issueId: id } } });
    const issue = await prisma.issue.update({ where: { id }, data: { upvoteCount: { decrement: 1 } } });
    return res.json({ upvotes: issue.upvoteCount, upvotedByMe: false });
  }

  await prisma.upvote.create({ data: { userId, issueId: id } });
  const issue = await prisma.issue.update({ where: { id }, data: { upvoteCount: { increment: 1 } } });
  res.json({ upvotes: issue.upvoteCount, upvotedByMe: true });
});

// GET /api/issues/:id/comments
router.get('/:id/comments', async (req, res) => {
  const events = await prisma.issueEvent.findMany({
    where: { issueId: req.params.id, type: 'COMMENT' },
    orderBy: { createdAt: 'asc' },
  });
  res.json(events.map(e => ({ id: e.id, text: e.remark, actor: e.actor, createdAt: e.createdAt })));
});

// POST /api/issues/:id/comments
router.post('/:id/comments', requireAuth, async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Comment text is required' });

  const event = await prisma.issueEvent.create({
    data: {
      type: 'COMMENT',
      remark: text,
      actor: req.user.name,
      userId: req.user.id,
      issueId: req.params.id,
    },
  });
  res.status(201).json({ id: event.id, text: event.remark, actor: event.actor, createdAt: event.createdAt });
});

module.exports = router;
