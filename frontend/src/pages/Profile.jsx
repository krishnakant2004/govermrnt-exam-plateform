import React, { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import {
  User,
  Mail,
  Calendar,
  Target,
  Trophy,
  Flame,
  Award,
  TrendingUp,
  BookOpen,
  Clock,
  Edit,
  Save,
  X,
  Camera,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsService, badgeService } from '../services/api.service';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  });

  const { data: dashboard } = useQuery('dashboard', analyticsService.getDashboard);
  const { data: badges } = useQuery('myBadges', badgeService.getMyBadges);
  const { data: trends } = useQuery('progressTrends', () =>
    analyticsService.getProgressTrends({ days: 30 })
  );
  const { data: subjectPerf } = useQuery('subjectPerf', analyticsService.getSubjectPerformance);

  const updateMutation = useMutation(
    (data) => updateProfile(data),
    {
      onSuccess: () => {
        toast.success('Profile updated successfully');
        setIsEditing(false);
      },
      onError: () => {
        toast.error('Failed to update profile');
      },
    }
  );

  const stats = dashboard?.data?.overview;
  const progressData = trends?.data?.trends?.map((d) => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    accuracy: d.accuracy_percentage,
  })) || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <button className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-lg">
              <Camera size={20} />
            </button>
          </div>

          <div className="flex-1">
            {!isEditing ? (
              <>
                <div className="flex items-center justify-between mb-2">
                  <h1 className="text-4xl font-bold text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit size={20} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-6 text-gray-600 mb-4">
                  <div className="flex items-center space-x-2">
                    <Mail size={18} />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar size={18} />
                    <span>Joined {new Date(user?.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target size={18} />
                    <span>Preparing for SSC CGL 2024</span>
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="First Name"
                  />
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="Last Name"
                  />
                </div>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Phone Number"
                />
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={updateMutation.isLoading}
                    className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Save size={18} />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex items-center space-x-2 px-6 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <X size={18} />
                    <span>Cancel</span>
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-center space-x-2 px-4 py-2 bg-orange-50 rounded-lg inline-flex mt-4">
              <Flame className="text-orange-500" size={24} />
              <span className="text-sm font-bold text-orange-600">
                {stats?.currentStreak || 0} day streak
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 text-center border-2 border-purple-200">
            <p className="text-sm text-gray-600 mb-2">All India Rank</p>
            <p className="text-5xl font-bold text-blue-600 mb-1">#247</p>
            <p className="text-sm text-gray-600">Top 15%</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-2 mb-6">
          <TrendingUp className="text-blue-600" size={28} />
          <h2 className="text-2xl font-bold text-gray-900">Performance Overview</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatBox
            icon={BookOpen}
            label="Tests Taken"
            value={stats?.contestsParticipated || 0}
            color="blue"
          />
          <StatBox
            icon={Target}
            label="Average Score"
            value={`${stats?.overallAccuracy || 0}%`}
            color="green"
          />
          <StatBox icon={Trophy} label="Best Score" value="94.5%" color="purple" />
          <StatBox
            icon={TrendingUp}
            label="Overall Accuracy"
            value={`${stats?.overallAccuracy || 0}%`}
            color="orange"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Weekly Progress</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                }}
              />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ fill: '#6366f1', r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Subject-wise Accuracy</h2>
          <div className="space-y-5">
            {subjectPerf?.data?.subjectPerformance?.map((subject) => (
              <div key={subject.subject_name}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-gray-900">{subject.subject_name}</span>
                  <span className="text-sm font-bold text-blue-600">
                    {subject.accuracy_percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all"
                    style={{ width: `${subject.accuracy_percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Award className="text-yellow-500" size={28} />
            <h2 className="text-2xl font-bold text-gray-900">Badges & Achievements</h2>
          </div>
          <span className="text-sm text-gray-600">
            {badges?.data?.badges?.length || 0} earned
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {badges?.data?.badges?.slice(0, 10).map((badge) => (
            <div
              key={badge.name}
              className="flex flex-col items-center p-5 rounded-2xl bg-gradient-to-br from-yellow-50 to-orange-50 hover:shadow-lg transition-all border-2 border-yellow-200"
            >
              <Award className="text-yellow-500 mb-3" size={48} />
              <p className="text-sm font-bold text-gray-900 text-center mb-2">{badge.name}</p>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-semibold">
                Earned
              </span>
              <p className="text-xs text-gray-500 mt-2">
                {new Date(badge.earned_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Knowledge Expert</h2>
          <div className="space-y-4">
            <ExpertiseCard
              icon="🧠"
              title="Knowledge Expert"
              description="90%+ accuracy in GK section"
              earned={true}
            />
            <ExpertiseCard
              icon="📚"
              title="Language Pro"
              description="95%+ accuracy in English"
              earned={true}
            />
            <ExpertiseCard
              icon="🔢"
              title="Math Master"
              description="85%+ accuracy in Quant"
              earned={false}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Stats</h2>
          <div className="grid grid-cols-2 gap-6">
            <QuickStat label="Questions Solved" value="847" />
            <QuickStat label="Correct Answers" value="723" color="green" />
            <QuickStat label="Practice Days" value="28" />
            <QuickStat label="Study Hours" value="142h" color="orange" />
            <QuickStat label="Rank Improvement" value="+89" color="green" />
            <QuickStat label="Badges Earned" value="12" color="yellow" />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ icon: Icon, label, value, color }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
  };

  return (
    <div className="text-center">
      <div
        className={`w-14 h-14 mx-auto rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center mb-3 shadow-lg`}
      >
        <Icon className="text-white" size={28} />
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
};

const QuickStat = ({ label, value, color = 'gray' }) => {
  const colors = {
    gray: 'text-gray-900',
    green: 'text-green-600',
    orange: 'text-orange-600',
    yellow: 'text-yellow-600',
  };

  return (
    <div className="text-center p-4 bg-gray-50 rounded-xl">
      <p className={`text-4xl font-bold ${colors[color]} mb-1`}>{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
};

const ExpertiseCard = ({ icon, title, description, earned }) => (
  <div
    className={`p-4 rounded-xl border-2 ${
      earned
        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'
        : 'bg-gray-50 border-gray-200'
    }`}
  >
    <div className="flex items-center space-x-3">
      <div className="text-3xl">{icon}</div>
      <div className="flex-1">
        <p className="font-bold text-gray-900">{title}</p>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      {earned && <Award className="text-green-600" size={24} />}
    </div>
  </div>
);

export default Profile;