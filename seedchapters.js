const express = require('express');
const router = express.Router();
const Chapter = require('../model/chapters');

router.get('/:chapterId', async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.chapterId);
    if (!chapter) return res.status(404).send("Chapter not found");

    res.render('chapter', { chapter });
  } catch (err) {
    res.status(500).send("Internal Server Error");
  }
});

mongoose.connect('mongodb://localhost:27017/readnchoose')
  .then(async () => {
    await Chapter.deleteMany({}); // reset

    await Chapter.insertMany([
      {
        number: 1,
        title: "Chapter 1: The Blood Moon Rises",
        content: "You wake up to a red sky. Arjun is missing.",
        choices: [
          { text: "Search the forest", nextChapter: 2 },
          { text: "Go to the police", nextChapter: 3 }
        ]
      },
      {
        number: 2,
        title: "Chapter 2: Into the Forest",
        content: "The trees whisper secrets as you walk deeper...",
        choices: [
          { text: "Follow the sound", nextChapter: 4 },
          { text: "Climb a tree", nextChapter: 5 }
        ]
      }
    ]);

    console.log('Chapters seeded!');
    process.exit();
  });
