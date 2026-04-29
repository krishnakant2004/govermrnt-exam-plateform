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