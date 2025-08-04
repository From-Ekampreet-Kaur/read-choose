const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  number: Number,
  title: String,
  content: String,
  choices: [
    {
      text: String,
      nextChapter: Number
    }
  ]
});

module.exports = mongoose.model('Chapter', chapterSchema);

