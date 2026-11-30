const OddzLeaderboard = (() => {
  const offline = location.protocol === 'file:';
  const profileKey = 'oddz-player-v1';
  const bestKey = 'oddz-best-v1';

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* The current session can still play. */ }
  }

  let player = read(profileKey);
  let best = read(bestKey);
  if (best) {
    best.score = Array.isArray(best.picks) && best.date
      ? dailyScore(best.date, best.picks, best.seconds)
      : leaderboardPoints(best.score);
  }

  function register(name) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    player = { id: Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join(''), name };
    write(profileKey, player);
  }

  async function sync() {
    if (offline || !player || !best) return;
    const response = await fetch('api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...player, ...best })
    });
    if (!response.ok) throw new Error('Score could not be submitted');
  }

  function record(date, picks, seconds, earnedAt) {
    if (!player) return null;
    const score = dailyScore(date, picks, seconds);
    if (!best || score > best.score || (score === best.score && earnedAt < best.earnedAt)) {
      best = { date, picks: [...picks], seconds: [...seconds], earnedAt, score };
      write(bestKey, best);
    }
    sync().catch(() => {});
    return { ...best, name: player.name };
  }

  function localBoardLink(entry) {
    const params = new URLSearchParams({ name: entry.name, score: entry.score, earnedAt: entry.earnedAt });
    return 'index.html#leaderboard?' + params;
  }

  function localRows() {
    const key = 'oddz-local-board-v1';
    const imported = location.hash.startsWith('#leaderboard?');
    if (imported) {
      const data = new URLSearchParams(location.hash.slice('#leaderboard?'.length));
      const name = data.get('name')?.trim().slice(0, 32);
      const score = leaderboardPoints(Number(data.get('score')));
      if (name && Number.isInteger(score) && score >= 0 && score <= maxDailyScore) write(key, { name, score });
      history.replaceState(null, '', '#leaderboard');
      document.querySelector('#leaderboard').scrollIntoView();
    }
    const row = imported ? read(key) : (player && best && { name: player.name, score: best.score }) || read(key);
    return row ? [{ ...row, score: leaderboardPoints(row.score) }] : [];
  }

  async function rows() {
    if (offline) return localRows();
    await sync().catch(() => {});
    const response = await fetch('api/leaderboard', { cache: 'no-store' });
    if (!response.ok) throw new Error('Shared leaderboard unavailable');
    return response.json();
  }

  return { profile: () => player, register, record, rows, localRows, localBoardLink, offline };
})();

