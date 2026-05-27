# Leaderboard Feature Guide

## Overview
A complete leaderboard system with two types of rankings:
1. **Per-Quiz Leaderboard** - Top performers for a specific quiz
2. **Overall Leaderboard** - Top performers across all quizzes

---

## API ENDPOINTS

### 1. Per-Quiz Leaderboard
```
GET /api/leaderboard/quiz/:quizId?sort=desc
```

**Query Parameters:**
- `sort` (optional): `"asc"` or `"desc"` (default: `"desc"`)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "leaderboard": [
    {
      "studentName": "John Doe",
      "score": 95,
      "correctAnswers": 19,
      "totalQuestions": 20,
      "timeTaken": 450
    },
    ...
  ]
}
```

**Example Requests:**
```
# Highest to Lowest (Default)
GET /api/leaderboard/quiz/507f1f77bcf86cd799439011

# Lowest to Highest
GET /api/leaderboard/quiz/507f1f77bcf86cd799439011?sort=asc
```

---

### 2. Overall Leaderboard
```
GET /api/leaderboard/overall?sort=desc
```

**Query Parameters:**
- `sort` (optional): `"asc"` or `"desc"` (default: `"desc"`)

**Response:**
```json
{
  "success": true,
  "count": 10,
  "leaderboard": [
    {
      "studentName": "Jane Smith",
      "totalScore": 285,
      "attemptCount": 3,
      "averageScore": 95
    },
    ...
  ]
}
```

**Example Requests:**
```
# Highest to Lowest (Default)
GET /api/leaderboard/overall

# Lowest to Highest
GET /api/leaderboard/overall?sort=asc
```

---

## FRONTEND USAGE

### 1. Display Overall Leaderboard
```jsx
import Leaderboard from '../components/Leaderboard';

export default function YourPage() {
  return (
    <Leaderboard type="overall" />
  );
}
```

### 2. Display Quiz-Specific Leaderboard
```jsx
import Leaderboard from '../components/Leaderboard';

export default function YourPage() {
  const quizId = "507f1f77bcf86cd799439011";
  
  return (
    <Leaderboard type="quiz" quizId={quizId} />
  );
}
```

### 3. Full Page Example
```jsx
import LeaderboardPage from '../pages/LeaderboardPage';

// Add to your router
<Route path="/leaderboard" element={<LeaderboardPage />} />
```

---

## DATABASE QUERIES EXPLAINED

### Per-Quiz Query (Simple)
```javascript
const results = await Result.find({ quiz: quizId })
  .populate('student', 'firstName lastName')
  .sort({ score: -1 }) // -1 for descending
  .lean();
```

**Why `.lean()`?**
- Returns plain JavaScript objects instead of Mongoose documents
- Faster for read-only operations
- Perfect for API responses

---

### Overall Query (Aggregation)
```javascript
const results = await Result.aggregate([
  // Step 1: Group by student and sum scores
  {
    $group: {
      _id: '$student',
      totalScore: { $sum: '$score' },
      attemptCount: { $sum: 1 },
      averageScore: { $avg: '$score' }
    }
  },
  // Step 2: Sort by total score
  { $sort: { totalScore: -1 } },
  // Step 3: Lookup student details
  {
    $lookup: {
      from: 'users',
      localField: '_id',
      foreignField: '_id',
      as: 'studentDetails'
    }
  },
  // Step 4: Flatten student array
  { $unwind: '$studentDetails' },
  // Step 5: Select final fields
  {
    $project: {
      studentName: { $concat: ['$studentDetails.firstName', ' ', '$studentDetails.lastName'] },
      totalScore: 1,
      attemptCount: 1,
      averageScore: { $round: ['$averageScore', 2] }
    }
  }
]);
```

**Why Aggregation?**
- Can perform complex calculations (sum, average, count)
- Can join multiple collections (lookup)
- Can transform data in pipeline
- More efficient than fetching and processing in JavaScript

---

## KEY FEATURES

### ✅ Sorting
- Sort highest to lowest (default)
- Sort lowest to highest
- Applied via query parameter: `?sort=asc`

### ✅ Performance
- Uses `.lean()` for simple queries
- Uses aggregation pipeline for complex queries
- Indexed queries (assuming indexes on quiz, student fields)

### ✅ UI/UX
- Medal emojis for top 3 (🥇🥈🥉)
- Responsive design (mobile, tablet, desktop)
- Loading and error states
- Clean table layout with hover effects

### ✅ Data Display
- **Per-Quiz**: Student name, score, correct answers, time taken
- **Overall**: Student name, total score, attempt count, average score

---

## FILES CREATED

```
server/
  ├── controllers/leaderboardController.js    # API logic
  ├── routes/leaderboardRoutes.js             # Route definitions
  └── server.js                                # (Updated with routes)

client/
  ├── components/Leaderboard.jsx              # Reusable component
  ├── pages/LeaderboardPage.jsx                # Full page view
  ├── styles/Leaderboard.css                   # Component styles
  └── styles/LeaderboardPage.css               # Page styles
```

---

## TESTING THE API

### Using cURL

```bash
# Test Overall Leaderboard
curl "http://localhost:5000/api/leaderboard/overall"

# Test with ascending sort
curl "http://localhost:5000/api/leaderboard/overall?sort=asc"

# Test Quiz Leaderboard (replace with actual quizId)
curl "http://localhost:5000/api/leaderboard/quiz/507f1f77bcf86cd799439011"
```

### Using Postman/Thunder Client
1. Create new request
2. Method: GET
3. URL: `http://localhost:5000/api/leaderboard/overall`
4. Click Send

---

## NEXT STEPS (Optional Enhancements)

If you want to add more features later:

1. **Filters**
   - Filter by date range
   - Filter by subject/topic

2. **Pagination**
   - Top 10, top 50, etc.
   - Offset/limit parameters

3. **Badges/Achievements**
   - 100% score badge
   - Consistency badge (high average)

4. **User Profiles**
   - Click on student name to see their stats
   - Personal performance page

5. **Analytics**
   - Most attempts quiz
   - Average score trend
   - Student comparison

---

## TROUBLESHOOTING

### Issue: "404 - Leaderboard API not found"
**Solution**: Make sure leaderboard routes are imported in `server.js`:
```javascript
import leaderboardRoutes from './routes/leaderboardRoutes.js';
app.use('/api/leaderboard', leaderboardRoutes);
```

### Issue: "Student name not showing"
**Solution**: Check that Result model has proper `populate` configuration:
```javascript
.populate('student', 'firstName lastName')
```

### Issue: "Slow leaderboard loading"
**Solution**: 
- Add database indexes on `quiz` and `student` fields
- Use `.lean()` for simple queries
- Implement caching for overall leaderboard

---

## SUMMARY

You now have a complete leaderboard system with:
- ✅ Backend APIs (2 endpoints)
- ✅ Frontend Component (reusable)
- ✅ Frontend Page (full view)
- ✅ Styling (responsive design)
- ✅ Sorting capability
- ✅ Error handling
- ✅ Loading states

All code is beginner-friendly and well-commented! 🎉
