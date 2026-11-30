let muted = false;
try { muted = localStorage.getItem('oddz-muted') === 'true'; } catch {}
const correctSound = new Audio('Correct%20Sound%20Effect-ODDZ.mp3');
const wrongSound = new Audio('wrong-ODDZ.mp3');
correctSound.preload = wrongSound.preload = 'auto';
let activeAnswerSound;
const soundButton = document.querySelector('#sound');
function updateSoundButton() {
  soundButton.textContent = muted ? 'Sound off' : 'Sound on';
  soundButton.setAttribute('aria-pressed', String(!muted));
}
soundButton.onclick = () => {
  muted = !muted;
  if (muted) activeAnswerSound?.pause();
  try { localStorage.setItem('oddz-muted', String(muted)); } catch {}
  updateSoundButton();
};
updateSoundButton();

function playStartCue() {
  const sound = new Audio('startsound-ODDZ.mp3');
  requestAnimationFrame(() => {
    sound.play().catch(error => {
      if (error.name !== 'NotAllowedError') return;
      document.addEventListener('click', () => sound.play().catch(() => {}), { once: true, capture: true });
    });
  });
}

function playAnswerCue(correct) {
  if (muted) return;
  activeAnswerSound?.pause();
  const sound = correct ? correctSound : wrongSound;
  sound.currentTime = 0;
  activeAnswerSound = sound;
  sound.play().catch(() => {});
}

function showScoreMarks(deck, picks) {
  const marks = document.querySelector('#marks');
  marks.replaceChildren(...deck.map((question, index) => {
    const hit = picks[index] === question.win;
    const mark = document.createElement('span');
    mark.className = hit ? 'hit' : 'miss';
    mark.textContent = hit ? '✓' : '×';
    mark.setAttribute('aria-label', 'Question ' + (index + 1) + (hit ? ', correct' : ', incorrect'));
    return mark;
  }));
}


function flyScoreAwards({ earned, total, timeBonus, streakBonus }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.getElementById('scoreFlights');
  const counter = document.getElementById('scoreValue');
  let displayed = total - earned;
  counter.textContent = displayed;

  const origin = document.querySelector('#choices .win').getBoundingClientRect();
  const target = counter.getBoundingClientRect();
  const frame = layer.getBoundingClientRect();
  const startX = origin.left + origin.width / 2;
  const startY = origin.top + origin.height / 2;
  const dx = target.left + target.width / 2 - startX;
  const dy = target.top + target.height / 2 - startY;
  const awards = [[correctAnswerPoints, ''], [timeBonus, ' time'], [streakBonus, ' streak']];
  awards.filter(([amount]) => amount > 0).forEach(([amount, label], index) => {
    const token = document.createElement('span');
    token.className = 'score-flight';
    token.textContent = '+' + amount + label;
    token.style.left = startX - frame.left + 'px';
    token.style.top = startY - frame.top + 'px';
    layer.append(token);
    const flight = token.animate([
      { transform: 'translate(-50%, -50%) scale(.85)', opacity: 0 },
      { transform: 'translate(-50%, -65%)', opacity: 1, offset: .13 },
      { transform: 'translate(-50%, -75%)', opacity: 1, offset: .36 },
      { transform: 'translate(-50%, -50%) translate(' + dx + 'px,' + dy + 'px) scale(.45)', opacity: .85 }
    ], { duration: 760, delay: index * 460, fill: 'both', easing: 'ease-in-out' });
    flight.onfinish = () => {
      if (!token.isConnected) return;
      token.remove();
      displayed += amount;
      counter.textContent = displayed;
      counter.animate([{transform: 'scale(1.12)'}, {transform: 'scale(1)'}], {duration: 180});
    };
  });
}
