const mongoose = require('mongoose');
const Chapter = require('../model/chapters');

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readnchoose';

(async () => {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to DB');

    const visited = [];
    const maxSteps = 50;
    let current = 1;
    for (let i = 0; i < maxSteps; i++) {
      const chap = await Chapter.findOne({ $or: [{ chapterId: current }, { number: current }] }).lean();
      if (!chap) {
        console.log('No chapter found for', current);
        break;
      }
      visited.push({ id: current, title: chap.title });
      if (!chap.choices || chap.choices.length === 0) {
        console.log('Reached terminal chapter', current);
        break;
      }
      // pick first available choice
      const choice = chap.choices[0];
      const next = (choice.nextChapter !== undefined && choice.nextChapter !== null) ? choice.nextChapter : choice.next;
      if (next === undefined || next === null || next === -1) {
        console.log('Choice leads to end or invalid next:', next);
        break;
      }
      if (next === 'victory' || next === 'gameover') {
        console.log('Reached terminal outcome:', next);
        visited.push({ id: next, title: next });
        break;
      }
      const nextNumber = Number(next);
      if (Number.isNaN(nextNumber)) {
        console.log('Choice leads to non-numeric destination:', next);
        break;
      }
      if (visited.find(v => v.id === nextNumber)) {
        console.log('Detected loop to', nextNumber, '— stopping');
        visited.push({ id: nextNumber, loop: true });
        break;
      }
      current = nextNumber;
    }

    console.log('Playthrough path:');
    visited.forEach((v, idx) => {
      if (v.loop) console.log(`-> ${v.id} (loop detected)`);
      else console.log(`${idx+1}. ${v.id} - ${v.title}`);
    });

    await mongoose.connection.close();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
