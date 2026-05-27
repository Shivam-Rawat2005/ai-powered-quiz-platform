# Quick Start Guide - AI Quiz Platform

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
npm run install:all
```

### Step 2: Configure Environment
Create `.env` in the `server` folder:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
JWT_SECRET=your_random_secret_key_here
OPENAI_API_KEY=sk-your-openai-key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Step 3: Run the Platform
```bash
npm run dev
```

Open your browser:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## 🎯 First Time Usage

### Create a Faculty Account
1. Click "Get Started"
2. Fill registration form
3. Select **"Faculty"** role
4. Click Register

### Create Your First Quiz
1. Go to Dashboard → Click "Create Quiz"
2. Enter quiz title and details
3. **Option A - Manual**: Add questions manually
4. **Option B - AI**: 
   - Enter topic (e.g., "Photosynthesis")
   - Set difficulty and number of questions
   - Click "Generate Questions"
   - Review and add to quiz
5. Click "Create Quiz"

### Share with Students
1. Publish the quiz (Dashboard → Publish button)
2. Share quiz link

### View Student Results
1. Students can attempt quizzes from their dashboard
2. View their results with detailed analytics

---

## 📚 Main Pages

| Page | User | Purpose |
|------|------|---------|
| Landing | All | Intro & Login/Register |
| Login/Register | All | Authentication |
| Student Dashboard | Student | View quizzes & results |
| Faculty Dashboard | Faculty | Manage quizzes |
| Create Quiz | Faculty | New quiz creation |
| Quiz Attempt | Student | Take quiz |
| Result Detail | Both | View performance |

---

## 🔑 API Quick Reference

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
```

### Quizzes
```
GET    /api/quizzes                 # All published
POST   /api/quizzes                 # Create new
GET    /api/quizzes/user/my-quizzes # Your quizzes
GET    /api/quizzes/:id
PUT    /api/quizzes/:id
DELETE /api/quizzes/:id
PATCH  /api/quizzes/:id/publish
```

### Results
```
POST   /api/results/submit          # Submit attempt
GET    /api/results/my-results      # Get your results
GET    /api/results/stats           # Get statistics
GET    /api/results/:id             # View result
```

### AI
```
POST   /api/ai/generate              # Generate questions
POST   /api/ai/create-quiz           # Create quiz from AI
```

---

## 🧪 Test Accounts

To quickly test the platform:

### Faculty Test
```
Email: faculty@test.com
Password: password123
Role: Faculty
```

### Student Test
```
Email: student@test.com
Password: password123
Role: Student
```

Register these accounts in the app first.

---

## ⚙️ Configuration

### MongoDB Atlas Setup (Recommended)
1. Go to mongodb.com/cloud/atlas
2. Sign up free
3. Create cluster
4. Get connection string
5. Update `MONGO_URI` in `.env`

### OpenAI API
1. Visit platform.openai.com
2. Get API key
3. Add to `OPENAI_API_KEY` in `.env`
4. Ensure account has credits

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Port 5000 in use | `PORT=5001 npm run dev` |
| MongoDB error | Check `MONGO_URI` |
| OpenAI error | Verify API key & credits |
| CORS error | Check `FRONTEND_URL` |

---

## 📦 Project Files

```
/server
  ├── server.js           # Main entry
  ├── models/             # Mongoose schemas
  ├── controllers/        # Business logic
  ├── routes/             # API endpoints
  └── middleware/         # Auth & roles

/client
  ├── src/
  │   ├── pages/         # Page components
  │   ├── components/    # UI components
  │   ├── services/      # API calls
  │   ├── context/       # Auth state
  │   └── App.jsx
```

---

## 🚀 Next Steps

1. **Customize** styling in `client/src/index.css`
2. **Add more** question types
3. **Implement** scheduling features
4. **Deploy** to production (Vercel + Railway)

---

Happy building! 🎓✨
