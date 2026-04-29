import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, Trophy, ArrowLeft, Play } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface ContestDetails {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  totalQuestions: number;
  participantsCount: number;
  status: 'scheduled' | 'ongoing' | 'completed';
  examTypeName: string;
  isRegistered: boolean;
  createdByUsername: string;
}

const ContestDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contest, setContest] = useState<ContestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();

  useEffect(() => {
    if (id) {
      fetchContestDetails();
    }
  }, [id]);

  const fetchContestDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/contests/${id}`);
      setContest(response.data.contest);
    } catch (error) {
      showNotification('Failed to fetch contest details', 'error');
      navigate('/contests');
    } finally {
      setLoading(false);
    }
  };

  const registerForContest = async () => {
    try {
      await api.post(`/contests/${id}/register`);
      showNotification('Successfully registered for contest!', 'success');
      fetchContestDetails();
    } catch (error) {
      showNotification('Failed to register for contest', 'error');
    }
  };

  const startContest = async () => {
    try {
      const response = await api.post(`/contests/${id}/start`);
      showNotification('Contest started!', 'success');
      // Navigate to contest interface with questions
      navigate(`/contests/${id}/take`, { state: { questions: response.data.questions } });
    } catch (error) {
      showNotification('Failed to start contest', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Contest not found</h3>
        <Button onClick={() => navigate('/contests')} variant="outline">
          Back to Contests
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'ongoing': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const isContestStarted = contest.status === 'ongoing';
  const isContestCompleted = contest.status === 'completed';
  const canJoin = isContestStarted && contest.isRegistered;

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

      <Card>
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {contest.title}
              </h1>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(contest.status)}`}>
                {contest.status.charAt(0).toUpperCase() + contest.status.slice(1)}
              </span>
            </div>
            <Trophy className="w-12 h-12 text-yellow-500" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-sm text-gray-600">Start Date</div>
              <div className="font-semibold">
                {new Date(contest.startTime).toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-500">
                {new Date(contest.startTime).toLocaleTimeString()}
              </div>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-sm text-gray-600">Duration</div>
              <div className="font-semibold">{contest.durationMinutes} minutes</div>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-sm text-gray-600">Participants</div>
              <div className="font-semibold">{contest.participantsCount}</div>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Trophy className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
              <div className="text-sm text-gray-600">Questions</div>
              <div className="font-semibold">{contest.totalQuestions}</div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-600 leading-relaxed">
              {contest.description || 'No description available for this contest.'}
            </p>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Contest Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-600">Exam Type:</span>
                <div className="font-medium">{contest.examTypeName}</div>
              </div>
              <div>
                <span className="text-sm text-gray-600">Created by:</span>
                <div className="font-medium">{contest.createdByUsername}</div>
              </div>
              <div>
                <span className="text-sm text-gray-600">End Time:</span>
                <div className="font-medium">
                  {new Date(contest.endTime).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {contest.status === 'scheduled' && !contest.isRegistered && (
              <Button
                onClick={registerForContest}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Register for Contest
              </Button>
            )}

            {contest.status === 'scheduled' && contest.isRegistered && (
              <Button variant="outline" disabled>
                Registered - Wait for Contest to Start
              </Button>
            )}

            {canJoin && (
              <Button
                onClick={startContest}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Start Contest
              </Button>
            )}

            {isContestCompleted && (
              <Button
                onClick={() => navigate(`/contests/${id}/leaderboard`)}
                variant="outline"
              >
                View Leaderboard
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ContestDetailsPage;