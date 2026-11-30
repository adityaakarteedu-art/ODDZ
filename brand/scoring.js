const questionDuration = 15000;
const correctAnswerPoints = 120;
const maxDailyScore = 1000;

function scoreRound(deck, picks, seconds = []) {
  let total = 0;
  let streak = 0;
  let earned = 0;
  let timeBonus = 0;
  for (const [index, pick] of picks.entries()) {
    timeBonus = 0;
    if (deck[index]?.win === pick && deck[index]) {
      streak++;
      timeBonus = 4 * (seconds[index] ?? 0);
      earned = correctAnswerPoints + timeBonus + Math.min(streak - 1, 4) * 10;
    } else {
      streak = 0;
      earned = 0;
    }
    total += earned;
  }
  return { total, earned, timeBonus };
}

function isTimeBonus(seconds) {
  return Number.isInteger(seconds) && seconds >= 0 && seconds <= questionDuration / 1000;
}

// Old leaderboard entries only recorded the number of correct answers.
function leaderboardPoints(score) {
  return score >= 1 && score <= 5 ? score * correctAnswerPoints : score;
}

if (typeof module !== 'undefined') module.exports = { scoreRound, isTimeBonus, leaderboardPoints };
