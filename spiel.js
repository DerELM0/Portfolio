// Abendlauf: kleines Laufspiel ohne Bibliotheken. Läuft im Kopf der Startseite und als eigene Seite.
function abendlauf(canvas, { ende = () => {}, punkte = () => {} } = {}) {
  const c = canvas.getContext('2d');
  let W, H, G, s, t = 0, x = 0, last = 0, raf = 0, laeuft = false;
  let fig, dinge, score, naechstes;

  const reset = () => { fig = { y: 0, v: 0, luft: 0 }; dinge = []; score = 0; naechstes = 500; x = 0; t = 0; };
  const groesse = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    G = H * 0.84; s = Math.max(0.8, Math.min(1.35, H / 520)); malen();
  };
  const huegel = (tempo, basis, hoch, farbe, a, b) => {
    c.fillStyle = farbe; c.beginPath(); c.moveTo(0, H);
    for (let i = 0; i <= W + 12; i += 12) {
      const p = i + x * tempo;
      c.lineTo(i, H * basis - (Math.sin(p / a) * 0.6 + Math.sin(p / b + 2) * 0.4) * H * hoch);
    }
    c.lineTo(W + 12, H); c.fill();
  };
  const hoeheNah = p => H * 0.77 - (Math.sin(p / 260) * 0.6 + Math.sin(p / 119 + 2) * 0.4) * H * 0.045;
  const baeume = () => {
    const v = x * 0.45, ab = 74 * s;
    for (let n = Math.floor(v / ab) - 1; n * ab < v + W + ab; n++) {
      const r = Math.abs(Math.sin(n * 91.7)); if (r < 0.35) continue;
      const px = n * ab - v + r * 30, h = (50 + r * 75) * s, y = hoeheNah(px + v) + 8;
      for (const [dx, f] of [[0, '#5b1747'], [1, '#451039']]) {
        c.fillStyle = f; c.beginPath(); c.moveTo(px, y - h);
        c.quadraticCurveTo(px + (dx ? 6 : -8) * s, y - h * 0.4, px + (dx ? 21 : -21) * s, y);
        c.lineTo(px, y); c.fill();
      }
      if (r > 0.86) { c.fillStyle = '#ffd98a'; c.fillRect(px - 3 * s, y - h * 0.3, 6 * s, 8 * s); }
    }
  };
  const rund = (a, b, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, h, r); c.fill(); };
  const figur = () => {
    const px = figX(), y = G - fig.y, lauf = fig.luft ? 0.9 : Math.sin(t * 15);
    c.save(); c.translate(px, y); c.scale(s, s);
    c.fillStyle = 'rgba(20,4,20,.45)'; c.beginPath(); c.ellipse(0, fig.y / s + 2, 24 - Math.min(12, fig.y / 14), 5, 0, 0, 7); c.fill();
    c.rotate(fig.luft ? -0.12 : 0.05);
    c.lineCap = 'round'; c.lineWidth = 8;
    for (const [k, f] of [[-1, '#b9a4bd'], [1, '#fff4ee']]) {
      c.strokeStyle = f; c.beginPath(); c.moveTo(k * 6, -18); c.lineTo(k * 6 + lauf * k * 10, -4 - Math.max(0, lauf * k) * 5); c.stroke();
    }
    c.fillStyle = '#6ff2c4'; c.beginPath(); c.moveTo(-10, -36);
    const w = Math.sin(t * 9) * 5;
    c.bezierCurveTo(-28, -44 + w, -36, -28 - w, -56, -40 + w); c.lineTo(-52, -28 + w); c.bezierCurveTo(-36, -18 - w, -26, -28, -10, -28); c.fill();
    rund(-17, -40, 34, 27, 11, '#fff4ee'); rund(-17, -40, 11, 27, 9, '#d9c3d6');
    rund(-22, -72, 46, 36, 15, '#fff4ee'); rund(-22, -72, 13, 36, 12, '#d9c3d6');
    rund(-7, -65, 30, 21, 9, '#2d0f2b');
    const zu = Math.sin(t * 1.3) > 0.985 ? 1 : 7;
    rund(2, -58, 5, zu, 2.5, '#6ff2c4'); rund(13, -58, 5, zu, 2.5, '#6ff2c4');
    rund(-17, -40, 34, 8, 4, '#6ff2c4');
    c.strokeStyle = '#fff4ee'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -72); c.lineTo(-9, -84); c.stroke();
    c.fillStyle = '#ff5d73'; c.beginPath(); c.arc(-9, -86, 5, 0, 7); c.fill();
    c.restore();
  };
  const figX = () => laeuft ? Math.min(W * 0.22, 220) : W * (W < 700 ? 0.3 : 0.6);
  const stern = (px, y) => {
    c.save(); c.translate(px, y); c.scale(s, s);
    for (const [k, f] of [[-1, '#d6fff0'], [1, '#2fcf9c']]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, -15); c.lineTo(k * 11, 0); c.lineTo(0, 15); c.fill(); }
    c.restore();
  };
  const pilz = (px, g) => {
    c.save(); c.translate(px, G); c.scale(s * g, s * g);
    rund(-8, -24, 16, 26, 5, '#ffe3dc'); rund(1, -24, 7, 26, 4, '#d9a9ae');
    c.fillStyle = '#ff5d73'; c.beginPath(); c.moveTo(-25, -20); c.bezierCurveTo(-24, -54, 24, -54, 25, -20); c.closePath(); c.fill();
    c.fillStyle = '#fff4ee'; for (const [a, b, r] of [[-10, -31, 4], [4, -38, 5], [14, -27, 3]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }
    c.restore();
  };
  function malen() {
    const himmel = c.createLinearGradient(0, 0, 0, H * 0.75);
    himmel.addColorStop(0, '#ff6f59'); himmel.addColorStop(1, '#ffc08f');
    c.fillStyle = himmel; c.fillRect(0, 0, W, H);
    const sx = W * (W < 700 ? 0.74 : 0.78), sy = H * 0.47, r = Math.min(W * 0.27, H * 0.31);
    c.fillStyle = 'rgba(255,226,170,.35)'; c.beginPath(); c.arc(sx, sy, r * 1.25, 0, 7); c.fill();
    c.fillStyle = '#ffe6ad'; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
    huegel(0.08, 0.62, 0.07, '#f5766f', 210, 97);
    huegel(0.2, 0.69, 0.06, '#c23f6b', 300, 131);
    huegel(0.45, 0.77, 0.045, '#74204f', 260, 119); baeume();
    c.fillStyle = '#2d0f2b'; c.fillRect(0, G - 2, W, H);
    c.fillStyle = '#4b1a45'; c.fillRect(0, G - 2, W, 7 * s);
    c.fillStyle = '#3c1538';
    for (let n = Math.floor(x / 90); n * 90 < x + W; n++) c.fillRect(n * 90 - x + Math.sin(n * 7) * 30, G + (18 + Math.abs(Math.sin(n * 3)) * 28) * s, 34 * s, 5 * s);
    if (laeuft) for (const d of dinge) d.art ? stern(d.x - x, G - d.y + Math.sin(t * 4 + d.x) * 4) : pilz(d.x - x, d.g);
    else { const f = figX(); [0.7, 1, 0.8].forEach((g, i) => pilz(f + (120 + i * 46) * s, g)); [0, 1, 2].forEach(i => stern(f + (95 + i * 52) * s, G - (i === 1 ? 150 : 128) * s)); }
    figur();
  }
  const schritt = dt => {
    const v = (300 + Math.min(260, t * 7)) * s; t += dt; x += v * dt;
    if (fig.luft) { fig.v -= 2300 * s * dt; fig.y += fig.v * dt; if (fig.y <= 0) fig = { y: 0, v: 0, luft: 0 }; }
    if (x > naechstes) {
      const o = x + W + 60; dinge.push({ x: o, g: 0.75 + Math.random() * 0.4 });
      if (Math.random() < 0.7) dinge.push({ art: 1, x: o, y: 125 * s });
      if (Math.random() < 0.5) dinge.push({ art: 1, x: o + v * 0.45, y: 34 * s });
      naechstes = x + v * (0.95 + Math.random() * 0.8);
    }
    const fx = figX() + x;
    dinge = dinge.filter(d => {
      const n = Math.abs(d.x - fx);
      if (d.art && n < 30 * s && Math.abs(d.y - fig.y - 40 * s) < 46 * s) { punkte(++score); return false; }
      if (!d.art && n < 30 * s * d.g && fig.y < 34 * s * d.g) laeuft = false;
      return d.x > x - 80;
    });
  };
  const bild = jetzt => {
    if (!laeuft) return;
    schritt(Math.min(0.033, (jetzt - last) / 1000)); last = jetzt; malen();
    if (laeuft) raf = requestAnimationFrame(bild); else ende(score);
  };
  const ro = new ResizeObserver(groesse); reset(); ro.observe(canvas); groesse();
  return {
    start() { cancelAnimationFrame(raf); reset(); punkte(0); laeuft = true; last = performance.now(); raf = requestAnimationFrame(bild); },
    stopp() { cancelAnimationFrame(raf); laeuft = false; reset(); malen(); },
    springen() { if (laeuft && fig.luft < 2) { fig.v = (fig.luft ? 640 : 780) * s; fig.luft++; fig.y += 1; } },
    get laeuft() { return laeuft; }
  };
}
