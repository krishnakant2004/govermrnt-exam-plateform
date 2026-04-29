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
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const isStudent = user?.role === 'student';

  const { data: dashboard, isLoading } = useQuery(
    ['dashboard', token],
    analyticsService.getDashboard,
    { enabled: !!token && isStudent }
  );

  const { data: upcomingContests } = useQuery('upcomingContests', () =>
    contestService.getContests({ upcoming: true, limit: 5 })
  );

  const { data: subjects } = useQuery(
    ['subjects', token],
    subjectService.getSubjects,
    { enabled: !!token }
  );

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
