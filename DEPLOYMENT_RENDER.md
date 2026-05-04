# DEPLOYMENT GUIDE FOR RENDER

## ✅ STEP 1: PREPARE YOUR APPLICATION

### 1.1 Replace Files
```bash
# Backup your current files first
cp app.js app_old.js
cp package.json package_old.json

# Use the production versions
cp app_PRODUCTION.js app.js
cp package_IMPROVED.json package.json

# Update models
cp model/user_IMPROVED.js model/user.js
cp model/userprogress_IMPROVED.js model/userprogress.js
cp model/chapters_IMPROVED.js model/chapters.js

# Update views
cp views/auth/login_IMPROVED.ejs views/auth/login.ejs
cp views/auth/register_IMPROVED.ejs views/auth/register.ejs
cp views/chapters/chapter_IMPROVED.ejs views/chapters/chapter.ejs
cp views/layout_IMPROVED.ejs views/layout.ejs
cp views/components/navbar_IMPROVED.ejs views/components/navbar.ejs
cp views/components/footer_IMPROVED.ejs views/components/footer.ejs
# Views are already wired to the improved templates in the current codebase.
# If you create a fresh deployment branch, keep the *_IMPROVED.ejs files in place.
# Views are already using the improved filenames in this repo.
```

### 1.2 Create .env File (Local Development)
```bash
# Copy the example and fill in values
cp .env.example .env

# Edit .env:
MONGODB_URI=mongodb://127.0.0.1:27017/readnchoose
SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
NODE_ENV=development
```

### 1.3 Install New Dependencies
```bash
npm install
```

### 1.4 Create .gitignore (if not exists)
```bash
cat > .gitignore << EOF
node_modules/
.env
.env.local
.env.*.local
.DS_Store
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.vscode/
.idea/
dist/
build/
.next/
out/
EOF

git add .gitignore
```

---

## ✅ STEP 2: SET UP MONGODB ATLAS

### 2.1 Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free tier available)
3. Create a new project

### 2.2 Create a Cluster
1. Click "Build a Cluster"
2. Choose "Free" tier (M0)
3. Select your region (choose closest to Render)
4. Click "Create Cluster"
5. Wait 2-5 minutes for creation

### 2.3 Create Database User
1. In Atlas Dashboard, go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `readnchoose_user`
5. Password: Generate strong password (save it!)
6. Click "Add User"

### 2.4 Whitelist Render IP
1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0)
4. Confirm
   - **Note:** For production, whitelist only Render's IPs. Get them from Render docs.

### 2.5 Get Connection String
1. Go to "Clusters"
2. Click "Connect"
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` and `<username>`:
   ```
   mongodb+srv://readnchoose_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/readnchoose?retryWrites=true&w=majority
   ```

---

## ✅ STEP 3: PREPARE GIT REPOSITORY

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Production-ready version with security improvements"

# Push to GitHub
git push -u origin main
```

---

## ✅ STEP 4: DEPLOY ON RENDER

### 4.1 Create Render Account
1. Go to https://render.com
2. Sign up with GitHub
3. Authorize Render to access your repos

### 4.2 Create Web Service
1. Dashboard → "New +" → "Web Service"
2. Connect your GitHub repository
3. Fill in details:
   - **Name:** `readnchoose` (or your app name)
   - **Environment:** `Node`
   - **Region:** Choose closest region
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`

### 4.3 Add Environment Variables
1. In Render dashboard, go to your service
2. Scroll to "Environment Variables"
3. Add these variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | `mongodb+srv://readnchoose_user:PASSWORD@cluster0.xxxxx.mongodb.net/readnchoose?retryWrites=true&w=majority` |
| `SESSION_SECRET` | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `PORT` | Leave blank (Render sets this automatically) |

### 4.4 Deploy
1. Click "Create Web Service"
2. Render will start deploying
3. Watch the build logs
4. Once complete, you'll get a URL: `https://readnchoose.onrender.com`

---

## ✅ STEP 5: POST-DEPLOYMENT CHECKS

### 5.1 Verify Deployment
```bash
# Check if app is running
curl https://readnchoose.onrender.com/login

# You should see HTML (not an error)
```

### 5.2 Test Authentication
1. Visit your app URL
2. Register a new account
3. Login with credentials
4. Play through a chapter

### 5.3 Check Logs
- In Render dashboard, click "Logs"
- Look for "✅ Server running" message
- Check for any MongoDB errors

---

## ✅ STEP 6: SEED DATABASE (OPTIONAL)

### 6.1 Seed Chapters (Run Locally First)
```bash
# Create seedchapters_IMPROVED.js with all chapters
# Then run (with MONGODB_URI pointing to Atlas):
MONGODB_URI=mongodb+srv://... NODE_ENV=production node seedchapters_IMPROVED.js
```

### 6.2 Or Manually Add via MongoDB Atlas
1. In Atlas, go to "Collections"
2. Create collection: `chapters`
3. Insert documents with chapter data

---

## 🔥 TROUBLESHOOTING

### App Won't Start
```bash
# Check logs in Render dashboard
# Common issues:
# 1. SESSION_SECRET not set → add to env variables
# 2. MONGODB_URI wrong → verify connection string
# 3. PORT hardcoded → should use process.env.PORT
```

### Can't Connect to MongoDB
```bash
# Verify:
1. MongoDB Atlas cluster is running
2. User credentials are correct
3. IP whitelist includes Render (0.0.0.0/0 for testing)
4. Connection string is in .env on Render
```

### Slow Performance
```bash
# Solutions:
1. Upgrade MongoDB tier (M2 or higher)
2. Add indexes in MongoDB
3. Enable caching in Render
4. Compress assets
```

---

## 📋 PRODUCTION CHECKLIST

- [ ] .env file created and filled
- [ ] package.json has start script: `"start": "node app.js"`
- [ ] All hardcoded values removed (PORT, secrets, DB URL)
- [ ] Error handling added (try-catch blocks)
- [ ] Input validation implemented
- [ ] Security middleware added (Helmet, sanitize)
- [ ] MongoDB Atlas cluster created
- [ ] Database user created
- [ ] Connection string in env variables
- [ ] .gitignore includes .env
- [ ] Code pushed to GitHub
- [ ] Render service created
- [ ] Environment variables set on Render
- [ ] Deployment successful
- [ ] App accessible at public URL
- [ ] Registration/Login tested
- [ ] Game mechanics tested

---

## 💡 NEXT STEPS

1. **Add Email Verification:** Users should verify email before playing
2. **Add Analytics:** Track user behavior, playtime, choices
3. **Add Leaderboard:** Show top players
4. **Add Difficulty Levels:** Easy, Normal, Hard with different outcomes
5. **Add Save Games:** Let users save progress and resume
6. **Improve UI:** Add animations, better styling
7. **Add More Chapters:** Expand the story
8. **Add Mobile App:** React Native or Flutter version

---

## 🆘 SUPPORT

- Render Docs: https://render.com/docs
- MongoDB Atlas Help: https://www.mongodb.com/docs/atlas/
- Node.js Documentation: https://nodejs.org/docs/
- Express.js Guide: https://expressjs.com/

