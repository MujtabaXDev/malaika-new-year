(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const stage = byId('stage'), canvas = stage.querySelector('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  const song = byId('song'), music = byId('music'), play = byId('play');
  const invitation = byId('invitation'), controls = byId('controls');
  const again = byId('again'), home = byId('home'), seal = byId('seal');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paint, frame, active = false, paused = true, sound = true;
  let time = 0, ambient = 0, before = 0, current = -1, animation = 0;

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const ratio = Math.min(2.5, devicePixelRatio || 1, 2400 / Math.max(w, h));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    frame = layout(w, h);
    seal.style.width = frame.envW + 'px';
    seal.style.height = frame.envW * .61 + 'px';
    seal.style.top = frame.envY + 'px';
    controls.style.top = frame.controlY + 'px';
    byId('open').style.top = frame.openY + 'px';
    again.style.top = frame.replayY + 'px';
    draw();
  }

  function draw() {
    paint(frame, time, ambient, motion.matches);
    const index = time >= timing.finale ? 3 : letter.filter(page => time >= page.start).length - 1;
    if (index !== current) {
      current = index;
      const page = letter[index];
      byId('message').textContent = page ? [page.title, ...page.lines, ...page.closing].join(' ')
        : index === 3 ? 'Happy New Year 2027! I love you, Malaika!' : '';
      [...byId('pages').children].forEach((dot, i) => dot.classList.toggle('current', i === index));
    }
    controls.hidden = !active || index < 0 || index === 3;
    again.hidden = time < timing.finale + 2.5;
    home.hidden = !active;
    invitation.hidden = active;
    play.classList.toggle('stopped', paused);
    const name = paused ? 'Play' : 'Pause';
    if (play.title !== name) {
      play.title = name;
      play.setAttribute('aria-label', name);
    }
  }

  function tick(now) {
    animation = 0;
    if (document.hidden || (active && paused)) return;
    const delta = before ? (now - before) * .001 : 0;
    if (!before || delta > 1 / 45) {
      before = now;
      ambient += delta;
      if (active) time = Math.min(timing.end, time + delta);
      draw();
    }
    if (!motion.matches || (active && time < timing.end)) animation = requestAnimationFrame(tick);
  }

  function animate() {
    cancelAnimationFrame(animation);
    before = 0;
    draw();
    if (!document.hidden && (!paused || !active)) animation = requestAnimationFrame(tick);
  }

  function musicState(on) {
    sound = on;
    music.setAttribute('aria-pressed', String(on));
    music.title = on ? 'Mute music' : 'Play music';
  }

  function syncAudio() {
    if (!sound || !active || paused || document.hidden || time >= timing.end) {
      song.pause();
      return;
    }
    song.currentTime = time;
    song.play().catch(error => {
      if (error.name !== 'AbortError') musicState(false);
    });
  }

  function seek(t, stop = false) {
    active = t > 0;
    paused = stop || !active;
    time = t;
    syncAudio();
    animate();
  }

  function start() {
    seek(motion.matches ? letter[0].start + .8 : timing.open);
  }

  function turn(direction) {
    if (!active) return;
    const destination = current + direction;
    if (destination < 0) return seek(0);
    if (destination >= letter.length) {
      if (current === 3) return start();
      return seek(timing.finale + (motion.matches ? 2.6 : 0));
    }
    seek(letter[destination].start + (paused || motion.matches ? 4.55 : .05), paused);
  }

  function togglePlayback() {
    if (current >= 0 && current < letter.length) {
      const page = letter[current];
      const end = letter[current + 1]?.start ?? timing.finale;
      const readable = Math.min(end - .65, Math.max(page.start + 4.5, time));
      seek(paused ? time : readable, !paused);
    }
  }

  byId('open').onclick = seal.onclick = again.onclick = start;
  home.onclick = () => seek(0);
  byId('prev').onclick = () => turn(-1);
  byId('next').onclick = () => turn(1);
  play.onclick = togglePlayback;
  music.onclick = () => {
    musicState(!sound);
    syncAudio();
  };
  document.addEventListener('keydown', e => {
    if (!paint || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') turn(1);
    if (e.key === 'ArrowLeft') turn(-1);
    if (e.key === 'Escape') seek(0);
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      if (!active || current === 3) start();
      else togglePlayback();
    }
  });
  let touch;
  canvas.addEventListener('touchstart', e => { touch = e.touches[0] }, { passive: true });
  canvas.addEventListener('touchend', e => {
    if (!touch || current < 0) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) turn(dx < 0 ? 1 : -1);
    touch = null;
  });

  async function init() {
    const images = {};
    const pictures = ['midnight', 'portrait', 'paper', 'envelope', 'bouquet'].map(async key => {
      const image = new Image();
      image.src = 'assets/' + key + '.webp';
      await image.decode();
      images[key] = image;
    });
    const fonts = ['Lettering', 'Garamond', 'Italic', 'Caps'].map(f => document.fonts.load('30px ' + f));
    await Promise.all([...pictures, ...fonts]);
    paint = createGreeting(context, images, makeSky(), paintFireworks);
    resize();
    byId('loading').hidden = true;
    byId('interface').hidden = false;
    new ResizeObserver(resize).observe(stage);
    motion.addEventListener('change', animate);
    document.addEventListener('visibilitychange', () => { syncAudio(); animate() });
    animate();
  }
  init().catch(() => {
    byId('loading').textContent = 'Please reopen this letter with its assets folder beside it.';
  });
})();
