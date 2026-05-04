const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    currentChapter: { type: mongoose.Schema.Types.Mixed, required: true, default: 1 },
    choicesMade: { type: [String], default: [] }
});

module.exports = mongoose.model('UserProgress', userProgressSchema);
