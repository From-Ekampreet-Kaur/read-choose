const express = require('express');
const router = express.Router();
const Chapter = require('../model/chapters');
const UserProgress = require('../model/userprogress');

// Load Chapter by ID but only if unlocked
router.get('/:chapterId', async (req, res) => {
  const userId = req.session.userId;

  if (!userId) {
    return res.redirect('/login');
  }

  console.log('[CHAPTERS_ROUTER] req.params.chapterId =', req.params.chapterId, 'type =', typeof req.params.chapterId);
  const chapterId = Number.parseInt(req.params.chapterId, 10);
  const progress = await UserProgress.findOne({ userId });

  if (!progress || chapterId > progress.currentChapter) {
    return res.status(403).render('unauthorized', {
      message: "You haven't unlocked this chapter yet."
    });
  }

  const chapter = await Chapter.findOne({
    $or: [{ chapterId }, { number: chapterId }]
  });
  if (!chapter) {
    return res.status(404).send('Chapter not found');
  }

  res.render('chapters/chapter', {
    title: chapter.title,
    chapter,
    chapterId,
    text: chapter.text || (chapter.content ? [chapter.content] : []),
    choices: chapter.choices || []
  });
});
module.exports = router;