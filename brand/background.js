(() => {
  const background = document.createElement('div');
  background.className = 'oddz-background';
  background.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  background.append(canvas);
  document.body.prepend(background);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = getComputedStyle(document.documentElement);
  let ink, paper, colors;
  function readPalette() {
    ink = theme.getPropertyValue('--ink').trim();
    paper = theme.getPropertyValue('--paper').trim();
    colors = { A: theme.getPropertyValue('--blue').trim(), B: theme.getPropertyValue('--red').trim() };
  }
  readPalette();
  const sprites = new Map();
  const random = (min, max) => min + Math.random() * (max - min);
  const types = ['A', 'B', '?', 'A', 'B', '?', 'number'];
  const font = 'Boska, Georgia, serif';
  let width, height, cards = [], frameId = 0, previousTime = 0;
  let pointerX = 0, pointerY = 0, offsetX = 0, offsetY = 0;

  function sprite(label) {
    if (sprites.has(label)) return sprites.get(label);
    const image = document.createElement('canvas');
    image.width = 224;
    image.height = 284;
    const pen = image.getContext('2d');
    pen.scale(2, 2);
    pen.translate(56, 68);
    pen.shadowColor = 'rgba(25, 25, 23, .23)';
    pen.shadowBlur = 18;
    pen.shadowOffsetY = 8;
    pen.fillStyle = colors[label] || paper;
    pen.beginPath();
    pen.roundRect(-37, -52, 74, 104, 9);
    pen.fill();
    pen.shadowColor = 'transparent';
    pen.strokeStyle = colors[label] ? 'rgba(255,255,255,.58)' : ink;
    pen.lineWidth = 1.5;
    pen.beginPath();
    pen.roundRect(-31, -46, 62, 92, 5);
    pen.stroke();
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    if (colors[label]) {
      pen.strokeStyle = 'rgba(25,25,23,.20)';
      pen.lineWidth = 1;
      for (let radius = 6; radius <= 30; radius += 6) {
        pen.beginPath();
        pen.arc(0, 0, radius, 0, Math.PI * 2);
        pen.stroke();
      }
      pen.fillStyle = '#fff';
      pen.font = '900 17px ' + font;
      pen.fillText(label, -20, -32);
      pen.fillStyle = ink;
      pen.font = '26px Georgia, serif';
      pen.fillText(label === 'A' ? '\u2660' : '\u2665', 0, 2);
    } else {
      pen.fillStyle = ink;
      pen.font = (label === '?' ? '900 44px ' : '900 38px ') + font;
      pen.fillText(label, 0, 2);
    }
    sprites.set(label, image);
    return image;
  }

  function coinSprite() {
    if (sprites.has("coin")) return sprites.get("coin");
    const image = document.createElement('canvas');
    image.width = image.height = 128;
    const pen = image.getContext('2d');
    pen.translate(64, 64);

    const gold = pen.createLinearGradient(-40, -44, 35, 43);
    gold.addColorStop(0, '#ffe6a3');
    gold.addColorStop(.38, '#ce8f2c');
    gold.addColorStop(.63, '#f7d47a');
    gold.addColorStop(1, '#a76418');
    pen.fillStyle = gold;
    pen.strokeStyle = '#905a19';
    pen.lineWidth = 3;
    pen.beginPath();
    pen.arc(0, 0, 46, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.strokeStyle = '#8a551c';
    pen.lineWidth = 1.4;
    pen.beginPath();
    pen.arc(0, 0, 39, 0, Math.PI * 2);
    pen.stroke();

    pen.fillStyle = '#744415';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.font = 'bold 56px Georgia, serif';
    pen.fillText('$', 0, 2);
    sprites.set('coin', image);
    return image;
  }

  function makeCard(depth) {
    const type = types[Math.floor(Math.random() * types.length)];
    return {
      label: type === 'number' ? String(Math.floor(random(2, 99))) : type,
      depth,
      x: random(width * .25, width * 1.04),
      y: random(-35, height + 35),
      rotation: random(-.6, .6),
      spin: random(-.004, .004),
      speed: random(.12, .4),
    };
  }

  function paint() {
    ctx.clearRect(0, 0, width, height);
    const scroll = Math.max(0, window.scrollY);
    const padding = 110;
    const travel = height + padding * 2;
    const scrollOffset = reduced.matches ? 0 : scroll;
    const fade = 1 - .48 * Math.min(scroll / Math.max(height, 1), 1);
    for (const card of cards) {
      // Wrap beyond the canvas edges so long scrolls keep a continuous field.
      const position = card.y + padding - scrollOffset * (.4 + .35 * card.depth);
      const y = ((position % travel) + travel) % travel - padding;
      ctx.save();
      ctx.translate(card.x + offsetX * card.depth * 28, y + offsetY * card.depth * 28);
      ctx.rotate(card.rotation);
      const scale = card.depth * (width <= 720 ? .78 : 1);
      ctx.scale(scale, scale);
      ctx.globalAlpha = (.12 + .30 * card.depth) * fade;
      if (card.coin) {
        const faceWidth = Math.max(.11, Math.abs(Math.cos(card.flip)));
        ctx.scale(faceWidth, 1);
        ctx.drawImage(coinSprite(), -42, -42, 84, 84);
      } else {
        ctx.drawImage(sprite(card.label), -56, -68, 112, 142);
      }
      ctx.restore();
    }
  }

  function animate(time) {
    const step = previousTime ? Math.min((time - previousTime) / (1000 / 60), 2) : 0;
    previousTime = time;
    const ease = 1 - .95 ** step;
    offsetX += (pointerX - offsetX) * ease;
    offsetY += (pointerY - offsetY) * ease;
    cards.forEach((card, index) => {
      card.y -= card.speed * card.depth * step;
      card.rotation += card.spin * step;
      if (card.coin) card.flip += card.flipSpeed * step;
      card.x += Math.sin(card.y / 90 + index) * .15 * card.depth * step;
    });
    paint();
    frameId = requestAnimationFrame(animate);
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const baseCount = Math.round(Math.min(26, Math.max(10, width * height / 52000)));
    const density = .8;
    const count = Math.round(baseCount * density);
    const coinCount = Math.round(Math.max(3, Math.round(baseCount / 5)) * density);
    cards = Array.from({ length: count }, (_, index) => makeCard(.35 + .65 * index / (count - 1)));
    for (let i = 0; i < coinCount; i++) {
      const coin = makeCard(random(.55, .9));
      coin.coin = true;
      coin.x = random(width * .47, width * .95);
      coin.y = height * (i + .5) / coinCount;
      coin.flip = i * Math.PI;
      coin.flipSpeed = random(.024, .046);
      cards.push(coin);
    }
    cards.sort((a, b) => a.depth - b.depth);
    paint();
  }

  function syncMotion() {
    cancelAnimationFrame(frameId);
    previousTime = 0;
    if (!reduced.matches && !document.hidden) frameId = requestAnimationFrame(animate);
    else paint();
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !width || !height) return;
    pointerX = event.clientX / width - .5;
    pointerY = event.clientY / height - .5;
  }, { passive: true });
  window.addEventListener('scroll', () => {
    if (reduced.matches) paint();
  }, { passive: true });
  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('oddz-themechange', () => {
    readPalette();
    sprites.clear();
    paint();
  });
  document.fonts.ready.then(() => { sprites.clear(); paint(); });
  resize();
  syncMotion();
})();
