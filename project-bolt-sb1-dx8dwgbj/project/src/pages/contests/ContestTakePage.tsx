import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, Flag, CheckCircle, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface Question {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC?: string;
  optionD?: string;
  optionE?: string;
  marks: number;
  negativeMarks: number;
}

interface ContestSession {
  id: string;
  title: string;
  durationMinutes: number;
  endTime: string;
  questions: Question[];
}

const ContestTakePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [contest, setContest] = useState<ContestSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { addNotification } = useNotification();

  useEffect(() => {
    if (location.state?.questions) {
      const contestData = location.state as ContestSession;
      setContest(contestData);
      setTimeRemaining(contestData.durationMinutes * 60);
      setLoading(false);
    } else {
      navigate(`/contests/${id}`);
    }
  }, [id, location.state, navigate]);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && contest) {
      handleSubmitContest();
    }
  }, [timeRemaining, contest]);

  const handleAnswerSelect = async (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    
    try {
      await api.post(`/contests/${id}/questions/${questionId}/submit`, {
        answer,
        timeSpent: 30 // Calculate actual time spent
      });
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const handleSubmitContest = async () => {
    if (submitting) return;
    
    setSubmitting(true);
    try {
      const response = await api.post(`/contests/${id}/submit`);
      
      addNotification({
        type: 'success',
        message: 'Contest submitted successfully!'
      });
      
      navigate(`/contests/${id}/results`, { 
        state: { results: response.data.results } 
      });
    } catch (error: any) {
      addNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to submit contest'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeRemaining > 300) return 'text-green-600';
    if (timeRemaining > 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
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

  const currentQuestion = contest.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / contest.questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">{contest.title}</h1>
              <span className="ml-4 text-sm text-gray-500">
                Question {currentQuestionIndex + 1} of {contest.questions.length}
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`text-2xl font-bold ${getTimeColor()}`}>
                <Clock className="w-5 h-5 inline mr-2" />
                {formatTime(timeRemaining)}
              </div>
              
              <Button
                onClick={handleSubmitContest}
                loading={submitting}
                variant="danger"
                size="sm"
              >
                Submit Contest
              </Button>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3">
            <Card>
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                      {currentQuestion.marks} Mark{currentQuestion.marks !== 1 ? 's' : ''}
                    </span>
                    {currentQuestion.negativeMarks > 0 && (
                      <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                        -{currentQuestion.negativeMarks} for wrong answer
                      </span>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // Toggle flag/bookmark
                    }}
                  >
                    <Flag className="w-4 h-4" />
                  </Button>
                </div>

                <div className="prose max-w-none mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {currentQuestion.questionText}
                  </h3>
                </div>

                <div className="space-y-3">
                  {['A', 'B', 'C', 'D', 'E'].map((option) => {
                    const optionText = currentQuestion[`option${option}` as keyof Question] as string;
                    if (!optionText) return null;

                    const isSelected = answers[currentQuestion.id] === option;

                    return (
                      <button
                        key={option}
                        onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                        className={`w-full p-4 text-left rounded-lg border transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 text-blue-900'
                            : 'border-gray-300 hover:border-gray-400 bg-white hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-center">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-4 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {option}
                          </span>
                          <span className="flex-1">{optionText}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-8">
                  <Button
                    onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                    disabled={currentQuestionIndex === 0}
                    variant="outline"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>
                  
                  <Button
                    onClick={() => setCurrentQuestionIndex(Math.min(contest.questions.length - 1, currentQuestionIndex + 1))}
                    disabled={currentQuestionIndex === contest.questions.length - 1}
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-1">
            <Card>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-4">Questions</h3>
                
                <div className="grid grid-cols-5 gap-2">
                  {contest.questions.map((question, index) => {
                    const isAnswered = answers[question.id];
                    const isCurrent = index === currentQuestionIndex;
                    
                    return (
                      <button
                        key={question.id}
                        onClick={() => setCurrentQuestionIndex(index)}
                        className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                          isCurrent
                            ? 'bg-blue-600 text-white'
                            : isAnswered
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
                
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-green-100 rounded mr-2"></div>
                    <span className="text-gray-600">Answered</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-gray-100 rounded mr-2"></div>
                    <span className="text-gray-600">Not Answered</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-blue-600 rounded mr-2"></div>
                    <span className="text-gray-600">Current</span>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>Answered: {Object.keys(answers).length}</div>
                    <div>Remaining: {contest.questions.length - Object.keys(answers).length}</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContestTakePage;