// Edit the three pages here. Start times are in seconds on the music track.
const letter = [
  {
    start: 5.1,
    title: 'Malaika,',
    lines: ['Some of my hardest days', 'felt a little lighter for', 'one simple reason…'],
    closing: ['You were there.']
  },
  {
    start: 13.4,
    title: 'Thank you, Behna',
    lines: ['You’ve always stood by me,', 'even when I didn’t know', 'how to ask for help.'],
    closing: ['I’m so grateful to Allah', 'for giving me a sister like you.']
  },
  {
    start: 21.3,
    title: 'Meri dua hai…',
    lines: ['Allah Ta’ala aapko hamesha', 'khush rakhe, aapke dil ko', 'sukoon de aur aapko har', 'qadam par kamyabi ata farmaye.'],
    closing: ['Ameen']
  }
];
const timing = { open: 3.35, finale: 32.4, end: 42 };
const signOff = 'I love you, Behna!';

function layout(w, h) {
  const tall = w < h * 1.05;
  const size = Math.min(h, w * 1.87);
  const compact = Math.max(0, Math.min(1, (w / h - .50) / .21));
  const envW = Math.min(size * (tall ? .45 : .51), w * .714);
  const envY = h * (tall ? .525 + compact * .023 : .55);
  const paperW = Math.min(w * .905, h * .62);
  const paperY = h * .466;
  return {
    w, h, size, tall, envW, envY, paperW, paperY,
    nameY: h * (tall ? .31 - compact * .045 : .244),
    labelY: h * (tall ? .204 - compact * .074 : .108),
    openY: h * (tall ? .705 + compact * .067 : .822),
    dateY: h * (tall ? .777 + compact * .089 : .918),
    controlY: Math.min(h - 25, paperY + paperW * .625 + h * .079),
    replayY: h * (tall ? .87 : .91)
  };
}

function createGreeting(c, images, sky, fireworks) {
  const clamp = v => Math.min(1, Math.max(0, v));
  const smooth = p => p * p * (3 - 2 * p);
  const ease = (a, b, t) => smooth(clamp((t - a) / (b - a)));
  const mix = (a, b, p) => a + (b - a) * p;
  const gold = '#ffdfa2';
  const rose = '#983357';
  const script = 'Lettering';
  const serif = 'Garamond';
  let frame, time, clock, still;

  function at(x, y, draw, opacity = 1, scale = 1) {
    if (opacity <= 0 || scale <= 0) return;
    c.save();
    c.translate(x, y);
    c.globalAlpha *= opacity;
    c.scale(scale, scale);
    draw();
    c.restore();
  }

  // Center the visible ink, including the overhang of calligraphic capitals.
  function text(value, font, size, maxWidth, y, color, x = 0) {
    c.font = size + 'px ' + font;
    const m = c.measureText(value);
    const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const ratio = Math.min(1, maxWidth / width);
    c.save();
    c.translate(x, y);
    c.scale(ratio, ratio);
    c.fillStyle = color;
    c.fillText(value, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
      (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    c.restore();
    return width * ratio;
  }

  function label(value, size, spacing, rule, color) {
    c.font = size + 'px Caps';
    c.fillStyle = color;
    const chars = [...value];
    const widths = chars.map(ch => c.measureText(ch).width);
    const half = (widths.reduce((a, b) => a + b) + (chars.length - 1) * spacing) / 2;
    let pen = -half;
    chars.forEach((ch, i) => {
      c.fillText(ch, pen, size * .35);
      pen += widths[i] + spacing;
    });
    for (const sign of [-1, 1]) {
      const x = sign * (half + size * 1.3);
      sky.sparkle(c, x, 0, size * .54, color);
      const edge = x + sign * rule;
      const line = c.createLinearGradient(x, 0, edge, 0);
      line.addColorStop(0, color);
      line.addColorStop(1, 'rgba(255,212,150,0)');
      c.fillStyle = line;
      c.fillRect(x + sign * size * .65, -size * .035, sign * rule, size * .07);
    }
  }

  function heart(x, y, size, color, progress = 1) {
    at(x, y, () => {
      c.lineWidth = .05;
      c.lineCap = 'round';
      c.strokeStyle = color;
      if (progress < 1) c.setLineDash([progress * 7.8, 10]);
      c.beginPath();
      c.moveTo(-.06, .8);
      c.bezierCurveTo(-.1, .13, -1.39, -.52, -.76, -.89);
      c.bezierCurveTo(-.45, -1.08, -.03, -.53, .02, -.19);
      c.bezierCurveTo(.27, -1.03, 1.09, -1.2, .92, -.49);
      c.bezierCurveTo(.83, -.02, -.05, .62, -.19, 1.05);
      c.stroke();
    }, 1, size);
  }

  function dedication() {
    const { w, h, tall, nameY, labelY, size, dateY } = frame;
    const f = 1 - ease(timing.open, timing.open + .68, time);
    if (f === 0) return;
    const offset = (1 - f) * size * -.072;
    at(w / 2, labelY + offset, () => {
      const fs = Math.min(size * .0187, w * .029);
      label('FOR MY BEAUTIFUL SISTER', fs, fs * .29, fs * 4.6, gold);
    }, f);
    at(w / 2, nameY + offset, () => {
      const fs = Math.min(size * .206, w * .268);
      const ink = c.createLinearGradient(0, -.5 * fs, 0, .53 * fs);
      ink.addColorStop(0, '#fff8d7');
      ink.addColorStop(.42, '#fff8e8');
      ink.addColorStop(1, '#ffd894');
      c.shadowBlur = fs * .155;
      c.shadowColor = '#ffaf5e70';
      const span = text('Malaika', script, fs, w * .744, 0, ink, -fs * .057);
      at(span / 2 + fs * .112, fs * -.14, () => {
        c.rotate(.27);
        heart(0, 0, fs * .143, gold);
      });
    }, f);
    at(w / 2, dateY, () => {
      c.shadowColor = '#0c0729';
      c.shadowBlur = size * .008;
      c.shadowOffsetY = 1;
      const fs = Math.min(Math.max(10, size * .015), w * .027);
      label('NEW YEAR 2027', fs, fs * .31, fs * 3.2, '#352044');
      label('NEW YEAR 2027', fs, fs * .31, fs * 3.2, '#fff0ce');
    }, f);
  }

  // Release the heart, flip the paper on its hinge and let the note slide
  // out behind the front pocket. The triangles meet at the original seal.
  function envelope(u, rise) {
    const { w, envY, envW } = frame;
    const float = still ? 0 : Math.sin(clock * 1.48) * envW * .013;
    const lift = ease(.21, 1.12, u);
    const zoom = 1 + Math.sin(ease(0, .78, u) * Math.PI) * .055;
    const x = w / 2, y = envY + float + rise * envW * .68;
    const width = envW * zoom, height = width * .5984;
    const light = .48 + .12 * Math.sin(clock * 1.6) + .24 * lift;
    at(x, y, () => {
      sky.halo(c, 0, 0, width * .84, 'rgba(255,163,134,' + light + ')');
      c.shadowColor = '#10042ccc';
      c.shadowBlur = width * .1;
      c.shadowOffsetY = width * .042;
      if (lift === 0) {
        c.drawImage(images.envelope, -width / 2, -height / 2, width, height);
        return;
      }
      c.scale(width, height);
      const lining = c.createLinearGradient(0, -.49, 0, .45);
      lining.addColorStop(0, '#b96766');
      lining.addColorStop(.85, '#ffcfb9');
      c.fillStyle = lining;
      c.fillRect(-.49, -.48, .956, .96);
      c.shadowColor = 'transparent';
      const depth = Math.cos(lift * Math.PI);
      const tip = -.48 + depth * .64;
      const flap = c.createLinearGradient(0, -.48, 0, tip + .001);
      flap.addColorStop(0, '#cc796e');
      flap.addColorStop(.6, '#ffdcc7');
      flap.addColorStop(1, '#f1b698');
      c.fillStyle = flap;
      c.beginPath();
      c.moveTo(-.49, -.48);
      c.lineTo(-.015, tip);
      c.lineTo(.466, -.48);
      c.closePath();
      c.fill();
      if (depth < 0) {
        c.lineWidth = .004;
        c.strokeStyle = '#ffe496';
        c.stroke();
        c.translate(-.015, -.48);
        c.scale(.88, .88);
        c.translate(.015, .48);
        c.beginPath();
        c.moveTo(-.49, -.48);
        c.lineTo(-.015, tip);
        c.lineTo(.466, -.48);
        c.strokeStyle = '#c18343';
        c.stroke();
        sky.sparkle(c, -.015, -.48 + .39 * depth, .054 * -depth, '#c18343');
      }
    }, 1 - ease(.56, .93, rise));
  }

  function pocket(rise, u) {
    const { w, envY, envW } = frame;
    const zoom = 1 + Math.sin(ease(0, .78, u) * Math.PI) * .055;
    const d = envW * .5984 * zoom;
    const y = envY + rise * envW * .68 + (still ? 0 : Math.sin(clock * 1.48) * envW * .013);
    at(w / 2, y, () => {
      c.scale(envW * zoom, d);
      c.save();
      c.beginPath();
      c.moveTo(-.49, -.48);
      c.lineTo(-.016, .176);
      c.lineTo(.466, -.48);
      c.lineTo(.466, .487);
      c.lineTo(-.49, .487);
      c.closePath();
      c.clip();
      c.drawImage(images.envelope, -.5, -.5, 1, 1);
      const folds = c.createLinearGradient(0, -.48, 0, .36);
      folds.addColorStop(0, '#ffe6d0');
      folds.addColorStop(.55, '#f9cfb9');
      folds.addColorStop(.79, '#f9cfb980');
      folds.addColorStop(1, '#f9cfb900');
      c.fillStyle = folds;
      c.fillRect(-.49, -.48, .96, .85);
      const front = c.createLinearGradient(0, .05, 0, .464);
      front.addColorStop(0, '#ffebd4');
      front.addColorStop(.63, '#fcdbc8');
      front.addColorStop(1, '#fcdbc800');
      c.fillStyle = front;
      c.beginPath();
      c.moveTo(-.485, .475);
      c.lineTo(-.014, -.045);
      c.lineTo(.464, .475);
      c.fill();
      c.strokeStyle = '#dcab72';
      c.lineWidth = .003;
      c.stroke();
      c.restore();
      const depth = Math.cos(ease(.21, 1.12, u) * Math.PI);
      if (depth > 0) {
        c.translate(0, -.48);
        c.scale(1, depth);
        c.translate(0, .48);
        c.beginPath();
        c.moveTo(-.5, -.5);
        c.lineTo(.52, -.5);
        c.lineTo(.52, -.34);
        c.lineTo(.465, -.43);
        c.lineTo(-.016, .18);
        c.closePath();
        c.ellipse(-.016, .127, .108, .184, 0, 0, Math.PI * 2);
        c.clip();
        c.drawImage(images.envelope, -.5, -.5, 1, 1);
      }
    }, 1 - ease(.56, .93, rise));
  }

  function pageText(page, index, width, t) {
    const start = page.start;
    const stop = letter[index + 1]?.start ?? timing.finale;
    const appear = ease(start, start + .63, t);
    const opacity = appear * (1 - ease(stop - .56, stop, t));
    at(0, .025 * width * (1 - appear), () => {
      text(page.title, script, width * .135, width * .73, -.313 * width, rose);
      const unit = width * .01;
      sky.sparkle(c, 0, -19 * unit, 1.46 * unit, '#bd8e47');
      c.fillStyle = '#ba863d9c';
      for (const side of [-1, 1]) c.fillRect(2 * unit * side, -19 * unit, 7 * unit * side, unit * .14);
      const gap = .083 * width;
      const fontSize = width * (index === 2 ? .057 : .067);
      page.lines.forEach((line, i) => {
        const show = still ? 1 : ease(.45 + i * .43, 1.24 + i * .43, t - start);
        const y = (.01 + .024 * (1 - show)) * width + (i - (page.lines.length - 1) / 2) * gap;
        at(0, y, () => text(line, serif, fontSize, width * .84, 0, '#452437'), show);
      });
      const arrived = still ? 1 : ease(2.6, 3.55, t - start);
      page.closing.forEach((line, i) => {
        const font = index === 2 ? script : 'Italic';
        const y = (.289 + .02 * (1 - arrived)) * width + (i - (page.closing.length - 1) / 2) * gap;
        const closingSize = [.081, .062, .106][index];
        at(0, y, () => text(line, font, width * closingSize, width * .81, 0, rose), arrived);
      });
      heart(0, width * .432, width * .031, rose, still ? 1 : ease(3.2, 4.45, t - start));
    }, opacity);
  }

  function letterScene() {
    const { w, h, paperW, paperY, envW, envY } = frame;
    const u = time - timing.open;
    const rise = ease(.75, 1.92, u);
    const away = ease(timing.finale - .58, timing.finale + .31, time);
    if (rise < 1) envelope(u, rise);
    if (rise > 0 && away < 1) {
      const width = mix(envW * .86, paperW, rise);
      const y = mix(envY, paperY, rise) - Math.sin(rise * Math.PI) * envW * .33;
      c.save();
      if (rise < .48) {
        c.beginPath();
        c.rect(0, 0, w, envY + rise * envW * .68 + envW * .26);
        c.clip();
      }
      at(w / 2, y - away * h * .08, () => {
        c.shadowColor = '#10072da6';
        c.shadowBlur = width * .103;
        c.shadowOffsetY = width * .031;
        c.drawImage(images.paper, -width / 2, -width * .625, width, width * 1.25);
        c.shadowColor = 'transparent';
        letter.forEach((page, i) => pageText(page, i, width, time));
      }, ease(0, .34, rise) * (1 - away), 1 - .12 * away);
      c.restore();
    }
    if (u > .21 && rise < 1) pocket(rise, u);
    if (!still) {
      sky.burst(c, w / 2, envY + .063 * envW, envW, u / 1.45);
      if (u < 0) {
        for (const [px, py, shift] of [[-.474, -.282, 0], [.427, .276, 1], [-.06, .074, 2], [.24, -.082, 3]]) {
          const pulse = Math.max(0, Math.sin(clock * 1.8 + shift * 1.68)) ** 4;
          const x = w / 2 + envW * px, y = envY + envW * (py + .013 * Math.sin(clock * 1.48));
          sky.halo(c, x, y, envW * .077 * pulse + .01, '#ffefb8ce');
          sky.sparkle(c, x, y, envW * .038 * pulse, '#fffce4');
        }
      }
    }
  }

  function finale(t) {
    const { w, h, size, tall } = frame;
    const entry = ease(-.21, .92, t);
    const textY = h * (tall ? .196 : .144);
    const flowersY = h * .54;
    at(w / 2, textY + size * .025 * (1 - entry), () => {
      c.shadowBlur = size * .028;
      c.shadowColor = '#331141';
      text('Happy New Year', script, size * .143, w * .864, 0, '#fff3d4');
      at(0, size * (tall ? .095 : .125), () => label('2027', size * .04, size * .015, size * .085, gold));
    }, entry);
    const bloom = ease(.12, 1.67, t);
    const bouquetSize = Math.min(w * .72, h * (tall ? .373 : .387));
    const bob = still ? 0 : Math.sin(clock * 1.3) * .007 * h;
    at(w / 2, flowersY + bob + size * .17 * (1 - bloom), () => {
      sky.halo(c, 0, 0, bouquetSize * .81, '#ffb59cdb');
      c.shadowBlur = .066 * bouquetSize;
      c.shadowColor = '#301339ad';
      c.drawImage(images.bouquet, -bouquetSize / 2, -bouquetSize / 2, bouquetSize, bouquetSize);
    }, bloom, .3 + bloom * .7);
    if (!still) sky.burst(c, w / 2, flowersY, bouquetSize, (t - .62) / 2);
    at(w / 2, h * (tall ? .783 : .802), () => {
      c.shadowColor = '#170e34';
      c.shadowBlur = size * .012;
      c.shadowOffsetY = size * .003;
      text(signOff, 'Italic', size * .061, w * .81, 0, '#2e1950');
      text(signOff, 'Italic', size * .061, w * .81, 0, '#fff5e2');
    }, ease(1.25, 2.52, t));
  }

  return function paint(layout, elapsed, ambient, reduced = false) {
    frame = layout;
    time = elapsed;
    clock = reduced ? 3 : ambient;
    still = reduced;
    const { w, h, tall } = frame;
    c.drawImage(tall ? images.portrait : images.midnight, 0, 0, w, h);
    sky.paint(c, w, h, clock);
    const t = time - timing.finale;
    if (t > -.4) fireworks(c, w, h, still ? 1.46 : t + .4);
    dedication();
    if (t < .32) letterScene();
    if (t > -.21) finale(t);
    if (!still && time < timing.open) sky.butterfly(c, frame, clock);
  };
}

