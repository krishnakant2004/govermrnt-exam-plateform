import React, { useState, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { handleApiError } from '../../utils/api';
import api from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Brain, Clock, Target, BookOpen, Play, Settings } from 'lucide-react';

interface Subject {
  id: string;
  name: string;
  code: string;
  questions_count: number;
}

interface Topic {
  id: string;
  name: string;
  questions_count: number;
}

interface PracticeSession {
  id: string;
  questions: Question[];
  currentQuestionIndex: number;
  startTime: Date;
}

interface Question {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC?: string;
  optionD?: string;
  optionE?: string;
  difficulty: string;
  timeLimitSeconds: number;
}

const PracticePage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [practiceMode, setPracticeMode] = useState<string>('topic_wise');
  const [difficulty, setDifficulty] = useState<string>('');
  const [questionLimit, setQuestionLimit] = useState<number>(20);
  const [loading, setLoading] = useState(false);
  const [practiceSession, setPracticeSession] = useState<PracticeSession | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    total: 0,
    timeSpent: 0
  });

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchTopics(selectedSubject);
    }
  }, [selectedSubject]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (practiceSession && timeRemaining > 0) {
      timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
    } else if (practiceSession && timeRemaining === 0) {
      handleAnswerSubmit();
    }
    return () => clearTimeout(timer);
  }, [timeRemaining, practiceSession]);

  const fetchSubjects = async () => {
    try {
      const response = await api.get('/subjects');
      setSubjects(response.data.subjects);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchTopics = async (subjectId: string) => {
    try {
      const response = await api.get(`/subjects/${subjectId}/topics`);
      setTopics(response.data.topics);
    } catch (error) {
      console.error('Error fetching topics:', error);
    }
  };

  const startPracticeSession = async () => {
    if (!selectedSubject) {
      addNotification({
        type: 'error',
        message: 'Please select a subject to start practicing'
      });
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/practice/start', {
        subjectId: selectedSubject,
        topicId: selectedTopic || undefined,
        practiceMode,
        difficulty: difficulty || undefined,
        limit: questionLimit
      });

      const session: PracticeSession = {
        id: response.data.session.id,
        questions: response.data.questions,
        currentQuestionIndex: 0,
        startTime: new Date()
      };

      setPracticeSession(session);
      setTimeRemaining(session.questions[0]?.timeLimitSeconds || 60);
      setCurrentAnswer('');
      setShowExplanation(false);
      setSessionStats({ correct: 0, total: 0, timeSpent: 0 });
    } catch (error: any) {
      addNotification({
        type: 'error',
        message: handleApiError(error)
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (!practiceSession || !currentAnswer) return;

    const currentQuestion = practiceSession.questions[practiceSession.currentQuestionIndex];
    const timeSpent = (currentQuestion.timeLimitSeconds || 60) - timeRemaining;

    try {
      const response = await api.post(`/practice/${practiceSession.id}/submit`, {
        questionId: currentQuestion.id,
        answer: currentAnswer,
        timeSpent
      });

      setShowExplanation(true);
      
      if (response.data.isCorrect) {
        setSessionStats(prev => ({ 
          ...prev, 
          correct: prev.correct + 1, 
          total: prev.total + 1,
          timeSpent: prev.timeSpent + timeSpent
        }));
        addNotification({
          type: 'success',
          message: 'Correct answer! 🎉'
        });
      } else {
        setSessionStats(prev => ({ 
          ...prev, 
          total: prev.total + 1,
          timeSpent: prev.timeSpent + timeSpent
        }));
        addNotification({
          type: 'error',
          message: `Incorrect. The correct answer is ${response.data.correctAnswer}`
        });
      }

      // Auto move to next question after 3 seconds
      setTimeout(() => {
        moveToNextQuestion();
      }, 3000);

    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const moveToNextQuestion = () => {
    if (!practiceSession) return;

    const nextIndex = practiceSession.currentQuestionIndex + 1;
    
    if (nextIndex < practiceSession.questions.length) {
      setPracticeSession({
        ...practiceSession,
        currentQuestionIndex: nextIndex
      });
      setCurrentAnswer('');
      setShowExplanation(false);
      setTimeRemaining(practiceSession.questions[nextIndex].timeLimitSeconds || 60);
    } else {
      endPracticeSession();
    }
  };

  const endPracticeSession = async () => {
    if (!practiceSession) return;

    try {
      await api.post(`/practice/${practiceSession.id}/end`);
      
      addNotification({
        type: 'success',
        message: `Session completed! Score: ${sessionStats.correct}/${sessionStats.total}`
      });
      
      setPracticeSession(null);
      setCurrentAnswer('');
      setShowExplanation(false);
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  if (practiceSession) {
    const currentQuestion = practiceSession.questions[practiceSession.currentQuestionIndex];
    const progress = ((practiceSession.currentQuestionIndex + 1) / practiceSession.questions.length) * 100;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Progress Header */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Practice Session</h2>
              <p className="text-gray-600">
                Question {practiceSession.currentQuestionIndex + 1} of {practiceSession.questions.length}
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">
                {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </div>
              <div className="text-sm text-gray-500">Time Remaining</div>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          
          <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <span>Accuracy: {sessionStats.total > 0 ? ((sessionStats.correct / sessionStats.total) * 100).toFixed(1) : 0}%</span>
            <span>Score: {sessionStats.correct}/{sessionStats.total}</span>
          </div>
        </Card>

        {/* Question Card */}
        <Card>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {currentQuestion.difficulty}
                </span>
              </div>
            </div>

            <div className="prose max-w-none">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                {currentQuestion.questionText}
              </h3>
            </div>

            <div className="space-y-3">
              {['A', 'B', 'C', 'D', 'E'].map((option) => {
                const optionText = currentQuestion[`option${option}` as keyof Question] as string;
                if (!optionText) return null;

                return (
                  <button
                    key={option}
                    onClick={() => !showExplanation && setCurrentAnswer(option)}
                    disabled={showExplanation}
                    className={`w-full p-4 text-left rounded-lg border transition-all ${
                      currentAnswer === option
                        ? 'border-blue-500 bg-blue-50 text-blue-900'
                        : 'border-gray-300 hover:border-gray-400 bg-white'
                    } ${showExplanation ? 'opacity-60' : 'hover:shadow-sm'}`}
                  >
                    <div className="flex items-center">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-4 ${
                        currentAnswer === option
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

            {!showExplanation && (
              <div className="flex justify-center">
                <Button 
                  onClick={handleAnswerSubmit}
                  disabled={!currentAnswer}
                  size="lg"
                >
                  Submit Answer
                </Button>
              </div>
            )}

            {showExplanation && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Explanation:</h4>
                <p className="text-gray-700">
                  Detailed explanation will be shown here when available.
                </p>
                <div className="mt-4 flex justify-center">
                  <Button onClick={moveToNextQuestion}>
                    Next Question →
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Practice Questions</h1>
        <p className="text-lg text-gray-600">Customize your practice session and start improving</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration Panel */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center mb-6">
              <Settings className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold text-gray-900">Practice Configuration</h2>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject *
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name} ({subject.questions_count} questions)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Topic (Optional)
                  </label>
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!selectedSubject}
                  >
                    <option value="">All Topics</option>
                    {topics.map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.name} ({topic.questions_count} questions)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Practice Mode
                  </label>
                  <select
                    value={practiceMode}
                    onChange={(e) => setPracticeMode(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="topic_wise">Topic Wise</option>
                    <option value="random">Random</option>
                    <option value="difficulty_based">Difficulty Based</option>
                    <option value="exam_mode">Exam Mode</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Levels</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Questions
                  </label>
                  <select
                    value={questionLimit}
                    onChange={(e) => setQuestionLimit(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={10}>10 Questions</option>
                    <option value={20}>20 Questions</option>
                    <option value={50}>50 Questions</option>
                    <option value={100}>100 Questions</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-center pt-4">
                <Button 
                  onClick={startPracticeSession}
                  loading={loading}
                  size="lg"
                  className="px-8"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Practice Session
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Progress</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Brain className="w-5 h-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium">Questions Solved</span>
                </div>
                <span className="text-lg font-bold text-blue-600">24</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Target className="w-5 h-5 text-green-600 mr-3" />
                  <span className="text-sm font-medium">Accuracy</span>
                </div>
                <span className="text-lg font-bold text-green-600">87%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-orange-600 mr-3" />
                  <span className="text-sm font-medium">Study Time</span>
                </div>
                <span className="text-lg font-bold text-orange-600">2.5h</span>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Subject Progress</h3>
            <div className="space-y-3">
              {subjects.slice(0, 4).map((subject) => (
                <div key={subject.id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{subject.name}</span>
                  <div className="flex items-center">
                    <div className="w-20 h-2 bg-gray-200 rounded-full mr-2">
                      <div 
                        className="h-2 bg-blue-600 rounded-full" 
                        style={{ width: `${Math.random() * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {Math.floor(Math.random() * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PracticePage;