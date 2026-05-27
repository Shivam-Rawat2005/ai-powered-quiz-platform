import { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/Leaderboard.css';

export default function Leaderboard({ quizId, type = 'overall', username = '' }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState('desc');
  const [error, setError] = useState(null);

  // Fetch leaderboard data
  useEffect(() => {
    fetchLeaderboard();
  }, [sortOrder, type, quizId]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const base =
        type === 'quiz'
          ? `/api/leaderboard/quiz/${quizId}`
          : `/api/leaderboard/overall`;

      const params = new URLSearchParams({ sort: sortOrder });
      if (username && username.trim()) params.append('username', username.trim());

      const endpoint = `${base}?${params.toString()}`;

      const response = await axios.get(endpoint);

      if (response.data.success) {
        setLeaderboard(response.data.leaderboard);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch leaderboard');
      console.error('Leaderboard Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h2>
          {type === 'quiz'
            ? '📊 Quiz Leaderboard'
            : '🏆 Overall Leaderboard'}
        </h2>

        {/* Sort Dropdown */}
        <div className="sort-control">
          <label htmlFor="sort">Sort by Score: </label>
          <select
            id="sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="sort-select"
          >
            <option value="desc">High to Low</option>
            <option value="asc">Low to High</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && <p className="loading">Loading leaderboard...</p>}

      {/* Error State */}
      {error && <p className="error">❌ {error}</p>}

      {/* Leaderboard Table */}
      {!loading && !error && (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student Name</th>
              <th>
                {type === 'quiz' ? 'Score (%)' : 'Total Score'}
              </th>
              {type === 'quiz' && <th>Correct Answers</th>}
              {type === 'quiz' && <th>Time Taken</th>}
              {type === 'overall' && <th>Attempts</th>}
              {type === 'overall' && <th>Average Score</th>}
            </tr>
          </thead>
          <tbody>
            {leaderboard.length > 0 ? (
              leaderboard.map((entry, index) => (
                <tr key={index} className={index === 0 ? 'rank-1' : ''}>
                  <td className="rank-cell">
                    {index === 0
                      ? '🥇 1st'
                      : index === 1
                      ? '🥈 2nd'
                      : index === 2
                      ? '🥉 3rd'
                      : `${index + 1}th`}
                  </td>
                  <td>{entry.studentName}</td>
                  <td className="score-cell">
                    <strong>{entry.totalScore || entry.score}</strong>
                  </td>
                  {type === 'quiz' && (
                    <>
                      <td>{entry.correctAnswers}/{entry.totalQuestions}</td>
                      <td>{Math.floor(entry.timeTaken / 60)}m {entry.timeTaken % 60}s</td>
                    </>
                  )}
                  {type === 'overall' && (
                    <>
                      <td>{entry.attemptCount}</td>
                      <td>{entry.averageScore}%</td>
                    </>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-data">
                  No entries found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
