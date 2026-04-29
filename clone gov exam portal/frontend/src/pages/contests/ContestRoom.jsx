import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'react-query';
import {
  Clock,
  Flag,
  AlertTriangle,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { contestService } from '../../services/api.service';
import toast from 'react-hot-toast';

const ContestRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const { data: session, isLoading } = useQuery(
    ['contestSession', id],
    () => contestService.startContest(id),
    {
      onSuccess: (data) => {
        const duration = data.data.duration * 60;
        setTimeLeft(duration);
      },
      onError: () => {
        toast.error('Failed to start contest');
        navigate(`/contests/${id}`);
      },
    }
  );

  const submitAnswerMutation = useMutation(
    ({ questionId, answer }) =>
      contestService.submitAnswer(id, questionId, { answer, timeSpent: 60 }),
    {
      onSuccess: () => {
        toast.success('Answer saved');
      },
    }
  );

  const submitContestMutation = useMutation(() => contestService.submitContest(id), {
    onSuccess: () => {
      toast.success('Contest submitted successfully!');
      navigate(`/contests/${id}/results`);
    },
    onError: () => {
      toast.error('Failed to submit contest');
    },
  });

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          submitContestMutation.mutate();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Auto-save answer
  const handleAnswer = (answer) => {
    const question = session?.data?.questions[currentIndex];
    setAnswers({ ...answers, [question.id]: answer });
    submitAnswerMutation.mutate({ questionId: question.id, answer });
  };

  const handleSubmit = () => {
    setShowSubmitModal(true);
  };

  const confirmSubmit = () => {
    submitContestMutation.mutate();
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Starting contest...</p>
        </div>
      </div>
    );
  }

  const question = session?.data?.questions?.[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = session?.data?.questions?.length || 0;
  const unansweredCount = totalQuestions - answeredCount;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Fixed Header */}
      <div className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Left - Question Info */}
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className="text-gray-600">Question </span>
                <span className="font-bold text-gray-900">
                  {currentIndex + 1} / {totalQuestions}
                </span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle2 size={16} className="text-green-500" />
                <span className="text-gray-600">{answeredCount} Answered</span>
                <span className="text-gray-400">•</span>
                <Circle size={16} className="text-gray-400" />
                <span className="text-gray-600">{unansweredCount} Unanswered</span>
              </div>
            </div>

            {/* Right - Timer & Submit */}
            <div className="flex items-center space-x-4">
              <div
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  timeLeft < 300 ? 'bg-red-100' : 'bg-blue-50'
                }`}
              >
                <Clock
                  size={20}
                  className={timeLeft < 300 ? 'text-red-600' : 'text-blue-600'}
                />
                <span
                  className={`font-bold text-lg ${
                    timeLeft < 300 ? 'text-red-600' : 'text-blue-600'
                  }`}
                >
                  {formatTime(timeLeft)}
                </span>
              </div>
              <button
                onClick={handleSubmit}
                className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
              >
                <Flag size={18} />
                <span>Submit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3 space-y-6">
            {/* Question Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-500">
                    Question {currentIndex + 1}
                  </h3>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                    {question?.marks || 1} Mark{question?.marks > 1 ? 's' : ''}
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 leading-relaxed">
                  {question?.question_text}
                </h2>
                {question?.question_image_url && (
                  <img
                    src={question.question_image_url}
                    alt="Question"
                    className="mt-4 max-w-full rounded-lg"
                  />
                )}
              </div>

              {/* Options */}
              <div className="space-y-3">
                {['A', 'B', 'C', 'D', 'E']
                  .filter((opt) => question?.[`option_${opt.toLowerCase()}`])
                  .map((option) => {
                    const isSelected = answers[question.id] === option;
                    return (
                      <button
                        key={option}
                        onClick={() => handleAnswer(option)}
                        className={`w-full p-5 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            {option}
                          </div>
                          <span className="flex-1 font-medium text-gray-900">
                            {question[`option_${option.toLowerCase()}`]}
                          </span>
                          {isSelected && <CheckCircle2 className="text-blue-600" size={24} />}
                        </div>
                      </button>
                    );
                  })}
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className="flex items-center space-x-2 px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  <ChevronLeft size={20} />
                  <span>Previous</span>
                </button>
                <button
                  onClick={() =>
                    setCurrentIndex(Math.min(totalQuestions - 1, currentIndex + 1))
                  }
                  disabled={currentIndex === totalQuestions - 1}
                  className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  <span>Next</span>
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar - Question Palette */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Question Palette</h3>
              <div className="grid grid-cols-5 gap-2">
                {session?.data?.questions?.map((q, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`aspect-square rounded-lg font-semibold text-sm transition-all ${
                      index === currentIndex
                        ? 'bg-blue-600 text-white shadow-lg scale-110'
                        : answers[q.id]
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-green-500"></div>
                    <span className="text-gray-600">Answered</span>
                  </div>
                  <span className="font-bold">{answeredCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-gray-300"></div>
                    <span className="text-gray-600">Not Answered</span>
                  </div>
                  <span className="font-bold">{unansweredCount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <AlertTriangle className="mx-auto text-yellow-500 mb-4" size={64} />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Submit Contest?</h2>
              <p className="text-gray-600">
                You have answered {answeredCount} out of {totalQuestions} questions.
              </p>
              {unansweredCount > 0 && (
                <p className="text-red-600 mt-2 font-semibold">
                  {unansweredCount} question{unansweredCount > 1 ? 's' : ''} unanswered!
                </p>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmSubmit}
                disabled={submitContestMutation.isLoading}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:opacity-50"
              >
                {submitContestMutation.isLoading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContestRoom;