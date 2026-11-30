const questionDuration = 15000;
const timeBonusWindow = 5000;
const timeBonusCutoff = (questionDuration - timeBonusWindow) / 1000;
const correctAnswerPoints = 100;
const maxDailyScore = 900;

function scoreRound(deck, picks, seconds = []) {
  let total = 0;
  let streak = 0;
  let earned = 0;
  let streakBonus = 0;
  let timeBonus = 0;
  for (const [index, pick] of picks.entries()) {
    streakBonus = 0;
    timeBonus = 0;
    if (deck[index]?.win === pick && deck[index]) {
      streak++;
      const remainingSeconds = seconds[index];
      // Remaining time is rounded up, so 11 or more means the first five seconds are still running.
      if (remainingSeconds > timeBonusCutoff) timeBonus = 4 * remainingSeconds;
      streakBonus = Math.min(streak - 1, 4) * 10;
      earned = correctAnswerPoints + timeBonus + streakBonus;
    } else {
      streak = 0;
      earned = 0;
    }
    total += earned;
  }
  return { total, earned, timeBonus, streakBonus };
}

function isTimeBonus(seconds) {
  return Number.isInteger(seconds) && seconds >= 0 && seconds <= questionDuration / 1000;
}

// Old leaderboard entries only recorded the number of correct answers.
function leaderboardPoints(score) {
  return score >= 1 && score <= 5 ? score * correctAnswerPoints : score;
}

if (typeof module !== 'undefined') module.exports = { scoreRound, isTimeBonus, leaderboardPoints };
