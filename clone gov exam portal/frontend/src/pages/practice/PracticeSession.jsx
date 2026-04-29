import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'react-query';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertCircle,
  Flag,
  BookOpen,
  Target,
  TrendingUp,
} from 'lucide-react';
import { practiceService } from '../../services/api.service';
import toast from 'react-hot-toast';

const PracticeSession = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { subjectId, topicId, difficulty } = location.state || {};

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [sessionData, setSessionData] = useState(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    wrong: 0,
    skipped: 0,
  });

  // Start practice session
  const { data: session, isLoading } = useQuery(
    ['practiceSession', subjectId, topicId, difficulty],
    () =>
      practiceService.startPractice({
        subjectId,
        topicId,
        difficulty,
        practiceMode: 'topic_wise',
        limit: 20,
      }),
    {
      onSuccess: (data) => {
        setSessionData(data.data);
        setQuestionStartTime(Date.now());
      },
      onError: (error) => {
        toast.error('Failed to start practice session');
        navigate('/practice');
      },
    }
  );

  // Submit answer mutation
  const submitAnswerMutation = useMutation(
    (data) => practiceService.submitAnswer(sessionData?.session?.id, data),
    {
      onSuccess: (response, variables) => {
        setShowExplanation(true);
        const isCorrect = response.data.isCorrect;
        
        // Update stats
        setSessionStats((prev) => ({
          ...prev,
          correct: prev.correct + (isCorrect ? 1 : 0),
          wrong: prev.wrong + (isCorrect ? 0 : 1),
        }));

        // Mark as answered
        setAnsweredQuestions((prev) => ({
          ...prev,
          [currentQuestion.id]: {
            answer: variables.answer,
            isCorrect,
          },
        }));

        if (isCorrect) {
          toast.success('Correct! 🎉');
        } else {
          toast.error('Incorrect');
        }
      },
    }
  );

  // End session mutation
  const endSessionMutation = useMutation(
    () => practiceService.endSession(sessionData?.session?.id),
    {
      onSuccess: (response) => {
        toast.success('Practice session completed!');
        navigate('/practice', {
          state: { results: response.data.stats },
        });
      },
    }
  );

  // Timer for total session time
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - questionStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [questionStartTime]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Loading practice session...</p>
      </div>
    );
  }

  // No questions available
  if (!sessionData?.questions?.length) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <AlertCircle size={64} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Questions Available</h2>
        <p className="text-gray-600 mb-6">There are no questions available for this topic</p>
        <button
          onClick={() => navigate('/practice')}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
        >
          Go Back
        </button>
      </div>
    );
  }

  const currentQuestion = sessionData.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === sessionData.questions.length - 1;
  const progress = ((currentQuestionIndex + 1) / sessionData.questions.length) * 100;

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer');
      return;
    }

    const timeForQuestion = Math.floor((Date.now() - questionStartTime) / 1000);
    submitAnswerMutation.mutate({
      questionId: currentQuestion.id,
      answer: selectedAnswer,
      timeSpent: timeForQuestion,
    });
  };

  const handleNext = () => {
    if (isLastQuestion) {
      // End session
      endSessionMutation.mutate();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setQuestionStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setQuestionStartTime(Date.now());
    }
  };

  const handleSkip = () => {
    setSessionStats((prev) => ({ ...prev, skipped: prev.skipped + 1 }));
    handleNext();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Progress Bar */}
        <div className="h-2 bg-gray-200">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/practice')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft size={24} className="text-gray-600" />
              </button>
              <div>
                <p className="text-sm text-gray-500 font-medium">Practice Session</p>
                <p className="text-lg font-bold text-gray-900">
                  Question {currentQuestionIndex + 1} of {sessionData.questions.length}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              {/* Stats */}
              <div className="hidden md:flex items-center space-x-4 px-4 py-2 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-1">
                  <CheckCircle size={18} className="text-green-500" />
                  <span className="font-semibold text-green-600">{sessionStats.correct}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <XCircle size={18} className="text-red-500" />
                  <span className="font-semibold text-red-600">{sessionStats.wrong}</span>
                </div>
              </div>

              {/* Timer */}
              <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-lg">
                <Clock size={20} className="text-blue-600" />
                <span className="font-bold text-blue-600 text-lg">{formatTime(timeSpent)}</span>
              </div>
            </div>
          </div>

          {/* Question Number Pills */}
          <div className="flex flex-wrap gap-2">
            {sessionData.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentQuestionIndex(index);
                  setSelectedAnswer(null);
                  setShowExplanation(false);
                }}
                className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                  index === currentQuestionIndex
                    ? 'bg-blue-600 text-white shadow-md scale-110'
                    : answeredQuestions[sessionData.questions[index].id]
                    ? answeredQuestions[sessionData.questions[index].id].isCorrect
                      ? 'bg-green-100 text-green-600'
                      : 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        {/* Question Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Target className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Difficulty</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                currentQuestion.difficulty === 'easy'
                  ? 'bg-green-100 text-green-700'
                  : currentQuestion.difficulty === 'medium'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {currentQuestion.difficulty?.toUpperCase()}
              </span>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-gray-500">Time Limit</p>
            <p className="text-lg font-semibold text-gray-900">
              {currentQuestion.time_limit_seconds || 60}s
            </p>
          </div>
        </div>

        {/* Question Text */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 leading-relaxed mb-4">
            {currentQuestion.question_text}
          </h2>
          {currentQuestion.question_image_url && (
            <img
              src={currentQuestion.question_image_url}
              alt="Question"
              className="max-w-full h-auto rounded-lg border border-gray-200 shadow-sm"
            />
          )}
        </div>

        {/* Options */}
        <div className="space-y-3">
          {['A', 'B', 'C', 'D', 'E']
            .filter((opt) => currentQuestion[`option_${opt.toLowerCase()}`])
            .map((option) => {
              const isSelected = selectedAnswer === option;
              const isCorrectAnswer = showExplanation && 
                submitAnswerMutation.data?.data?.correctAnswer === option;
              const isWrongAnswer = showExplanation && 
                isSelected && 
                submitAnswerMutation.data?.data?.correctAnswer !== option;

              return (
                <button
                  key={option}
                  onClick={() => !showExplanation && setSelectedAnswer(option)}
                  disabled={showExplanation}
                  className={`w-full p-5 rounded-xl border-2 text-left transition-all transform ${
                    showExplanation
                      ? isCorrectAnswer
                        ? 'border-green-500 bg-green-50 shadow-lg'
                        : isWrongAnswer
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 bg-gray-50'
                      : isSelected
                      ? 'border-blue-500 bg-blue-50 shadow-md scale-105'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50 hover:shadow'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                          showExplanation
                            ? isCorrectAnswer
                              ? 'bg-green-500 text-white'
                              : isWrongAnswer
                              ? 'bg-red-500 text-white'
                              : 'bg-gray-200 text-gray-600'
                            : isSelected
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {option}
                      </div>
                      <span className="flex-1 font-medium text-gray-900">
                        {currentQuestion[`option_${option.toLowerCase()}`]}
                      </span>
                    </div>
                    {showExplanation && isCorrectAnswer && (
                      <CheckCircle className="text-green-500 flex-shrink-0" size={28} />
                    )}
                    {showExplanation && isWrongAnswer && (
                      <XCircle className="text-red-500 flex-shrink-0" size={28} />
                    )}
                  </div>
                </button>
              );
            })}
        </div>

        {/* Explanation */}
        {showExplanation && submitAnswerMutation.data?.data?.explanation && (
          <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl">
            <div className="flex items-start space-x-3">
              <BookOpen className="text-blue-600 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-bold text-blue-900 mb-2 text-lg">Explanation</h3>
                <p className="text-blue-800 leading-relaxed">
                  {submitAnswerMutation.data.data.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between mt-8 gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="flex items-center space-x-2 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
          >
            <ChevronLeft size={20} />
            <span>Previous</span>
          </button>

          <div className="flex gap-3">
            {!showExplanation && (
              <button
                onClick={handleSkip}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all"
              >
                Skip
              </button>
            )}

            {!showExplanation ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer || submitAnswerMutation.isLoading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg transition-all"
              >
                {submitAnswerMutation.isLoading ? 'Submitting...' : 'Submit Answer'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={endSessionMutation.isLoading}
                className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:from-green-700 hover:to-blue-700 font-semibold shadow-lg transition-all"
              >
                <span>{isLastQuestion ? 'Finish Session' : 'Next Question'}</span>
                {isLastQuestion ? <Flag size={20} /> : <ChevronRight size={20} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Session Stats Card */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
        <h3 className="text-lg font-bold mb-4">Session Progress</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle size={32} />
            </div>
            <p className="text-3xl font-bold">{sessionStats.correct}</p>
            <p className="text-sm text-purple-100">Correct</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <XCircle size={32} />
            </div>
            <p className="text-3xl font-bold">{sessionStats.wrong}</p>
            <p className="text-sm text-purple-100">Wrong</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <AlertCircle size={32} />
            </div>
            <p className="text-3xl font-bold">{sessionStats.skipped}</p>
            <p className="text-sm text-purple-100">Skipped</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="flex justify-between items-center">
            <span className="text-sm">Accuracy</span>
            <span className="text-xl font-bold">
              {sessionStats.correct + sessionStats.wrong > 0
                ? Math.round((sessionStats.correct / (sessionStats.correct + sessionStats.wrong)) * 100)
                : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="font-bold text-gray-900 mb-4">Quick Navigation</h3>
        <div className="flex flex-wrap gap-2">
          {sessionData.questions.map((q, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentQuestionIndex(index);
                setSelectedAnswer(null);
                setShowExplanation(false);
                setQuestionStartTime(Date.now());
              }}
              className={`w-12 h-12 rounded-lg font-semibold transition-all ${
                index === currentQuestionIndex
                  ? 'bg-blue-600 text-white shadow-lg scale-110'
                  : answeredQuestions[q.id]
                  ? answeredQuestions[q.id].isCorrect
                    ? 'bg-green-500 text-white'
                    : 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-200 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-600"></div>
            <span className="text-gray-600">Current</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500"></div>
            <span className="text-gray-600">Correct</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500"></div>
            <span className="text-gray-600">Wrong</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-100"></div>
            <span className="text-gray-600">Unanswered</span>
          </div>
        </div>
      </div>

      {/* End Session Button */}
      <div className="flex justify-center">
        <button
          onClick={() => {
            if (confirm('Are you sure you want to end this practice session?')) {
              endSessionMutation.mutate();
            }
          }}
          className="px-8 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold shadow-lg transition-all flex items-center space-x-2"
        >
          <Flag size={20} />
          <span>End Session Now</span>
        </button>
      </div>
    </div>
  );
};

export default PracticeSession;
