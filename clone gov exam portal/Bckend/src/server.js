const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const pool = require('./config/database');
require('dotenv').config();

const { auth, authorize } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const { validateRequest, schemas } = require('./middleware/validator');
const Helpers = require('./utils/helpers');

const AuthController = require('./controllers/authController');
const QuestionController = require('./controllers/questionController');
const ContestController = require('./controllers/contestController');
const JobScheduler = require('./jobs/scheduler');

const app = express();

// Middleware
app.use(helmet());
const corsOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests, please try again later'
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
const apiRoutes = require('./routes/index');
app.use('/api', apiRoutes);


// Initialize background jobs
JobScheduler.initialize();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;

// // Practice Routes
// const PracticeController = require('./controllers/practiceController');
// app.post('/api/practice/start', auth, authorize('student'), PracticeController.startPractice);
// app.post('/api/practice/:sessionId/submit', auth, authorize('student'), PracticeController.submitAnswer);
// app.post('/api/practice/:sessionId/end', auth, authorize('student'), PracticeController.endSession);
// app.get('/api/practice/history', auth, authorize('student'), PracticeController.getPracticeHistory);

// // Analytics Routes
// const AnalyticsController = require('./controllers/analyticsController');
// app.get('/api/analytics/dashboard', auth, authorize('student'), AnalyticsController.getDashboard);
// app.get('/api/analytics/subject-performance', auth, authorize('student'), AnalyticsController.getSubjectPerformance);
// app.get('/api/analytics/topic-performance', auth, authorize('student'), AnalyticsController.getTopicPerformance);
// app.get('/api/analytics/progress-trends', auth, authorize('student'), AnalyticsController.getProgressTrends);
// app.get('/api/analytics/contest-history', auth, authorize('student'), AnalyticsController.getContestHistory);

// // Social Routes
// const SocialController = require('./controllers/socialController');
// app.post('/api/social/follow/:userId', auth, SocialController.followUser);
// app.delete('/api/social/unfollow/:userId', auth, SocialController.unfollowUser);
// app.get('/api/social/followers', auth, SocialController.getFollowers);
// app.get('/api/social/following', auth, SocialController.getFollowing);

// // Study Group Routes
// app.post('/api/groups', auth, SocialController.createGroup);
// app.get('/api/groups', auth, SocialController.getGroups);
// app.get('/api/groups/:id', auth, SocialController.getGroupById);
// app.post('/api/groups/:id/join', auth, SocialController.joinGroup);
// app.delete('/api/groups/:id/leave', auth, SocialController.leaveGroup);

// // Forum Routes
// app.post('/api/forum/posts', auth, SocialController.createPost);
// app.get('/api/forum/posts', auth, SocialController.getPosts);
// app.post('/api/forum/posts/:id/like', auth, SocialController.likePost);
// app.post('/api/forum/posts/:id/reply', auth, SocialController.replyToPost);

// // Notification Routes
// const NotificationController = require('./controllers/notificationController');
// app.get('/api/notifications', auth, NotificationController.getNotifications);
// app.put('/api/notifications/:id/read', auth, NotificationController.markAsRead);
// app.put('/api/notifications/read-all', auth, NotificationController.markAllAsRead);

// // Leaderboard Routes
// const LeaderboardController = require('./controllers/leaderboardController');
// app.get('/api/leaderboards/overall', auth, LeaderboardController.getOverallLeaderboard);
// app.get('/api/leaderboards/subject/:subjectId', auth, LeaderboardController.getSubjectLeaderboard);
// app.get('/api/leaderboards/monthly', auth, LeaderboardController.getMonthlyLeaderboard);

// // Badge Routes
// const BadgeController = require('./controllers/badgeController');
// app.get('/api/badges', auth, BadgeController.getAllBadges);
// app.get('/api/badges/my-badges', auth, authorize('student'), BadgeController.getMyBadges);

// // Subject & Topic Routes
// const SubjectController = require('./controllers/subjectController');
// app.get('/api/subjects', auth, SubjectController.getSubjects);
// app.get('/api/subjects/:id/topics', auth, SubjectController.getTopicsBySubject);
// app.get('/api/exam-types', auth, SubjectController.getExamTypes);


