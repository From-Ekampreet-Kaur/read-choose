# Read & Choose 📖

An interactive storytelling web application built with **Node.js, Express, EJS, and MongoDB**.

> **Status:** 🟢 Production-Ready | **Version:** 2.0.0

## 📋 Quick Start

### Prerequisites
- Node.js (v18+)
- npm
- MongoDB (local or MongoDB Atlas)

### Installation

```bash
# Clone repository
git clone <your-repo>
cd readnchoose

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB connection string and SESSION_SECRET
# Generate SESSION_SECRET: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Development

```bash
# Install dev dependencies
npm install -D nodemon

# Run with auto-reload
npm run dev

# Or run production mode
npm start

# Open browser
http://localhost:3000
```

### Database Seeding

```bash
# Populate database with chapters
npm run seed

# Or manually run
node seedchapters_IMPROVED.js
```

---

## 📁 Project Structure

```
readnchoose/
├── app.js                    # Main Express server
├── package.json              # Dependencies & scripts
├── .env.example              # Environment template
│
├── model/
│   ├── user.js              # User schema (with validation)
│   ├── userprogress.js      # Game progress tracking
│   └── chapters.js          # Story chapters
│
├── public/
│   ├── css/
│   │   └── style.css        # Global styles (production)
│   └── assets/
│       └── bgimg.jpg        # Background images
│
├── views/
│   ├── layout.ejs           # Main layout template
│   ├── home.ejs             # Chapter list
│   ├── gameover.ejs         # Game over screen
│   ├── victory.ejs          # Victory screen
│   ├── auth/
│   │   ├── login.ejs        # Login form
│   │   └── register.ejs     # Registration form
│   ├── chapters/
│   │   └── chapter.ejs      # Story chapter display
│   └── components/
│       ├── navbar.ejs       # Navigation bar
│       └── footer.ejs       # Footer
│
├── routers/
│   ├── auth.js              # Authentication routes
│   └── chapters.js          # Chapter routes
│
├── PRODUCTION_AUDIT.md      # Complete audit report
├── DEPLOYMENT_RENDER.md     # Render deployment guide
└── IMPLEMENTATION_SUMMARY.md # What's been improved
```

---

## 🔐 Security Features

✅ **Password Security**
- Bcrypt hashing (12 rounds)
- Password strength requirements (8+ chars, uppercase, lowercase, number)

✅ **Input Validation**
- Email validation
- Username validation (alphanumeric + underscore, 3-20 chars)
- All inputs sanitized against NoSQL injection

✅ **Session Management**
- Secure cookies (httpOnly, sameSite, secure in production)
- MongoDB session store
- 24-hour session expiration

✅ **HTTP Security**
- Helmet.js security headers
- CSRF protection
- XSS prevention

---

## 📱 Responsive Design

- ✅ Mobile-first approach
- ✅ Breakpoints: 480px, 768px
- ✅ Touch-friendly buttons
- ✅ Readable fonts on all devices
- ✅ Accessible forms and navigation

---

## 🎮 Gameplay Features

### User Authentication
- Register with email and password
- Login with credentials
- Secure logout
- Session persistence

### Story Progression
- Multiple chapters with branching narratives
- Choice-based gameplay
- Condition-based choices
- Game over and victory states
- Progress tracking

### User Progress
- Track current chapter
- Store all choices made
- Calculate game completion
- Time-based analytics

---

## 🌐 Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
# MongoDB connection
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/readnchoose

# Session security
SESSION_SECRET=your_very_long_random_secret_key_min_32_chars

# Server configuration
PORT=3000
NODE_ENV=development
```

---

## 📊 Database Schema

### Users
```javascript
{
  username: String (unique, validated),
  email: String (unique, validated),
  password: String (hashed),
  createdAt: Date,
  lastLogin: Date,
  isVerified: Boolean
}
```

### User Progress
```javascript
{
  userId: ObjectId (ref: User),
  currentChapter: Number,
  choicesMade: [String],
  timeSpent: Number,
  startedAt: Date,
  completedAt: Date,
  gameStatus: String (in-progress|won|lost|abandoned),
  difficulty: String (easy|normal|hard),
  score: Number
}
```

### Chapters
```javascript
{
  chapterId: Number (unique),
  title: String,
  text: [String],
  choices: [{
    text: String,
    next: Number,
    addCondition: String,
    condition: [String]
  }],
  difficulty: String,
  readCount: Number,
  avgTimeSpent: Number
}
```

---

## 🚀 Deployment

### Deploy to Render

**Quick Start:**
```bash
# 1. Push to GitHub
git add .
git commit -m "Production-ready"
git push

# 2. Create Render Web Service
# 3. Connect GitHub repository
# 4. Set environment variables (see DEPLOYMENT_RENDER.md)
# 5. Deploy!
```

**Full Instructions:** See `DEPLOYMENT_RENDER.md`

### Environment Variables for Render
- `MONGODB_URI` - MongoDB Atlas connection string
- `SESSION_SECRET` - Random secret key
- `NODE_ENV` - Set to `production`

---

## 📈 Performance

- ✅ Database indexes on frequently queried fields
- ✅ Optimized MongoDB queries
- ✅ Efficient session management
- ✅ Static file caching
- ✅ Minimal dependencies

---

## 🧪 Testing

### Manual Testing Checklist
- [ ] User registration
- [ ] User login
- [ ] User logout
- [ ] Chapter progression
- [ ] Choice saving
- [ ] Mobile responsiveness
- [ ] Form validation
- [ ] Error handling

### Testing on Different Devices
```bash
# Test on mobile
# Use Chrome DevTools: Ctrl+Shift+M (Windows) or Cmd+Shift+M (Mac)

# Test on different browsers
# - Chrome
# - Firefox
# - Safari
# - Edge
```

---

## 🛠️ Development Scripts

```bash
# Development with hot reload
npm run dev

# Production server
npm start

# Seed database with chapters
npm run seed

# Run linter (if configured)
npm run lint

# Run tests (if configured)
npm test
```

---

## 📝 API Routes

### Authentication
- `GET /register` - Registration form
- `POST /register` - Create new user
- `GET /login` - Login form
- `POST /login` - Authenticate user
- `GET /logout` - End session

### Gameplay
- `GET /` - Homepage (requires login)
- `GET /chapter/:id` - View specific chapter
- `POST /choose` - Submit choice
- `GET /gameover` - Game over screen
- `GET /victory` - Victory screen

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Solution: Check MONGODB_URI in .env file
Verify: MongoDB Atlas cluster is running
Test: mongosh "mongodb+srv://..." should connect
```

### Session Secret Not Set
```
Error: SESSION_SECRET not set in environment variables!
Solution: Add SESSION_SECRET to .env file
Generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
Solution: Kill process on port 3000 or use different port
Change: PORT=5000 in .env
```

### ENOENT - File Not Found
```
Error: ENOENT: no such file or directory
Solution: Make sure all files are in correct directories
Run: npm install (reinstall dependencies)
```

---

## 📚 Documentation

- `PRODUCTION_AUDIT.md` - Complete audit of issues and fixes
- `DEPLOYMENT_RENDER.md` - Step-by-step deployment guide
- `IMPLEMENTATION_SUMMARY.md` - All improvements made
- `.env.example` - Configuration template

---

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "Add feature"`
3. Push: `git push origin feature/your-feature`
4. Create pull request

---

## 📝 License

This project is licensed under the MIT License.

---

## 🙋 Support

- **Documentation:** See files in project root
- **MongoDB Help:** https://www.mongodb.com/docs/
- **Express Guide:** https://expressjs.com/
- **Node.js Docs:** https://nodejs.org/

---

## 🗺️ Roadmap

### Phase 1 (Done)
- ✅ Core gameplay mechanics
- ✅ User authentication
- ✅ Production-ready security
- ✅ Responsive design

### Phase 2 (Planned)
- 🔲 Email verification
- 🔲 Password reset
- 🔲 User dashboard
- 🔲 Leaderboard

### Phase 3 (Planned)
- 🔲 More chapters (20+)
- 🔲 Achievements system
- 🔲 User analytics
- 🔲 Admin panel

### Phase 4 (Future)
- 🔲 Multiplayer mode
- 🔲 Premium content
- 🔲 Mobile app
- 🔲 Monetization

---

**Last Updated:** April 29, 2026  
**Version:** 2.0.0  
**Status:** 🟢 Production-Ready

