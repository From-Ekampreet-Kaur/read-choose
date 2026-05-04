require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcrypt');
const helmet = require('helmet');
const mongoSanitize = require('mongo-sanitize');
const validator = require('validator');

// Import Models
const User = require('./model/user');
const UserProgress = require('./model/userprogress');
const Chapter = require('./model/chapters');

// ============================================
// 1. INITIALIZE EXPRESS APP
// ============================================
const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ============================================
// 2. CONNECT TO MONGODB
// ============================================
async function connectDB() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readnchoose';
        
        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        
        console.log('✅ MongoDB Connected');
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err.message);
        // Retry connection after 5 seconds
        setTimeout(connectDB, 5000);
    }
}

connectDB();

// ============================================
// 3. SECURITY MIDDLEWARE
// ============================================

// Helmet - Set HTTP security headers
app.use(helmet());

// Body parser with size limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Data sanitization against NoSQL injection
app.use(mongoSanitize());

// ============================================
// 4. STATIC FILES & VIEW ENGINE
// ============================================
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ============================================
// 5. SESSION CONFIGURATION
// ============================================
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
    console.error('❌ SESSION_SECRET not set in environment variables!');
    process.exit(1);
}

app.use(session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readnchoose',
        touchAfter: 24 * 3600 // Lazy session update
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 1 day
        secure: NODE_ENV === 'production', // HTTPS only in production
        httpOnly: true, // Prevents XSS attacks
        sameSite: 'strict' // CSRF protection
    },
    name: 'sessionId' // Don't expose Express version
}));

// ============================================
// 6. MIDDLEWARE TO ATTACH SESSION TO LOCALS
// ============================================
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

// ============================================
// 7. AUTHENTICATION MIDDLEWARE
// ============================================
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

// ============================================
// 8. INPUT VALIDATION MIDDLEWARE
// ============================================
function validateEmail(email) {
    return validator.isEmail(email);
}

function validatePassword(password) {
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
}

function validateUsername(username) {
    // 3-20 alphanumeric characters and underscores
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
}

// ============================================
// 9. ROUTES - AUTHENTICATION
// ============================================

// Register Page
app.get('/register', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    res.render('auth/register_IMPROVED', { title: 'Register', errors: [] });
});

// Register Handler
app.post('/register', async (req, res) => {
    try {
        const { username, email, password, passwordConfirm } = req.body;
        const errors = [];

        // Validation
        if (!username || !email || !password || !passwordConfirm) {
            errors.push('All fields are required');
        }

        if (password !== passwordConfirm) {
            errors.push('Passwords do not match');
        }

        if (!validateUsername(username)) {
            errors.push('Username must be 3-20 characters (alphanumeric and underscores)');
        }

        if (!validateEmail(email)) {
            errors.push('Please enter a valid email');
        }

        if (!validatePassword(password)) {
            errors.push('Password must be at least 8 characters with uppercase, lowercase, and number');
        }

        if (errors.length > 0) {
            return res.render('auth/register_IMPROVED', { title: 'Register', errors });
        }

        // Check if user exists
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            errors.push('Email or username already in use');
            return res.render('auth/register_IMPROVED', { title: 'Register', errors });
        }

        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });

        console.log(`✅ New user registered: ${email}`);
        return res.status(201).render('auth/register_IMPROVED', {
            title: 'Register',
            message: 'User registered successfully! Redirecting...',
            errors: [],
            redirect: '/login'
        });

    } catch (error) {
        console.error('Registration error:', error.message);
        return res.status(500).render('auth/register_IMPROVED', {
            title: 'Register',
            errors: ['An error occurred during registration. Please try again.']
        });
    }
});

// Login Page
app.get('/login', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    res.render('auth/login_IMPROVED', { title: 'Login', errors: [] });
});

// Login Handler
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const errors = [];

        if (!email || !password) {
            errors.push('Please provide email and password');
            return res.render('auth/login_IMPROVED', { title: 'Login', errors });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await bcrypt.compare(password, user.password))) {
            errors.push('Invalid email or password');
            return res.render('auth/login_IMPROVED', { title: 'Login', errors });
        }

        // Set session
        req.session.userId = user._id;
        req.session.username = user.username;

        console.log(`✅ User logged in: ${email}`);
        return res.redirect('/');

    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).render('auth/login_IMPROVED', {
            title: 'Login',
            errors: ['An error occurred during login. Please try again.']
        });
    }
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).send('Could not log out');
        }
        res.clearCookie('sessionId');
        res.redirect('/login');
    });
});

// ============================================
// 10. ROUTES - GAMEPLAY
// ============================================

// Homepage
app.get('/', requireLogin, async (req, res) => {
    try {
        const chapters = await Chapter.find({}, 'chapterId title');
        const userProgress = await UserProgress.findOne({ userId: req.session.userId }) || 
                            { currentChapter: 1, choicesMade: [] };

        res.render('home', {
            title: 'Read & Choose',
            chapters,
            userProgress,
            username: req.session.username
        });
    } catch (error) {
        console.error('Home route error:', error);
        res.status(500).render('404error', { message: 'Could not load home page' });
    }
});

// View Chapter
app.get('/chapter/:id', requireLogin, async (req, res) => {
    try {
        const chapterId = parseInt(req.params.id);

        // Validate chapter ID
        if (isNaN(chapterId) || chapterId < 1) {
            return res.status(400).render('404error', { message: 'Invalid chapter ID' });
        }

        // Get user progress
        const userProgress = await UserProgress.findOne({ userId: req.session.userId });
        const currentChapter = userProgress?.currentChapter || 1;

        // Check if user can access this chapter (no skipping ahead)
        if (chapterId > currentChapter) {
            return res.status(403).render('unauthorized', {
                message: "You haven't unlocked this chapter yet."
            });
        }

        // Get chapter data
        const chapter = await Chapter.findOne({ chapterId });

        if (!chapter) {
            return res.status(404).render('404error', { message: 'Chapter not found' });
        }

        // Filter choices based on conditions
        const filteredChoices = chapter.choices.filter(choice => {
            if (!choice.condition || choice.condition.length === 0) return true;
            return choice.condition.every(c => userProgress?.choicesMade.includes(c));
        });

        res.render('chapters/chapter_IMPROVED', {
            title: chapter.title,
            chapterId,
            text: chapter.text,
            choices: filteredChoices
        });

    } catch (error) {
        console.error('Chapter route error:', error);
        res.status(500).render('404error', { message: 'Error loading chapter' });
    }
});

// Make a choice
app.post('/choose', requireLogin, async (req, res) => {
    try {
        const { currentChapter, choiceText, nextChapter, addCondition } = req.body;

        // Validate input
        if (!currentChapter || !choiceText || !nextChapter) {
            return res.status(400).send('Invalid choice data');
        }

        const nextChapterNum = parseInt(nextChapter);
        if (isNaN(nextChapterNum) && nextChapter !== 'gameover' && nextChapter !== 'victory') {
            return res.status(400).send('Invalid next chapter');
        }

        // Update user progress
        const conditions = addCondition ? [choiceText, addCondition] : [choiceText];
        
        await UserProgress.findOneAndUpdate(
            { userId: req.session.userId },
            {
                $addToSet: { choicesMade: { $each: conditions } },
                $set: { currentChapter: nextChapter }
            },
            { new: true, upsert: true }
        );

        if (nextChapter === 'gameover') {
            return res.redirect('/gameover');
        }
        if (nextChapter === 'victory') {
            return res.redirect('/victory');
        }

        res.redirect(`/chapter/${nextChapter}`);

    } catch (error) {
        console.error('Choice handler error:', error);
        res.status(500).send('Error processing choice');
    }
});

// Game Over
app.get('/gameover', requireLogin, (req, res) => {
    res.render('gameover', { title: 'Game Over' });
});

// Victory
app.get('/victory', requireLogin, (req, res) => {
    res.render('victory', { title: 'Victory!' });
});

// ============================================
// 11. ERROR HANDLING
// ============================================

// 404 - Not Found
app.use((req, res) => {
    res.status(404).render('404error', {
        message: 'Page not found'
    });
});

// Global Error Handler
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);

    const statusCode = error.statusCode || 500;
    const message = NODE_ENV === 'production' 
        ? 'An error occurred' 
        : error.message;

    res.status(statusCode).render('404error', {
        message
    });
});

// ============================================
// 12. START SERVER
// ============================================
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT} (${NODE_ENV} mode)`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    process.exit(1);
});

module.exports = app;
