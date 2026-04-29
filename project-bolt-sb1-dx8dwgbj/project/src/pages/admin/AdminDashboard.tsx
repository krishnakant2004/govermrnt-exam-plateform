import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Users, 
  FileQuestion, 
  Trophy, 
  Settings, 
  BarChart3, 
  Shield,
  UserCheck,
  AlertTriangle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface DashboardStats {
  totalStudents: number;
  totalEducators: number;
  totalQuestions: number;
  pendingQuestions: number;
  upcomingContests: number;
  ongoingContests: number;
  totalContestSubmissions: number;
  totalPracticeSessions: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const location = useLocation();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/dashboard');
      setStats(response.data.stats);
    } catch (error) {
      showNotification('Failed to fetch dashboard stats', 'error');
    } finally {
      setLoading(false);
    }
  };

  const adminNavItems = [
    { path: '/admin', label: 'Overview', icon: BarChart3 },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
    { path: '/admin/contests', label: 'Contests', icon: Trophy },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your platform</p>
        </div>
      </div>

      {/* Admin Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <Routes>
        <Route path="/" element={<AdminOverview stats={stats} />} />
        <Route path="/users" element={<AdminUsers />} />
        <Route path="/questions" element={<AdminQuestions />} />
        <Route path="/contests" element={<AdminContests />} />
        <Route path="/settings" element={<AdminSettings />} />
      </Routes>
    </div>
  );
};

const AdminOverview: React.FC<{ stats: DashboardStats | null }> = ({ stats }) => {
  if (!stats) return null;

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      title: 'Total Educators',
      value: stats.totalEducators,
      icon: UserCheck,
      color: 'text-green-600 bg-green-100',
    },
    {
      title: 'Published Questions',
      value: stats.totalQuestions,
      icon: FileQuestion,
      color: 'text-purple-600 bg-purple-100',
    },
    {
      title: 'Pending Questions',
      value: stats.pendingQuestions,
      icon: AlertTriangle,
      color: 'text-orange-600 bg-orange-100',
    },
    {
      title: 'Upcoming Contests',
      value: stats.upcomingContests,
      icon: Trophy,
      color: 'text-yellow-600 bg-yellow-100',
    },
    {
      title: 'Ongoing Contests',
      value: stats.ongoingContests,
      icon: Trophy,
      color: 'text-red-600 bg-red-100',
    },
    {
      title: 'Contest Submissions',
      value: stats.totalContestSubmissions,
      icon: BarChart3,
      color: 'text-indigo-600 bg-indigo-100',
    },
    {
      title: 'Practice Sessions',
      value: stats.totalPracticeSessions,
      icon: BarChart3,
      color: 'text-teal-600 bg-teal-100',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <div className="p-6">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/admin/questions"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-orange-500 mr-3" />
                <div>
                  <div className="font-medium text-gray-900">Review Questions</div>
                  <div className="text-sm text-gray-600">{stats.pendingQuestions} pending</div>
                </div>
              </div>
            </Link>
            
            <Link
              to="/admin/users"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <Users className="w-5 h-5 text-blue-500 mr-3" />
                <div>
                  <div className="font-medium text-gray-900">Manage Users</div>
                  <div className="text-sm text-gray-600">View all users</div>
                </div>
              </div>
            </Link>
            
            <Link
              to="/admin/settings"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <Settings className="w-5 h-5 text-gray-500 mr-3" />
                <div>
                  <div className="font-medium text-gray-900">System Settings</div>
                  <div className="text-sm text-gray-600">Configure platform</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

const AdminUsers: React.FC = () => {
  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Management</h3>
        <p className="text-gray-600">User management interface will be implemented here.</p>
      </div>
    </Card>
  );
};

const AdminQuestions: React.FC = () => {
  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Question Management</h3>
        <p className="text-gray-600">Question review and management interface will be implemented here.</p>
      </div>
    </Card>
  );
};

const AdminContests: React.FC = () => {
  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contest Management</h3>
        <p className="text-gray-600">Contest management interface will be implemented here.</p>
      </div>
    </Card>
  );
};

const AdminSettings: React.FC = () => {
  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Settings</h3>
        <p className="text-gray-600">System configuration interface will be implemented here.</p>
      </div>
    </Card>
  );
};

export default AdminDashboard;