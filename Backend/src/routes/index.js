const express = require('express');
const router = express.Router();

const { auth, authorize } = require('../middleware/auth');
const { validateRequest, schemas } = require('../middleware/validator');
const cacheMiddleware = require('../middleware/cache');

const AuthController = require('../controllers/authController');
const QuestionController = require('../controllers/questionController');
const ContestController = require('../controllers/contestController');
const PracticeController = require('../controllers/practiceController');
const AnalyticsController = require('../controllers/analyticsController');
const SocialController = require('../controllers/socialController');
const NotificationController = require('../controllers/notificationController');
const LeaderboardController = require('../controllers/leaderboardController');
const BadgeController = require('../controllers/badgeController');
const SubjectController = require('../controllers/subjectController');
const AdminController = require('../controllers/adminController');

// ==================== PUBLIC ROUTES ====================

// Auth Routes
router.post('/auth/register', validateRequest(schemas.register), AuthController.register);
router.post('/auth/login', validateRequest(schemas.login), AuthController.login);

// ==================== AUTHENTICATED ROUTES ====================

// Profile Routes
router.get('/auth/profile', auth, AuthController.getProfile);
router.put('/auth/profile', auth, AuthController.updateProfile);

// Question Routes
router.post('/questions', auth, authorize('admin', 'educator'), 
  validateRequest(schemas.createQuestion), QuestionController.createQuestion);
router.get('/questions', auth, cacheMiddleware(300), QuestionController.getQuestions);
router.get('/questions/:id', auth, QuestionController.getQuestionById);
router.put('/questions/:id', auth, authorize('admin', 'educator'), 
  QuestionController.updateQuestion);
router.delete('/questions/:id', auth, authorize('admin', 'educator'),
  QuestionController.deleteQuestion);
router.put('/questions/:id/approve', auth, authorize('admin'),
  QuestionController.approveQuestion);

// Contest Routes
router.post('/contests', auth, authorize('admin', 'educator'),
  validateRequest(schemas.createContest), ContestController.createContest);
router.get('/contests', auth, ContestController.getContests);
router.get('/contests/:id', auth, ContestController.getContestById);
router.post('/contests/:id/register', auth, authorize('student'),
  ContestController.registerForContest);
router.post('/contests/:id/start', auth, authorize('student'),
  ContestController.startContest);
router.post('/contests/:id/questions/:questionId/submit', auth, authorize('student'),
  ContestController.submitAnswer);
router.post('/contests/:id/submit', auth, authorize('student'),
  ContestController.submitContest);
router.get('/contests/:id/leaderboard', auth, ContestController.getContestLeaderboard);

// Practice Routes
router.post('/practice/start', auth, authorize('student'), PracticeController.startPractice);
router.post('/practice/:sessionId/submit', auth, authorize('student'), 
  PracticeController.submitAnswer);
router.post('/practice/:sessionId/end', auth, authorize('student'), 
  PracticeController.endSession);
router.get('/practice/history', auth, authorize('student'), 
  PracticeController.getPracticeHistory);

// Analytics Routes
router.get('/analytics/dashboard', auth, authorize('student'), 
  AnalyticsController.getDashboard);
router.get('/analytics/subject-performance', auth, authorize('student'), 
  AnalyticsController.getSubjectPerformance);
router.get('/analytics/topic-performance', auth, authorize('student'), 
  AnalyticsController.getTopicPerformance);
router.get('/analytics/progress-trends', auth, authorize('student'), 
  AnalyticsController.getProgressTrends);
router.get('/analytics/contest-history', auth, authorize('student'), 
  AnalyticsController.getContestHistory);

// Social Routes
router.post('/social/follow/:userId', auth, SocialController.followUser);
router.delete('/social/unfollow/:userId', auth, SocialController.unfollowUser);
router.get('/social/followers', auth, SocialController.getFollowers);
router.get('/social/following', auth, SocialController.getFollowing);

// Study Group Routes
router.post('/groups', auth, SocialController.createGroup);
router.get('/groups', auth, SocialController.getGroups);
router.get('/groups/:id', auth, SocialController.getGroupById);
router.post('/groups/:id/join', auth, SocialController.joinGroup);
router.delete('/groups/:id/leave', auth, SocialController.leaveGroup);

// Forum Routes
router.post('/forum/posts', auth, SocialController.createPost);
router.get('/forum/posts', auth, SocialController.getPosts);
router.post('/forum/posts/:id/like', auth, SocialController.likePost);
router.post('/forum/posts/:id/reply', auth, SocialController.replyToPost);

// Notification Routes
router.get('/notifications', auth, NotificationController.getNotifications);
router.put('/notifications/:id/read', auth, NotificationController.markAsRead);
router.put('/notifications/read-all', auth, NotificationController.markAllAsRead);

// Leaderboard Routes
router.get('/leaderboards/overall', auth, cacheMiddleware(600), 
  LeaderboardController.getOverallLeaderboard);
router.get('/leaderboards/subject/:subjectId', auth, cacheMiddleware(600), 
  LeaderboardController.getSubjectLeaderboard);
router.get('/leaderboards/monthly', auth, cacheMiddleware(300), 
  LeaderboardController.getMonthlyLeaderboard);

// Badge Routes
router.get('/badges', auth, cacheMiddleware(3600), BadgeController.getAllBadges);
router.get('/badges/my-badges', auth, authorize('student'), BadgeController.getMyBadges);

// Subject & Topic Routes
router.get('/subjects', auth, cacheMiddleware(3600), SubjectController.getSubjects);
router.get('/subjects/:id/topics', auth, cacheMiddleware(3600), 
  SubjectController.getTopicsBySubject);
router.get('/exam-types', auth, cacheMiddleware(3600), SubjectController.getExamTypes);

// ==================== ADMIN ROUTES ====================

router.get('/admin/dashboard', auth, authorize('admin'), AdminController.getDashboardStats);
router.get('/admin/users', auth, authorize('admin'), AdminController.getAllUsers);
router.put('/admin/users/:id/status', auth, authorize('admin'), 
  AdminController.updateUserStatus);
router.delete('/admin/users/:id', auth, authorize('admin'), AdminController.deleteUser);
router.get('/admin/questions/pending', auth, authorize('admin'), 
  AdminController.getPendingQuestions);
router.post('/admin/questions/bulk-approve', auth, authorize('admin'), 
  AdminController.bulkApproveQuestions);
router.get('/admin/settings', auth, authorize('admin'), AdminController.getSystemSettings);
router.put('/admin/settings', auth, authorize('admin'), AdminController.updateSystemSetting);
router.get('/admin/audit-logs', auth, authorize('admin'), AdminController.getAuditLogs);
router.get('/admin/export', auth, authorize('admin'), AdminController.exportData);

module.exports = router;