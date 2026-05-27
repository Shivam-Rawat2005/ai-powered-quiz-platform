import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { quizAPI } from '../services/api';

const FacultyDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const response = await quizAPI.getMyQuizzes();
      setQuizzes(response.data.quizzes || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteQuiz = async (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        await quizAPI.deleteQuiz(quizId);
        setQuizzes(quizzes.filter(q => q._id !== quizId));
      } catch (error) {
        console.error('Error deleting quiz:', error);
        alert('Failed to delete quiz');
      }
    }
  };

  const handlePublishQuiz = async (quizId) => {
    try {
      const response = await quizAPI.publishQuiz(quizId);
      setQuizzes(quizzes.map(q => q._id === quizId ? response.data.quiz : q));
    } catch (error) {
      console.error('Error publishing quiz:', error);
      alert('Failed to publish quiz');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-6">
      {/* Header */}
      <motion.div className="flex justify-between items-center mb-8" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="text-4xl font-bold gradient-text">Faculty Dashboard</h1>
          <p className="text-gray-400">Welcome back, {user?.firstName}!</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/create-quiz')}
            className="btn-primary"
          >
            ➕ Create Quiz
          </button>
          <button
            onClick={() => navigate('/leaderboard')}
            className="btn-primary"
          >
            🏆 Leaderboard
          </button>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ staggerChildren: 0.1 }}>
        {[
          { label: 'Total Quizzes', value: quizzes.length, icon: '📚' },
          { label: 'Published', value: quizzes.filter(q => q.isPublished).length, icon: '🚀' },
          { label: 'Draft', value: quizzes.filter(q => !q.isPublished).length, icon: '📝' },
        ].map((stat, idx) => (
          <motion.div key={idx} className="card" whileHover={{ scale: 1.05 }}>
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className="text-gray-400 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold mt-2">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Quizzes List */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <h2 className="text-2xl font-bold gradient-text mb-4">My Quizzes</h2>

        {quizzes.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-400 mb-4">You haven't created any quizzes yet</p>
            <button
              onClick={() => navigate('/create-quiz')}
              className="btn-primary"
            >
              Create Your First Quiz
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <motion.div key={quiz._id} className="card" whileHover={{ scale: 1.02 }}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg line-clamp-1">{quiz.title}</h3>
                    <p className="text-sm text-gray-400">{quiz.totalQuestions} questions</p>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-semibold ${quiz.isPublished ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {quiz.isPublished ? 'Published' : 'Draft'}
                  </div>
                </div>

                <p className="text-sm text-gray-400 mb-3 line-clamp-2">{quiz.description}</p>

                <div className="flex gap-2 mb-3 flex-wrap">
                  <span className="text-xs bg-primary-500/20 text-primary-400 px-2 py-1 rounded">{quiz.difficulty}</span>
                  <span className="text-xs bg-secondary-500/20 text-secondary-400 px-2 py-1 rounded">{quiz.timeLimit} min</span>
                  {quiz.generatedByAI && (
                    <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">🤖 AI</span>
                  )}
                </div>

                <div className="flex gap-2 text-sm">
                  <button
                    onClick={() => navigate(`/quiz/${quiz._id}`)}
                    className="flex-1 px-3 py-2 bg-primary-500/20 text-primary-400 rounded hover:bg-primary-500/30 transition"
                  >
                    Preview
                  </button>
                  {!quiz.isPublished && (
                    <button
                      onClick={() => handlePublishQuiz(quiz._id)}
                      className="flex-1 px-3 py-2 bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition"
                    >
                      Publish
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteQuiz(quiz._id)}
                    className="px-3 py-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FacultyDashboard;
