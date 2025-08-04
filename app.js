const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcrypt');

const User = require('./model/user'); // User schema
const UserProgress = require('./model/userprogress'); // UserProgress schema

const app = express();

// ✅ Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/readnchoose', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// ✅ Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ✅ Session Setup
app.use(session({
    secret: 'supersecretkey', // Change this for production
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: 'mongodb://127.0.0.1:27017/readnchoose' }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// ✅ Make session available to EJS templates
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

// ✅ Middleware to check login
function requireLogin(req, res, next) {
    if (!req.session.userId) return res.redirect('/login');
    next();
}

// ✅ Story Data
const storychapters = {
    1: {
        title: 'Chapter 1: The Red Moon Rises',
        text: [
            'The town of Devgarh lay silent beneath the crimson sky. The rare Khooni Chaand — the Blood Moon — cast an eerie glow over the pine-covered hills.',
            'Most at St. Vincent’s College mocked the old tales of madness and betrayal tied to the red moon. But not Ishaan Kapoor. His grandfather once warned him, “It shows who people really are — even yourself.”',
            'Ishaan stared at the blood-red moon from his dorm window, unease twisting in his chest. Leaving the building, he wandered into the night, his feet unknowingly guiding him toward the abandoned amphitheater.',
            'There, lying cold and motionless on the stone steps, was Arjun. A clean stab wound. Blood pooled beneath him.',
            'Beside it, smeared in blood, a single word: "Ishaan." Shock gripped him. A sound — a voice? He turned. Nothing. Only the red moon watching, unblinking.'
        ],
        choices: [
            { text: 'Run into the forest', next: 2, addCondition: 'Went to Forest' },
            { text: 'Stay near the body', next: 3, addCondition: 'Stayed at Body' }
        ]
    },
    2: {
        title: 'Chapter 2: Into the Forest',
        text: [
            'The forest loomed like a beast, its shadows swallowing every sound. Ishaan’s heart thumped as he heard footsteps ahead. Someone was there.',
            'Branches cracked. A figure darted into the mist. Was it the killer?'
        ],
        choices: [
            { text: 'Follow the figure', next: 4, addCondition: 'Followed Figure' },
            { text: 'Search for clues around', next: 5, addCondition: 'Searched Forest' }
        ]
    },
    3: {
        title: 'Chapter 2B: By the Body',
        text: [
            'Ishaan’s knees hit the cold stone as he knelt by Arjun. His friend’s eyes stared blankly at the sky, frozen in horror.',
            'The wound was surgical, precise — the killer knew what they were doing.',
            'Something glinted near Arjun’s hand. Ishaan picked up a piece of fabric — rough, dark, torn from a jacket. It smelled faintly of smoke and gasoline.'
        ],
        choices: [
            { text: 'Take the fabric and run into the forest', next: 2, addCondition: 'Found Fabric' },
            { text: 'Inspect the amphitheater for more clues', next: 4, addCondition: 'Amphitheater Clue' }
        ]
    },
    4: {
        title: 'Chapter 3: The Silent Trail',
        text: [
            'Ishaan ran, breath ragged, chasing the silhouette deeper into the forest. The moonlight painted the ground crimson, like a trail of blood.',
            'Suddenly, the figure stopped. Turned. A familiar face? Or a stranger?'
        ],
        choices: [
            { text: 'Confront the figure', next: 6, condition: ['Followed Figure'] },
            { text: 'Search the surroundings', next: 5 }
        ]
    },
    5: {
        title: 'Chapter 3B: The Clue',
        text: [
            'The forest floor hid secrets — a carved mark on a tree, old but deliberate.',
            'It looked ritualistic. Something about this night was more than murder.'
        ],
        choices: [
            { text: 'Keep searching', next: 6, addCondition: 'Found Symbol' },
            { text: 'Run blindly into the darkness', next: 'gameover' }
        ]
    },
    6: {
        title: 'Chapter 4: The Hidden Mansion',
        text: [
            'The trail leads to an abandoned colonial mansion. The gate hangs broken, vines choking its walls.',
            'Inside, faint candlelight flickers. Someone is here.'
        ],
        choices: [
            {
                text: 'Enter and confront the killer',
                next: 'victory',
                condition: ['Found Fabric', 'Followed Figure']
            },
            {
                text: 'Hesitate and turn back',
                next: 'gameover'
            }
        ]
    }
};

// ✅ Routes

// Homepage
app.get('/', requireLogin, async (req, res) => {
    const chapters = Object.keys(storychapters).map(id => ({
        id,
        title: storychapters[id].title
    }));

    const userProgress = await UserProgress.findOne({ userId: req.session.userId }) || { currentChapter: 1, choicesMade: [] };

    res.render('home', { title: 'Read & Choose', chapters, userProgress });
});

// Register Page
app.get('/register', (req, res) => {
    res.render('auth/register', { title: 'Register' });
});

// Login Page
app.get('/login', (req, res) => {
    res.render('auth/login', { title: 'Login' });
});

// Register Handler
app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashedPassword });
    await user.save();
    res.redirect('/login');
});

// Login Handler
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.send('User not found');
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.send('Invalid password');
    req.session.userId = user._id;
    res.redirect('/');
});

// ✅ Logout Route
app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.log('❌ Logout error:', err);
            return res.redirect('/');
        }
        res.clearCookie('connect.sid'); // clear session cookie
        res.redirect('/login'); // redirect to login page
    });
});

// Chapter Page
app.get('/chapter/:id', requireLogin, async (req, res) => {
    const chapterId = req.params.id;
    const chapter = storychapters[chapterId];

    if (!chapter) return res.redirect('/');

    const userProgress = await UserProgress.findOne({ userId: req.session.userId }) || { choicesMade: [] };

    const filteredChoices = chapter.choices.filter(choice => {
        if (!choice.condition) return true;
        return choice.condition.every(c => userProgress.choicesMade.includes(c));
    });

    // DEBUG: Confirm variables are being passed
    console.log("Rendering chapter:", chapterId);

    res.render('chapters/chapter', {
        chapterId: chapterId, // ✅ Make sure this is passed
        title: chapter.title,
        text: chapter.text,
        choices: filteredChoices
    });
});



// Handle Choices
app.post('/choose', requireLogin, async (req, res) => {
    const { choiceText, nextChapter, addCondition } = req.body;

    const updates = {
        $addToSet: {
            choicesMade: {
                $each: [choiceText, ...(addCondition ? [addCondition] : [])]
            }
        },
        $set: { currentChapter: nextChapter } // ✅ Must use $set here for normal fields
    };

    await UserProgress.findOneAndUpdate(
        { userId: req.session.userId },
        updates,
        { new: true, upsert: true }
    );

    if (nextChapter === 'gameover') return res.redirect('/gameover');
    if (nextChapter === 'victory') return res.redirect('/victory');

    res.redirect(`/chapter/${nextChapter}`);
});

// Game Over
app.get('/gameover', requireLogin, (req, res) => {
    res.render('gameover', { title: 'Game Over' });
});

// Victory
app.get('/victory', requireLogin, (req, res) => {
    res.render('victory', { title: 'You Win!' });
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
