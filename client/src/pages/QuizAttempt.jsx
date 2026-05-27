import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { quizAPI, resultsAPI } from '../services/api';

const QuizAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    fetchQuiz();
  }, [id]);

  useEffect(() => {
    if (!started || !quiz) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [started, quiz]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const response = await quizAPI.getQuizById(id);
      setQuiz(response.data.quiz);
      setAnswers(new Array(response.data.quiz.questions.length).fill(null));
      setTimeLeft(response.data.quiz.timeLimit * 60);
    } catch (error) {
      console.error('Error fetching quiz:', error);
      alert('Failed to load quiz');
      navigate('/student-dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (option) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = {
      questionId: quiz.questions[currentQuestion]._id,
      selectedAnswer: option,
    };
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (!window.confirm('Are you sure you want to submit? You cannot change your answers after submission.')) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await resultsAPI.submitAttempt({
        quizId: id,
        answers: answers.map((ans, idx) => ({
          questionId: quiz.questions[idx]._id,
          selectedAnswer: ans?.selectedAnswer || null,
        })),
        timeTaken: (quiz.timeLimit * 60 - timeLeft),
      });

      if (response.data.success) {
        navigate(`/result/${response.data.result._id}`);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center p-4">
        <motion.div className="card max-w-md" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <h1 className="text-3xl font-bold gradient-text mb-4">{quiz.title}</h1>
          <p className="text-gray-400 mb-6">{quiz.description}</p>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-400">Questions:</span>
              <span className="font-semibold">{quiz.totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Time Limit:</span>
              <span className="font-semibold">{quiz.timeLimit} minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Difficulty:</span>
              <span className="font-semibold capitalize">{quiz.difficulty}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Passing Score:</span>
              <span className="font-semibold">{quiz.passingScore}%</span>
            </div>
          </div>

          <button
            onClick={() => setStarted(true)}
            className="w-full btn-primary mb-2"
          >
            Start Quiz
          </button>
          <button
            onClick={() => navigate('/student-dashboard')}
            className="w-full btn-secondary"
          >
            Back to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">{quiz.title}</h1>
          <p className="text-gray-400 text-sm">Question {currentQuestion + 1} of {quiz.questions.length}</p>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-bold font-mono ${timeLeft > 300 ? 'text-green-400' : timeLeft > 60 ? 'text-yellow-400' : 'text-red-400'}`}>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </div>
          <p className="text-gray-400 text-sm">Time left</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question */}
          <div className="lg:col-span-3">
            <motion.div className="card" key={currentQuestion} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-lg font-semibold mb-6">{quiz.questions[currentQuestion].question}</h2>

              <div className="space-y-3 mb-6">
                {quiz.questions[currentQuestion].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswerSelect(option)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition ${
                      answers[currentQuestion]?.selectedAnswer === option
                        ? 'border-primary-500 bg-primary-500/20'
                        : 'border-white/10 hover:border-primary-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          answers[currentQuestion]?.selectedAnswer === option
                            ? 'border-primary-500 bg-primary-500'
                            : 'border-gray-400'
                        }`}
                      >
                        {answers[currentQuestion]?.selectedAnswer === option && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
                  className="btn-secondary disabled:opacity-50"
                >
                  ← Previous
                </button>
                {currentQuestion === quiz.questions.length - 1 ? (
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="btn-primary disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                  </button>
                ) : (
                  <button onClick={handleNext} className="btn-primary">
                    Next →
                  </button>
                )}
              </div>
            </motion.div>
          </div>

          {/* Question Navigation */}
          <div className="card">
            <h3 className="font-semibold mb-4 gradient-text">Questions</h3>
            <div className="grid grid-cols-4 lg:grid-cols-3 gap-2 max-h-96 overflow-y-auto">
              {quiz.questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestion(idx)}
                  className={`aspect-square rounded-lg font-semibold transition text-sm ${
                    currentQuestion === idx
                      ? 'bg-primary-600 text-white'
                      : answers[idx]
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-dark-700 text-gray-400 hover:bg-dark-600'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-gray-400">Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-dark-600"></div>
                <span className="text-gray-400">Not answered</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizAttempt;
