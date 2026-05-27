import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { quizAPI, aiAPI } from '../services/api';

const CreateQuiz = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('manual'); // manual, ai, factchecked
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    topic: '',
    difficulty: 'medium',
    timeLimit: 30,
    passingScore: 70,
    questions: [],
  });

  const [aiParams, setAiParams] = useState({
    topic: '',
    description: '',
    difficulty: 'medium',
    numberOfQuestions: 5,
  });

  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [verifiedAnswers, setVerifiedAnswers] = useState(new Set());
  const [selectedQuestions, setSelectedQuestions] = useState(new Set());
  const [currentQuestion, setCurrentQuestion] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
  });

  const handleAddQuestion = () => {
    if (!currentQuestion.question || currentQuestion.options.some(o => !o) || !currentQuestion.correctAnswer) {
      alert('Please fill all fields');
      return;
    }

    setQuizData({
      ...quizData,
      questions: [...quizData.questions, currentQuestion],
    });

    setCurrentQuestion({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
    });
  };

  const handleRemoveQuestion = (index) => {
    setQuizData({
      ...quizData,
      questions: quizData.questions.filter((_, i) => i !== index),
    });
  };

  const handleGenerateAI = async () => {
    if (!aiParams.topic || aiParams.numberOfQuestions < 1) {
      alert('Please enter topic and number of questions');
      return;
    }

    setLoading(true);
    try {
      const response = await aiAPI.generateQuestions({
        topic: aiParams.topic,
        description: aiParams.description,
        difficulty: aiParams.difficulty,
        numberOfQuestions: aiParams.numberOfQuestions,
      });

      if (response.data.success) {
        setGeneratedQuestions(response.data.questions);
        // Auto-select all generated questions by default
        const allIndices = new Set(response.data.questions.map((_, idx) => idx));
        setSelectedQuestions(allIndices);
      }
    } catch (error) {
      console.error('Error generating questions:', error);
      alert('Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleQuestionSelection = (index) => {
    const newSelected = new Set(selectedQuestions);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedQuestions(newSelected);
  };

  const handleToggleAnswerVerification = (index) => {
    const newVerified = new Set(verifiedAnswers);
    if (newVerified.has(index)) {
      newVerified.delete(index);
    } else {
      newVerified.add(index);
    }
    setVerifiedAnswers(newVerified);
  };

  const handleAddGeneratedQuestions = () => {
    const questionsToAdd = generatedQuestions.filter((_, idx) => selectedQuestions.has(idx));
    
    if (questionsToAdd.length === 0) {
      alert('Please select at least one question');
      return;
    }

    setQuizData({
      ...quizData,
      questions: [...quizData.questions, ...questionsToAdd],
    });
    setGeneratedQuestions([]);
    setSelectedQuestions(new Set());
    setMode('manual');
  };

  const handleCreateQuiz = async () => {
    if (!quizData.title || quizData.questions.length === 0) {
      alert('Please enter title and add at least one question');
      return;
    }

    setLoading(true);
    try {
      const response = await quizAPI.createQuiz(quizData);
      if (response.data.success) {
        alert('Quiz created successfully!');
        navigate('/faculty-dashboard');
      }
    } catch (error) {
      console.error('Error creating quiz:', error);
      alert('Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text">Create Quiz</h1>
            <p className="text-gray-400">Build your next quiz with AI or manually</p>
          </div>
          <button
            onClick={() => navigate('/faculty-dashboard')}
            className="btn-secondary"
          >
            ← Back
          </button>
        </div>
      </motion.div>

      <motion.div className="grid grid-cols-1 lg:grid-cols-3 gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {/* Quiz Info */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-xl font-semibold gradient-text mb-4">Quiz Settings</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={quizData.title}
                  onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                  placeholder="Quiz title"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={quizData.description}
                  onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                  placeholder="Quiz description"
                  className="input-field"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Topic</label>
                <input
                  type="text"
                  value={quizData.topic}
                  onChange={(e) => setQuizData({ ...quizData, topic: e.target.value })}
                  placeholder="e.g., Math, Science"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Difficulty</label>
                <select
                  value={quizData.difficulty}
                  onChange={(e) => setQuizData({ ...quizData, difficulty: e.target.value })}
                  className="input-field cursor-pointer"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Time Limit (min)</label>
                  <input
                    type="number"
                    value={quizData.timeLimit}
                    onChange={(e) => setQuizData({ ...quizData, timeLimit: parseInt(e.target.value) })}
                    className="input-field"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Pass Score (%)</label>
                  <input
                    type="number"
                    value={quizData.passingScore}
                    onChange={(e) => setQuizData({ ...quizData, passingScore: parseInt(e.target.value) })}
                    className="input-field"
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <button onClick={handleCreateQuiz} disabled={loading} className="w-full btn-primary disabled:opacity-50">
                {loading ? 'Creating...' : '✓ Create Quiz'}
              </button>
            </div>
          </div>
        </div>

        {/* Questions Management */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mode Selection */}
          <div className="card">
            <h2 className="text-xl font-semibold gradient-text mb-4">Add Questions</h2>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => setMode('manual')}
                className={`px-4 py-2 rounded font-semibold transition ${mode === 'manual' ? 'bg-primary-600 text-white' : 'bg-dark-700 text-gray-400 hover:bg-dark-600'}`}
              >
                ✋ Manual Entry
              </button>
              <button
                onClick={() => setMode('ai')}
                className={`px-4 py-2 rounded font-semibold transition ${mode === 'ai' ? 'bg-primary-600 text-white' : 'bg-dark-700 text-gray-400 hover:bg-dark-600'}`}
              >
                🤖 AI Generate
              </button>
            </div>

            {/* Mode Guide */}
            <div className="bg-dark-700/50 border border-gray-600/30 rounded p-3 mb-4">
              <p className="text-xs text-gray-300 font-semibold mb-2">🎯 Which Mode to Use?</p>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                <div>
                  <p className="text-green-400 font-semibold">✅ USE MANUAL:</p>
                  <ul className="text-xs mt-1 space-y-1">
                    <li>• For complete control</li>
                    <li>• Your verified content</li>
                    <li>• Custom questions</li>
                  </ul>
                </div>
                <div>
                  <p className="text-blue-400 font-semibold">✅ USE AI (NEW):</p>
                  <ul className="text-xs mt-1 space-y-1">
                    <li>• Accuracy-first generation</li>
                    <li>• Confidence ratings</li>
                    <li>• Verify & add quickly</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Manual Mode */}
            {mode === 'manual' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Question</label>
                  <textarea
                    value={currentQuestion.question}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, question: e.target.value })}
                    placeholder="Enter your question"
                    className="input-field"
                    rows="2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Options</label>
                  <div className="space-y-2">
                    {currentQuestion.options.map((option, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...currentQuestion.options];
                          newOptions[idx] = e.target.value;
                          setCurrentQuestion({ ...currentQuestion, options: newOptions });
                        }}
                        placeholder={`Option ${idx + 1}`}
                        className="input-field"
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Correct Answer</label>
                  <select
                    value={currentQuestion.correctAnswer}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, correctAnswer: e.target.value })}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Select correct answer</option>
                    {currentQuestion.options.map((option, idx) => (
                      <option key={idx} value={option}>
                        {option || `Option ${idx + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <button onClick={handleAddQuestion} className="w-full btn-primary">
                  + Add Question
                </button>
              </div>
            )}

            {/* AI Mode */}
            {mode === 'ai' && (
              <div className="space-y-4">
                {/* Warning Alert */}
                <div className="bg-yellow-900/30 border border-yellow-600/50 rounded p-3 mb-4">
                  <p className="text-yellow-400 text-sm flex items-start gap-2">
                    <span className="text-lg">⚠️</span>
                    <span><strong>AI Accuracy Note:</strong> AI-generated questions may contain inaccurate information, especially for recent events. Please review all questions carefully and uncheck any with incorrect answers.</span>
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Topic</label>
                  <input
                    type="text"
                    value={aiParams.topic}
                    onChange={(e) => setAiParams({ ...aiParams, topic: e.target.value })}
                    placeholder="e.g., Photosynthesis, World War II"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                  <textarea
                    value={aiParams.description}
                    onChange={(e) => setAiParams({ ...aiParams, description: e.target.value })}
                    placeholder="Add context for better questions"
                    className="input-field"
                    rows="2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Difficulty</label>
                    <select
                      value={aiParams.difficulty}
                      onChange={(e) => setAiParams({ ...aiParams, difficulty: e.target.value })}
                      className="input-field cursor-pointer"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Number of Questions</label>
                    <input
                      type="number"
                      value={aiParams.numberOfQuestions}
                      onChange={(e) => setAiParams({ ...aiParams, numberOfQuestions: parseInt(e.target.value) })}
                      className="input-field"
                      min="1"
                      max="50"
                    />
                  </div>
                </div>

                <button onClick={handleGenerateAI} disabled={loading} className="w-full btn-primary disabled:opacity-50">
                  {loading ? 'Generating...' : '🤖 Generate Questions'}
                </button>

                {generatedQuestions.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-dark-700/50 border border-primary-500/30 rounded p-3">
                      <div className="flex-1">
                        <span className="text-sm font-semibold gradient-text">
                          Generated: {generatedQuestions.length} question{generatedQuestions.length !== 1 ? 's' : ''} 
                          {generatedQuestions.length < aiParams.numberOfQuestions && (
                            <span className="text-yellow-400 ml-2">
                              (Requested: {aiParams.numberOfQuestions} - AI prioritized accuracy)
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        Selected: {selectedQuestions.size}
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-dark-700/50 border border-primary-500/30 rounded p-3">
                      <span className="text-sm font-semibold gradient-text">
                        Verified: {verifiedAnswers.size} of {generatedQuestions.length}
                      </span>
                      <div className="space-x-2">
                        <button
                          onClick={() => setSelectedQuestions(new Set(generatedQuestions.map((_, i) => i)))}
                          className="text-xs px-2 py-1 bg-primary-600 hover:bg-primary-700 rounded"
                        >
                          Select All
                        </button>
                        <button
                          onClick={() => setSelectedQuestions(new Set())}
                          className="text-xs px-2 py-1 bg-dark-600 hover:bg-dark-500 rounded"
                        >
                          Deselect All
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={handleAddGeneratedQuestions}
                      disabled={selectedQuestions.size === 0}
                      className="w-full btn-secondary disabled:opacity-50"
                    >
                      ✓ Add {selectedQuestions.size > 0 ? selectedQuestions.size : 0} Selected Question{selectedQuestions.size !== 1 ? 's' : ''}
                    </button>
                  </div>
                )}

                {generatedQuestions.length > 0 && (
                  <div className="space-y-2 mb-4">
                    <div className="bg-blue-900/30 border border-blue-600/70 rounded p-4">
                      <p className="text-sm text-blue-300 font-semibold mb-2">
                        ✓ EXPERT QUIZ GENERATION WITH CONFIDENCE RATINGS
                      </p>
                      <p className="text-xs text-blue-200 leading-relaxed mb-2">
                        Questions generated using optimized accuracy-first prompt. Each question includes a confidence rating:
                      </p>
                      <ul className="text-xs text-blue-200 ml-4 space-y-1 mb-3">
                        <li>🟢 <strong>HIGH:</strong> Verified fact, very confident</li>
                        <li>🟡 <strong>MEDIUM:</strong> Confident but verify if important</li>
                        <li>🟠 <strong>LOW:</strong> Less certain, should verify</li>
                      </ul>
                      <p className="text-xs text-blue-200 font-semibold">
                        ✓ Recommended: Verify questions marked MEDIUM/LOW against authoritative sources
                      </p>
                    </div>
                  </div>
                )}

                {generatedQuestions.length > 0 && (
                  <div className="bg-dark-700/50 border border-primary-500/30 rounded p-4 max-h-[600px] overflow-y-auto">
                    <h3 className="text-sm font-semibold mb-3 gradient-text flex items-center gap-2">
                      <span>🔍 Review & Verify Questions</span>
                      {verifiedAnswers.size > 0 && (
                        <span className="text-xs bg-green-600 px-2 py-1 rounded">
                          {verifiedAnswers.size} verified
                        </span>
                      )}
                    </h3>
                    <div className="text-xs text-gray-400 mb-4 bg-dark-600/50 p-2 rounded">
                      <strong>Instructions:</strong><br/>
                      ☑ Check box = Add this question<br/>
                      ✓ Click = Mark answer as verified (100% certain)<br/>
                      Only add questions you've verified against reliable sources
                    </div>
                    <div className="space-y-3">
                      {generatedQuestions.map((q, idx) => (
                        <div
                          key={idx}
                          className={`text-sm border-l-4 pl-3 p-3 rounded transition ${
                            verifiedAnswers.has(idx)
                              ? 'border-green-500 bg-green-900/30'
                              : selectedQuestions.has(idx)
                              ? 'border-yellow-500 bg-yellow-900/20'
                              : 'border-primary-500 bg-dark-600/30 hover:bg-dark-600/50'
                          }`}
                        >
                          <div className="flex items-start gap-2 mb-2">
                            <input
                              type="checkbox"
                              checked={selectedQuestions.has(idx)}
                              onChange={() => handleToggleQuestionSelection(idx)}
                              className="mt-1 w-4 h-4 cursor-pointer"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium">{idx + 1}. {q.question}</p>
                                <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                                  q.confidence === 'high' ? 'bg-green-600 text-green-100' :
                                  q.confidence === 'medium' ? 'bg-yellow-600 text-yellow-100' :
                                  'bg-orange-600 text-orange-100'
                                }`}>
                                  {q.confidence ? q.confidence.toUpperCase() : 'HIGH'} confidence
                                </span>
                              </div>
                            </div>
                          </div>
                          <ul className="mt-2 ml-4 space-y-1 text-gray-400 text-xs">
                            {q.options.map((opt, i) => (
                              <li key={i} className={opt === q.correctAnswer ? 'text-green-400 font-semibold' : ''}>
                                {opt} {opt === q.correctAnswer && '✓'}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={verifiedAnswers.has(idx)}
                                onChange={() => handleToggleAnswerVerification(idx)}
                                className="w-4 h-4 accent-green-500"
                              />
                              <span className={`text-xs font-medium ${
                                verifiedAnswers.has(idx) 
                                  ? 'text-green-400 font-bold' 
                                  : 'text-gray-400 hover:text-gray-300'
                              }`}>
                                {verifiedAnswers.has(idx) ? '✓ VERIFIED - 100% Confident' : 'Mark as Verified'}
                              </span>
                            </label>
                            {selectedQuestions.has(idx) && (
                              <span className="text-xs text-blue-300">Will be added</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Questions Added */}
          {quizData.questions.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold gradient-text mb-4">
                Questions Added ({quizData.questions.length})
              </h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {quizData.questions.map((q, idx) => (
                  <div key={idx} className="bg-dark-700/50 p-3 rounded border border-white/10">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <p className="font-semibold text-sm mb-2">{idx + 1}. {q.question}</p>
                        <ul className="text-xs text-gray-400 space-y-1 ml-4">
                          {q.options.map((opt, i) => (
                            <li key={i} className={opt === q.correctAnswer ? 'text-green-400 font-semibold' : ''}>
                              {opt} {opt === q.correctAnswer && '✓'}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        onClick={() => handleRemoveQuestion(idx)}
                        className="text-red-400 hover:text-red-300 px-2"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default CreateQuiz;
