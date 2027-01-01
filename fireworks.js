// Each cue is [burst time, sky position x/y, radius, tint]. The lake sits below the show.
function paintFireworks(ctx, width, height, seconds) {
  if (seconds < 0 || seconds > 9 || !width || !height) return;
  const cues = [
    [0.16, .18, .45, 121, '#ffb955'], [0.65, .81, .22, 144, '#ff759c'],
    [1.27, .72, .42,  83, '#c3a3ff'], [2.14, .30, .13,  99, '#ff9cbc'],
    [2.72, .85, .36, 124, '#ffc568'], [3.58, .10, .39, 105, '#bc9cff'],
    [4.36, .78, .16, 113, '#ffd18d'], [4.93, .22, .44, 145, '#ff829b'],
    [5.61, .86, .45,  89, '#ccb1ff'], [6.29, .12, .39, 137, '#ffbf69'],
    [6.54, .81, .28, 149, '#ffaf79'], [7.08, .24, .46,  90, '#ff88be']
  ];

  ctx.save();
  const alpha = ctx.globalAlpha;
  const scale = Math.min(width * 1.45, height) / 800;
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const line = (x0, y0, x1, y1, weight, color, opacity) => {
    ctx.globalAlpha = alpha * opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  const glow = (x, y, r, color, strength) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, color + '00');
    ctx.globalAlpha = alpha * strength;
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };

  cues.forEach(([start, x, y, radius, tint], index) => {
    const t = seconds - start;
    if (t < -.88 || t >= 1.86) return;
    // Rebuild the same shell for every frame, including after a seek or resize.
    let seed = 9817 + index * 5913;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const wind = x < .5 ? 1 : -1;
    const gold = '#ffcd7a';
    ctx.save();
    ctx.translate(x * width / scale, y * height / scale);
    if (t < 0) {
      const ascent = (.82 - y) * height / scale;
      const px = a => wind * 46 * a;
      const py = a => ascent * (.44 * a + .56 * a * a);
      const a = -t / .88;
      for (let j = 0; j < 24; j++) {
        const b = a + j * .009;
        if (b > 1) break;
        line(px(b), py(b), px(b + .01), py(b + .01), 1.3, gold, .85 * (1 - j / 24) ** 2);
      }
      glow(px(a), py(a), 10, gold, .6);
      line(px(a), py(a), px(a), py(a) + 2, 2.5, '#ffefcf', 1);
    } else {
      // Exponential drag slows the expanding sphere while gravity bends each trail.
      const reach = a => 1 - Math.exp(-2.28 * a);
      const drop = a => 32 * a * a;
      const r = reach(t);
      const lag = Math.max(0, t - .13 - t * .13);
      const tail = Math.max(0, lag - .18);
      const fade = Math.min(1, (1.86 - t) * .9);
      glow(0, drop(t), 14 + radius * r, tint, .17 * fade);
      if (t < .32) glow(0, 0, 46, gold, .72 * (1 - t / .32) ** 2);

      // Fleeting reflections broken into horizontal ripples by the water.
      for (let k = 0; k < 19; k++) {
        const u = k / 19;
        const row = ((width > height ? .849 : .864) - y + .136 * u) * height / scale;
        const center = Math.sin(k * 37 + 2 * t) * radius * (.05 + .14 * u);
        const span = radius * (.07 + .22 * u) * (.6 + .4 * Math.cos(k * 11 + 5 * t));
        line(center - span, row, center + span, row, 1.2, tint, .34 * (1 - u) * fade);
      }

      for (let j = 0; j < radius * .77; j++) {
        const angle = j * 2.4 + random() * .12;
        const distance = radius * (.89 + .17 * random()) * Math.sqrt(1 - random() ** 2);
        const vx = Math.cos(angle) * distance;
        const vy = Math.sin(angle) * distance;
        const dx = a => vx * reach(a) + wind * 5 * a;
        const dy = a => vy * reach(a) + drop(a);
        const end = 1.04 + random() * .82;
        const flicker = .78 + .22 * Math.sin(19 * t + angle);
        const intensity = Math.min(1, (end - t) * 1.7) * flicker;
        if (intensity <= 0) continue;
        const sx = dx(t), sy = dy(t);
        const color = j % 5 ? tint : gold;
        line(dx(tail), dy(tail), dx(lag), dy(lag), .8, color, .22 * intensity);
        line(dx(lag), dy(lag), sx, sy, 1.25, color, .73 * intensity);
        line(sx, sy, sx, sy + .2, 2.3, '#fff0d6', intensity);
        if (j % 3 === 0) glow(sx, sy, 5.5, color, .4 * intensity);

        // Flecks peel away from the cooling trails at different times.
        if (j % 2 || t < .3) continue;
        const split = t - .3 - random() * .46;
        if (split < 0 || split > .65) continue;
        const sparkle = Math.sin(Math.PI * split / .65) * intensity;
        for (let k = 0; k < 3; k++) {
          const dir = angle + k * 2.1;
          const tx = sx + Math.cos(dir) * 27 * split;
          const ty = sy + Math.sin(dir) * 27 * split + 13 * split;
          line(tx, ty, tx, ty + .65, 1.5, gold, sparkle);
        }
      }
    }
    ctx.restore();
  });
  ctx.restore();
}

