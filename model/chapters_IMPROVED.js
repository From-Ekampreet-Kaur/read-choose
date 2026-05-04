const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
    chapterId: {
        type: Number,
        required: true,
        unique: true,
        index: true
    },
    title: {
        type: String,
        required: true
    },
    text: {
        type: [String],
        required: true
    },
    choices: [{
        text: {
            type: String,
            required: true
        },
        next: {
            type: Number,
            required: true // Next chapter ID or 'gameover' or 'victory'
        },
        addCondition: String, // Condition to add to user choices
        condition: [String] // Required conditions to show this choice
    }],
    difficulty: {
        type: String,
        enum: ['easy', 'normal', 'hard'],
        default: 'normal'
    },
    readCount: {
        type: Number,
        default: 0
    },
    avgTimeSpent: {
        type: Number, // in seconds
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Chapter', chapterSchema);
