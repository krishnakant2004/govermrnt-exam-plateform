export default Login;

// ============================================
// FILE: src/pages/auth/Register.jsx
// ============================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'student',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData);
      toast.success('Registration successful!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Account</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              First Name
            </label>
            <input
              type="text"
              required
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="John"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Name
            </label>
            <input
              type="text"
              required
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Doe"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Username
          </label>
          <div className="relative">
            <User
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Choose a username"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="your@email.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Create a strong password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
          Login
        </Link>
      </p>
    </div>
  );
};

export default Register;

// ============================================
// FILE: src/pages/Dashboard.jsx
// ============================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  Play,
  Calendar,
  Users,
  Target,
  TrendingUp,
  Award,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { analyticsService, contestService, subjectService } from '../services/api.service';
import useAuthStore from '../store/authStore';

const Dashboard = () => {
  const { user } = useAuthStore();

  const { data: dashboard, isLoading } = useQuery('dashboard', 
    analyticsService.getDashboard
  );

  const { data: upcomingContests } = useQuery('upcomingContests', () =>
    contestService.getContests({ upcoming: true, limit: 5 })
  );

  const { data: subjects } = useQuery('subjects', subjectService.getSubjects);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const stats = dashboard?.data?.overview;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user?.firstName}! 👋
            </h1>
            <p className="text-blue-100 text-lg">
              Keep up the great work! You're on a {stats?.currentStreak || 0} day streak.
            </p>
          </div>
          <div className="hidden md:block">
            <img
              src="/exam-illustration.svg"
              alt="Exam"
              className="h-32 w-32 object-contain opacity-90"
            />
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Target}
          label="Questions Attempted"
          value={stats?.totalQuestionsAttempted || 0}
          color="blue"
        />
        <StatCard
          icon={TrendingUp}
          label="Overall Accuracy"
          value={`${stats?.overallAccuracy || 0}%`}
          color="green"
        />
        <StatCard
          icon={Award}
          label="Contests Participated"
          value={stats?.contestsParticipated || 0}
          color="purple"
        />
        <StatCard
          icon={Clock}
          label="Study Hours"
          value={`${Math.round(stats?.totalStudyHours || 0)}h`}
          color="orange"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* This Week's Mock Test */}
          {upcomingContests?.data?.contests?.[0] && (
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white">
              <h2 className="text-2xl font-bold mb-4">This Week's Mock Test</h2>
              <p className="text-lg mb-4">{upcomingContests.data.contests[0].title}</p>
              <div className="flex flex-wrap gap-4 mb-6 text-sm">
                <div className="flex items-center space-x-2">
                  <Calendar size={16} />
                  <span>
                    {new Date(upcomingContests.data.contests[0].startTime).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock size={16} />
                  <span>Duration: {upcomingContests.data.contests[0].durationMinutes} min</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users size={16} />
                  <span>{upcomingContests.data.contests[0].participantsCount} registered</span>
                </div>
              </div>
              <Link
                to={`/contests/${upcomingContests.data.contests[0].id}`}
                className="inline-flex items-center space-x-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
              >
                <Play size={20} />
                <span>View Details</span>
              </Link>
            </div>
          )}

          {/* Practice by Difficulty */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Practice by Difficulty
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <DifficultyCard
                level="Easy"
                count={45}
                progress={75}
                color="green"
              />
              <DifficultyCard
                level="Medium"
                count={32}
                progress={45}
                color="yellow"
              />
              <DifficultyCard
                level="Hard"
                count={18}
                progress={25}
                color="red"
              />
            </div>
          </div>

          {/* Subject Performance */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Subject-wise Accuracy
            </h2>
            <div className="space-y-4">
              {dashboard?.data?.subjectPerformance?.map((subject) => (
                <div key={subject.subject_name}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-900">{subject.subject_name}</span>
                    <span className="text-sm font-semibold text-blue-600">
                      {subject.accuracy_percentage}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${subject.accuracy_percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Practice by Topic */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Practice by Topic</h2>
              <Link
                to="/practice"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {subjects?.data?.subjects?.slice(0, 5).map((subject) => (
                <Link
                  key={subject.id}
                  to={`/practice?subject=${subject.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div>
                    <p className="font-medium text-gray-900">{subject.name}</p>
                    <p className="text-sm text-gray-500">{subject.questions_count} questions</p>
                  </div>
                  <ChevronRight
                    size={20}
                    className="text-gray-400 group-hover:text-blue-600"
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Top Ranks This Week */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center space-x-2 mb-6">
              <Award className="text-yellow-500" size={24} />
              <h2 className="text-xl font-bold text-gray-900">Top Ranks This Week</h2>
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((rank) => (
                <div key={rank} className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      rank === 1
                        ? 'bg-yellow-100 text-yellow-600'
                        : rank === 2
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-orange-100 text-orange-600'
                    }`}
                  >
                    #{rank}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Student {rank}</p>
                    <p className="text-sm text-gray-500">98.{10 - rank}% accuracy</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Leaderboard */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Rank</h2>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">All India</p>
              <p className="text-5xl font-bold text-blue-600 mb-1">#247</p>
              <p className="text-sm text-gray-600">Top 15%</p>
            </div>
            <Link
              to="/leaderboard"
              className="mt-4 w-full flex items-center justify-center space-x-2 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              <span>View Full Leaderboard</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Badges */}
      {dashboard?.data?.recentBadges?.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {dashboard.data.recentBadges.map((badge) => (
              <div
                key={badge.name}
                className="flex flex-col items-center p-4 rounded-lg bg-gradient-to-br from-yellow-50 to-orange-50"
              >
                <Award className="text-yellow-500 mb-2" size={32} />
                <p className="text-sm font-medium text-gray-900 text-center">
                  {badge.name}
                </p>
                <p className="text-xs text-gray-500 text-center mt-1">
                  {new Date(badge.earned_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div
        className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center mb-4`}
      >
        <Icon className="text-white" size={24} />
      </div>
      <p className="text-gray-600 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

const DifficultyCard = ({ level, count, progress, color }) => {
  const colorClasses = {
    green: 'bg-green-100 text-green-600 border-green-200',
    yellow: 'bg-yellow-100 text-yellow-600 border-yellow-200',
    red: 'bg-red-100 text-red-600 border-red-200',
  };

  const progressColors = {
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    red: 'from-red-500 to-red-600',
  };

  return (
    <div className="p-4 rounded-xl border-2 bg-white hover:shadow-md transition-shadow">
      <div
        className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${colorClasses[color]} mb-3`}
      >
        <Target size={20} />
      </div>
      <h3 className="font-bold text-gray-900 mb-1">{level} Questions</h3>
      <p className="text-sm text-gray-600 mb-3">{count} available</p>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Progress</span>
          <span className="font-semibold text-gray-900">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`bg-gradient-to-r ${progressColors[color]} h-2 rounded-full transition-all`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

// ============================================
// FILE: src/pages/practice/PracticeTopics.jsx
// ============================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Target, ChevronRight, BookOpen } from 'lucide-react';
import { subjectService } from '../../services/api.service';

const PracticeTopics = () => {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState(null);

  const { data: subjects, isLoading: subjectsLoading } = useQuery(
    'subjects',
    subjectService.getSubjects
  );

  const { data: topics, isLoading: topicsLoading } = useQuery(
    ['topics', selectedSubject],
    () => subjectService.getTopics(selectedSubject),
    { enabled: !!selectedSubject }
  );

  const handleStartPractice = (subjectId, topicId = null) => {
    navigate('/practice/session', {
      state: { subjectId, topicId },
    });
  };

  if (subjectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Practice by Topic</h1>
          <p className="text-gray-600 mt-2">
            Select a subject and topic to start practicing
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subjects List */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <BookOpen size={24} className="text-blue-600" />
            <span>Subjects</span>
          </h2>
          <div className="space-y-2">
            {subjects?.data?.subjects?.map((subject) => (
              <button
                key={subject.id}
                onClick={() => setSelectedSubject(subject.id)}
                className={`w-full flex items-center justify-between p-4 rounded-lg transition-all ${
                  selectedSubject === subject.id
                    ? 'bg-blue-50 border-2 border-blue-500'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedSubject === subject.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-600'
                    }`}
                  >
                    <Target size={20} />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">{subject.name}</p>
                    <p className="text-sm text-gray-500">
                      {subject.questions_count} questions
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={20}
                  className={
                    selectedSubject === subject.id ? 'text-blue-600' : 'text-gray-400'
                  }
                />
              </button>
            ))}
          </div>
        </div>

        {/* Topics List */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {selectedSubject ? 'Topics' : 'Select a Subject'}
          </h2>
          {!selectedSubject ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <Target size={48} className="mb-4" />
              <p>Select a subject to view topics</p>
            </div>
          ) : topicsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Practice All Topics */}
              <button
                onClick={() => handleStartPractice(selectedSubject)}
                className="w-full flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <Target size={20} />
                  <span className="font-semibold">Practice All Topics</span>
                </div>
                <ChevronRight size={20} />
              </button>

              {/* Individual Topics */}
              {topics?.data?.topics?.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => handleStartPractice(selectedSubject, topic.id)}
                  className="w-full flex items-center justify-between p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors group"
                >
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">{topic.name}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-gray-500">
                        {topic.questions_count} questions
                      </span>
                      {topic.accuracy_percentage && (
                        <span className="text-sm font-medium text-blue-600">
                          {topic.accuracy_percentage}% accuracy
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight
                    size={20}
                    className="text-gray-400 group-hover:text-blue-600"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PracticeTopics;

// ============================================
// FILE: src/pages/practice/PracticeSession.jsx
// ============================================

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'react-query';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { practiceService } from '../../services/api.service';
import toast from 'react-hot-toast';

const PracticeSession = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { subjectId, topicId } = location.state || {};

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [sessionData, setSessionData] = useState(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());

  // Start practice session
  const { data: session, isLoading } = useQuery(
    ['practiceSession', subjectId, topicId],
    () =>
      practiceService.startPractice({
        subjectId,
        topicId,
        practiceMode: 'topic_wise',
        limit: 20,
      }),
    {
      onSuccess: (data) => {
        setSessionData(data.data);
      },
    }
  );

  // Submit answer mutation
  const submitAnswerMutation = useMutation(
    (data) => practiceService.submitAnswer(sessionData?.session?.id, data),
    {
      onSuccess: (response) => {
        setShowExplanation(true);
        if (response.data.isCorrect) {
          toast.success('Correct!');
        } else {
          toast.error('Incorrect');
        }
      },
    }
  );

  // End session mutation
  const endSessionMutation = useMutation(
    () => practiceService.endSession(sessionData?.session?.id),
    {
      onSuccess: (response) => {
        toast.success('Practice session completed!');
        navigate('/practice', {
          state: { results: response.data.stats },
        });
      },
    }
  );

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!sessionData?.questions?.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <p className="text-gray-600">No questions available for this topic</p>
        <button
          onClick={() => navigate('/practice')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const currentQuestion = sessionData.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === sessionData.questions.length - 1;

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer');
      return;
    }

    const timeForQuestion = Math.floor((Date.now() - startTime) / 1000);
    submitAnswerMutation.mutate({
      questionId: currentQuestion.id,
      answer: selectedAnswer,
      timeSpent: timeForQuestion,
    });
  };

  const handleNext = () => {
    if (isLastQuestion) {
      endSessionMutation.mutate();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/practice')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft size={24} />
            </button>
            <div>
              <p className="text-sm text-gray-600">Practice Session</p>
              <p className="font-semibold text-gray-900">
                Question {currentQuestionIndex + 1} of {sessionData.questions.length}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-lg">
            <Clock size={20} className="text-blue-600" />
            <span className="font-semibold text-blue-600">{formatTime(timeSpent)}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
            style={{
              width: `${((currentQuestionIndex + 1) / sessionData.questions.length) * 100}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl p-8 shadow-sm">
        <div className="mb-6">
          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-sm font-medium mb-4">
            {currentQuestion.difficulty}
          </span>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {currentQuestion.question_text}
          </h2>
          {currentQuestion.question_image_url && (
            <img
              src={currentQuestion.question_image_url}
              alt="Question"
              className="max-w-full h-auto rounded-lg mb-4"
            />
          )}
        </div>

        {/* Options */}
        <div className="space-y-3">
          {['A', 'B', 'C', 'D', 'E']
            .filter((opt) => currentQuestion[`option_${opt.toLowerCase()}`])
            .map((option) => (
              <button
                key={option}
                onClick={() => !showExplanation && setSelectedAnswer(option)}
                disabled={showExplanation}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  showExplanation
                    ? submitAnswerMutation.data?.data?.correctAnswer === option
                      ? 'border-green-500 bg-green-50'
                      : selectedAnswer === option
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 bg-gray-50'
                    : selectedAnswer === option
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                      showExplanation
                        ? submitAnswerMutation.data?.data?.correctAnswer === option
                          ? 'bg-green-500 text-white'
                          : selectedAnswer === option
                          ? 'bg-red-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                        : selectedAnswer === option
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {option}
                  </div>
                  <span className="flex-1">
                    {currentQuestion[`option_${option.toLowerCase()}`]}
                  </span>
                  {showExplanation &&
                    submitAnswerMutation.data?.data?.correctAnswer === option && (
                      <CheckCircle className="text-green-500" size={24} />
                    )}
                  {showExplanation &&
                    selectedAnswer === option &&
                    submitAnswerMutation.data?.data?.correctAnswer !== option && (
                      <XCircle className="text-red-500" size={24} />
                    )}
                </div>
              </button>
            ))}
        </div>

        {// ============================================
// GOVERNMENT EXAM PREPARATION PLATFORM
// Complete React Frontend Implementation
// ============================================

// ============================================
// FILE: package.json
// ============================================
/*
{
  "name": "exam-platform-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.2",
    "react-query": "^3.39.3",
    "zustand": "^4.4.7",
    "recharts": "^2.10.3",
    "lucide-react": "^0.294.0",
    "date-fns": "^2.30.0",
    "react-hot-toast": "^2.4.1",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.1.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0",
    "tailwindcss": "^3.3.6",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32"
  },
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
*/

// ============================================
// FILE: src/config/api.js
// ============================================

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ============================================
// FILE: src/store/authStore.js
// ============================================

import { create } from 'zustand';
import api from '../config/api';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,

  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        loading: false,
      });
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Login failed',
        loading: false,
      });
      throw error;
    }
  },

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', userData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        loading: false,
      });
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Registration failed',
        loading: false,
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  updateProfile: async (profileData) => {
    try {
      const { data } = await api.put('/auth/profile', profileData);
      localStorage.setItem('user', JSON.stringify(data.user));
      set({ user: data.user });
      return data;
    } catch (error) {
      throw error;
    }
  },
}));

export default useAuthStore;

// ============================================
// FILE: src/services/api.service.js
// ============================================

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

// ============================================
// FILE: src/App.jsx
// ============================================

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import PracticeTopics from './pages/practice/PracticeTopics';
import PracticeSession from './pages/practice/PracticeSession';
import Contests from './pages/contests/Contests';
import ContestDetail from './pages/contests/ContestDetail';
import ContestRoom from './pages/contests/ContestRoom';
import ContestResults from './pages/contests/ContestResults';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import Analytics from './pages/Analytics';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Protected Routes */}
          <Route
            element={
              <PrivateRoute>
                <MainLayout />
              </PrivateRoute>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/practice" element={<PracticeTopics />} />
            <Route path="/practice/session" element={<PracticeSession />} />
            <Route path="/contests" element={<Contests />} />
            <Route path="/contests/:id" element={<ContestDetail />} />
            <Route path="/contests/:id/room" element={<ContestRoom />} />
            <Route path="/contests/:id/results" element={<ContestResults />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

// ============================================
// FILE: src/layouts/MainLayout.jsx
// ============================================

import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Target,
  Trophy,
  BarChart3,
  User,
  Bell,
  Menu,
  X,
  Flame,
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useQuery } from 'react-query';
import { notificationService } from '../services/api.service';

const MainLayout = () => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: notifications } = useQuery(
    'notifications',
    () => notificationService.getNotifications({ unreadOnly: true }),
    { refetchInterval: 60000 }
  );

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Practice', path: '/practice', icon: Target },
    { name: 'Weekly Test', path: '/contests', icon: Trophy },
    { name: 'Leaderboard', path: '/leaderboard', icon: BarChart3 },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden mr-2"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">E</span>
                </div>
                <span className="text-xl font-bold text-gray-900">ExamAce</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              {/* Streak */}
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 bg-orange-50 rounded-lg">
                <Flame size={20} className="text-orange-500" />
                <span className="text-sm font-semibold text-orange-600">
                  {user?.practiceStreak || 0} day streak
                </span>
              </div>

              {/* Notifications */}
              <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
                <Bell size={20} />
                {notifications?.data?.unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                </div>
                <button
                  onClick={logout}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50">
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg">
            <div className="p-6">
              <nav className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive(item.path)
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;

// ============================================
// FILE: src/layouts/AuthLayout.jsx
// ============================================

import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const AuthLayout = () => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <span className="text-3xl font-bold bg-gradient-to-br from-blue-600 to-purple-600 bg-clip-text text-transparent">
              E
            </span>
          </div>
          <h1 className="text-3xl font-bold text-white">ExamAce</h1>
          <p className="text-blue-100 mt-2">Prepare Smart, Score Better</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;

// ============================================
// FILE: src/pages/auth/Login.jsx
// ============================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(formData);
      toast.success('Login successful!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Welcome Back</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your email"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Don't have an account?{' '}
        <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
          Sign up
        </Link>
      </p>
    </div>
  );
};

export default Login;