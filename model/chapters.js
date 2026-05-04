const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  chapterId: {
    type: Number,
    index: true,
    unique: true,
    sparse: true
  },
  number: Number,
  title: {
    type: String,
    required: true
  },
  text: {
    type: [String],
    default: []
  },
  content: String,
  choices: [
    {
      text: {
        type: String,
        required: true
      },
      nextChapter: mongoose.Schema.Types.Mixed,
      next: mongoose.Schema.Types.Mixed,
      addCondition: String,
      condition: {
        type: [String],
        default: []
      }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Chapter', chapterSchema);

