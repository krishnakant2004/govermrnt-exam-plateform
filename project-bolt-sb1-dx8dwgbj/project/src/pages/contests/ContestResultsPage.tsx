import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Trophy, Medal, Award, TrendingUp, Clock, Target, ArrowLeft } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface ContestResults {
  totalScore: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  timeTaken: number;
  rank?: number;
  percentile?: number;
}

interface LeaderboardEntry {
  rank: number;
  username: string;
  firstName: string;
  lastName: string;
  totalScore: number;
  correctAnswers: number;
  timeTaken: number;
  isCurrentUser: boolean;
}

const ContestResultsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [results, setResults] = useState<ContestResults | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  useEffect(() => {
    if (location.state?.results) {
      setResults(location.state.results);
      fetchLeaderboard();
    } else {
      fetchResults();
    }
  }, [id, location.state]);

  const fetchResults = async () => {
    try {
      const response = await api.get(`/contests/${id}/results`);
      setResults(response.data.results);
      fetchLeaderboard();
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to fetch contest results'
      });
      navigate('/contests');
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await api.get(`/contests/${id}/leaderboard?limit=10`);
      setLeaderboard(response.data.leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case 2:
        return <Medal className="w-8 h-8 text-gray-400" />;
      case 3:
        return <Award className="w-8 h-8 text-amber-600" />;
      default:
        return <span className="text-2xl font-bold text-gray-600">#{rank}</span>;
    }
  };

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return 'Excellent Performance! 🎉';
    if (percentage >= 80) return 'Great Job! 👏';
    if (percentage >= 70) return 'Good Work! 👍';
    if (percentage >= 60) return 'Keep Practicing! 📚';
    return 'Need More Practice 💪';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!results) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Results not found</h3>
        <Button onClick={() => navigate('/contests')} variant="outline">
          Back to Contests
        </Button>
      </div>
    );
  }

  const totalQuestions = results.correctAnswers + results.wrongAnswers + results.unanswered;
  const accuracy = totalQuestions > 0 ? (results.correctAnswers / totalQuestions) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          onClick={() => navigate('/contests')}
          variant="outline"
          size="sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Contests
        </Button>
      </div>

      {/* Results Overview */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="p-8 text-center">
          <div className="mb-6">
            {results.rank && getRankIcon(results.rank)}
            <h1 className="text-3xl font-bold text-gray-900 mt-4">Contest Results</h1>
            {results.rank && (
              <p className="text-lg text-gray-600 mt-2">
                You ranked #{results.rank} 
                {results.percentile && ` (${results.percentile}th percentile)`}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{results.totalScore}</div>
              <div className="text-sm text-gray-600">Total Score</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${getPerformanceColor(accuracy)}`}>
                {accuracy.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{results.correctAnswers}</div>
              <div className="text-sm text-gray-600">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-600">{results.timeTaken}</div>
              <div className="text-sm text-gray-600">Minutes</div>
            </div>
          </div>

          <div className="mt-6">
            <p className={`text-xl font-semibold ${getPerformanceColor(accuracy)}`}>
              {getPerformanceMessage(accuracy)}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detailed Breakdown */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Performance Breakdown</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-500 rounded-full mr-3"></div>
                  <span className="font-medium text-gray-900">Correct Answers</span>
                </div>
                <span className="text-lg font-bold text-green-600">{results.correctAnswers}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-red-500 rounded-full mr-3"></div>
                  <span className="font-medium text-gray-900">Wrong Answers</span>
                </div>
                <span className="text-lg font-bold text-red-600">{results.wrongAnswers}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-500 rounded-full mr-3"></div>
                  <span className="font-medium text-gray-900">Unanswered</span>
                </div>
                <span className="text-lg font-bold text-gray-600">{results.unanswered}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Time Taken
                </div>
                <span className="font-medium">{results.timeTaken} minutes</span>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600 mt-2">
                <div className="flex items-center">
                  <Target className="w-4 h-4 mr-2" />
                  Accuracy Rate
                </div>
                <span className="font-medium">{accuracy.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Top Performers */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Top Performers</h2>
            
            <div className="space-y-3">
              {leaderboard.slice(0, 5).map((entry) => (
                <div
                  key={entry.username}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    entry.isCurrentUser ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 flex items-center justify-center mr-3">
                      {entry.rank <= 3 ? (
                        getRankIcon(entry.rank)
                      ) : (
                        <span className="text-sm font-bold text-gray-600">#{entry.rank}</span>
                      )}
                    </div>
                    <div>
                      <div className={`font-medium ${entry.isCurrentUser ? 'text-blue-900' : 'text-gray-900'}`}>
                        {entry.firstName} {entry.lastName}
                        {entry.isCurrentUser && (
                          <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600">@{entry.username}</div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-gray-900">{entry.totalScore}</div>
                    <div className="text-sm text-gray-600">{entry.timeTaken}m</div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4">
              <Button
                onClick={() => navigate(`/contests/${id}/leaderboard`)}
                variant="outline"
                className="w-full"
              >
                View Full Leaderboard
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button
          onClick={() => navigate('/contests')}
          variant="outline"
          size="lg"
        >
          Browse More Contests
        </Button>
        
        <Button
          onClick={() => navigate('/practice')}
          size="lg"
        >
          <TrendingUp className="w-5 h-5 mr-2" />
          Continue Practice
        </Button>
      </div>
    </div>
  );
};

export default ContestResultsPage;