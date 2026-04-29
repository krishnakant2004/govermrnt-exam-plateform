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
// import Profile from './pages/Profile.jsx'; // Temporarily removed as file is empty or has issues
// import Leaderboard from './pages/Leaderboard'; // Temporarily removed as file is empty
// import Analytics from './pages/Analytics'; // Temporarily removed as file is empty

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const PrivateRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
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
            {/* <Route path="/profile" element={<Profile />} /> */} {/* Temporarily removed */}
            {/* <Route path="/leaderboard" element={<Leaderboard />} /> */} {/* Temporarily removed */}
            {/* <Route path="/analytics" element={<Analytics />} /> */} {/* Temporarily removed */}
          </Route>
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;