const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true
    },
    currentChapter: {
        type: Number,
        required: true,
        default: 1
    },
    choicesMade: {
        type: [String],
        default: []
    },
    timeSpent: {
        type: Number, // in seconds
        default: 0
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date,
        default: null
    },
    gameStatus: {
        type: String,
        enum: ['in-progress', 'won', 'lost', 'abandoned'],
        default: 'in-progress'
    },
    difficulty: {
        type: String,
        enum: ['easy', 'normal', 'hard'],
        default: 'normal'
    },
    score: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Create compound index for efficient queries
userProgressSchema.index({ userId: 1, gameStatus: 1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);
