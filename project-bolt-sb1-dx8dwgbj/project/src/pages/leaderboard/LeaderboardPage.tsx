import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Crown, TrendingUp } from 'lucide-react';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface LeaderboardEntry {
  rank: number;
  username: string;
  firstName: string;
  lastName: string;
  totalPoints: number;
  practiceStreak: number;
  badgesCount: number;
  isCurrentUser: boolean;
}

const LeaderboardPage: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overall');
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      let endpoint = '/leaderboards/overall';
      
      if (activeTab === 'monthly') {
        endpoint = '/leaderboards/monthly';
      }
      
      const response = await api.get(endpoint);
      setLeaderboard(response.data.leaderboard || []);
    } catch (error) {
      showNotification('Failed to fetch leaderboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-gray-600">#{rank}</span>;
    }
  };

  const getRankBgColor = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) return 'bg-blue-50 border-blue-200';
    
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200';
      case 2:
        return 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200';
      case 3:
        return 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Leaderboard</h1>
          <p className="text-gray-600 mt-1">See how you rank against other students</p>
        </div>
        
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('overall')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'overall'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Overall
          </button>
          <button
            onClick={() => setActiveTab('monthly')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'monthly'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            This Month
          </button>
        </div>
      </div>

      {/* Top 3 Podium */}
      {leaderboard.length >= 3 && (
        <Card className="p-8 mb-8">
          <div className="flex items-end justify-center space-x-8">
            {/* Second Place */}
            <div className="text-center">
              <div className="w-20 h-16 bg-gradient-to-t from-gray-300 to-gray-200 rounded-t-lg flex items-end justify-center mb-4">
                <div className="bg-white rounded-full p-3 -mb-6 border-4 border-gray-300">
                  <Medal className="w-8 h-8 text-gray-400" />
                </div>
              </div>
              <div className="font-semibold text-gray-900">
                {leaderboard[1]?.firstName} {leaderboard[1]?.lastName}
              </div>
              <div className="text-sm text-gray-600">@{leaderboard[1]?.username}</div>
              <div className="text-lg font-bold text-gray-700 mt-2">
                {leaderboard[1]?.totalPoints} pts
              </div>
            </div>

            {/* First Place */}
            <div className="text-center">
              <div className="w-24 h-20 bg-gradient-to-t from-yellow-400 to-yellow-300 rounded-t-lg flex items-end justify-center mb-4">
                <div className="bg-white rounded-full p-4 -mb-8 border-4 border-yellow-400">
                  <Crown className="w-10 h-10 text-yellow-500" />
                </div>
              </div>
              <div className="font-bold text-gray-900 text-lg">
                {leaderboard[0]?.firstName} {leaderboard[0]?.lastName}
              </div>
              <div className="text-sm text-gray-600">@{leaderboard[0]?.username}</div>
              <div className="text-xl font-bold text-yellow-600 mt-2">
                {leaderboard[0]?.totalPoints} pts
              </div>
            </div>

            {/* Third Place */}
            <div className="text-center">
              <div className="w-20 h-12 bg-gradient-to-t from-amber-600 to-amber-500 rounded-t-lg flex items-end justify-center mb-4">
                <div className="bg-white rounded-full p-3 -mb-6 border-4 border-amber-600">
                  <Award className="w-8 h-8 text-amber-600" />
                </div>
              </div>
              <div className="font-semibold text-gray-900">
                {leaderboard[2]?.firstName} {leaderboard[2]?.lastName}
              </div>
              <div className="text-sm text-gray-600">@{leaderboard[2]?.username}</div>
              <div className="text-lg font-bold text-amber-600 mt-2">
                {leaderboard[2]?.totalPoints} pts
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Full Leaderboard */}
      <Card>
        <div className="p-6">
          <div className="space-y-3">
            {leaderboard.map((entry) => (
              <div
                key={entry.username}
                className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200 ${getRankBgColor(entry.rank, entry.isCurrentUser)} ${
                  entry.isCurrentUser ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {getRankIcon(entry.rank)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900">
                        {entry.firstName} {entry.lastName}
                      </h3>
                      {entry.isCurrentUser && (
                        <span className="px-2 py-1 text-xs font-medium text-blue-600 bg-blue-100 rounded-full">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">@{entry.username}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-6 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-gray-900">{entry.totalPoints}</div>
                    <div className="text-gray-600">Points</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="font-bold text-gray-900 flex items-center">
                      <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
                      {entry.practiceStreak}
                    </div>
                    <div className="text-gray-600">Streak</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="font-bold text-gray-900 flex items-center">
                      <Trophy className="w-4 h-4 mr-1 text-yellow-500" />
                      {entry.badgesCount}
                    </div>
                    <div className="text-gray-600">Badges</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {leaderboard.length === 0 && (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No rankings available</h3>
              <p className="text-gray-600">Start practicing to appear on the leaderboard!</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default LeaderboardPage;