import { useState } from 'react';
import Leaderboard from '../components/Leaderboard';
import '../styles/LeaderboardPage.css';

export default function LeaderboardPage() {
  const [leaderboardType, setLeaderboardType] = useState('overall');
  const [quizId, setQuizId] = useState('');
  const [username, setUsername] = useState('');

  return (
    <div className="leaderboard-page">
      <div className="page-header">
        <h1>🏆 Quiz Leaderboards</h1>
        <p>View rankings and compete with other students</p>
      </div>

      {/* Tab Selection */}
      <div className="tab-buttons">
        <button
          className={`tab-btn ${leaderboardType === 'overall' ? 'active' : ''}`}
          onClick={() => setLeaderboardType('overall')}
        >
          📊 Overall Ranking
        </button>
        <button
          className={`tab-btn ${leaderboardType === 'quiz' ? 'active' : ''}`}
          onClick={() => setLeaderboardType('quiz')}
        >
          🎯 Quiz Specific
        </button>
      </div>

      {/* Quiz ID Input (only for quiz leaderboard) */}
      {leaderboardType === 'quiz' && (
        <div className="quiz-id-input">
          <label>Select Quiz: </label>
          <input
            type="text"
            placeholder="Enter Quiz ID"
            value={quizId}
            onChange={(e) => setQuizId(e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Search by username (optional)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input-field"
            style={{ maxWidth: 300 }}
          />
          {!quizId && (
            <p className="hint">Please enter a quiz ID to view its leaderboard</p>
          )}
        </div>
      )}

      {/* Leaderboard Component */}
      {leaderboardType === 'overall' || quizId ? (
        <Leaderboard
          quizId={quizId}
          type={leaderboardType}
          username={username}
          key={`${leaderboardType}-${quizId}-${username}`}
        />
      ) : null}
    </div>
  );
}
