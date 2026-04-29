import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Target, Clock, Calendar, Award } from 'lucide-react';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface SubjectPerformance {
  subjectName: string;
  subjectCode: string;
  totalQuestionsAttempted: number;
  correctAnswers: number;
  accuracyPercentage: number;
  lastPracticedAt: string;
}

interface ProgressTrend {
  date: string;
  questionsAttempted: number;
  correctAnswers: number;
  accuracyPercentage: number;
  studyTimeMinutes: number;
  pointsEarned: number;
}

interface ContestHistory {
  title: string;
  contestType: string;
  totalScore: number;
  rank: number;
  percentile: number;
  correctAnswers: number;
  wrongAnswers: number;
  timeTakenMinutes: number;
  submittedAt: string;
}

const AnalyticsPage: React.FC = () => {
  const [subjectPerformance, setSubjectPerformance] = useState<SubjectPerformance[]>([]);
  const [progressTrends, setProgressTrends] = useState<ProgressTrend[]>([]);
  const [contestHistory, setContestHistory] = useState<ContestHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('subjects');
  const { addNotification } = useNotification();

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const [subjectRes, trendsRes, contestRes] = await Promise.all([
        api.get('/analytics/subject-performance'),
        api.get('/analytics/progress-trends?days=30'),
        api.get('/analytics/contest-history?limit=10')
      ]);

      setSubjectPerformance(subjectRes.data.subjectPerformance || []);
      setProgressTrends(trendsRes.data.trends || []);
      setContestHistory(contestRes.data.contests || []);
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to fetch analytics data'
      });
    } finally {
      setLoading(false);
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 80) return 'text-green-600 bg-green-100';
    if (accuracy >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getStrengthLevel = (accuracy: number) => {
    if (accuracy >= 90) return 'Expert';
    if (accuracy >= 80) return 'Strong';
    if (accuracy >= 60) return 'Moderate';
    return 'Needs Work';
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
          <h1 className="text-3xl font-bold text-gray-900">Performance Analytics</h1>
          <p className="text-gray-600 mt-1">Track your progress and identify areas for improvement</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'subjects', label: 'Subject Performance', icon: BarChart3 },
            { id: 'trends', label: 'Progress Trends', icon: TrendingUp },
            { id: 'contests', label: 'Contest History', icon: Award }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Subject Performance Tab */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Subject-wise Performance</h2>
              
              {subjectPerformance.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No practice data available yet</p>
                  <p className="text-sm">Start practicing to see your performance analytics</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {subjectPerformance.map((subject, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{subject.subjectName}</h3>
                          <p className="text-sm text-gray-600">
                            {subject.totalQuestionsAttempted} questions attempted
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getAccuracyColor(subject.accuracyPercentage)}`}>
                            {subject.accuracyPercentage.toFixed(1)}% Accuracy
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {getStrengthLevel(subject.accuracyPercentage)}
                          </p>
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                        <div 
                          className={`h-3 rounded-full transition-all duration-500 ${
                            subject.accuracyPercentage >= 80 ? 'bg-green-500' :
                            subject.accuracyPercentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${subject.accuracyPercentage}%` }}
                        ></div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Correct:</span>
                          <span className="ml-2 font-semibold text-green-600">{subject.correctAnswers}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Wrong:</span>
                          <span className="ml-2 font-semibold text-red-600">
                            {subject.totalQuestionsAttempted - subject.correctAnswers}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Last Practiced:</span>
                          <span className="ml-2 font-semibold text-gray-900">
                            {subject.lastPracticedAt ? new Date(subject.lastPracticedAt).toLocaleDateString() : 'Never'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Progress Trends Tab */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {progressTrends.length > 0 && (
              <>
                <Card>
                  <div className="p-6">
                    <div className="flex items-center">
                      <Target className="w-8 h-8 text-blue-600 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Avg. Accuracy</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {(progressTrends.reduce((sum, day) => sum + day.accuracyPercentage, 0) / progressTrends.length).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
                
                <Card>
                  <div className="p-6">
                    <div className="flex items-center">
                      <BarChart3 className="w-8 h-8 text-green-600 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Questions</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {progressTrends.reduce((sum, day) => sum + day.questionsAttempted, 0)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
                
                <Card>
                  <div className="p-6">
                    <div className="flex items-center">
                      <Clock className="w-8 h-8 text-purple-600 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Study Hours</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {(progressTrends.reduce((sum, day) => sum + day.studyTimeMinutes, 0) / 60).toFixed(1)}h
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
                
                <Card>
                  <div className="p-6">
                    <div className="flex items-center">
                      <Award className="w-8 h-8 text-yellow-600 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Points Earned</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {progressTrends.reduce((sum, day) => sum + day.pointsEarned, 0)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>

          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">30-Day Progress Trend</h2>
              
              {progressTrends.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No progress data available</p>
                  <p className="text-sm">Practice regularly to see your progress trends</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {progressTrends.slice(-7).map((day, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {new Date(day.date).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-600">
                            {day.questionsAttempted} questions • {Math.round(day.studyTimeMinutes)} min
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className={`text-lg font-semibold ${getAccuracyColor(day.accuracyPercentage).split(' ')[0]}`}>
                          {day.accuracyPercentage.toFixed(1)}%
                        </p>
                        <p className="text-sm text-gray-600">
                          +{day.pointsEarned} points
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Contest History Tab */}
      {activeTab === 'contests' && (
        <div className="space-y-6">
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Contest Performance</h2>
              
              {contestHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No contest history available</p>
                  <p className="text-sm">Participate in contests to see your performance</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {contestHistory.map((contest, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{contest.title}</h3>
                          <p className="text-sm text-gray-600 capitalize">
                            {contest.contestType.replace('_', ' ')} • {new Date(contest.submittedAt).toLocaleDateString()}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">#{contest.rank}</div>
                          <p className="text-sm text-gray-600">{contest.percentile}th percentile</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <p className="font-semibold text-blue-600">{contest.totalScore}</p>
                          <p className="text-gray-600">Score</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <p className="font-semibold text-green-600">{contest.correctAnswers}</p>
                          <p className="text-gray-600">Correct</p>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-lg">
                          <p className="font-semibold text-red-600">{contest.wrongAnswers}</p>
                          <p className="text-gray-600">Wrong</p>
                        </div>
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                          <p className="font-semibold text-gray-600">{contest.timeTakenMinutes}m</p>
                          <p className="text-gray-600">Time</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;