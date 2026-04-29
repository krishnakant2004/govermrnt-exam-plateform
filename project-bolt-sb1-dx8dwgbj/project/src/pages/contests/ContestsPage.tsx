import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Trophy, Filter, Search } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface Contest {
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
}

const ContestsPage: React.FC = () => {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchContests();
  }, [filter]);

  const fetchContests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      
      const response = await api.get(`/contests?${params.toString()}`);
      setContests(response.data.contests || []);
    } catch (error) {
      showNotification('Failed to fetch contests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const registerForContest = async (contestId: string) => {
    try {
      await api.post(`/contests/${contestId}/register`);
      showNotification('Successfully registered for contest!', 'success');
      fetchContests();
    } catch (error) {
      showNotification('Failed to register for contest', 'error');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'ongoing': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredContests = contests.filter(contest =>
    contest.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contest.examTypeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h1 className="text-3xl font-bold text-gray-900">Contests</h1>
          <p className="text-gray-600 mt-1">Participate in contests to test your skills</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search contests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Contests</option>
            <option value="scheduled">Upcoming</option>
            <option value="ongoing">Live</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContests.map((contest) => (
          <Card key={contest.id} className="hover:shadow-lg transition-shadow duration-200">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {contest.title}
                  </h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contest.status)}`}>
                    {contest.status.charAt(0).toUpperCase() + contest.status.slice(1)}
                  </span>
                </div>
                <Trophy className="w-6 h-6 text-yellow-500" />
              </div>

              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {contest.description}
              </p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(contest.startTime).toLocaleDateString()}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  {contest.durationMinutes} minutes
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2" />
                  {contest.participantsCount} participants
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">
                  {contest.totalQuestions} Questions
                </span>
                
                {contest.status === 'scheduled' && !contest.isRegistered && (
                  <Button
                    onClick={() => registerForContest(contest.id)}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Register
                  </Button>
                )}
                
                {contest.status === 'scheduled' && contest.isRegistered && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled
                  >
                    Registered
                  </Button>
                )}
                
                {contest.status === 'ongoing' && contest.isRegistered && (
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Join Now
                  </Button>
                )}
                
                {contest.status === 'completed' && (
                  <Button
                    size="sm"
                    variant="outline"
                  >
                    View Results
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredContests.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No contests found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search terms' : 'Check back later for new contests'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ContestsPage;