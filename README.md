# AI-Powered Quiz Platform 🎓

A production-ready, full-stack quiz platform with AI-powered question generation, comprehensive analytics, and role-based access control.

## Features ✨

- **AI Question Generation**: Automatically generate quiz questions using OpenAI API (Claude 3.5 Sonnet)
- **Dual Role System**: Support for students and faculty with role-based access control
- **Real-time Quiz Attempts**: Interactive quiz interface with timer and question navigation
- **Detailed Analytics**: Comprehensive performance tracking with charts and statistics
- **Beautiful UI**: Dark theme with glassmorphism, smooth animations, and responsive design
- **JWT Authentication**: Secure user authentication with token-based sessions
- **MongoDB Integration**: Robust data persistence with Mongoose ODM

## Tech Stack 🛠️

### Frontend
- **React 18** with Vite for fast development
- **React Router** for client-side routing
- **Tailwind CSS** for styling
- **Framer Motion** for smooth animations
- **Recharts** for interactive charts and analytics
- **Axios** for API communication

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **OpenAI API** for AI question generation
- **JWT** for authentication
- **bcryptjs** for password hashing

## Project Structure 📁

```
ai_quiz_platform/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable components
│   │   ├── services/         # API services
│   │   ├── context/          # Auth context
│   │   ├── App.jsx
│   │   └── index.css         # Global styles
│   ├── vite.config.js
│   └── package.json
├── server/                    # Node.js Backend
│   ├── models/               # Mongoose models
│   ├── routes/               # API routes
│   ├── controllers/          # Route controllers
│   ├── middleware/           # Authentication & authorization
│   ├── config/               # Database configuration
│   ├── server.js
│   └── package.json
├── package.json              # Root package.json
└── README.md
```

## Prerequisites ✅

- Node.js v16+ and npm
- MongoDB (local or cloud, e.g., MongoDB Atlas)
- OpenAI API key (for AI question generation)
- Git

## Installation 📦

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ai_quiz_platform
```

### 2. Install Dependencies
```bash
npm run install:all
```

This will install dependencies for the root, server, and client.

### 3. Configure Environment Variables

#### Server Configuration (.env)
Create a `.env` file in the `server` directory:

```bash
# MongoDB Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ai_quiz_db

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_strong

# OpenAI API Key
OPENAI_API_KEY=sk-your-openai-api-key-here

# Server Port
PORT=5000

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

### 4. MongoDB Setup

#### Option A: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a cluster
4. Get the connection string
5. Replace `MONGO_URI` in `.env`

#### Option B: Local MongoDB
```bash
# Install MongoDB Community Edition (if not already installed)
# Then start MongoDB service
mongod
```

### 5. OpenAI API Setup
1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add it to your `.env` file as `OPENAI_API_KEY`

## Running the Application 🚀

### Development Mode (Concurrently)
Run both frontend and backend simultaneously:

```bash
npm run dev
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

### Individual Development

#### Terminal 1 - Backend
```bash
cd server
npm run dev
```

#### Terminal 2 - Frontend
```bash
cd client
npm run dev
```

### Production Build
```bash
npm run build
```

## API Endpoints 📡

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Quizzes
- `GET /api/quizzes` - Get all published quizzes
- `GET /api/quizzes/:id` - Get quiz by ID
- `POST /api/quizzes` - Create new quiz (Faculty)
- `PUT /api/quizzes/:id` - Update quiz (Faculty)
- `DELETE /api/quizzes/:id` - Delete quiz (Faculty)
- `PATCH /api/quizzes/:id/publish` - Publish quiz (Faculty)
- `GET /api/quizzes/user/my-quizzes` - Get user's quizzes

### Results & Analytics
- `POST /api/results/submit` - Submit quiz attempt
- `GET /api/results/my-results` - Get student's results
- `GET /api/results/:id` - Get result detail
- `GET /api/results/stats` - Get student statistics

### AI Question Generation
- `POST /api/ai/generate` - Generate questions using AI
- `POST /api/ai/create-quiz` - Create quiz from AI questions

## Usage Guide 🎯

### For Students

1. **Register** as a Student
   - Fill in first name, last name, email, password
   - Select "Student" role

2. **Dashboard**
   - View available quizzes
   - Check your statistics and performance charts
   - View previous quiz results

3. **Attempt Quiz**
   - Select a quiz from available quizzes
   - Read quiz details and click "Start Quiz"
   - Answer all questions within time limit
   - Submit your attempt

4. **View Results**
   - See your score, accuracy, and performance metrics
   - View topic-wise breakdown
   - Review correct vs incorrect answers

### For Faculty

1. **Register** as Faculty
   - Fill in your details
   - Select "Faculty" role

2. **Create Quiz**
   - Go to "Create Quiz" button
   - Choose between:
     - **Manual Mode**: Enter questions and options manually
     - **AI Mode**: Generate questions automatically using AI
   - Set quiz difficulty, time limit, passing score
   - Publish quiz to make it available for students

3. **Dashboard**
   - View all your created quizzes
   - See statistics (total, published, drafts)
   - Manage quizzes (edit, delete, publish)

4. **AI Question Generation**
   - Specify topic and difficulty level
   - Enter number of questions needed
   - AI generates structured multiple-choice questions
   - Review and add to your quiz

## Key Features Explained 🎓

### AI Question Generation
- Uses OpenAI's Claude 3.5 Sonnet model
- Generates properly formatted multiple-choice questions
- Validates response format and structure
- Supports easy, medium, and hard difficulty levels

### Quiz Attempt System
- Real-time timer with countdown
- Question navigation between previous and next
- Quick-view grid for jumping to specific questions
- Automatic submission when time runs out
- Prevents changing answers after submission

### Analytics Dashboard
- **Line Charts**: Progress tracking over time
- **Bar Charts**: Performance by topic
- **Pie Charts**: Overall accuracy distribution
- **Statistics Cards**: Key metrics at a glance

### Authentication & Security
- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Protected routes on frontend and backend
- Token expiration (7 days)

## Database Models 🗄️

### User
- firstName, lastName, email, password, role
- Timestamps (createdAt, updatedAt)
- References to quizzes and results

### Quiz
- title, description, topic, difficulty
- Array of questions with options and correct answers
- Time limit, passing score, publish status
- Creator reference, AI generation flag

### Result
- Student reference, quiz reference
- Detailed answer tracking (question, selected, correct)
- Score calculation and pass/fail status
- Topic-wise performance breakdown
- Time spent on quiz

### ScheduledTest
- Quiz reference, scheduled date and time
- Assigned students with individual statuses
- Faculty management

## Environment Variables Reference 🔐

```env
# MongoDB - Connection string for your database
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/db_name

# JWT - Secret key for token signing (use strong random string)
JWT_SECRET=your_random_secret_key_min_32_chars

# OpenAI - API key from platform.openai.com
OPENAI_API_KEY=sk-...

# Server - Port number
PORT=5000

# Frontend - URL for CORS
FRONTEND_URL=http://localhost:5173
```

## Troubleshooting 🔧

### MongoDB Connection Error
- Verify `MONGO_URI` is correct
- Check network access in MongoDB Atlas
- Ensure database user has proper permissions

### OpenAI API Error
- Verify API key is valid and has credits
- Check API key format starts with `sk-`
- Ensure API key has necessary permissions

### CORS Error
- Verify `FRONTEND_URL` matches your frontend URL
- Check backend server is running on correct port

### Port Already in Use
```bash
# Find process using port
lsof -i :5000        # Linux/Mac
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>        # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

## Performance Considerations ⚡

- MongoDB indexes on frequently queried fields
- JWT tokens cached in localStorage
- API responses optimized with selective population
- Debounced API calls on frontend
- Lazy loading for quiz questions

## Security Best Practices 🔒

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens signed with strong secret
- CORS enabled only for specified frontend URL
- Input validation with express-validator
- SQL injection prevention (using Mongoose)
- XSS protection through React's built-in escaping

## Future Enhancements 🚀

- [ ] Real-time collaboration on quiz creation
- [ ] Export quiz results as PDF
- [ ] Timed quiz assignments
- [ ] Student performance notifications
- [ ] Quiz difficulty recommendations
- [ ] Social sharing of results
- [ ] Mobile app with React Native
- [ ] WebSocket for real-time updates
- [ ] Question bank versioning
- [ ] Custom theme support

## Contributing 🤝

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License 📄

This project is licensed under the ISC License - see the LICENSE file for details.

## Support 💬

For issues, questions, or suggestions:
1. Create an issue on GitHub
2. Provide detailed description and steps to reproduce
3. Include screenshots if applicable

## Credits 🙏

- React & Vite for frontend framework
- Express.js for backend framework
- MongoDB for database
- OpenAI for AI capabilities
- Tailwind CSS for styling
- Framer Motion for animations
- Recharts for data visualization

---

**Happy Learning! 📚✨**
#   a i - p o w e r e d - q u i z - p l a t f o r m  
 