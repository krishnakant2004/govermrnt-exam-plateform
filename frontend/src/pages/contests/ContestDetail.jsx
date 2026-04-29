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