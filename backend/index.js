const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration (Allows Vercel frontend & Localhost)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
}));

app.use(express.json());

// Database Connection
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.warn('⚠️ MONGO_URI is missing in Environment Variables!');
} else {
  mongoose.connect(mongoUri)
    .then(async () => {
      console.log('✅ Successfully connected to MongoDB Atlas');
      // Sync indexes so schema changes (e.g. sparse: true) are reflected in
      // existing collections. Without this, a stale non-sparse unique index
      // on studentId causes every 2nd+ account with no studentId to fail
      // registration with an E11000 duplicate key error.
      try {
        const User = require('./models/User');
        await User.syncIndexes();
        console.log('✅ User indexes synced');
      } catch (syncErr) {
        console.error('⚠️  Index sync failed:', syncErr.message);
      }
    })
    .catch((err) => console.error('❌ MongoDB connection error:', err.message));
}

// Routes configuration
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/profiles', require('./routes/profiles'));
app.use('/api/feed', require('./routes/feed'));
app.use('/api/activity', require('./routes/activity'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/files', require('./routes/files'));
app.use('/api/seed', require('./routes/seed'));

// Primary testing route
app.get('/', (req, res) => {
  res.send('CapTrack Backend Server Operational!');
});

// App server listener
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});