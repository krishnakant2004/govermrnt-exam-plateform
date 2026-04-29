import api from '../config/api';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const questionService = {
  getQuestions: (params) => api.get('/questions', { params }),
  getQuestionById: (id) => api.get(`/questions/${id}`),
  createQuestion: (data) => api.post('/questions', data),
  updateQuestion: (id, data) => api.put(`/questions/${id}`, data),
  deleteQuestion: (id) => api.delete(`/questions/${id}`),
};

export const contestService = {
  getContests: (params) => api.get('/contests', { params }),
  getContestById: (id) => api.get(`/contests/${id}`),
  registerForContest: (id) => api.post(`/contests/${id}/register`),
  startContest: (id) => api.post(`/contests/${id}/start`),
  submitAnswer: (contestId, questionId, data) =>
    api.post(`/contests/${contestId}/questions/${questionId}/submit`, data),
  submitContest: (id) => api.post(`/contests/${id}/submit`),
  getLeaderboard: (id, params) => api.get(`/contests/${id}/leaderboard`, { params }),
};

export const practiceService = {
  startPractice: (data) => api.post('/practice/start', data),
  submitAnswer: (sessionId, data) => api.post(`/practice/${sessionId}/submit`, data),
  endSession: (sessionId) => api.post(`/practice/${sessionId}/end`),
  getHistory: (params) => api.get('/practice/history', { params }),
};

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getSubjectPerformance: () => api.get('/analytics/subject-performance'),
  getTopicPerformance: (params) => api.get('/analytics/topic-performance', { params }),
  getProgressTrends: (params) => api.get('/analytics/progress-trends', { params }),
  getContestHistory: (params) => api.get('/analytics/contest-history', { params }),
};

export const socialService = {
  followUser: (userId) => api.post(`/social/follow/${userId}`),
  unfollowUser: (userId) => api.delete(`/social/unfollow/${userId}`),
  getFollowers: () => api.get('/social/followers'),
  getFollowing: () => api.get('/social/following'),
  createGroup: (data) => api.post('/groups', data),
  getGroups: (params) => api.get('/groups', { params }),
  joinGroup: (id) => api.post(`/groups/${id}/join`),
};

export const subjectService = {
  getSubjects: () => api.get('/subjects'),
  getTopics: (subjectId) => api.get(`/subjects/${subjectId}/topics`),
  getExamTypes: () => api.get('/exam-types'),
};

export const leaderboardService = {
  getOverall: (params) => api.get('/leaderboards/overall', { params }),
  getSubject: (subjectId, params) => api.get(`/leaderboards/subject/${subjectId}`, { params }),
  getMonthly: (params) => api.get('/leaderboards/monthly', { params }),
};

export const badgeService = {
  getAllBadges: () => api.get('/badges'),
  getMyBadges: () => api.get('/badges/my-badges'),
};

export const notificationService = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};