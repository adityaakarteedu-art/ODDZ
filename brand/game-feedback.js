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

