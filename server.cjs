const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { dailyScore } = require('./brand/questions.js');
const { isTimeBonus, leaderboardPoints } = require('./brand/scoring.js');

const dataFile = path.resolve(process.env.ODDZ_LEADERBOARD_FILE || '.oddz-leaderboard.json');
const entries = new Map(fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : []);
for (const entry of entries.values()) entry.score = leaderboardPoints(entry.score);
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.png': 'image/png' };
const staticRoute = /^(?:index\.html|ODDZ-Playable\.html|(?:startsound-ODDZ|Correct%20Sound%20Effect-ODDZ|wrong-ODDZ)\.mp3|brand\/(?:oddz-icon\.png|[\w-]+\.(?:css|js)|fonts\/[\w-]+\.woff2))$/;

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

function saveEntry(id, entry) {
  const next = new Map(entries);
  next.set(id, entry);
  fs.writeFileSync(dataFile + '.tmp', JSON.stringify([...next]), { mode: 0o600 });
  fs.renameSync(dataFile + '.tmp', dataFile);
  entries.set(id, entry);
}

async function submit(request, response) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 2048) return json(response, 413, { error: 'Submission is too large.' });
  }
  let submission;
  try { submission = JSON.parse(body); }
  catch { return json(response, 400, { error: 'Invalid JSON.' }); }
  const { id, name, date, picks, seconds, earnedAt } = submission ?? {};
  const displayName = typeof name === 'string' ? name.trim() : '';
  const dayStart = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? Date.parse(date + 'T00:00:00Z') : NaN;
  const hour = 60 * 60 * 1000;
  if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id) ||
      !displayName || displayName.length > 32 || !Number.isFinite(dayStart) ||
      !Array.isArray(picks) || picks.length !== 5 || picks.some(pick => pick !== 0 && pick !== 1 && pick !== null) ||
      (seconds !== undefined && (!Array.isArray(seconds) || seconds.length !== 5 || !seconds.every(isTimeBonus))) ||
      !Number.isSafeInteger(earnedAt) || earnedAt < dayStart - 14 * hour ||
      earnedAt > Math.min(dayStart + 36 * hour, Date.now() + 5 * 60 * 1000)) {
    return json(response, 400, { error: 'Invalid daily score.' });
  }
  const score = dailyScore(date, picks, seconds);
  const previous = entries.get(id);
  if (!previous || score > previous.score || (score === previous.score && earnedAt < previous.earnedAt)) {
    saveEntry(id, { name: previous?.name ?? displayName, score, earnedAt });
  }
  json(response, 200, { saved: true });
}

http.createServer(async (request, response) => {
  try {
    const route = new URL(request.url, 'http://localhost').pathname;
    if (route === '/api/leaderboard') {
      if (request.method === 'POST') return await submit(request, response);
      if (request.method !== 'GET') return json(response, 405, { error: 'Method not allowed.' });
      const rows = [...entries.values()].sort((a, b) => b.score - a.score || a.earnedAt - b.earnedAt);
      return json(response, 200, rows.map(({ name, score }) => ({ name, score })));
    }
    const file = route === '/' ? 'index.html' : route.slice(1);
    if (request.method !== 'GET' || !staticRoute.test(file)) return json(response, 404, { error: 'Page not found.' });
    const content = fs.readFileSync(path.join(__dirname, decodeURIComponent(file)));
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(file)], 'X-Content-Type-Options': 'nosniff' });
    response.end(content);
  } catch (error) {
    const missing = error.code === 'ENOENT';
    if (!missing) console.error(error.message);
    json(response, missing ? 404 : 500, { error: missing ? 'Page not found.' : 'Leaderboard unavailable.' });
  }
}).listen(Number(process.env.PORT || 8080), process.env.HOST || '127.0.0.1', function () {
  console.log('ODDZ listening on port ' + this.address().port);
});

