import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';

// Components
import LoadingSpinner from './components/ui/LoadingSpinner';
import NotificationToast from './components/ui/NotificationToast';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import PracticePage from './pages/practice/PracticePage';
import ContestsPage from './pages/contests/ContestsPage';
import ContestDetailsPage from './pages/contests/ContestDetailsPage';
import ContestTakePage from './pages/contests/ContestTakePage';
import ContestResultsPage from './pages/contests/ContestResultsPage';
import LeaderboardPage from './pages/leaderboard/LeaderboardPage';
import ProfilePage from './pages/profile/ProfilePage';
import StudyGroupsPage from './pages/social/StudyGroupsPage';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import StudyMaterialsPage from './pages/study-materials/StudyMaterialsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import NotFoundPage from './pages/NotFoundPage';

// Layout
import DashboardLayout from './components/layout/DashboardLayout';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={user ? <DashboardLayout><DashboardPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/practice" element={user ? <DashboardLayout><PracticePage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/contests" element={user ? <DashboardLayout><ContestsPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/contests/:id" element={user ? <DashboardLayout><ContestDetailsPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/contests/:id/take" element={user ? <ContestTakePage /> : <Navigate to="/login" replace />} />
          <Route path="/contests/:id/results" element={user ? <DashboardLayout><ContestResultsPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/contests/:id/leaderboard" element={user ? <DashboardLayout><LeaderboardPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/leaderboard" element={user ? <DashboardLayout><LeaderboardPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/profile" element={user ? <DashboardLayout><ProfilePage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/groups" element={user ? <DashboardLayout><StudyGroupsPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/analytics" element={user ? <DashboardLayout><AnalyticsPage /></DashboardLayout> : <Navigate to="/login" replace />} />
          <Route path="/materials" element={user ? <DashboardLayout><StudyMaterialsPage /></DashboardLayout> : <Navigate to="/login" replace />} />

          {/* Admin Routes */}
          <Route path="/admin/*" element={
            user && user.role === 'admin' ? 
            <DashboardLayout><AdminDashboard /></DashboardLayout> : 
            <Navigate to="/dashboard" replace />
          } />

          {/* 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
      <NotificationToast />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;