const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const issueRoutes = require('./routes/issues');
const uploadRoutes = require('./routes/upload');
const statsRoutes = require('./routes/stats');

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stats', statsRoutes);

// Serve frontend static files
// In Docker the frontend is volume-mounted at /app/public.
// Locally it sits next to the backend directory.
const frontendPath = process.env.FRONTEND_PATH
  || (require('fs').existsSync(path.join(__dirname, '../public'))
      ? path.join(__dirname, '../public')
      : path.join(__dirname, '../../civicguard-frontend'));

app.use(express.static(frontendPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`CivicGuard API running on port ${PORT}`));
