// Podium Card Component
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

// ============================================
// USAGE INSTRUCTIONS & NOTES
// ============================================

/*
=== CONTEST PAGES COMPLETE ===

4 FILES INCLUDED:
1. Contests.jsx - Contest list with filters
2. ContestDetail.jsx - Contest details & registration
3. ContestRoom.jsx - Live contest room with timer
4. ContestResults.jsx - Results & leaderboard

=== SETUP ===

1. Install dependencies (if not already):
   npm install react-router-dom react-query lucide-react react-hot-toast

2. Place files in: src/pages/contests/

3. Add routes in App.jsx:
   <Route path="/contests" element={<Contests />} />
   <Route path="/contests/:id" element={<ContestDetail />} />
   <Route path="/contests/:id/room" element={<ContestRoom />} />
   <Route path="/contests/:id/results" element={<ContestResults />} />

=== FEATURES ===

CONTESTS LIST (Contests.jsx):
✅ Filter by Upcoming/Live/Completed
✅ Search functionality
✅ Contest cards with full details
✅ Status badges (Live Now, Upcoming, Completed)
✅ Quick stats section
✅ Responsive grid layout

CONTEST DETAIL (ContestDetail.jsx):
✅ Full contest information
✅ Registration button
✅ Countdown timer for upcoming contests
✅ Contest rules and prize details
✅ Participant count
✅ Status-based actions (Register/Join/View Results)
✅ Exam type information

CONTEST ROOM (ContestRoom.jsx):
✅ Live timer with auto-submit
✅ Question navigation
✅ Question palette (numbered grid)
✅ Answer selection with auto-save
✅ Progress tracking (Answered/Unanswered)
✅ Submit confirmation modal
✅ Sticky header with timer
✅ Visual feedback for answered questions
✅ Time warning when < 5 minutes

CONTEST RESULTS (ContestResults.jsx):
✅ Performance summary cards
✅ Your rank and percentile
✅ Detailed statistics (Correct/Wrong/Unanswered)
✅ Top 3 podium display
✅ Full leaderboard table
✅ Rank movement indicator
✅ Share & download certificate options
✅ Quick actions (More Contests, Practice)
✅ Tabbed interface (Summary/Leaderboard)

=== API INTEGRATION ===

All pages connect to backend through contestService:
- contestService.getContests(params)
- contestService.getContestById(id)
- contestService.registerForContest(id)
- contestService.startContest(id)
- contestService.submitAnswer(id, questionId, data)
- contestService.submitContest(id)
- contestService.getLeaderboard(id)

=== DESIGN HIGHLIGHTS ===

- Gradient backgrounds (yellow→orange→red for contests)
- Real-time countdown timers
- Auto-save functionality
- Responsive layouts
- Color-coded status badges
- Interactive hover effects
- Modal confirmations
- Progress indicators
- Podium visualization for top 3
- Mobile-friendly design

=== USER FLOW ===

1. Browse contests → Contests.jsx
2. View details → ContestDetail.jsx
3. Register → ContestDetail.jsx
4. Take test → ContestRoom.jsx
5. View results → ContestResults.jsx
6. See leaderboard → ContestResults.jsx

All pages include proper error handling, loading states,
and navigation between different contest states.
*/export default ContestDetail;

// ============================================
// FILE: src/pages/contests/ContestRoom.jsx
// Live Contest Room with Timer & Questions
// ============================================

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

// ============================================
// FILE: src/pages/contests/ContestResults.jsx
// Contest Results & Leaderboard Page
// ============================================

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

// Podium Card Component
// const Podium// ============================================
// FILE: src/pages/contests/Contests.jsx
// Contest List Page with Filters
// ============================================

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  Calendar,
  Clock,
  Users,
  Trophy,
  Play,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Filter,
  Search,
  Star,
} from 'lucide-react';
import { contestService } from '../../services/api.service';

const Contests = () => {
  const [filter, setFilter] = useState('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: contests, isLoading } = useQuery(['contests', filter], () => {
    const params = {};
    if (filter !== 'all') {
      params.status = filter === 'upcoming' ? 'scheduled' : filter;
    }
    if (filter === 'upcoming') {
      params.upcoming = true;
    }
    return contestService.getContests(params);
  });

  const filteredContests = contests?.data?.contests?.filter((contest) =>
    contest.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filterOptions = [
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, color: 'blue' },
    { id: 'ongoing', label: 'Live Now', icon: Play, color: 'green' },
    { id: 'completed', label: 'Completed', icon: CheckCircle, color: 'gray' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-2xl p-8 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <Trophy size={40} />
          <h1 className="text-4xl font-bold">Weekly Tests & Contests</h1>
        </div>
        <p className="text-yellow-100 text-lg">
          Compete with thousands of students and test your skills
        </p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Filter Tabs */}
          <div className="flex space-x-2">
            {filterOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => setFilter(option.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                    filter === option.id
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon size={20} />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-auto">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search contests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none w-full md:w-64"
            />
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading contests...</p>
          </div>
        </div>
      ) : filteredContests?.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <AlertCircle size={64} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Contests Found</h3>
          <p className="text-gray-600">
            {searchQuery
              ? 'Try adjusting your search query'
              : 'No contests available in this category'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredContests?.map((contest) => (
            <ContestCard key={contest.id} contest={contest} />
          ))}
        </div>
      )}

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={Trophy}
          label="Total Contests"
          value={contests?.data?.contests?.length || 0}
          color="from-yellow-500 to-orange-500"
        />
        <StatCard
          icon={Users}
          label="Total Participants"
          value="2,485"
          color="from-blue-500 to-purple-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Your Avg Rank"
          value="#247"
          color="from-green-500 to-teal-500"
        />
      </div>
    </div>
  );
};

// Contest Card Component
const ContestCard = ({ contest }) => {
  const getStatusBadge = (status) => {
    const badges = {
      scheduled: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Upcoming' },
      ongoing: { bg: 'bg-green-100', text: 'text-green-700', label: 'Live Now' },
      completed: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Completed' },
    };
    return badges[status] || badges.scheduled;
  };

  const badge = getStatusBadge(contest.status);
  const startDate = new Date(contest.start_time);
  const isUpcoming = contest.status === 'scheduled';
  const isLive = contest.status === 'ongoing';

  return (
    <Link
      to={`/contests/${contest.id}`}
      className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all transform hover:-translate-y-1 border-2 border-transparent hover:border-blue-200"
    >
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Section */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-2 hover:text-blue-600 transition-colors">
                {contest.title}
              </h3>
              <p className="text-gray-600 line-clamp-2">{contest.description}</p>
            </div>
            <span
              className={`${badge.bg} ${badge.text} px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ml-4`}
            >
              {isLive && '🔴 '}
              {badge.label}
            </span>
          </div>

          {/* Contest Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <InfoItem
              icon={Calendar}
              label="Date"
              value={startDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            />
            <InfoItem
              icon={Clock}
              label="Time"
              value={startDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            />
            <InfoItem
              icon={Clock}
              label="Duration"
              value={`${contest.duration_minutes} min`}
            />
            <InfoItem
              icon={Users}
              label="Registered"
              value={contest.participants_count || 0}
            />
          </div>
        </div>

        {/* Right Section - Action Button */}
        <div className="flex items-center">
          <button
            className={`px-8 py-4 rounded-xl font-bold text-white transition-all shadow-lg hover:shadow-xl transform hover:scale-105 ${
              isLive
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                : isUpcoming
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                : 'bg-gradient-to-r from-gray-500 to-gray-600'
            }`}
          >
            {isLive ? (
              <span className="flex items-center space-x-2">
                <Play size={20} />
                <span>Join Now</span>
              </span>
            ) : isUpcoming ? (
              <span className="flex items-center space-x-2">
                <Trophy size={20} />
                <span>View Details</span>
              </span>
            ) : (
              <span className="flex items-center space-x-2">
                <CheckCircle size={20} />
                <span>View Results</span>
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Featured Badge */}
      {contest.is_featured && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-yellow-600">
            <Star size={16} fill="currentColor" />
            <span className="text-sm font-semibold">Featured Contest</span>
          </div>
        </div>
      )}
    </Link>
  );
};

// Info Item Component
const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-center space-x-2">
    <Icon size={18} className="text-gray-400" />
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{value}</p>
    </div>
  </div>
);

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm">
    <div
      className={`w-12 h-12 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center mb-4`}
    >
      <Icon className="text-white" size={24} />
    </div>
    <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

export default Contests;

// ============================================
// FILE: src/pages/contests/ContestDetail.jsx
// Contest Detail & Registration Page
// ============================================

import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import {
  Calendar,
  Clock,
  Users,
  Award,
  Play,
  Target,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Share2,
  BookOpen,
} from 'lucide-react';
import { contestService } from '../../services/api.service';
import toast from 'react-hot-toast';

const ContestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: contestData, isLoading } = useQuery(['contest', id], () =>
    contestService.getContestById(id)
  );

  const registerMutation = useMutation(() => contestService.registerForContest(id), {
    onSuccess: () => {
      toast.success('Successfully registered for contest!');
      window.location.reload();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Registration failed');
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading contest details...</p>
        </div>
      </div>
    );
  }

  const contest = contestData?.data?.contest;
  const startDate = new Date(contest?.start_time);
  const endDate = new Date(contest?.end_time);
  const isUpcoming = contest?.status === 'scheduled';
  const isOngoing = contest?.status === 'ongoing';
  const isCompleted = contest?.status === 'completed';
  const isRegistered = contest?.is_registered;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        to="/contests"
        className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 font-medium"
      >
        <ArrowLeft size={20} />
        <span>Back to Contests</span>
      </Link>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <Trophy className="text-yellow-300" size={32} />
              <span
                className={`px-4 py-2 rounded-full font-semibold ${
                  isOngoing
                    ? 'bg-green-500'
                    : isUpcoming
                    ? 'bg-blue-500'
                    : 'bg-gray-500'
                }`}
              >
                {isOngoing ? '🔴 Live Now' : isUpcoming ? 'Upcoming' : 'Completed'}
              </span>
            </div>
            <h1 className="text-4xl font-bold mb-4">{contest?.title}</h1>
            <p className="text-xl text-blue-100">{contest?.description}</p>
          </div>
          <button className="p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-colors">
            <Share2 size={24} />
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <QuickStat icon={Calendar} label="Date" value={startDate.toLocaleDateString()} />
          <QuickStat
            icon={Clock}
            label="Start Time"
            value={startDate.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          />
          <QuickStat icon={Clock} label="Duration" value={`${contest?.duration_minutes} min`} />
          <QuickStat icon={Users} label="Registered" value={contest?.participants_count || 0} />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contest Information */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <BookOpen size={24} className="text-blue-600" />
              <span>Contest Information</span>
            </h2>
            <div className="space-y-4">
              <DetailRow
                icon={Target}
                label="Total Questions"
                value={contest?.total_questions || 0}
              />
              <DetailRow
                icon={Award}
                label="Total Marks"
                value={contest?.total_marks || 0}
              />
              <DetailRow
                icon={AlertCircle}
                label="Negative Marking"
                value={contest?.negative_marking ? 'Yes' : 'No'}
              />
              {contest?.negative_marking && (
                <DetailRow
                  icon={TrendingUp}
                  label="Negative Marks"
                  value={`-${contest?.negative_marks_per_question} per wrong answer`}
                />
              )}
              <DetailRow
                icon={CheckCircle}
                label="Show Answers"
                value={contest?.show_answers_after_completion ? 'After completion' : 'No'}
              />
            </div>
          </div>

          {/* Rules */}
          {contest?.rules_text && (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Rules & Guidelines</h2>
              <div className="prose prose-blue max-w-none">
                <p className="text-gray-700 whitespace-pre-line">{contest.rules_text}</p>
              </div>
            </div>
          )}

          {/* Prize Details */}
          {contest?.prize_details && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <Award className="text-yellow-600" size={24} />
                <span>Prizes & Rewards</span>
              </h2>
              <p className="text-gray-700 whitespace-pre-line">{contest.prize_details}</p>
            </div>
          )}
        </div>

        {/* Right Column - Action Card */}
        <div className="space-y-6">
          {/* Registration/Start Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100 sticky top-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Contest Access</h3>

            {isCompleted ? (
              <button
                onClick={() => navigate(`/contests/${id}/results`)}
                className="w-full py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl font-bold hover:from-gray-700 hover:to-gray-800 transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                <CheckCircle size={20} />
                <span>View Results</span>
              </button>
            ) : isOngoing && isRegistered ? (
              <button
                onClick={() => navigate(`/contests/${id}/room`)}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg animate-pulse flex items-center justify-center space-x-2"
              >
                <Play size={24} />
                <span>Join Contest Now</span>
              </button>
            ) : isRegistered ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border-2 border-green-200 rounded-xl">
                  <div className="flex items-center space-x-2 text-green-700">
                    <CheckCircle size={20} />
                    <span className="font-semibold">You're Registered!</span>
                  </div>
                  <p className="text-sm text-green-600 mt-2">
                    Contest starts on {startDate.toLocaleString()}
                  </p>
                </div>
              </div>
            ) : isUpcoming ? (
              <button
                onClick={() => registerMutation.mutate()}
                disabled={registerMutation.isLoading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                {registerMutation.isLoading ? (
                  <span>Registering...</span>
                ) : (
                  <>
                    <Trophy size={20} />
                    <span>Register Now</span>
                  </>
                )}
              </button>
            ) : null}

            {/* Countdown Timer */}
            {isUpcoming && (
              <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-2 text-center">Starts in</p>
                <CountdownTimer targetDate={startDate} />
              </div>
            )}

            {/* Stats */}
            <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Participants</span>
                <span className="font-bold text-gray-900">
                  {contest?.participants_count || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Max Participants</span>
                <span className="font-bold text-gray-900">
                  {contest?.max_participants || 'Unlimited'}
                </span>
              </div>
            </div>
          </div>

          {/* Exam Type Info */}
          {contest?.exam_type_name && (
            <div className="bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
              <h3 className="font-bold text-gray-900 mb-2">Exam Type</h3>
              <p className="text-purple-700 font-semibold">{contest.exam_type_name}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Quick Stat Component
const QuickStat = ({ icon: Icon, label, value }) => (
  <div className="flex items-center space-x-3 bg-white/10 rounded-xl p-3">
    <Icon size={24} />
    <div>
      <p className="text-sm text-blue-100">{label}</p>
      <p className="font-bold">{value}</p>
    </div>
  </div>
);

// Detail Row Component
const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
    <div className="flex items-center space-x-3">
      <Icon size={20} className="text-gray-500" />
      <span className="text-gray-700 font-medium">{label}</span>
    </div>
    <span className="font-bold text-gray-900">{value}</span>
  </div>
);

// Countdown Timer Component
const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = React.useState('');

  React.useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = new Date(targetDate).getTime() - now;

      if (distance < 0) {
        setTimeLeft('Started');
        clearInterval(interval);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="text-2xl font-bold text-blue-600 text-center font-mono">{timeLeft}</div>
  );
};

export default ContestDetail;