const boardStatus = document.querySelector('#board-status');
const rankings = document.querySelector('#rankings');

function showRankings(rows) {
  const entries = rows.map(({ name, score }, index) => {
    const row = document.createElement('tr');
    for (const value of [index + 1, name, score + ' pts']) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  rankings.replaceChildren(...entries);
}

async function loadRankings() {
  try {
    const rows = await OddzLeaderboard.rows();
    showRankings(rows);
    boardStatus.textContent = OddzLeaderboard.offline
      ? (rows.length ? 'Showing this browser’s score. Shared rankings are available on the hosted site.' : 'Play the Daily Five to add your score. This local copy shows your browser’s score.')
      : (rows.length ? '' : 'No scores yet. Finish a Daily Five to take the first spot.');
  } catch {
    showRankings(OddzLeaderboard.localRows());
    boardStatus.textContent = 'Shared rankings are unavailable. Your best score stays saved in this browser.';
  }
}

loadRankings();
window.addEventListener('pageshow', event => {
  if (event.persisted) loadRankings();
});

