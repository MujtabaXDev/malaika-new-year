// A fixed seed keeps the sky in place between frames.
function makeSky() {
  let seed = 2701;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const particles = Array.from({ length: 238 }, () => ({
    x: random(), y: random(), phase: random() * 6.28, speed: 0.5 + random(), size: random()
  }));

  function sparkle(c, x, y, radius, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y - radius);
    for (let i = 0; i < 4; i++) {
      const side = [1, 1, -1, -1][i], vertical = [-1, 1, 1, -1][i];
      c.quadraticCurveTo(x + side * radius * .09, y + vertical * radius * .09,
        x + [1, 0, -1, 0][i] * radius * .72, y + [0, 1, 0, -1][i] * radius);
    }
    c.fill();
  }

  function halo(c, x, y, r, color) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(255,179,111,0)');
    c.fillStyle = gradient;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function paint(c, w, h, t) {
    const unit = Math.min(h / 800, w / 510);
    c.save();
    for (let i = 0; i < particles.length; ++i) {
      const p = particles[i];
      const beat = (1 + Math.cos(p.phase + p.speed * t * 1.7)) / 2;
      const x = p.x * w, y = p.y * h * .78;
      c.globalAlpha = .16 + .75 * beat;
      if (i < 20) {
        const r = unit * (2 + 6 * p.size) * (.5 + beat);
        halo(c, x, y, r * 1.7, '#ffbd8880');
        sparkle(c, x, y, r, '#fff2d4');
      } else {
        c.beginPath();
        c.arc(x, y, (.35 + p.size ** 3) * unit, 0, Math.PI * 2);
        c.fillStyle = i % 2 ? '#fff7dc' : '#d3ddff';
        c.fill();
      }
    }

    // Short glints move along the lake's reflected lights.
    for (const p of particles.slice(0, 70)) {
      const intensity = Math.sin(p.phase + p.speed * t * 2.2);
      if (intensity < 0) continue;
      c.globalAlpha = .48 * intensity;
      c.fillStyle = '#ffdda9';
      c.fillRect(w * (.17 + p.x * .66) + unit * 7 * intensity,
        h * (.862 + p.y * .13), unit * intensity * (2 + p.size * 11), unit);
    }

    // Two meteor paths with short, tapered trails.
    for (let i = 0; i < 2; i++) {
      const k = ((t + i * 6.2) % 13) / 1.4;
      if (k > 1) continue;
      const x = (.58 + i * .41) * w - k * .32 * h, y = (.014 + k * .16 + .06 * i) * h;
      c.globalAlpha = Math.sin(k * Math.PI) ** 2;
      const glow = c.createLinearGradient(x, y, x + .16 * h, y - .08 * h);
      glow.addColorStop(0, '#fff4bd');
      glow.addColorStop(1, '#ffc2dc00');
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + h * .16, y - h * .08);
      c.strokeStyle = glow;
      c.lineWidth = 1.5 * unit;
      c.stroke();
      sparkle(c, x, y, unit * 6, '#fff9ed');
    }

    // Soft floating lights and cherry petals at different depths.
    particles.slice(0, 57).forEach((p, i) => {
      const angle = p.phase + p.speed * t * .8;
      const x = p.x * w + 34 * unit * Math.cos(angle * .64);
      if (i < 40) {
        const y = (.97 - (p.y + t * p.speed * .012) % .68) * h;
        const r = (.7 + p.size ** 2 * 2.3) * unit;
        c.globalAlpha = (.56 + .4 * Math.sin(angle * 2)) * (y / h + .1);
        halo(c, x, y, r * 6, '#ffae4fce');
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fillStyle = '#fff2ba';
        c.fill();
      } else {
        const y = ((p.y + t * p.speed * .039) % 1.1 - .05) * h;
        const r = unit * (5 + 8 * p.size);
        c.save();
        c.translate(x, y);
        c.rotate(angle + .5 * Math.sin(t));
        c.scale(r, r * Math.cos(1.42 * angle));
        c.globalAlpha = .46 + .36 * p.size;
        const tint = c.createLinearGradient(0, -.54, .1, .47);
        tint.addColorStop(0, '#ffebdc');
        tint.addColorStop(1, '#f0779e');
        c.fillStyle = tint;
        c.beginPath();
        c.moveTo(-1, 0);
        c.bezierCurveTo(-.5, -.5, .35, -.86, 1, -.24);
        c.bezierCurveTo(.78, .48, -.13, .68, -1, 0);
        c.fill();
        c.restore();
      }
    });
    c.restore();
  }

  function burst(c, x, y, size, progress) {
    if (progress <= 0 || progress >= 1) return;
    c.save();
    for (const p of particles.slice(0, 78)) {
      const r = (1 - (1 - progress) ** 3) * size * (.15 + .67 * p.size);
      const sx = x + r * Math.sin(p.phase);
      const sy = y + r * Math.cos(p.phase) + size * (.25 * progress ** 2 - .2 * progress);
      c.globalAlpha = Math.min(1, (1 - progress) * 2) * (1 + Math.cos(p.x * 9 + 15 * progress)) / 2;
      sparkle(c, sx, sy, size * .018 * p.speed, '#ffe9a5');
    }
    c.restore();
  }

  // The butterfly follows the edge of the letter. Rotate each wing about
  // its root, leaving the body and the tips of the antennae steady.
  function butterfly(c, frame, t, opening, onPaper) {
    const { w, h, envW, envY, paperW, paperY } = frame;
    const s = Math.min(w * .043, h * .032);
    const pos = a => {
      const angle = a * .56;
      const edge = onPaper ? paperW * .51 : envW * .52;
      const center = onPaper ? paperY : envY;
      return {
        x: w / 2 + Math.min(w * .46, edge + s * (1 + Math.sin(angle * 2))) * Math.cos(angle),
        y: center + (onPaper ? paperW * .64 : .328 * envW) * Math.sin(angle) + Math.sin(a * 2.3) * s * .42
      };
    };
    const { x, y } = pos(t);
    c.save();
    for (let i = 1; i < 32; i++) {
      const p = pos(t - i * .03);
      const f = 1 - i / 32;
      c.globalAlpha = f * (.56 + .35 * Math.cos(7 * t + i));
      sparkle(c, p.x + s * (1-f) * Math.sin(i * 2), p.y + s * (1-f) * Math.cos(i * 5),
        s * f * (.07 + .18 * particles[i].size), '#ffebad');
    }
    c.translate(x, y);
    c.globalAlpha = .98;
    halo(c, 0, 0, s * 1.75, '#ffb64499');
    c.rotate(-.44 + .76 * Math.sin(t * .78));
    c.scale(s, s);
    c.lineWidth = .037;
    c.strokeStyle = '#ffe9ad';
    c.shadowColor = '#ffaa39';
    c.shadowBlur = s * .32;
    for (const sign of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, .35);
      c.quadraticCurveTo(0, -.52, .24 * sign, -.64);
      c.stroke();
      c.save();
      c.scale(sign * (.58 + .37 * Math.sin(16 * t) + sign * .1), 1);
      const wing = c.createLinearGradient(0, .2, .78, -.6);
      wing.addColorStop(0, '#f38e58');
      wing.addColorStop(.53, '#ffe5a2');
      wing.addColorStop(1, '#fffce7');
      c.fillStyle = wing;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(.19, -.63, 1, -1, .98, -.73);
      c.bezierCurveTo(.97, -.21, .7, .02, .51, .08);
      c.bezierCurveTo(.92, .49, .27, .94, .02, .19);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  return { paint, halo, sparkle, burst, butterfly };
}
