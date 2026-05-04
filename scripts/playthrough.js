let fetch;
try {
  fetch = globalThis.fetch || global.fetch;
} catch (e) {
  // ignore
}
if (!fetch) {
  try {
    fetch = require('node-fetch');
  } catch (err) {
    console.error('Fetch not available. Please run with Node 18+ or install node-fetch.');
    process.exit(1);
  }
}
const { URLSearchParams } = require('url');

// Simple playthrough script: logs in, then visits /chapter/1 and follows the first choice repeatedly.
// Config:
const BASE = process.env.BASE || 'http://localhost:3000';
const USER = process.env.PLAY_USER || 'test@example.com';
const PASS = process.env.PLAY_PASS || 'password123';

// Minimal cookie jar
let cookies = [];
function storeCookies(res) {
  let header = null;
  if (res.headers && typeof res.headers.raw === 'function') {
    header = res.headers.raw()['set-cookie'];
  } else if (res.headers && typeof res.headers.get === 'function') {
    header = res.headers.get('set-cookie');
  }
  if (!header) return;
  if (Array.isArray(header)) {
    header.forEach(h => cookies.push(h.split(';')[0]));
  } else {
    cookies.push(header.split(';')[0]);
  }
}
function cookieHeader() {
  return cookies.join('; ');
}

async function post(path, body) {
  const res = await fetch(BASE + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': cookieHeader()
    },
    body: new URLSearchParams(body),
    redirect: 'manual'
  });
  storeCookies(res);
  return res;
}

async function get(path) {
  const res = await fetch(BASE + path, {
    method: 'GET',
    headers: { 'Cookie': cookieHeader() },
    redirect: 'manual'
  });
  storeCookies(res);
  const text = await res.text();
  return { status: res.status, text };
}

async function login() {
  console.log('Logging in...');
  const res = await post('/login', { email: USER, password: PASS });
  // debug cookie header
  try {
    const sc = (res.headers && typeof res.headers.get === 'function') ? res.headers.get('set-cookie') : undefined;
    console.log('Login response set-cookie header:', sc);
  } catch (err) {
    // ignore
  }
  if (res.status === 302 || res.status === 303 || res.status === 200) {
    console.log('Login likely succeeded. Cookies:', cookieHeader());
    return true;
  }
  console.error('Login failed with status', res.status);
  return false;
}

async function register(username, email, password) {
  console.log('Registering test user', email);
  const res = await post('/register', { username, email, password, passwordConfirm: password });
  let body = '';
  try { body = await res.text(); } catch (e) { /* ignore */ }
  console.log('Register status:', res.status, 'body snippet:', body.slice(0, 2000));
  if (res.status === 201 || res.status === 302 || res.status === 200) {
    console.log('Register likely succeeded.');
    return true;
  }
  console.error('Register may have failed. status:', res.status);
  return false;
}

function extractChoices(html) {
  // Naive parse: look for forms with name nextChapter value
  const choices = [];
  const formRegex = /<form[^>]*>[\s\S]*?<input[^>]*name="nextChapter"[^>]*value="([^"]+)"[^>]*>[\s\S]*?<button[^>]*>([\s\S]*?)<\/button>[\s\S]*?<\/form>/gi;
  let m;
  while ((m = formRegex.exec(html)) !== null) {
    const next = m[1];
    const label = m[2].replace(/<[^>]+>/g, '').trim();
    choices.push({ next, label });
  }
  return choices;
}

(async () => {
  try {
    // create a disposable test user then login
    const ts = Date.now();
    const testUser = process.env.PLAY_USER || `playtester_${ts}@example.com`;
    const testPass = process.env.PLAY_PASS || 'Password1';
    const testName = `playtester_${ts}`;
    await register(testName, testUser, testPass);

    // locate the created user in MongoDB to grab the _id for header-based auth
    const mongoose = require('mongoose');
    const User = require('../model/user');
    const bcrypt = require('bcrypt');
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readnchoose';
    await mongoose.connect(mongoUri);
    let userDoc = await User.findOne({ email: testUser });
    if (!userDoc) {
      console.log('Test user not found via register; creating directly in DB');
      const hashed = await bcrypt.hash(testPass, 12);
      userDoc = await User.create({ username: testName, email: testUser, password: hashed });
    }
    const devUserId = userDoc._id.toString();
    console.log('Found/created test user id:', devUserId);
    await mongoose.connection.close();

    // modify request helpers to include dev auth header
    const originalGet = get;
    const originalPost = post;
    get = async (path) => {
      const sep = path.includes('?') ? '&' : '?';
      const url = BASE + path + `${sep}devUser=${devUserId}`;
      const res = await fetch(url, { method: 'GET', headers: { 'X-Dev-Username': testName, 'Cookie': cookieHeader() }, redirect: 'manual' });
      storeCookies(res);
      const text = await res.text();
      return { status: res.status, text };
    };
    post = async (path, body) => {
      const sep = path.includes('?') ? '&' : '?';
      const url = BASE + path + `${sep}devUser=${devUserId}`;
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Dev-Username': testName, 'Cookie': cookieHeader() }, body: new URLSearchParams(body), redirect: 'manual' });
      storeCookies(res);
      return res;
    };

    const ok = await login();
    if (!ok) return;

    let path = '/chapter/1';
    const visited = [];
    for (let step = 0; step < 50; step++) {
      console.log('GET', path);
      const { status, text } = await get(path);
      if (status >= 400) {
        console.log('Stopped: status', status);
        break;
      }
      visited.push(path);
      const choices = extractChoices(text);
      console.log('Found choices:', choices.map(c => c.label + ' -> ' + c.next));
      if (!choices || choices.length === 0) {
        console.log('No further choices — playthrough ended.');
        console.log('--- PAGE SNIPPET ---');
        console.log(text.slice(0, 1200));
        console.log('--- END SNIPPET ---');
        break;
      }
      // pick first
      const pick = choices[0];
      console.log('Picking:', pick.label, '->', pick.next);
      // post to /choose
      const res = await post('/choose', { currentChapter: path.split('/').pop(), choiceText: pick.label, nextChapter: pick.next });
      if (res.status === 302 || res.status === 303) {
        // follow redirect Location
        const loc = res.headers.get('location') || res.headers.get('Location');
        path = loc || `/chapter/${pick.next}`;
      } else {
        path = `/chapter/${pick.next}`;
      }
    }

    console.log('Visited path:', visited.join(' -> '));
  } catch (err) {
    console.error('Playthrough error', err);
  }
})();
