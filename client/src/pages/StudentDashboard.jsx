import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { resultsAPI, quizAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [results, setResults] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, resultsRes, quizzesRes] = await Promise.all([
        resultsAPI.getStats(),
        resultsAPI.getMyResults(),
        quizAPI.getAllQuizzes(),
      ]);

      setStats(statsRes.data.stats);
      setResults(resultsRes.data.results || []);
      setQuizzes(quizzesRes.data.quizzes || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const chartData = [
    { name: 'Quiz 1', score: 75 },
    { name: 'Quiz 2', score: 82 },
    { name: 'Quiz 3', score: 90 },
    { name: 'Quiz 4', score: 78 },
  ];

  const topicsData = [
    { name: 'Math', attempts: 5 },
    { name: 'Science', attempts: 3 },
    { name: 'History', attempts: 4 },
  ];

  const accuracyData = [
    { name: 'Correct', value: 65, fill: '#7c3aed' },
    { name: 'Incorrect', value: 35, fill: '#ef4444' },
  ];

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
          <h1 className="text-4xl font-bold gradient-text">Student Dashboard</h1>
          <p className="text-gray-400">Welcome back, {user?.firstName}!</p>
        </div>
        <div className="flex gap-4">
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
      <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ staggerChildren: 0.1 }}>
        {[
          { label: 'Total Attempts', value: stats?.totalAttempts || 0, icon: '📝' },
          { label: 'Average Score', value: `${stats?.averageScore || 0}%`, icon: '⭐' },
          { label: 'Passed', value: stats?.passCount || 0, icon: '✅' },
          { label: 'Failed', value: stats?.failCount || 0, icon: '❌' },
        ].map((stat, idx) => (
          <motion.div key={idx} className="card" whileHover={{ scale: 1.05 }}>
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className="text-gray-400 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold mt-2">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts */}
      <motion.div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        {/* Progress Chart */}
        <div className="lg:col-span-1 card">
          <h3 className="text-lg font-semibold mb-4 gradient-text">Recent Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#ffffff10" />
              <XAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #7c3aed' }} />
              <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Topics Chart */}
        <div className="lg:col-span-1 card">
          <h3 className="text-lg font-semibold mb-4 gradient-text">Attempts by Topic</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topicsData}>
              <CartesianGrid stroke="#ffffff10" />
              <XAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #3b82f6' }} />
              <Bar dataKey="attempts" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Accuracy Chart */}
        <div className="lg:col-span-1 card">
          <h3 className="text-lg font-semibold mb-4 gradient-text">Overall Accuracy</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={accuracyData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                {accuracyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #7c3aed' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Available Quizzes */}
      <motion.div className="mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <h2 className="text-2xl font-bold gradient-text mb-4">Available Quizzes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.slice(0, 6).map((quiz) => (
            <div key={quiz._id} className="card cursor-pointer hover:border-primary-500" onClick={() => navigate(`/quiz/${quiz._id}`)}>
              <h3 className="font-semibold mb-2 line-clamp-2">{quiz.title}</h3>
              <p className="text-sm text-gray-400 mb-3">{quiz.description}</p>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{quiz.totalQuestions} questions</span>
                <span className="px-2 py-1 bg-primary-500/20 text-primary-400 rounded text-xs">{quiz.difficulty}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Recent Results */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        <h2 className="text-2xl font-bold gradient-text mb-4">Recent Results</h2>
        <div className="space-y-3">
          {results.slice(0, 5).map((result) => (
            <div key={result._id} className="card flex justify-between items-center cursor-pointer hover:border-primary-500" onClick={() => navigate(`/result/${result._id}`)}>
              <div>
                <h3 className="font-semibold">{result.quiz?.title}</h3>
                <p className="text-sm text-gray-400">{new Date(result.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-2xl font-bold gradient-text">{result.score.toFixed(1)}%</p>
                  <p className={`text-sm ${result.status === 'pass' ? 'text-green-400' : 'text-red-400'}`}>
                    {result.status === 'pass' ? '✓ Pass' : '✗ Fail'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default StudentDashboard;
