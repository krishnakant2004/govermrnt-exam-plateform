import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Target, 
  ChevronRight, 
  BookOpen, 
  TrendingUp,
  CheckCircle,
  Play,
  Zap,
  Brain
} from 'lucide-react';
import { subjectService } from '../../services/api.service';

const PracticeTopics = () => {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);

  const { data: subjects, isLoading: subjectsLoading } = useQuery(
    'subjects',
    subjectService.getSubjects
  );

  const { data: topics, isLoading: topicsLoading } = useQuery(
    ['topics', selectedSubject],
    () => subjectService.getTopics(selectedSubject),
    { enabled: !!selectedSubject }
  );

  const handleStartPractice = (subjectId, topicId = null, difficulty = null) => {
    navigate('/practice/session', {
      state: { 
        subjectId, 
        topicId,
        difficulty: difficulty || selectedDifficulty
      },
    });
  };

  const difficulties = [
    { id: 'easy', label: 'Easy', icon: '🟢', color: 'green' },
    { id: 'medium', label: 'Medium', icon: '🟡', color: 'yellow' },
    { id: 'hard', label: 'Hard', icon: '🔴', color: 'red' },
  ];

  if (subjectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <Target size={32} />
          <h1 className="text-3xl font-bold">Practice by Topic</h1>
        </div>
        <p className="text-blue-100 text-lg">
          Select a subject and topic to start your practice session
        </p>
      </div>

      {/* Quick Start Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickStartCard
          icon={Zap}
          title="Random Practice"
          description="Practice random questions from all subjects"
          color="from-yellow-500 to-orange-500"
          onClick={() => handleStartPractice(null, null, null)}
        />
        <QuickStartCard
          icon={Brain}
          title="Weak Topics"
          description="Focus on your weakest areas"
          color="from-red-500 to-pink-500"
          onClick={() => {/* Navigate to weak topics */}}
        />
        <QuickStartCard
          icon={TrendingUp}
          title="Daily Challenge"
          description="Complete today's challenge"
          color="from-green-500 to-teal-500"
          onClick={() => {/* Navigate to daily challenge */}}
        />
      </div>

      {/* Difficulty Selector */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Select Difficulty (Optional)</h2>
        <div className="grid grid-cols-3 gap-4">
          {difficulties.map((diff) => (
            <button
              key={diff.id}
              onClick={() => setSelectedDifficulty(selectedDifficulty === diff.id ? null : diff.id)}
              className={`p-4 rounded-xl border-2 transition-all ${
                selectedDifficulty === diff.id
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow'
              }`}
            >
              <div className="text-3xl mb-2">{diff.icon}</div>
              <p className="font-semibold text-gray-900">{diff.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subjects List */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-6">
            <BookOpen size={24} className="text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Subjects</h2>
          </div>
          <div className="space-y-3">
            {subjects?.data?.subjects?.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                isSelected={selectedSubject === subject.id}
                onClick={() => setSelectedSubject(subject.id)}
              />
            ))}
          </div>
        </div>

        {/* Topics List */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            {selectedSubject ? 'Topics' : 'Select a Subject First'}
          </h2>
          
          {!selectedSubject ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <Target size={64} className="mb-4 opacity-50" />
              <p className="text-center">Select a subject from the left to view topics</p>
            </div>
          ) : topicsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Practice All Topics Button */}
              <button
                onClick={() => handleStartPractice(selectedSubject)}
                className="w-full flex items-center justify-between p-5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 transition-all shadow-md hover:shadow-lg"
              >
                <div className="flex items-center space-x-3">
                  <Play size={24} />
                  <div className="text-left">
                    <p className="font-bold text-lg">Practice All Topics</p>
                    <p className="text-sm text-blue-100">
                      Random questions from all topics
                    </p>
                  </div>
                </div>
                <ChevronRight size={24} />
              </button>

              {/* Individual Topics */}
              {topics?.data?.topics?.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  subjectId={selectedSubject}
                  onStart={handleStartPractice}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Subject Card Component
const SubjectCard = ({ subject, isSelected, onClick }) => {
  const getSubjectIcon = (name) => {
    const icons = {
      'Quantitative Aptitude': '🔢',
      'Logical Reasoning': '🧩',
      'English Language': '📚',
      'General Knowledge': '🌍',
      'Computer Knowledge': '💻',
      'Current Affairs': '📰',
    };
    return icons[name] || '📖';
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${
        isSelected
          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg scale-105'
          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent hover:border-blue-200'
      }`}
    >
      <div className="flex items-center space-x-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${
            isSelected ? 'bg-white/20' : 'bg-white'
          }`}
        >
          {getSubjectIcon(subject.name)}
        </div>
        <div className="text-left">
          <p className={`font-semibold ${isSelected ? 'text-white' : 'text-gray-900'}`}>
            {subject.name}
          </p>
          <p className={`text-sm ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>
            {subject.questions_count || 0} questions • {subject.topics_count || 0} topics
          </p>
        </div>
      </div>
      <ChevronRight
        size={24}
        className={isSelected ? 'text-white' : 'text-gray-400'}
      />
    </button>
  );
};

// Topic Card Component
const TopicCard = ({ topic, subjectId, onStart }) => {
  const getStrengthColor = (accuracy) => {
    if (!accuracy) return 'text-gray-500';
    if (accuracy >= 80) return 'text-green-600';
    if (accuracy >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStrengthBg = (accuracy) => {
    if (!accuracy) return 'bg-gray-100';
    if (accuracy >= 80) return 'bg-green-50';
    if (accuracy >= 60) return 'bg-yellow-50';
    return 'bg-red-50';
  };

  return (
    <button
      onClick={() => onStart(subjectId, topic.id)}
      className="w-full p-4 rounded-xl bg-gray-50 hover:bg-gray-100 hover:shadow-md transition-all group border-2 border-transparent hover:border-blue-200"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 text-left">
          <div className="flex items-center space-x-2 mb-2">
            <p className="font-semibold text-gray-900">{topic.name}</p>
            {topic.total_questions_attempted > 0 && (
              <CheckCircle size={16} className="text-green-500" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-gray-600">
              📝 {topic.questions_count || 0} questions
            </span>
            {topic.total_questions_attempted > 0 && (
              <>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">
                  ✅ {topic.total_questions_attempted} attempted
                </span>
              </>
            )}
            {topic.accuracy_percentage && (
              <>
                <span className="text-gray-400">•</span>
                <span className={`font-semibold ${getStrengthColor(topic.accuracy_percentage)}`}>
                  {topic.accuracy_percentage}% accuracy
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {topic.accuracy_percentage && (
            <div className={`px-3 py-1 rounded-full ${getStrengthBg(topic.accuracy_percentage)}`}>
              <span className={`text-xs font-semibold ${getStrengthColor(topic.accuracy_percentage)}`}>
                {topic.accuracy_percentage >= 80 ? 'Strong' : 
                 topic.accuracy_percentage >= 60 ? 'Good' : 'Weak'}
              </span>
            </div>
          )}
          <ChevronRight
            size={20}
            className="text-gray-400 group-hover:text-blue-600 transition-colors"
          />
        </div>
      </div>
    </button>
  );
};

// Quick Start Card Component
const QuickStartCard = ({ icon: Icon, title, description, color, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-xl bg-gradient-to-br ${color} text-white hover:shadow-xl transition-all transform hover:scale-105`}
    >
      <Icon size={32} className="mb-3" />
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-sm text-white/90">{description}</p>
    </button>
  );
};

export default PracticeTopics;