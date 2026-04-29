import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Trophy, Medal, Award, TrendingUp, Star, Crown, Flame, Target, Filter } from 'lucide-react';
import { leaderboardService, subjectService } from '../services/api.service';
import useAuthStore from '../store/authStore';

const Leaderboard = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overall');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [timeFilter, setTimeFilter] = useState('all');

  const { data: subjects } = useQuery('subjects', subjectService.getSubjects);

  const { data: leaderboardData, isLoading } = useQuery(
    ['leaderboard', activeTab, selectedSubject, timeFilter],
    () => {
      if (activeTab === 'overall') {
        return leaderboardService.getOverall({ limit: 100 });
      } else if (activeTab === 'monthly') {
        return leaderboardService.getMonthly({ limit: 100 });
      } else if (activeTab === 'subject' && selectedSubject) {
        return leaderboardService.getSubject(selectedSubject, { limit: 100 });
      }
      return leaderboardService.getOverall({ limit: 100 });
    }
  );

  const tabs = [
    { id: 'overall', label: 'Overall', icon: Trophy },
    { id: 'monthly', label: 'This Month', icon: TrendingUp },
    { id: 'subject', label: 'By Subject', icon: Target },
  ];

  const topThree = leaderboardData?.data?.leaderboard?.slice(0, 3) || [];
  const restOfLeaderboard = leaderboardData?.data?.leaderboard?.slice(3) || [];
  const currentUserRank = leaderboardData?.data?.leaderboard?.find((e) => e.is_current_user);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center space-x-4 mb-4">
          <Trophy size={48} />
          <div>
            <h1 className="text-4xl font-bold">Leaderboard</h1>
            <p className="text-yellow-100 text-lg mt-2">
              Compete with thousands of students across India
            </p>
          </div>
        </div>
      </div>

      {currentUserRank && (
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Crown className="text-yellow-300" size={32} />
              </div>
              <div>
                <p className="text-sm text-blue-100">Your Current Rank</p>
                <p className="text-4xl font-bold">#{currentUserRank.rank}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-100">Percentile</p>
              <p className="text-3xl font-bold">{currentUserRank.percentile || 0}%</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-100">Points</p>
              <p className="text-3xl font-bold">
                {currentUserRank.total_points || currentUserRank.monthly_points || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-6">
          <div className="flex space-x-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon size={20} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'subject' && (
            <select
              value={selectedSubject || ''}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none font-semibold"
            >
              <option value="">Select Subject</option>
              {subjects?.data?.subjects?.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {topThree.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center flex items-center justify-center space-x-2">
              <Star className="text-yellow-500" fill="currentColor" size={28} />
              <span>Top Performers</span>
              <Star className="text-yellow-500" fill="currentColor" size={28} />
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              {topThree[1] && <PodiumCard rank={2} entry={topThree[1]} />}
              {topThree[0] && <PodiumCard rank={1} entry={topThree[0]} />}
              {topThree[2] && <PodiumCard rank={3} entry={topThree[2]} />}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <h2 className="text-2xl font-bold text-gray-900">Full Rankings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Rank</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Student</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Points</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Streak</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Accuracy</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {restOfLeaderboard.map((entry) => (
                <LeaderboardRow key={entry.rank || entry.id} entry={entry} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={Trophy}
          label="Total Students"
          value={leaderboardData?.data?.leaderboard?.length || 0}
          color="from-yellow-500 to-orange-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Your Progress"
          value="+89 ↑"
          color="from-green-500 to-teal-500"
        />
        <StatCard
          icon={Flame}
          label="Top Streak"
          value="45 days"
          color="from-red-500 to-orange-500"
        />
      </div>
    </div>
  );
};

const PodiumCard = ({ rank, entry }) => {
  const colors = {
    1: {
      gradient: 'from-yellow-400 to-yellow-600',
      bg: 'bg-yellow-50',
      border: 'border-yellow-300',
      medal: '🥇',
      height: 'h-64',
    },
    2: {
      gradient: 'from-gray-300 to-gray-500',
      bg: 'bg-gray-50',
      border: 'border-gray-300',
      medal: '🥈',
      height: 'h-52',
    },
    3: {
      gradient: 'from-orange-400 to-orange-600',
      bg: 'bg-orange-50',
      border: 'border-orange-300',
      medal: '🥉',
      height: 'h-44',
    },
  };

  const style = colors[rank];

  return (
    <div className={`text-center transform transition-all hover:scale-105 ${rank === 1 ? 'md:order-2' : ''}`}>
      <div className="mb-4">
        <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold mb-3 shadow-lg border-4 border-white">
          {entry.username?.[0]?.toUpperCase()}
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-1 truncate px-2">
          {entry.username}
        </h3>
        {entry.first_name && (
          <p className="text-sm text-gray-600 mb-2">
            {entry.first_name} {entry.last_name}
          </p>
        )}
        <p className="text-2xl font-bold text-blue-600">
          {entry.total_points || entry.monthly_points || 0}
        </p>
        <p className="text-xs text-gray-500">points</p>
      </div>
      <div
        className={`${style.height} bg-gradient-to-t ${style.gradient} rounded-t-2xl flex flex-col items-center justify-center shadow-lg relative`}
      >
        <div className="text-7xl mb-2">{style.medal}</div>
        <div className="text-4xl font-bold text-white">#{rank}</div>
        {entry.practice_streak > 0 && (
          <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-1">
            <Flame size={16} className="text-orange-300" />
            <span className="text-sm font-bold text-white">{entry.practice_streak}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const LeaderboardRow = ({ entry }) => {
  const getRankStyle = (rank) => {
    if (rank <= 10) return 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white';
    if (rank <= 50) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <tr
      className={`hover:bg-gray-50 transition-colors ${
        entry.is_current_user ? 'bg-blue-50 border-l-4 border-blue-600' : ''
      }`}
    >
      <td className="px-6 py-4">
        <div
          className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold ${getRankStyle(
            entry.rank
          )}`}
        >
          {entry.rank}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-md">
            {entry.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 flex items-center space-x-2">
              <span>{entry.username}</span>
              {entry.is_current_user && (
                <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full font-bold">
                  You
                </span>
              )}
            </p>
            {entry.first_name && (
              <p className="text-sm text-gray-500">
                {entry.first_name} {entry.last_name}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="text-lg font-bold text-blue-600">
          {entry.total_points || entry.monthly_points || 0}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          <Flame size={18} className="text-orange-500" />
          <span className="font-semibold text-gray-900">{entry.practice_streak || 0}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        {entry.accuracy_percentage && (
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2 w-24">
              <div
                className="bg-gradient-to-r from-green-500 to-teal-500 h-2 rounded-full"
                style={{ width: `${entry.accuracy_percentage}%` }}
              ></div>
            </div>
            <span className="text-sm font-semibold text-gray-700">
              {entry.accuracy_percentage}%
            </span>
          </div>
        )}
      </td>
      <td className="px-6 py-4">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-semibold">
          <Award size={14} className="mr-1" />
          {entry.badges_count || 0}
        </div>
      </td>
    </tr>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm">
    <div
      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}
    >
      <Icon className="text-white" size={28} />
    </div>
    <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

export default Leaderboard;