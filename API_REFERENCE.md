# 📚 API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

Register a new user (Student or Faculty)

**Request Body**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123",
  "role": "student"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

**Errors**:
- 400: Email already registered
- 400: Passwords do not match
- 400: Validation errors

---

### 2. Login User
**POST** `/auth/login`

Login with email and password

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

**Errors**:
- 400: Missing email or password
- 401: Invalid email or password

---

### 3. Get Current User
**GET** `/auth/me`

Get authenticated user's information

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student",
    "profilePicture": null
  }
}
```

**Errors**:
- 401: No token provided
- 401: Invalid token

---

## Quiz Endpoints

### 1. Get All Published Quizzes
**GET** `/quizzes`

Retrieve all published quizzes

**Query Parameters**:
- `limit` (optional): Number of quizzes to return
- `skip` (optional): Number of quizzes to skip

**Response** (200):
```json
{
  "success": true,
  "count": 5,
  "quizzes": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "General Knowledge",
      "description": "Test your GK",
      "topic": "General",
      "totalQuestions": 10,
      "difficulty": "medium",
      "timeLimit": 30,
      "passingScore": 70,
      "isPublished": true,
      "generatedByAI": false,
      "attempts": 15,
      "createdBy": {
        "_id": "507f1f77bcf86cd799439012",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@example.com"
      },
      "createdAt": "2024-04-27T10:00:00Z",
      "updatedAt": "2024-04-27T10:00:00Z"
    }
  ]
}
```

---

### 2. Get Quiz by ID
**GET** `/quizzes/:id`

Get specific quiz details with questions

**Parameters**:
- `id`: Quiz ObjectId

**Response** (200):
```json
{
  "success": true,
  "quiz": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "General Knowledge",
    "description": "Test your GK",
    "topic": "General",
    "questions": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "question": "What is the capital of France?",
        "options": ["Paris", "London", "Berlin", "Madrid"],
        "correctAnswer": "Paris",
        "explanation": "Paris is the capital of France",
        "difficulty": "easy",
        "topic": "Geography"
      }
    ],
    "totalQuestions": 1,
    "difficulty": "medium",
    "timeLimit": 30,
    "passingScore": 70,
    "createdBy": {...},
    "createdAt": "2024-04-27T10:00:00Z"
  }
}
```

**Errors**:
- 404: Quiz not found

---

### 3. Create Quiz (Faculty Only)
**POST** `/quizzes`

Create a new quiz

**Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "title": "Python Basics",
  "description": "Basic Python concepts",
  "topic": "Programming",
  "difficulty": "easy",
  "timeLimit": 45,
  "passingScore": 75,
  "questions": [
    {
      "question": "What is a variable?",
      "options": [
        "A container for data",
        "A function",
        "A loop",
        "None of above"
      ],
      "correctAnswer": "A container for data",
      "explanation": "Variables store data values",
      "difficulty": "easy",
      "topic": "Programming"
    }
  ],
  "tags": ["python", "programming"],
  "generatedByAI": false
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Quiz created successfully",
  "quiz": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Python Basics",
    ...
  }
}
```

**Errors**:
- 400: Missing required fields
- 400: No questions provided
- 401: Not authenticated
- 403: Faculty role required

---

### 4. Update Quiz (Faculty Only)
**PUT** `/quizzes/:id`

Update existing quiz

**Parameters**:
- `id`: Quiz ObjectId

**Request Body** (same as Create):
```json
{
  "title": "Updated title",
  "description": "Updated description",
  ...
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Quiz updated successfully",
  "quiz": {...}
}
```

**Errors**:
- 404: Quiz not found
- 403: Not authorized (not creator)

---

### 5. Delete Quiz (Faculty Only)
**DELETE** `/quizzes/:id`

Delete a quiz

**Parameters**:
- `id`: Quiz ObjectId

**Response** (200):
```json
{
  "success": true,
  "message": "Quiz deleted successfully"
}
```

**Errors**:
- 404: Quiz not found
- 403: Not authorized

---

### 6. Publish Quiz (Faculty Only)
**PATCH** `/quizzes/:id/publish`

Publish a quiz to make it available for students

**Parameters**:
- `id`: Quiz ObjectId

**Response** (200):
```json
{
  "success": true,
  "message": "Quiz published successfully",
  "quiz": {
    ...
    "isPublished": true
  }
}
```

---

### 7. Get My Quizzes (Faculty)
**GET** `/quizzes/user/my-quizzes`

Get all quizzes created by current user

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "count": 3,
  "quizzes": [...]
}
```

---

## Results & Analytics Endpoints

### 1. Submit Quiz Attempt
**POST** `/results/submit`

Submit quiz attempt with answers

**Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "quizId": "507f1f77bcf86cd799439011",
  "answers": [
    {
      "questionId": "507f1f77bcf86cd799439013",
      "selectedAnswer": "Paris"
    },
    {
      "questionId": "507f1f77bcf86cd799439014",
      "selectedAnswer": null
    }
  ],
  "timeTaken": 1250
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Quiz attempt submitted successfully",
  "result": {
    "_id": "507f1f77bcf86cd799439015",
    "student": "507f1f77bcf86cd799439010",
    "quiz": "507f1f77bcf86cd799439011",
    "totalQuestions": 2,
    "correctAnswers": 1,
    "wrongAnswers": 1,
    "unattempted": 0,
    "score": 50,
    "timeTaken": 1250,
    "status": "fail",
    "answers": [
      {
        "questionId": "507f1f77bcf86cd799439013",
        "selectedAnswer": "Paris",
        "correctAnswer": "Paris",
        "isCorrect": true,
        "question": "What is the capital of France?",
        "options": ["Paris", "London", "Berlin", "Madrid"]
      }
    ],
    "topicWisePerformance": [
      {
        "topic": "Geography",
        "correct": 1,
        "total": 1,
        "percentage": 100
      }
    ],
    "createdAt": "2024-04-27T11:00:00Z"
  }
}
```

**Errors**:
- 400: Invalid request
- 404: Quiz not found
- 401: Not authenticated

---

### 2. Get My Results (Student)
**GET** `/results/my-results`

Get all quiz results for current student

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "count": 5,
  "results": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "quiz": {
        "_id": "507f1f77bcf86cd799439011",
        "title": "General Knowledge",
        "topic": "General",
        "difficulty": "medium"
      },
      "totalQuestions": 10,
      "correctAnswers": 8,
      "score": 80,
      "status": "pass",
      "createdAt": "2024-04-27T11:00:00Z"
    }
  ]
}
```

---

### 3. Get Result by ID
**GET** `/results/:id`

Get detailed result information

**Parameters**:
- `id`: Result ObjectId

**Response** (200):
```json
{
  "success": true,
  "result": {
    "_id": "507f1f77bcf86cd799439015",
    "student": {...},
    "quiz": {...},
    "totalQuestions": 10,
    "correctAnswers": 8,
    "wrongAnswers": 2,
    "score": 80,
    "status": "pass",
    "answers": [...],
    "topicWisePerformance": [...]
  }
}
```

**Errors**:
- 404: Result not found
- 403: Unauthorized access

---

### 4. Get Student Statistics
**GET** `/results/stats`

Get student's overall statistics

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "stats": {
    "totalAttempts": 15,
    "averageScore": 75.33,
    "passCount": 12,
    "failCount": 3,
    "totalTimeSpent": 45000
  }
}
```

---

## AI Endpoints

### 1. Generate Questions
**POST** `/ai/generate`

Generate quiz questions using AI

**Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "topic": "Photosynthesis",
  "description": "Biological process of plants converting sunlight",
  "difficulty": "medium",
  "numberOfQuestions": 5
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Generated 5 questions successfully",
  "count": 5,
  "questions": [
    {
      "question": "What is the primary purpose of photosynthesis?",
      "options": [
        "To produce energy for the plant",
        "To absorb water",
        "To release carbon dioxide",
        "To create soil nutrients"
      ],
      "correctAnswer": "To produce energy for the plant",
      "explanation": "Photosynthesis converts light energy into chemical energy",
      "difficulty": "medium",
      "topic": "Photosynthesis"
    }
  ]
}
```

**Errors**:
- 400: Missing required fields
- 400: Invalid number of questions (1-50)
- 401: Faculty role required
- 500: OpenAI API error

---

### 2. Create AI Quiz
**POST** `/ai/create-quiz`

Create a quiz from AI-generated questions

**Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "title": "Photosynthesis Quiz",
  "description": "Test your knowledge",
  "topic": "Biology",
  "difficulty": "medium",
  "timeLimit": 30,
  "passingScore": 70,
  "questions": [...]
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "AI Quiz created successfully",
  "quiz": {
    ...
    "generatedByAI": true,
    "tags": ["ai-generated"]
  }
}
```

---

## Error Responses

### Common Error Formats

**400 Bad Request**:
```json
{
  "success": false,
  "message": "Missing required fields",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

**401 Unauthorized**:
```json
{
  "success": false,
  "message": "No token provided. Please login.",
  "error": "Authentication required"
}
```

**403 Forbidden**:
```json
{
  "success": false,
  "message": "Access denied. Required role: faculty. You have: student"
}
```

**404 Not Found**:
```json
{
  "success": false,
  "message": "Quiz not found"
}
```

**500 Internal Server Error**:
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error details for debugging"
}
```

---

## Rate Limiting

Currently implemented for AI endpoints:
- Recommendations: Implement rate limiting for production
- Suggested: 100 requests per hour per user

---

## Pagination

For endpoints returning lists:
```
GET /api/quizzes?limit=10&skip=0
```

- `limit`: Number of items (default: 20, max: 100)
- `skip`: Number of items to skip (default: 0)

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"John",
    "lastName":"Doe",
    "email":"john@test.com",
    "password":"password123",
    "confirmPassword":"password123",
    "role":"student"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"john@test.com",
    "password":"password123"
  }'
```

### Get Quizzes
```bash
curl -X GET http://localhost:5000/api/quizzes \
  -H "Authorization: Bearer <token>"
```

### Submit Quiz
```bash
curl -X POST http://localhost:5000/api/results/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "quizId":"<quiz_id>",
    "answers":[...],
    "timeTaken":1250
  }'
```

---

## API Version
- Current: 1.0.0
- Last Updated: April 27, 2026

---

**For more information, see README.md**
