import React, { useState } from 'react';
import { useQuery } from 'react-query';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Target,
  BookOpen,
  Award,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  BarChart3,
  Download,
  Filter,
} from 'lucide-react';
import { analyticsService } from '../services/api.service';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('30');
  const [selectedMetric, setSelectedMetric] = useState('accuracy');

  const { data: dashboard } = useQuery('dashboard', analyticsService.getDashboard);
  const { data: trends } = useQuery(['progressTrends', timeRange], () =>
    analyticsService.getProgressTrends({ days: parseInt(timeRange) })
  );
  const { data: subjectPerf } = useQuery('subjectPerf', analyticsService.getSubjectPerformance);
  const { data: topicPerf } = useQuery('topicPerf', analyticsService.getTopicPerformance);
  const { data: contestHistory } = useQuery('contestHistory', analyticsService.getContestHistory);

  const stats = dashboard?.data?.overview;

  const progressData = trends?.data?.trends?.map((d) => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    accuracy: d.accuracy_percentage,
    questions: d.questions_attempted,
    time: d.study_time_minutes,
  })) || [];

  const subjectData = subjectPerf?.data?.subjectPerformance?.map((s) => ({
    name: s.subject_name.split(' ')[0],
    accuracy: s.accuracy_percentage,
    attempted: s.total_questions_attempted,
  })) || [];

  const strengthData = topicPerf?.data?.topicPerformance?.slice(0, 10).map((t) => ({
    name: t.topic_name.length > 20 ? t.topic_name.substring(0, 20) + '...' : t.topic_name,
    accuracy: t.accuracy_percentage,
  })) || [];

  const pieData = [
    { name: 'Correct', value: stats?.totalCorrectAnswers || 0, color: '#10b981' },
    {
      name: 'Wrong',
      value: (stats?.totalQuestionsAttempted || 0) - (stats?.totalCorrectAnswers || 0),
      color: '#ef4444',
    },
  ];

  const contestTrends = contestHistory?.data?.contests?.slice(0, 10).map((c) => ({
    name: `Contest ${contestHistory.data.contests.indexOf(c) + 1}`,
    rank: c.rank,
    score: c.total_score,
  })) || [];

  const timeRanges = [
    { value: '7', label: '7 Days' },
    { value: '30', label: '30 Days' },
    { value: '90', label: '90 Days' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-3">Performance Analytics</h1>
            <p className="text-purple-100 text-lg">
              Deep insights into your learning progress
            </p>
          </div>
          <BarChart3 size={64} className="opacity-80" />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center space-x-2">
          <Filter size={20} className="text-gray-600" />
          <span className="text-sm font-semibold text-gray-700">Time Range:</span>
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => setTimeRange(range.value)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                timeRange === range.value
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
          <Download size={18} />
          <span>Export Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          icon={Target}
          label="Total Questions"
          value={stats?.totalQuestionsAttempted || 0}
          change="+12%"
          positive={true}
          color="blue"
        />
        <MetricCard
          icon={CheckCircle}
          label="Correct Answers"
          value={stats?.totalCorrectAnswers || 0}
          change="+8%"
          positive={true}
          color="green"
        />
        <MetricCard
          icon={TrendingUp}
          label="Accuracy Rate"
          value={`${stats?.overallAccuracy || 0}%`}
          change="+3%"
          positive={true}
          color="purple"
        />
        <MetricCard
          icon={Clock}
          label="Study Hours"
          value={`${Math.round(stats?.totalStudyHours || 0)}h`}
          change="+15%"
          positive={true}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Progress Trends</h2>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none font-semibold text-sm"
            >
              <option value="accuracy">Accuracy</option>
              <option value="questions">Questions</option>
              <option value="time">Study Time</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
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
                dataKey={selectedMetric}
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ fill: '#8b5cf6', r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Subject Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                }}
              />
              <Bar dataKey="accuracy" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Topic-wise Strength Analysis
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={strengthData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" stroke="#9ca3af" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={11} width={150} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                }}
              />
              <Bar dataKey="accuracy" radius={[0, 8, 8, 0]}>
                {strengthData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.accuracy >= 80
                        ? '#10b981'
                        : entry.accuracy >= 60
                        ? '#f59e0b'
                        : '#ef4444'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-green-500"></div>
              <span className="text-gray-600">Strong (80%+)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-yellow-500"></div>
              <span className="text-gray-600">Average (60-80%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-red-500"></div>
              <span className="text-gray-600">Weak (&lt;60%)</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Overall Distribution</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3 mt-4">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: item.color }}></div>
                    <span className="text-gray-700 font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-blue-200">
            <h3 className="font-bold text-gray-900 mb-4">Study Insights</h3>
            <div className="space-y-3">
              <InsightItem
                icon={TrendingUp}
                text="Your accuracy improved by 12% this month"
                positive={true}
              />
              <InsightItem
                icon={Target}
                text="Strongest in English (92%)"
                positive={true}
              />
              <InsightItem
                icon={AlertCircle}
                text="Need more practice in Reasoning"
                positive={false}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Contest Performance Trends</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={contestTrends}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
            <YAxis yAxisId="left" stroke="#9ca3af" fontSize={12} />
            <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="rank"
              stroke="#ef4444"
              strokeWidth={3}
              dot={{ fill: '#ef4444', r: 5 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="score"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Weekly Activity</h2>
          <div className="space-y-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
              <div key={day} className="flex items-center space-x-4">
                <span className="w-12 font-semibold text-gray-700">{day}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                    style={{ width: `${Math.random() * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-semibold text-gray-600">
                  {Math.floor(Math.random() * 3)}h
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Achievements</h2>
          <div className="space-y-4">
            <AchievementItem
              title="7-Day Streak"
              description="Practiced for 7 consecutive days"
              date="2 days ago"
              icon="🔥"
            />
            <AchievementItem
              title="Top 10% Rank"
              description="Reached top 10% in leaderboard"
              date="5 days ago"
              icon="🏆"
            />
            <AchievementItem
              title="Perfect Score"
              description="Scored 100% in a practice test"
              date="1 week ago"
              icon="💯"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon: Icon, label, value, change, positive, color }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center shadow-md`}
        >
          <Icon className="text-white" size={24} />
        </div>
        <span
          className={`text-sm font-bold ${positive ? 'text-green-600' : 'text-red-600'}`}
        >
          {change}
        </span>
      </div>
      <p className="text-gray-600 text-sm font-medium mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

const InsightItem = ({ icon: Icon, text, positive }) => (
  <div className="flex items-start space-x-3 p-3 bg-white rounded-lg">
    <Icon
      size={20}
      className={positive ? 'text-green-600' : 'text-orange-600'}
    />
    <p className="text-sm text-gray-700 flex-1">{text}</p>
  </div>
);

const AchievementItem = ({ title, description, date, icon }) => (
  <div className="flex items-start space-x-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-200">
    <div className="text-3xl">{icon}</div>
    <div className="flex-1">
      <h3 className="font-bold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600 mb-1">{description}</p>
      <p className="text-xs text-gray-500">{date}</p>
    </div>
  </div>
);

export default Analytics;