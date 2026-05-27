# 🔍 Troubleshooting Guide

## Common Issues & Solutions

### 1. MongoDB Connection Issues

#### Error: `MongooseServerSelectionError`
**Cause**: Cannot connect to MongoDB

**Solutions**:
```bash
# Check if MONGO_URI is correct
echo $MONGO_URI  # Linux/Mac
echo %MONGO_URI% # Windows

# Verify MongoDB Atlas:
# 1. Go to MongoDB Atlas
# 2. Check cluster status
# 3. Add your IP to whitelist:
#    - Security > Network Access > Add IP Address
# 4. Copy connection string with password
```

**Connection String Format**:
```
mongodb+srv://username:password@cluster.mongodb.net/database_name?retryWrites=true&w=majority
```

#### Error: `authorization failed`
**Cause**: Wrong MongoDB username/password

**Solution**:
```bash
# Reset password in MongoDB Atlas:
# 1. Go to Database Access
# 2. Edit user password
# 3. Update .env with new password
```

---

### 2. OpenAI API Issues

#### Error: `401 Unauthorized`
**Cause**: Invalid API key

**Solution**:
```bash
# 1. Go to platform.openai.com/api-keys
# 2. Create new API key (old one might be revoked)
# 3. Update OPENAI_API_KEY in .env
# 4. Restart server
```

#### Error: `429 Rate Limited`
**Cause**: Too many requests or quota exceeded

**Solution**:
```bash
# Check account status:
# 1. Visit usage.openai.com
# 2. Check remaining credits
# 3. Add payment method if needed
# 4. Try again after rate limit period
```

#### Error: `500 Internal Server Error` on AI generation
**Cause**: Model error or API issue

**Solution**:
```bash
# Try with fewer questions first:
# numberOfQuestions: 5 (instead of 20)

# Check if API key has access to claude-3-5-sonnet-20241022
# If not, fallback to gpt-4 or gpt-3.5-turbo
```

---

### 3. Port Already in Use

#### Error: `EADDRINUSE: address already in use :::5000`
**Cause**: Port 5000 is already being used

**Solutions**:

**Option 1: Find and kill the process**
```bash
# Linux/Mac
lsof -i :5000
kill -9 <PID>

# Windows (PowerShell)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Option 2: Use different port**
```bash
# Update .env
PORT=5001

# Or run directly
PORT=5001 npm run dev
```

---

### 4. CORS Errors

#### Error: `Access to XMLHttpRequest has been blocked by CORS policy`
**Cause**: Frontend and backend not properly configured

**Solution**:
```javascript
// Check vite.config.js proxy:
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true
    }
  }
}

// Check server CORS:
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));
```

**Update .env**:
```
FRONTEND_URL=http://localhost:5173
```

---

### 5. Authentication Issues

#### Error: `Invalid token` or token expires immediately
**Cause**: JWT_SECRET changed or not set

**Solution**:
```bash
# Generate strong secret:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Update .env:
JWT_SECRET=<generated_secret>

# Clear localStorage in browser:
# DevTools > Application > Storage > localStorage > Clear
```

#### Stuck on login page
**Cause**: Auth context not working

**Solution**:
```bash
# 1. Check browser console for errors
# 2. Verify token is stored in localStorage
# 3. Clear localStorage and try again
# 4. Check backend is running (http://localhost:5000/health)
```

---

### 6. Frontend Issues

#### Blank page with no content
**Cause**: React or Vite error

**Solution**:
```bash
# 1. Check browser console (F12)
# 2. Check terminal for build errors
# 3. Clear browser cache (Ctrl+Shift+Delete)
# 4. Restart dev server:
cd client
npm run dev
```

#### Module not found errors
**Cause**: Dependencies not installed

**Solution**:
```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

#### Styling not applied
**Cause**: Tailwind not processing

**Solution**:
```bash
# Ensure tailwind.config.js has correct content paths
content: ["./index.html", "./src/**/*.{js,jsx}"]

# Restart dev server
npm run dev
```

---

### 7. Backend Issues

#### Error: `Cannot find module`
**Cause**: Dependencies not installed

**Solution**:
```bash
cd server
rm -rf node_modules package-lock.json
npm install
```

#### Error: `ReferenceError: require is not defined`
**Cause**: ES6 modules not configured

**Solution**:
```javascript
// package.json should have:
"type": "module"

// Use import instead of require:
import express from 'express';
```

#### Server crashes immediately
**Cause**: Missing environment variables

**Solution**:
```bash
# Verify all required variables are set:
echo $MONGO_URI
echo $JWT_SECRET
echo $OPENAI_API_KEY

# If missing, add to .env
```

---

### 8. Quiz Creation Issues

#### AI questions not generating
**Cause**: OpenAI API error

**Solution**:
```bash
# 1. Check OpenAI API status
# 2. Verify API key is valid
# 3. Try with fewer questions (5 instead of 20)
# 4. Check server logs for error details
```

#### Questions not saving
**Cause**: Database error

**Solution**:
```bash
# 1. Check MongoDB connection
# 2. Verify questions have all required fields
# 3. Check for validation errors in server console
```

---

### 9. Quiz Attempt Issues

#### Timer not working
**Cause**: JavaScript interval issue

**Solution**:
```bash
# 1. Refresh the page
# 2. Clear browser cache
# 3. Check browser console for errors
# 4. Try in incognito mode
```

#### Answers not saving
**Cause**: State management issue

**Solution**:
```bash
# 1. Check browser console
# 2. Verify form submission works
# 3. Try submitting immediately
# 4. Check backend API response
```

---

### 10. Performance Issues

#### Slow quiz loading
**Cause**: Large number of questions

**Solution**:
```bash
# Optimize MongoDB queries:
# Add indexes in server/config/database.js

db.collection('quizzes').createIndex({ createdBy: 1 })
db.collection('results').createIndex({ student: 1 })
```

#### Slow AI generation
**Cause**: OpenAI API response time

**Solution**:
```bash
# 1. Try with fewer questions first
# 2. Check OpenAI status
# 3. Use simpler prompts
# 4. Implement caching
```

---

## 🔧 Debugging Tips

### Enable Debug Logging

**Backend**:
```bash
# Add to server.js
import debug from 'debug';
const log = debug('app:*');

log('Request received:', req.body);
```

**Frontend**:
```javascript
// In api.js
apiClient.interceptors.response.use(
  response => {
    console.log('API Response:', response.data);
    return response;
  },
  error => {
    console.error('API Error:', error.response?.data);
    return Promise.reject(error);
  }
);
```

### Browser DevTools

1. **Open DevTools** (F12)
2. **Network Tab**: Check API calls
3. **Console Tab**: Look for errors
4. **Storage Tab**: Check localStorage & cookies
5. **Application Tab**: Check service workers

### Server Debugging

```bash
# Add detailed logging
# In server.js:
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

# Run with debug output
DEBUG=* npm run dev
```

---

## 📋 Health Checks

### Verify Setup

```bash
# 1. Check backend is running
curl http://localhost:5000/health

# 2. Check MongoDB connection
node -e "require('mongoose').connect(process.env.MONGO_URI).then(() => console.log('Connected')).catch(e => console.error(e))"

# 3. Check OpenAI API
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"

# 4. Check frontend is running
curl http://localhost:5173
```

---

## 🆘 Still Need Help?

1. **Check Logs**: Look in server console
2. **Browser Console**: F12 > Console tab
3. **Network Requests**: F12 > Network tab
4. **Search**: Google the exact error message
5. **Stack Overflow**: Tag: [nodejs] [react] [mongodb]

---

**Remember**: Most issues are environment variable related!
Always double-check `.env` first.
