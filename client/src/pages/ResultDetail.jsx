import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { resultsAPI } from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ResultDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await resultsAPI.getResultById(id);
      setResult(response.data.result);
    } catch (error) {
      console.error('Error fetching result:', error);
      alert('Failed to load result');
      navigate('/student-dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading result...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Result not found</p>
          <button onClick={() => navigate('/student-dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const accuracyData = [
    { name: 'Correct', value: result.correctAnswers, fill: '#7c3aed' },
    { name: 'Incorrect', value: result.wrongAnswers, fill: '#ef4444' },
    { name: 'Unattempted', value: result.unattempted, fill: '#6b7280' },
  ];

  const topicData = result.topicWisePerformance || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-6">
      {/* Header */}
      <motion.div className="flex justify-between items-center mb-8" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="text-4xl font-bold gradient-text">{result.quiz?.title}</h1>
          <p className="text-gray-400">Quiz Results</p>
        </div>
        <button onClick={() => navigate('/student-dashboard')} className="btn-secondary">
          ← Back
        </button>
      </motion.div>

      {/* Result Card */}
      <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ staggerChildren: 0.1 }}>
        {/* Score */}
        <motion.div className="card text-center" whileHover={{ scale: 1.05 }}>
          <div className={`text-5xl font-bold mb-2 ${result.score >= result.passingScore ? 'text-green-400' : 'text-red-400'}`}>
            {result.score.toFixed(1)}%
          </div>
          <p className="text-gray-400 mb-2">Score</p>
          <div className={`px-4 py-2 rounded-lg ${result.status === 'pass' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            <span className="font-semibold">{result.status === 'pass' ? '✓ PASSED' : '✗ FAILED'}</span>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div className="card" whileHover={{ scale: 1.05 }}>
          <h3 className="font-semibold mb-4 gradient-text">Performance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-400">Correct</span>
              <span className="font-bold text-green-400">{result.correctAnswers}/{result.totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Wrong</span>
              <span className="font-bold text-red-400">{result.wrongAnswers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Unattempted</span>
              <span className="font-bold text-gray-400">{result.unattempted}</span>
            </div>
          </div>
        </motion.div>

        {/* Time */}
        <motion.div className="card" whileHover={{ scale: 1.05 }}>
          <h3 className="font-semibold mb-4 gradient-text">Time</h3>
          <div className="space-y-3">
            <div>
              <p className="text-gray-400 text-sm">Time Taken</p>
              <p className="text-2xl font-bold">{Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Date</p>
              <p className="font-semibold text-sm">{new Date(result.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Charts */}
      <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        {/* Accuracy Pie Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 gradient-text">Accuracy Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={accuracyData} cx="50%" cy="50%" innerRadius={60} outerRadius={120} paddingAngle={5} dataKey="value">
                {accuracyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #7c3aed' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Topic Performance */}
        {topicData.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 gradient-text">Topic-wise Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topicData}>
                <CartesianGrid stroke="#ffffff10" />
                <XAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #7c3aed' }} />
                <Bar dataKey="percentage" fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>

      {/* Detailed Answers */}
      <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <h2 className="text-2xl font-bold gradient-text mb-6">Detailed Review</h2>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {result.answers?.map((answer, idx) => (
            <div key={idx} className={`p-4 rounded-lg border-l-4 ${answer.isCorrect ? 'border-green-500 bg-green-500/10' : 'border-red-500 bg-red-500/10'}`}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold">Question {idx + 1}</h3>
                {answer.isCorrect ? <span className="text-green-400 font-bold">✓ Correct</span> : <span className="text-red-400 font-bold">✗ Wrong</span>}
              </div>
              <p className="text-sm text-gray-300 mb-3">{answer.question}</p>

              <div className="space-y-2 text-sm">
                {answer.options?.map((option, optIdx) => (
                  <div
                    key={optIdx}
                    className={`p-2 rounded ${option === answer.correctAnswer ? 'bg-green-500/20 text-green-400 font-semibold' : option === answer.selectedAnswer ? 'bg-red-500/20 text-red-400' : 'text-gray-400'}`}
                  >
                    {option} {option === answer.correctAnswer && '✓'} {option === answer.selectedAnswer && answer.selectedAnswer !== answer.correctAnswer && '✗'}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default ResultDetail;
