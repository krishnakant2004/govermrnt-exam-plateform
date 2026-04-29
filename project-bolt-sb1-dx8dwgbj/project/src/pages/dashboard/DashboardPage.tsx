import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { 
  Brain, 
  Trophy, 
  Clock, 
  Target, 
  TrendingUp, 
  Calendar, 
  Award,
  Flame,
  BookOpen,
  Users
} from 'lucide-react';

interface DashboardData {
  overview: {
    totalStudyHours: number;
    currentStreak: number;
    totalQuestionsAttempted: number;
    totalCorrectAnswers: number;
    overallAccuracy: number;
    contestsParticipated: number;
    badgesEarned: number;
  };
  subjectPerformance: any[];
  recentActivity: any[];
  recentBadges: any[];
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/analytics/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const stats = [
    {
      label: 'Study Hours',
      value: dashboardData?.overview.totalStudyHours?.toFixed(1) || '0',
      icon: Clock,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      label: 'Current Streak',
      value: dashboardData?.overview.currentStreak || 0,
      icon: Flame,
      color: 'bg-orange-500',
      change: 'Active'
    },
    {
      label: 'Overall Accuracy',
      value: `${dashboardData?.overview.overallAccuracy?.toFixed(1) || 0}%`,
      icon: Target,
      color: 'bg-green-500',
      change: '+5.2%'
    },
    {
      label: 'Contests Participated',
      value: dashboardData?.overview.contestsParticipated || 0,
      icon: Trophy,
      color: 'bg-purple-500',
      change: 'This month'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName || user?.username}! 👋
          </h1>
          <p className="mt-2 text-gray-600">
            Here's your exam preparation progress overview
          </p>
        </div>
        <div className="mt-4 lg:mt-0">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>{new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject Performance */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Subject Performance</h2>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {dashboardData?.subjectPerformance?.slice(0, 5).map((subject, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{subject.subject_name}</h3>
                      <p className="text-sm text-gray-500">
                        {subject.total_questions_attempted} questions
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-semibold ${
                      subject.accuracy_percentage >= 80 ? 'text-green-600' :
                      subject.accuracy_percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {subject.accuracy_percentage?.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">Accuracy</div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Start practicing to see your performance here</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Activity & Badges */}
        <div className="space-y-6">
          {/* Recent Badges */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Recent Badges</h2>
              <Award className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-3">
              {dashboardData?.recentBadges?.slice(0, 3).map((badge, index) => (
                <div key={index} className="flex items-center p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                    <Award className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900">{badge.name}</h4>
                    <p className="text-xs text-gray-500">
                      {new Date(badge.earned_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )) || (
                <div className="text-center py-6 text-gray-500">
                  <Award className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">Earn badges by practicing!</p>
                </div>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button 
                onClick={() => window.location.href = '/practice'}
                className="w-full flex items-center p-3 text-left rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                <Brain className="w-5 h-5 text-blue-600 mr-3" />
                <span className="text-sm font-medium text-blue-900">Start Practice</span>
              </button>
              <button 
                onClick={() => window.location.href = '/contests'}
                className="w-full flex items-center p-3 text-left rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors"
              >
                <Trophy className="w-5 h-5 text-purple-600 mr-3" />
                <span className="text-sm font-medium text-purple-900">Join Contest</span>
              </button>
              <button 
                onClick={() => window.location.href = '/groups'}
                className="w-full flex items-center p-3 text-left rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
              >
                <Users className="w-5 h-5 text-green-600 mr-3" />
                <span className="text-sm font-medium text-green-900">Study Groups</span>
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
          <Calendar className="w-5 h-5 text-gray-400" />
        </div>

        <div className="space-y-4">
          {dashboardData?.recentActivity?.slice(0, 7).map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-4"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Practiced {activity.questions_attempted} questions
                  </p>
                  <p className="text-xs text-gray-500">
                    {activity.accuracy_percentage?.toFixed(1)}% accuracy • {activity.study_time_minutes} minutes
                  </p>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {new Date(activity.date).toLocaleDateString()}
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No recent activity to show</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;