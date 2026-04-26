const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/stats
router.get('/', async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [total, resolved, inprogress, pending, users, pendingOver7Days, resolvedIssues] = await Promise.all([
    prisma.issue.count(),
    prisma.issue.count({ where: { status: 'RESOLVED' } }),
    prisma.issue.count({ where: { status: 'INPROGRESS' } }),
    prisma.issue.count({ where: { status: 'PENDING' } }),
    prisma.user.count(),
    prisma.issue.count({ where: { status: 'PENDING', createdAt: { lt: sevenDaysAgo } } }),
    prisma.issue.findMany({ where: { status: 'RESOLVED' }, select: { createdAt: true, updatedAt: true } }),
  ]);

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const avgResolutionDays = resolvedIssues.length > 0
    ? Math.round(resolvedIssues.reduce((sum, i) => sum + (i.updatedAt - i.createdAt), 0) / resolvedIssues.length / 86400000 * 10) / 10
    : 0;

  // Monthly data — last 6 months
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({ label: d.toLocaleString('en', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() + 1 });
  }

  const monthlyReported = await Promise.all(months.map(m =>
    prisma.issue.count({
      where: {
        createdAt: {
          gte: new Date(m.year, m.month - 1, 1),
          lt: new Date(m.year, m.month, 1),
        },
      },
    })
  ));

  const monthlyResolved = await Promise.all(months.map(m =>
    prisma.issue.count({
      where: {
        status: 'RESOLVED',
        updatedAt: {
          gte: new Date(m.year, m.month - 1, 1),
          lt: new Date(m.year, m.month, 1),
        },
      },
    })
  ));

  // Category breakdown
  const categories = ['pothole', 'waterlogging', 'streetlight', 'garbage', 'sewage', 'footpath', 'tree', 'signboard'];
  const categoryCounts = await Promise.all(categories.map(c => prisma.issue.count({ where: { category: c } })));

  res.json({
    totalReports: total,
    resolved,
    inProgress: inprogress,
    pending,
    resolutionRate,
    avgResolutionDays,
    pendingOver7Days,
    activeUsers: users,
    monthly: {
      labels: months.map(m => m.label),
      reported: monthlyReported,
      resolved: monthlyResolved,
    },
    categories: {
      labels: categories,
      counts: categoryCounts,
    },
  });
});

module.exports = router;
