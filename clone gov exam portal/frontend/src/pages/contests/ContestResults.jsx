import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  Trophy,
  Target,
  Clock,
  Award,
  TrendingUp,
  TrendingDown,
  Medal,
  ChevronRight,
  Download,
  Share2,
  Home,
} from 'lucide-react';
import { contestService } from '../../services/api.service';

const ContestResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('summary');

  const { data: leaderboard, isLoading } = useQuery(['contestLeaderboard', id], () =>
    contestService.getLeaderboard(id)
  );

  const userResult = leaderboard?.data?.leaderboard?.find((e) => e.is_current_user);
  const topThree = leaderboard?.data?.leaderboard?.slice(0, 3) || [];
  const restOfLeaderboard = leaderboard?.data?.leaderboard?.slice(3) || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading results...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'summary', label: 'Your Performance' },
    { id: 'leaderboard', label: 'Full Leaderboard' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-600 rounded-2xl p-8 text-white text-center shadow-2xl">
        <Trophy size={80} className="mx-auto mb-4 text-yellow-300" />
        <h1 className="text-4xl font-bold mb-3">Contest Completed!</h1>
        <p className="text-xl text-blue-100 mb-6">Great job on completing the contest</p>
        <div className="flex justify-center space-x-4">
          <button className="px-6 py-3 bg-white/20 rounded-lg hover:bg-white/30 transition-colors flex items-center space-x-2">
            <Share2 size={20} />
            <span>Share Results</span>
          </button>
          <button className="px-6 py-3 bg-white/20 rounded-lg hover:bg-white/30 transition-colors flex items-center space-x-2">
            <Download size={20} />
            <span>Download Certificate</span>
          </button>
        </div>
      </div>

      {/* Performance Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <PerformanceCard
          icon={Trophy}
          label="Your Rank"
          value={`#${userResult?.rank || 'N/A'}`}
          color="from-yellow-500 to-orange-500"
          subtext={`Top ${userResult?.percentile || 0}%`}
        />
        <PerformanceCard
          icon={Target}
          label="Score"
          value={userResult?.total_score || 0}
          color="from-blue-500 to-purple-500"
          subtext={`${userResult?.correct_answers || 0}/${leaderboard?.data?.leaderboard?.length || 0}`}
        />
        <PerformanceCard
          icon={Award}
          label="Accuracy"
          value={`${
            Math.round(
              ((userResult?.correct_answers || 0) /
                (userResult?.correct_answers + userResult?.wrong_answers || 1)) *
                100
            ) || 0
          }%`}
          color="from-green-500 to-teal-500"
          subtext={`${userResult?.correct_answers || 0} correct`}
        />
        <PerformanceCard
          icon={Clock}
          label="Time Taken"
          value={`${userResult?.time_taken_minutes || 0}m`}
          color="from-purple-500 to-pink-500"
          subtext="Total time"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl p-2 shadow-sm inline-flex space-x-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'summary' ? (
        <div className="space-y-6">
          {/* Detailed Stats */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Detailed Analysis</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatBox
                label="Correct Answers"
                value={userResult?.correct_answers || 0}
                icon={Award}
                color="text-green-600"
                bg="bg-green-50"
              />
              <StatBox
                label="Wrong Answers"
                value={userResult?.wrong_answers || 0}
                icon={Target}
                color="text-red-600"
                bg="bg-red-50"
              />
              <StatBox
                label="Unanswered"
                value={userResult?.unanswered || 0}
                icon={Clock}
                color="text-gray-600"
                bg="bg-gray-50"
              />
            </div>
          </div>

          {/* Rank Movement */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Rank Movement</h3>
                <p className="text-gray-600">Compared to previous contest</p>
              </div>
              <div className="text-center">
                {userResult?.rating_change >= 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <TrendingUp size={32} />
                    <span className="text-3xl font-bold">+{userResult?.rating_change || 0}</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-red-600">
                    <TrendingDown size={32} />
                    <span className="text-3xl font-bold">{userResult?.rating_change || 0}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/contests')}
              className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition-all border-2 border-gray-200 hover:border-blue-500 text-left group"
            >
              <Trophy className="text-blue-600 mb-3" size={32} />
              <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600">
                More Contests
              </h3>
              <p className="text-gray-600 text-sm">Participate in upcoming contests</p>
            </button>
            <button
              onClick={() => navigate('/practice')}
              className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition-all border-2 border-gray-200 hover:border-purple-500 text-left group"
            >
              <Target className="text-purple-600 mb-3" size={32} />
              <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-purple-600">
                Practice More
              </h3>
              <p className="text-gray-600 text-sm">Improve your weak areas</p>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 3 Podium */}
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              🏆 Top Performers 🏆
            </h2>
            <div className="grid grid-cols-3 gap-4 items-end">
              {/* 2nd Place */}
              {topThree[1] && (
                <PodiumCard rank={2} entry={topThree[1]} height="h-40" />
              )}
              {/* 1st Place */}
              {topThree[0] && (
                <PodiumCard rank={1} entry={topThree[0]} height="h-52" />
              )}
              {/* 3rd Place */}
              {topThree[2] && (
                <PodiumCard rank={3} entry={topThree[2]} height="h-32" />
              )}
            </div>
          </div>

          {/* Full Leaderboard */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Full Leaderboard</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Rank
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Score
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Correct
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Time
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Percentile
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {restOfLeaderboard.map((entry) => (
                    <tr
                      key={entry.rank}
                      className={`hover:bg-gray-50 transition-colors ${
                        entry.is_current_user ? 'bg-blue-50' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="font-bold text-gray-900">#{entry.rank}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                            {entry.username?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{entry.username}</p>
                            {entry.is_current_user && (
                              <span className="text-xs text-blue-600 font-semibold">You</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-blue-600">{entry.total_score}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-900">{entry.correct_answers}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-600">{entry.time_taken_minutes}m</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-semibold">
                          {entry.percentile}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Back to Home */}
      <div className="flex justify-center">
        <Link
          to="/"
          className="flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-purple-700 shadow-lg"
        >
          <Home size={20} />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};

// Performance Card Component
const PerformanceCard = ({ icon: Icon, label, value, color, subtext }) => (
  <div className="bg-white rounded-xl p-6 shadow-lg text-center">
    <div
      className={`w-14 h-14 mx-auto rounded-full bg-gradient-to-br ${color} flex items-center justify-center mb-3`}
    >
      <Icon className="text-white" size={28} />
    </div>
    <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
    <p className="text-sm font-medium text-gray-600">{label}</p>
    {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
  </div>
);

// Stat Box Component
const StatBox = ({ label, value, icon: Icon, color, bg }) => (
  <div className={`${bg} rounded-xl p-6`}>
    <Icon className={`${color} mb-3`} size={32} />
    <p className="text-4xl font-bold text-gray-900 mb-2">{value}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

const PodiumCard = ({ rank, entry, height }) => {
  const colors = {
    1: { gradient: 'from-yellow-400 to-yellow-600', medal: '🥇' },
    2: { gradient: 'from-gray-300 to-gray-500', medal: '🥈' },
    3: { gradient: 'from-orange-400 to-orange-600', medal: '🥉' },
  };

  const style = colors[rank];

  return (
    <div className="text-center">
      <div className="mb-4">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold mb-2">
          {entry.username?.[0]?.toUpperCase()}
        </div>
        <p className="font-bold text-gray-900 truncate">{entry.username}</p>
        <p className="text-sm text-gray-600">{entry.total_score} points</p>
      </div>
      <div className={`${height} bg-gradient-to-t ${style.gradient} rounded-t-2xl flex items-center justify-center`}>
        <div className="text-center">
          <div className="text-5xl mb-2">{style.medal}</div>
          <div className="text-3xl font-bold text-white">#{rank}</div>
        </div>
      </div>
    </div>
  );
};

export default ContestResults;