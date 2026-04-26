const express = require('express');
const multer = require('multer');
const Minio = require('minio');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const minio = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || 'minio',
  port: Number(process.env.MINIO_PORT) || 9000,
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});

const BUCKET = process.env.MINIO_BUCKET || 'civicguard';

async function ensureBucket() {
  const exists = await minio.bucketExists(BUCKET);
  if (!exists) {
    await minio.makeBucket(BUCKET);
    await minio.setBucketPolicy(BUCKET, JSON.stringify({
      Version: '2012-10-17',
      Statement: [{
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${BUCKET}/*`],
      }],
    }));
  }
}
ensureBucket().catch(console.error);

// POST /api/upload
router.post('/', requireAuth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });

  const ext = req.file.originalname.split('.').pop();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  await minio.putObject(BUCKET, filename, req.file.buffer, req.file.size, {
    'Content-Type': req.file.mimetype,
  });

  const host = process.env.MINIO_PUBLIC_URL || `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`;
  const url = `${host}/${BUCKET}/${filename}`;
  res.json({ url });
});

// DELETE /api/upload  { url }
router.delete('/', requireAuth, async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'url is required' });
  // Extract filename from URL: http://host/bucket/filename.ext
  const filename = url.split('/').pop();
  try {
    await minio.removeObject(BUCKET, filename);
    res.json({ ok: true });
  } catch (e) {
    // Don't fail the request if file is already gone
    res.json({ ok: true });
  }
});

module.exports = router;
