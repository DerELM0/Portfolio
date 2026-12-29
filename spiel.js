// Abendlauf: kleines Laufspiel ohne Bibliotheken vor einer Stadt nach Nightshifter. Läuft im Kopf der Startseite und als eigene Seite.
function abendlauf(canvas, { ende = () => {}, punkte = () => {}, form: form_ = () => {}, klang = () => {}, ort: ort_ = () => {} } = {}) {
  let c = canvas.getContext('2d'), dichte = 1, grenze = 2, traege = 0, uhr = 3;
  let W, H, G, s, t = 0, x = 0, last = 0, raf = 0, laeuft = false;
  let fig, dinge, teile, gesehen, nr, zuletzt, grund, score, naechstes;
  let himmelbild = [], ortNr = 0, ortSeit = 9;
  let ruhebild = null, bildart = '';
  const druide = new Image(); druide.onload = () => { ruhebild = null; if (W) malen(); }; druide.src = 'bilder/figur/druide.png';

  const reset = () => { fig = { y: 0, v: 0, luft: 0, form: 'druide', seit: 0, neu: 0 }; dinge = []; teile = []; gesehen = {}; nr = 0; zuletzt = ''; grund = ''; score = 0; naechstes = 200; x = 0; t = 0; ortNr = 0; ortSeit = 9; form_('druide'); };
  const groesse = () => {
    const d = dichte = Math.min(devicePixelRatio || 1, grenze);
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    G = H * 0.84; s = Math.max(0.8, Math.min(1.35, H / 520)); bauen(); if (laeuft) vorrat(); malen();
  };
  // Stadt nach Nightshifter: Fachwerk, Schindeldächer mit dicken Balken, Bruchstein, Rautenfenster, Marktstände.
  // Alles wird einmal vorgezeichnet und danach nur noch kopiert, damit es beim Laufen flüssig bleibt.
  const z = k => { const v = Math.sin(k * 127.1) * 43758.5453; return v - Math.floor(v); };
  const form = (f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); };
  const kreis = (f, a, b, r) => { c.fillStyle = f; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); };
  const rund = (a, b, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, h, r); c.fill(); };
  const schein = (a, b, r, f = '255,190,80', m = 0.5) => { const g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${f},${m})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(a - r, b - r, 2 * r, 2 * r); };
  const sprite = (w, h, unten, malt) => {
    const k = s * dichte, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const alt = c; c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, w / 2 * k, (h - unten) * k); malt(); c = alt; return { cv, w, h, unten };
  };
  const setze = (p, a, b, g = 1) => { const m = s * g; if (a + p.w * m / 2 > 0 && a - p.w * m / 2 < W) c.drawImage(p.cv, a - p.w * m / 2, b - (p.h - p.unten) * m, p.w * m, p.h * m); };
  const balken = (a, b, a2, b2, w) => {
    const l = Math.hypot(a2 - a, b2 - b); c.save(); c.translate(a, b); c.rotate(Math.atan2(b2 - b, a2 - a));
    c.fillStyle = '#3b1f10'; c.fillRect(-1, -w / 2 - 1, l + 2, w + 2); c.fillStyle = '#8b4e25'; c.fillRect(0, -w / 2, l, w); c.fillStyle = '#b9763b'; c.fillRect(0, -w / 2, l, w * 0.3);
    c.fillStyle = '#5e3217'; for (let i = 3; i < l - 6; i += 9) c.fillRect(i + z(i + l) * 4, -w * 0.1 + z(i * 3 + l) * w * 0.35, 5, 1.2);
    c.restore();
  };
  const hirn = (a, b, r) => { kreis('#3b1f10', a, b, r + 1.2); kreis('#d99a52', a, b, r); c.strokeStyle = '#8b4e25'; c.lineWidth = 1; for (const q of [0.68, 0.34]) { c.beginPath(); c.arc(a, b, r * q, 0, 7); c.stroke(); } };
  const stein = (a, b, w, h, k) => {
    c.save(); c.beginPath(); c.rect(a, b, w, h); c.clip(); c.fillStyle = '#1f2947'; c.fillRect(a, b, w, h);
    for (let y = 0, r = 0; y < h; y += 8, r++) for (let i = a - (r % 2) * 7, n = 0; i < a + w; n++) { const l = 10 + z(k + r * 31 + n) * 8, q = z(k * 3 + r * 17 + n); rund(i, b + y, l - 1.4, 6.8, 2, q > 0.7 ? '#6d80b8' : q > 0.35 ? '#50619a' : '#3e4d80'); c.fillStyle = 'rgba(190,208,255,.22)'; c.fillRect(i + 2, b + y + 1, l - 6, 1.2); i += l; }
    c.restore();
  };
  const putz = (a, b, w, h, k) => {
    c.fillStyle = '#f1e4ca'; c.fillRect(a, b, w, h);
    for (let i = 0; i < w * h / 210; i++) { const q = z(k + i * 1.7); c.fillStyle = q > 0.75 ? '#c9986a' : q > 0.4 ? '#dcc8a6' : '#fbf3e0'; c.fillRect(a + z(k + i * 3.1) * (w - 9), b + z(k + i * 5.3) * (h - 4), 4 + q * 6, 2.4); }
    const g = c.createLinearGradient(a, 0, a + w, 0); g.addColorStop(0, 'rgba(60,40,110,0)'); g.addColorStop(0.5, 'rgba(60,40,110,.06)'); g.addColorStop(1, 'rgba(60,40,110,.42)'); c.fillStyle = g; c.fillRect(a, b, w, h);
  };
  const fenster = (a, b, w, h, o = {}) => {
    schein(a + w / 2, b + h / 2, w * 1.5, '255,196,84', 0.42);
    if (o.laden) for (const x0 of [a - w * 0.5 - 3, a + w + 3]) { rund(x0 - 1, b - 1, w * 0.5 + 2, h + 2, 1, '#16203c'); rund(x0, b, w * 0.5, h, 1, o.laden); c.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 3; i < h - 2; i += 4) c.fillRect(x0 + 1.5, b + i, w * 0.5 - 3, 1.4); }
    const e = o.bogen ? [w / 2, w / 2, 1, 1] : 1; rund(a - 3.5, b - 3.5, w + 7, h + 7, o.bogen ? [w / 2 + 3, w / 2 + 3, 1, 1] : 1, '#3b1f10'); rund(a - 2.2, b - 2.2, w + 4.4, h + 4.4, o.bogen ? [w / 2 + 2, w / 2 + 2, 1, 1] : 1, '#9a5a2c');
    const g = c.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, '#ffb938'); g.addColorStop(1, '#fff09a'); c.fillStyle = g; c.beginPath(); c.roundRect(a, b, w, h, e); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(122,62,20,.75)'; c.lineWidth = 0.9; c.beginPath(); for (let i = -h; i < w + h; i += 5.5) { c.moveTo(a + i, b); c.lineTo(a + i + h * 0.7, b + h); c.moveTo(a + i, b); c.lineTo(a + i - h * 0.7, b + h); } c.stroke(); c.restore();
    c.fillStyle = '#6b3a1b'; c.fillRect(a + w / 2 - 1, b, 2, h);
    if (o.blumen) { rund(a - 5, b + h + 3, w + 10, 6, 1, '#6b3a1b'); for (let i = 0; i < w + 8; i += 3.4) { kreis(i % 2 > 1 ? '#3f8a4a' : '#5cab57', a - 3 + i, b + h + 2 - z(i) * 2, 2.4); kreis(['#ff6d7f', '#ffd35c', '#ff9a4d'][Math.floor(z(i + a) * 3)], a - 3 + i, b + h - z(i * 2) * 3, 1.5); } }
  };
  const laterne = (a, b) => { schein(a, b + 4, 34, '255,170,70', 0.6); c.fillStyle = '#16203c'; c.fillRect(a - 4.5, b - 3, 9, 3); c.fillRect(a - 1, b - 7, 2, 5); rund(a - 3.6, b, 7.2, 9, 1, '#ffdf7d'); c.fillStyle = '#16203c'; c.fillRect(a - 4.5, b + 9, 9, 2); c.fillRect(a - 0.6, b, 1.2, 9); };
  const schindeln = (rot, a, b, w, h, k) => {
    const F = rot ? ['#a02c46', '#8a2440', '#b63a50', '#741d38'] : ['#34509c', '#2a4186', '#4664b2', '#223570'];
    c.fillStyle = F[3]; c.fillRect(a, b, w, h);
    for (let r = Math.ceil(h / 7); r >= 0; r--) for (let i = a - 10 + (r % 2) * 5.5, n = 0; i < a + w; i += 11, n++) { rund(i, b + r * 7 - 2, 10.3, 9.6, [0, 0, 5, 5], F[3]); rund(i, b + r * 7 - 3, 10.3, 9, [0, 0, 5, 5], F[Math.floor(z(k + r * 13 + n * 7) * 3)]); }
  };
  // Giebeldach mit geschwungener Traufe
  const giebel = (b, y, h, rot, k) => {
    const pfad = () => { c.beginPath(); c.moveTo(0, y - h); c.quadraticCurveTo(-b * 0.2, y - h * 0.25, -b * 0.66, y + 2); c.lineTo(-b * 0.61, y + 12); c.lineTo(b * 0.61, y + 12); c.lineTo(b * 0.66, y + 2); c.quadraticCurveTo(b * 0.2, y - h * 0.25, 0, y - h); };
    c.save(); pfad(); c.clip(); schindeln(rot, -b * 0.7, y - h, b * 1.4, h + 14, k);
    const g = c.createLinearGradient(-b * 0.6, 0, b * 0.6, 0); g.addColorStop(0, 'rgba(255,210,170,.16)'); g.addColorStop(0.49, 'rgba(255,210,170,.05)'); g.addColorStop(0.51, 'rgba(16,12,50,.28)'); g.addColorStop(1, 'rgba(16,12,50,.45)'); c.fillStyle = g; c.fillRect(-b, y - h, 2 * b, h + 14); c.restore();
    for (const [f, w] of [['#3b1f10', 8.5], ['#a3622f', 6], ['#d08c49', 1.8]]) { c.strokeStyle = f; c.lineWidth = w; c.lineJoin = 'round'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, y - h - 1); c.quadraticCurveTo(q * b * 0.2, y - h * 0.25 - 1, q * b * 0.68, y + 3); c.stroke(); } }
    balken(-b * 0.63, y + 11, b * 0.63, y + 11, 5); hirn(0, y - h - 1, 7); hirn(-b * 0.68, y + 3, 4.6); hirn(b * 0.68, y + 3, 4.6);
  };
  // Breites Dach, von der Traufseite gesehen
  const traufe = (b, y, h, rot, k) => {
    c.save(); c.beginPath(); c.moveTo(-b * 0.46, y - h); c.quadraticCurveTo(0, y - h + 5, b * 0.46, y - h); c.quadraticCurveTo(b * 0.5, y - h * 0.3, b * 0.6, y + 8); c.lineTo(-b * 0.6, y + 8); c.quadraticCurveTo(-b * 0.5, y - h * 0.3, -b * 0.46, y - h); c.clip(); schindeln(rot, -b * 0.62, y - h, b * 1.24, h + 9, k);
    const g = c.createLinearGradient(0, y - h, 0, y + 8); g.addColorStop(0, 'rgba(255,210,170,.14)'); g.addColorStop(1, 'rgba(16,12,50,.4)'); c.fillStyle = g; c.fillRect(-b, y - h, 2 * b, h + 9); c.restore();
    balken(-b * 0.5, y - h, b * 0.5, y - h, 7); hirn(-b * 0.5, y - h, 5.6); hirn(b * 0.5, y - h, 5.6); balken(-b * 0.61, y + 8, b * 0.61, y + 8, 5);
    for (const q of [-1, 1]) balken(q * b * 0.47, y - h + 3, q * b * 0.6, y + 8, 4.5);
  };
  const kamin = (a, b, h) => { stein(a, b - h, 15, h, a); rund(a - 2.5, b - h - 4, 20, 6, 1, '#6d80b8'); };
  const tuer = (a, w, h) => {
    rund(a - w / 2 - 4, -h - 4, w + 8, h + 6, [w / 2 + 4, w / 2 + 4, 0, 0], '#8b9bd0'); rund(a - w / 2 - 1.5, -h - 1.5, w + 3, h + 3, [w / 2, w / 2, 0, 0], '#2a1509'); rund(a - w / 2, -h, w, h, [w / 2, w / 2, 0, 0], '#8b4e25');
    c.fillStyle = '#5e3217'; for (let i = 5; i < w; i += 5) c.fillRect(a - w / 2 + i, -h + 4, 1.2, h - 4); c.fillStyle = '#4a68a8'; for (const q of [0.3, 0.72]) c.fillRect(a - w / 2, -h * q, w * 0.7, 3); kreis('#ffd35c', a + w * 0.3, -h * 0.48, 1.8);
  };
  const banner = (a, b, f) => { balken(a - 9, b, a + 9, b, 2.4); form(f, [a - 7, b + 1], [a + 7, b + 1], [a + 7, b + 25], [a, b + 19], [a - 7, b + 25]); form('#fff4da', [a, b + 5], [a + 4, b + 13], [a - 4, b + 13]); };
  const HAEUSER = [
    () => { kamin(24, -140, 38); stein(-58, -34, 116, 36, 1); putz(-58, -94, 116, 60, 1); for (const a of [-55, -19, 19, 55]) balken(a, -94, a, -34, 6); balken(-58, -36, 58, -36, 6); balken(-58, -92, 58, -92, 6); balken(-52, -40, -22, -88, 4); balken(52, -40, 22, -88, 4); fenster(-9, -80, 18, 26, { blumen: 1 }); fenster(-47, -25, 17, 13); tuer(18, 24, 32); laterne(42, -27); form('#e9d8b6', [-50, -94], [0, -162], [50, -94]); giebel(116, -96, 74, 1, 1); fenster(-8, -128, 16, 17, { bogen: 1 }); },
    () => { kamin(-52, -140, 34); stein(-82, -38, 164, 40, 2); putz(-82, -86, 164, 48, 2); for (const a of [-79, -44, 0, 44, 79]) balken(a, -86, a, -38, 6); balken(-82, -39, 82, -39, 6); fenster(-32, -76, 20, 26, { laden: '#8a2440' }); fenster(12, -76, 20, 26, { laden: '#8a2440' }); balken(-76, -42, -48, -82, 4); balken(76, -42, 48, -82, 4); tuer(-34, 26, 34); laterne(-10, -30); fenster(18, -28, 34, 15); traufe(164, -88, 56, 0, 2); for (const a of [-36, 36]) { c.save(); c.translate(a, 0); putz(-13, -126, 26, 22, a + 50); fenster(-7, -122, 14, 15); giebel(30, -126, 22, 0, a + 60); c.restore(); } },
    () => { stein(-46, -56, 92, 58, 3); putz(-50, -150, 100, 94, 3); for (const a of [-47, 0, 47]) balken(a, -150, a, -56, 6); balken(-54, -56, 54, -56, 8); balken(-50, -104, 50, -104, 6); balken(-44, -60, -4, -100, 4); balken(-4, -60, -44, -100, 4); fenster(14, -94, 20, 26, { blumen: 1 }); fenster(-34, -142, 20, 26); fenster(14, -142, 20, 26); tuer(-14, 26, 38); laterne(16, -34); banner(33, -48, '#c8323f'); form('#e9d8b6', [-44, -150], [0, -214], [44, -150]); giebel(102, -152, 72, 0, 3); fenster(-8, -184, 16, 18, { bogen: 1 }); },
    () => { kamin(30, -118, 34); stein(-64, -30, 128, 32, 4); putz(-64, -80, 128, 50, 4); for (const a of [-61, -24, 24, 61]) balken(a, -80, a, -30, 6); balken(-64, -31, 64, -31, 6); balken(-57, -34, -28, -76, 4); balken(57, -34, 28, -76, 4); tuer(0, 28, 42); fenster(-49, -24, 18, 14); fenster(31, -24, 18, 14); laterne(-21, -44); form('#e9d8b6', [-54, -80], [0, -150], [54, -80]); giebel(128, -82, 72, 0, 4); fenster(-17, -112, 14, 19, { bogen: 1 }); fenster(3, -112, 14, 19, { bogen: 1 }); },
    () => { stein(-70, -48, 140, 50, 5); putz(-74, -112, 148, 64, 5); for (const a of [-71, -36, 0, 36, 71]) balken(a, -112, a, -48, 6); balken(-78, -48, 78, -48, 8); for (const a of [-63, -28, 10, 45]) fenster(a, -98, 17, 30, { blumen: a === -28 || a === 10 }); tuer(-36, 28, 38); laterne(-12, -34); banner(56, -42, '#3a58a8'); fenster(6, -36, 32, 20); traufe(148, -114, 60, 1, 5); c.save(); putz(-20, -176, 40, 44, 55); balken(-18, -176, -18, -130, 5); balken(18, -176, 18, -130, 5); fenster(-8, -168, 16, 24, { bogen: 1 }); giebel(46, -176, 40, 1, 56); c.restore(); }
  ];
  const BAEUME = [0, 1, 2].map(n => () => {
    if (n === 1) { c.fillStyle = '#5e3217'; c.fillRect(-6, -22, 12, 26); for (let i = 4; i >= 0; i--) { const y = -24 - i * 25, b = 44 - i * 7.5; c.save(); c.beginPath(); c.moveTo(0, y - 46); c.quadraticCurveTo(-b * 0.35, y - 14, -b, y + 4); c.quadraticCurveTo(0, y + 14, b, y + 4); c.quadraticCurveTo(b * 0.35, y - 14, 0, y - 46); c.clip(); c.fillStyle = '#1f5a3c'; c.fillRect(-b, y - 46, 2 * b, 64); for (let k = 0; k < 60; k++) { const a = -b + z(k + i * 70) * 2 * b; form(a > b * 0.15 ? ['#17482f', '#276b45'][k % 2] : ['#3c9359', '#2f7d4b', '#57b06c'][k % 3], [a, y - 46 + z(k * 3 + i) * 58], [a + 5, y - 38 + z(k * 3 + i) * 58], [a - 4, y - 37 + z(k * 3 + i) * 58]); } c.restore(); } return; }
    balken(0, 4, 0, -48, 12); balken(0, -34, -18, -58, 5); balken(0, -34, 18, -56, 5);
    const F = n ? ['#7a2a1e', '#a83e22', '#d9612a', '#f08b3a'] : ['#8a3a17', '#c4571d', '#ea852a', '#ffb44a'];
    const B = [[-24, -66, 26], [24, -64, 26], [0, -82, 34], [-14, -100, 22], [16, -98, 22]]; for (const [a, b, r] of B) kreis(F[0], a, b, r);
    for (let k = 0; k < 330; k++) { const [a, b, r] = B[k % 5], w = z(k * 1.3) * 6.28, q = Math.sqrt(z(k * 2.9)) * r, x0 = a + Math.cos(w) * q, y0 = b + Math.sin(w) * q, l = (-x0 * 0.6 - (y0 + 80)) / 46 + z(k * 7.7) * 0.9 - 0.35; c.save(); c.translate(x0, y0); c.rotate(z(k * 5.1) * 3); rund(-3.6, -1.9, 7.2, 3.8, 2, F[l > 0.55 ? 3 : l > 0.1 ? 2 : l > -0.35 ? 1 : 0]); c.restore(); }
  });
  const KRAM = [
    () => { for (const [a, b] of [[-20, 0], [6, 0], [-7, -21]]) { c.save(); c.translate(a, b); rund(-13, -22, 26, 23, 2, '#3b1f10'); rund(-11.5, -20.5, 23, 20, 1, '#8b4e25'); balken(-10, -3, 10, -18, 3); balken(-12, -20, 12, -20, 3); balken(-12, -1, 12, -1, 3); c.restore(); } },
    () => { for (const a of [-14, 14]) { rund(a - 13, -34, 26, 35, 8, '#3b1f10'); rund(a - 11.5, -32.5, 23, 32, 7, '#9a5a2c'); c.fillStyle = '#5e3217'; for (const q of [-6, 0, 6]) c.fillRect(a + q, -32, 1.3, 31); c.fillStyle = '#4a68a8'; for (const q of [-27, -9]) c.fillRect(a - 12, q, 24, 3.6); } },
    () => { for (const a of [-40, 40]) balken(a, 2, a, -58, 5); rund(-44, -26, 88, 24, 1, '#6b3a1b'); c.fillStyle = '#4b2712'; for (let i = -40; i < 44; i += 10) c.fillRect(i, -25, 1.4, 22); balken(-47, -27, 47, -27, 5); for (let i = 0; i < 13; i++) kreis(['#e2483d', '#ffb23e', '#7cc24a'][Math.floor(i / 4.4)], -36 + i * 6, -33 - (i % 2) * 2, 3.6); schein(0, -40, 46, '255,180,80', 0.4); for (let i = 0; i < 8; i++) { form(i % 2 ? '#f4ead2' : '#2f8a58', [-40 + i * 10, -74], [-30 + i * 10, -74], [-39 + i * 13, -52], [-52 + i * 13, -52]); kreis(i % 2 ? '#f4ead2' : '#2f8a58', -45.5 + i * 13, -52, 6.5); } balken(-42, -74, 42, -74, 4); laterne(0, -46); },
    () => { schein(0, -88, 60, '255,176,76', 0.55); rund(-3, -80, 6, 82, 1, '#16203c'); rund(-8, -5, 16, 7, 2, '#26335a'); c.fillStyle = '#3a4a78'; c.fillRect(-2, -80, 1.6, 76); rund(-8, -98, 16, 19, 2, '#ffe08a'); c.fillStyle = '#16203c'; for (const a of [-8, -0.8, 6.4]) c.fillRect(a, -98, 1.7, 19); form('#16203c', [-12, -98], [0, -110], [12, -98]); c.fillRect(-10, -80, 20, 3); },
    () => { for (let k = 0; k < 90; k++) { const w = z(k) * 3.14, q = Math.sqrt(z(k * 3)) * 26; kreis(['#1f5a3c', '#2f7d4b', '#4fa05a'][Math.floor(z(k * 7) * 3)], Math.cos(w) * q * 1.2, -Math.sin(w) * q + 2, 3.8); } for (let k = 0; k < 9; k++) kreis(['#ff8d9b', '#ffd35c'][k % 2], -24 + k * 6, -6 - z(k * 9) * 14, 2); }
  ];
  // Zweites Biom: der Flüsterwald mit Riesenbäumen, Pilzhäusern, Runensteinen und Leuchtpilzen
  const LAUB = [['#0d3b39', '#17605099', '#1f7a5c', '#45a873'], ['#0b3340', '#155566', '#1f7480', '#4fb0a4'], ['#2a2458', '#45367f', '#6549a3', '#9a78d0']].map(f => f.map(q => q.slice(0, 7)));
  const laub = (B, F, n, k0) => { for (const [a, b, r] of B) kreis(F[0], a, b, r); for (let k = 0; k < n; k++) { const [a, b, r] = B[k % B.length], w = z(k * 1.3 + k0) * 6.28, q = Math.sqrt(z(k * 2.9 + k0)) * r, l = (-Math.cos(w) * 0.4 - Math.sin(w)) * q / r * 0.8 + z(k * 7.7) * 0.8 - 0.3; c.save(); c.translate(a + Math.cos(w) * q, b + Math.sin(w) * q); c.rotate(z(k * 5.1) * 3); rund(-4.4, -2.2, 8.8, 4.4, 2.2, F[l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.4 ? 1 : 0]); c.restore(); } };
  const stamm = (b, h, F, k, wurzel = 1.1, moos = ['#1f7a5c', '#2f9a68', '#155566']) => {
    c.save(); c.beginPath(); c.moveTo(-b * wurzel, 6); c.quadraticCurveTo(-b * 0.55, -4, -b * 0.48, -h * 0.3); c.quadraticCurveTo(-b * 0.38, -h * 0.7, -b * 0.55, -h); c.lineTo(b * 0.55, -h); c.quadraticCurveTo(b * 0.36, -h * 0.7, b * 0.48, -h * 0.3); c.quadraticCurveTo(b * 0.55, -4, b * wurzel, 6); c.closePath();
    c.strokeStyle = F[0]; c.lineWidth = 3; c.stroke(); c.fillStyle = F[1]; c.fill(); c.clip();
    for (let i = 0; i < h * b / 130; i++) { const a = -b + z(i * 1.9 + k) * 2 * b, y = -z(i * 3.7 + k) * h, l = 14 + z(i * 5 + k) * 34; rund(a, y, 1.6 + z(i) * 2.6, l, 2, a < -b * 0.05 ? F[i % 3 ? 2 : 3] : F[i % 2]); }
    const g = c.createLinearGradient(-b * 0.5, 0, b * 0.5, 0); g.addColorStop(0, 'rgba(150,255,220,.16)'); g.addColorStop(0.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,8,30,.55)'); c.fillStyle = g; c.fillRect(-b * 1.2, -h, b * 2.4, h + 8);
    for (let i = 0; i < b; i++) { const a = -b + z(i * 2.3 + k) * 2 * b; kreis(moos[i % 3], a, 3 - z(i * 4 + k) * h * 0.12, 3 + z(i) * 3); } c.restore();
  };
  const HOLZ = ['#1a1230', '#3a2a4a', '#5a4260', '#7d5f74'];
  const ast = (a, b, a2, b2, w) => { for (const [f, d] of [[HOLZ[0], w + 4], [HOLZ[1], w], [HOLZ[2], w * 0.35]]) { c.strokeStyle = f; c.lineWidth = d; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + a2) / 2, b, a2, b2); c.stroke(); } c.lineCap = 'butt'; };
  const leuchtpilz = (a, b, g, f = ['#1d8f9c', '#54e0d8', '#d6fffa'], l = '90,240,225') => { schein(a, b - 14 * g, 30 * g, l, 0.5); c.save(); c.translate(a, b); c.scale(g, g); rund(-2.5, -13, 5, 14, 2, '#d8f4ea'); c.fillStyle = f[0]; c.beginPath(); c.ellipse(0, -12, 11, 9, 0, Math.PI, 0); c.fill(); c.fillStyle = f[1]; c.beginPath(); c.ellipse(-1, -12.5, 9, 7, 0, Math.PI, 0); c.fill(); kreis(f[2], -4, -15, 1.5); kreis(f[2], 2, -17, 1.2); c.restore(); };
  const ranke = (a, b, l, k) => { c.strokeStyle = '#17604f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + (z(k) - 0.5) * 16, b + l * 0.5, a + (z(k * 3) - 0.5) * 8, b + l); c.stroke(); for (let y = 6; y < l; y += 7) rund(a - 4 + (y % 2) * 4, b + y, 5, 3, 1.5, y % 3 ? '#2a8a66' : '#4ab582'); };
  const RIESEN = [
    () => { ast(-4, -120, -56, -176, 11); ast(6, -110, 58, -168, 11); stamm(48, 170, HOLZ, 1); laub([[-56, -186, 38], [58, -180, 38], [0, -212, 46], [-28, -196, 34], [30, -200, 34]], LAUB[0], 620, 1); ranke(-62, -156, 52, 2); ranke(52, -152, 66, 5); ranke(76, -160, 36, 8); schein(0, -64, 30, '255,196,84', 0.55); rund(-10, -82, 20, 30, [10, 10, 3, 3], HOLZ[0]); rund(-7, -79, 14, 25, [7, 7, 2, 2], '#ffc95c'); c.fillStyle = HOLZ[0]; c.fillRect(-0.8, -79, 1.6, 25); c.fillRect(-7, -67, 14, 1.6); for (const [a, b] of [[-20, -36], [22, -52], [18, -28]]) leuchtpilz(a, b, 0.62); },
    () => { stamm(38, 96, ['#3b2a52', '#c9b8d6', '#e6dcee', '#fff8ff'], 2, 1); schein(0, -110, 100, '196,120,255', 0.3); c.save(); c.beginPath(); c.moveTo(-92, -78); c.bezierCurveTo(-86, -196, 86, -196, 92, -78); c.quadraticCurveTo(0, -58, -92, -78); c.closePath(); c.strokeStyle = '#24123f'; c.lineWidth = 4; c.stroke(); const g = c.createLinearGradient(0, -170, 0, -62); g.addColorStop(0, '#b06be6'); g.addColorStop(0.6, '#7440b4'); g.addColorStop(1, '#46267c'); c.fillStyle = g; c.fill(); c.clip(); for (const [a, b, r] of [[-48, -112, 11], [-8, -142, 14], [40, -118, 12], [70, -92, 7], [-74, -88, 6], [10, -100, 7]]) { kreis('#e8c8ff', a, b, r); kreis('#fff3ff', a - r * 0.25, b - r * 0.25, r * 0.55); } c.restore(); fenster(-24, -52, 15, 17, { bogen: 1 }); tuer(9, 22, 36); laterne(-34, -34); },
    () => { ast(0, -130, -48, -196, 12); ast(2, -126, 46, -188, 12); ast(0, -84, 40, -112, 7); stamm(58, 184, HOLZ, 7, 1.2); laub([[-50, -204, 40], [48, -198, 42], [0, -222, 40], [44, -118, 18]], LAUB[1], 560, 9); for (let i = 0; i < 9; i++) ranke(-84 + i * 20, -184 + z(i) * 14, 40 + z(i * 5) * 62, i * 7); c.fillStyle = HOLZ[0]; for (const a of [-11, 9]) { c.fillStyle = HOLZ[0]; c.beginPath(); c.ellipse(a, -92, 5.5, 8, 0, 0, 7); c.fill(); kreis('#9dffe0', a, -91, 2.4); } c.strokeStyle = HOLZ[0]; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -66); c.quadraticCurveTo(0, -56, 14, -68); c.stroke(); },
    () => { for (const [a, h, k] of [[-50, 104, 1], [50, 96, 2]]) { c.save(); c.translate(a, 0); stein(-15, -h, 30, h + 4, k * 9); schein(0, -h * 0.55, 32, '96,240,210', 0.6); c.strokeStyle = '#c8fff0'; c.lineWidth = 2.6; c.beginPath(); if (k > 1) { c.arc(0, -h * 0.55, 7, 0, 7); c.moveTo(0, -h * 0.55 - 14); c.lineTo(0, -h * 0.55 + 14); } else { c.moveTo(-7, -h * 0.55 + 9); c.lineTo(0, -h * 0.55 - 10); c.lineTo(7, -h * 0.55 + 9); c.moveTo(-7, -h * 0.55 - 2); c.lineTo(7, -h * 0.55 - 2); } c.stroke(); c.restore(); } c.save(); c.translate(0, -104); c.rotate(-0.05); stein(-76, -24, 152, 26, 21); c.restore(); for (let i = 0; i < 40; i++) kreis(['#1f7a5c', '#2f9a68', '#155566'][i % 3], -72 + z(i * 3) * 144, -128 + z(i * 7) * 8, 3 + z(i) * 3); ranke(-30, -104, 34, 4); ranke(18, -104, 50, 6); ranke(30, -104, 26, 9); leuchtpilz(-20, 2, 0.9); leuchtpilz(16, 3, 0.7); }
  ];
  const UNTERHOLZ = [
    () => { for (const [a, g] of [[-22, 1.5], [4, 2.2], [26, 1.2], [38, 0.8]]) leuchtpilz(a, 3, g); },
    () => { for (let i = 0; i < 13; i++) { const w = -2.9 + i * 0.22, l = 34 + z(i) * 16; c.strokeStyle = ['#17604f', '#23845f', '#0f4a48'][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(Math.cos(w) * l * 0.5, Math.sin(w) * l * 1.2, Math.cos(w) * l * 1.2, Math.sin(w) * l * 0.8); c.stroke(); for (let q = 0.25; q < 1; q += 0.1) { const a = 2 * q * (1 - q) * Math.cos(w) * l * 0.5 + q * q * Math.cos(w) * l * 1.2, b = 4 * (1 - q) ** 2 + 2 * q * (1 - q) * Math.sin(w) * l * 1.2 + q * q * Math.sin(w) * l * 0.8; rund(a - 4, b - 1, 9 * (1.1 - q), 3, 1.5, ['#1f7a5c', '#35a572', '#155e55'][i % 3]); } } },
    () => { stamm(38, 30, HOLZ, 5, 1.2); c.fillStyle = HOLZ[0]; c.beginPath(); c.ellipse(0, -30, 23, 7.5, 0, 0, 7); c.fill(); for (const [r, f] of [[21, '#a98a78'], [15, '#84675f'], [13, '#a98a78'], [7, '#84675f'], [5, '#a98a78']]) { c.fillStyle = f; c.beginPath(); c.ellipse(0, -30.5, r, r * 0.32, 0, 0, 7); c.fill(); } leuchtpilz(24, -12, 0.7); leuchtpilz(-26, 2, 0.9, ['#7440b4', '#c58bff', '#fff3ff'], '190,130,255'); },
    () => { for (const [a, b, r] of [[-20, 0, 18], [14, 2, 24], [36, 4, 12]]) { c.fillStyle = '#1b2f45'; c.beginPath(); c.ellipse(a, b, r + 2, r * 0.95, 0, Math.PI, 0); c.fill(); c.fillStyle = '#3c5a70'; c.beginPath(); c.ellipse(a - 1, b, r, r * 0.86, 0, Math.PI, 0); c.fill(); c.fillStyle = '#5b8090'; c.beginPath(); c.ellipse(a - r * 0.25, b - r * 0.42, r * 0.5, r * 0.26, -0.3, 0, 7); c.fill(); for (let i = 0; i < 7; i++) kreis(['#1f7a5c', '#35a572'][i % 2], a - r * 0.8 + i * r * 0.26, b - r * 0.6 + Math.abs(i - 3) * 3, 3.4); } }
  ];
  const schemen = (k, f, licht) => () => {
    const b = 13 + z(k) * 15, h = H / s; c.fillStyle = f; c.beginPath(); c.moveTo(-b * 1.5, 40); c.quadraticCurveTo(-b * 0.5, -10, -b * 0.42, -120); c.lineTo(-b * 0.6, -h); c.lineTo(b * 0.6, -h); c.lineTo(b * 0.42, -120); c.quadraticCurveTo(b * 0.5, -10, b * 1.5, 40); c.fill();
    for (const [q, y] of [[-1, 90 + z(k * 3) * 70], [1, 130 + z(k * 5) * 70]]) { c.strokeStyle = f; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -y); c.quadraticCurveTo(q * 22, -y - 6, q * 44, -y - 40); c.stroke(); for (let i = 0; i < 6; i++) kreis(f, q * (30 + z(i + k) * 30), -y - 34 - z(i * 3 + k) * 26, 12 + z(i * 7) * 8); }
    for (let i = 0; i < 8; i++) kreis(f, -46 + i * 13, 8 - z(i * k) * 12, 14); if (licht) for (const a of [-4, 3]) kreis(licht, a, -60 - z(k) * 60, 1.4);
  };
  // Drittes Biom: die Frostgipfel mit Tannen, Berghütte, Eiskristallen und Nordlicht
  const EIS = ['#2b5f9e', '#5aa3d8', '#a8dcf6', '#f0fbff'];
  const kristall = (a, b, h, w, d = 0) => { c.save(); c.translate(a, b); c.rotate(d); form(EIS[0], [-w - 1.5, 3], [-w * 0.8 - 1.5, -h * 0.72], [0, -h - 3], [w * 0.8 + 1.5, -h * 0.72], [w + 1.5, 3]); form(EIS[1], [-w, 2], [-w * 0.8, -h * 0.72], [0, -h], [w * 0.8, -h * 0.72], [w, 2]); form(EIS[2], [-w, 2], [-w * 0.8, -h * 0.72], [0, -h], [-w * 0.1, -h * 0.64], [-w * 0.2, 2]); form(EIS[3], [-w * 0.8, -h * 0.72], [0, -h], [-w * 0.1, -h * 0.64]); c.restore(); };
  const tanne = (a, b, g, k) => { c.save(); c.translate(a, b); c.scale(g, g); c.fillStyle = '#4a2f2a'; c.fillRect(-6, -24, 12, 28); for (let i = 5; i >= 0; i--) { const y = -26 - i * 25, q = 54 - i * 7.6; const pfad = u => { c.beginPath(); c.moveTo(0, y - 48); c.quadraticCurveTo(-q * 0.35, y - 14, -q, y + 4 + u); for (let m = 0; m <= 6; m++) c.quadraticCurveTo(-q + (m + 0.25) * q / 3.5, y + 12 + u + z(k + m + i) * 5, -q + (m + 1) * q / 3.5, y + 5 + u); c.quadraticCurveTo(q * 0.35, y - 14, 0, y - 48); }; pfad(0); c.fillStyle = '#173a4e'; c.fill(); c.save(); c.clip(); for (let m = 0; m < 26; m++) form(['#1f5262', '#2a6a74', '#14303f'][m % 3], [-q + z(m + i * 9 + k) * 2 * q, y - 40 + z(m * 3 + i) * 50], [-q + z(m + i * 9 + k) * 2 * q + 6, y - 28 + z(m * 3 + i) * 50], [-q + z(m + i * 9 + k) * 2 * q - 5, y - 27 + z(m * 3 + i) * 50]); c.translate(-3, -11); pfad(0); c.fillStyle = '#c9e2f6'; c.fill(); c.translate(-3, -4); pfad(0); c.fillStyle = '#f7fcff'; c.fill(); c.restore(); } c.restore(); };
  const schnee = (a, b, w, h) => { c.fillStyle = '#b4d2ec'; c.beginPath(); c.ellipse(a, b, w, h, 0, Math.PI, 0); c.fill(); c.fillStyle = '#f7fcff'; c.beginPath(); c.ellipse(a - w * 0.06, b - h * 0.1, w * 0.92, h * 0.84, 0, Math.PI, 0); c.fill(); };
  const zapfen = (a, b, w, n, k) => { for (let i = 0; i < n; i++) { const q = a + (i + 0.5) * w / n, l = 7 + z(i * 3 + k) * 17; form(EIS[2], [q - 3, b], [q + 3, b], [q, b + l]); form(EIS[3], [q - 3, b], [q - 0.5, b], [q - 0.6, b + l * 0.8]); } };
  const GIPFEL = [
    () => { tanne(46, 0, 0.92, 7); tanne(-34, 4, 1.22, 2); schnee(-30, 7, 52, 12); schnee(48, 7, 36, 9); },
    () => { kamin(34, -92, 46); schnee(41, -141, 11, 7); rund(-72, -64, 144, 68, 2, '#3b1f10'); for (let y = 0; y < 5; y++) { rund(-74, -63 + y * 13, 148, 12, 5, ['#8b4e25', '#7a4320'][y % 2]); rund(-70, -61 + y * 13, 140, 2.4, 1, '#b9763b'); for (const a of [-74, 74]) kreis('#d99a52', a, -57 + y * 13, 5); } fenster(-54, -50, 24, 22); fenster(34, -50, 24, 22); tuer(2, 28, 42); laterne(23, -44); form('#8b4e25', [-66, -64], [0, -126], [66, -64]); fenster(-9, -98, 18, 18, { bogen: 1 }); for (const [f, d] of [['#b4d2ec', 25], ['#f7fcff', 18]]) { c.strokeStyle = f; c.lineWidth = d; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-88, -58); c.quadraticCurveTo(-34, -96, 0, -138); c.quadraticCurveTo(34, -96, 88, -58); c.stroke(); } c.lineCap = 'butt'; zapfen(-94, -48, 32, 5, 3); zapfen(62, -48, 32, 5, 8); schnee(-62, 6, 34, 12); schnee(66, 6, 40, 14); },
    () => { schein(0, -70, 110, '130,220,255', 0.45); kristall(-52, 4, 84, 15, -0.32); kristall(50, 4, 96, 16, 0.28); kristall(-24, 4, 134, 19, -0.1); kristall(24, 5, 112, 17, 0.12); kristall(2, 6, 176, 23); kristall(-72, 6, 42, 9, -0.5); kristall(74, 6, 48, 10, 0.45); schnee(-34, 8, 50, 11); schnee(38, 8, 46, 10); },
    () => { for (const [a, h, k] of [[-58, 118, 3], [58, 110, 4]]) { c.save(); c.translate(a, 0); stein(-19, -h, 38, h + 4, k * 13); schein(0, -h * 0.5, 34, '140,220,255', 0.7); c.strokeStyle = '#e2f7ff'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 3; i++) { const w = i * Math.PI / 3; c.moveTo(Math.cos(w) * -11, -h * 0.5 - Math.sin(w) * 11); c.lineTo(Math.cos(w) * 11, -h * 0.5 + Math.sin(w) * 11); } c.stroke(); c.restore(); } stein(-90, -142, 180, 26, 41); zapfen(-86, -116, 172, 17, 5); schnee(0, -141, 94, 17); c.save(); c.beginPath(); c.rect(-38, -112, 76, 116); c.clip(); const g = c.createLinearGradient(0, -112, 0, 4); g.addColorStop(0, 'rgba(168,220,246,.1)'); g.addColorStop(1, 'rgba(168,220,246,.5)'); c.fillStyle = g; c.fillRect(-38, -112, 76, 116); c.restore(); schnee(-60, 7, 36, 12); schnee(62, 7, 38, 11); }
  ];
  const SCHNEEKRAM = [
    () => { schnee(0, 5, 44, 20); kristall(20, 4, 28, 6, 0.3); kristall(10, 4, 38, 7, -0.05); },
    () => { schnee(0, 6, 34, 8); for (const [y, r] of [[-15, 18], [-41, 14], [-62, 11]]) { kreis('#a9c9e6', 0, y, r + 1); kreis('#f7fcff', -1.5, y - 1.5, r - 0.5); } for (const a of [-5, 3]) kreis('#1c2546', a, -65, 1.7); form('#ff8a3c', [-1, -62], [-1, -58], [13, -59]); for (const y of [-46, -38, -18]) kreis('#1c2546', 0, y, 1.7); rund(-13, -55, 26, 6, 3, '#c8323f'); rund(5, -53, 6, 18, 2, '#a2263a'); ast(13, -42, 31, -56, 2.4); ast(-13, -42, -31, -52, 2.4); rund(-12, -74, 24, 4, 1, '#2a2040'); rund(-8, -88, 16, 15, 1, '#3b2d55'); c.fillStyle = '#c8323f'; c.fillRect(-8, -78, 16, 3); },
    () => { tanne(0, 2, 0.42, 4); schnee(2, 6, 28, 7); },
    () => { for (const [a, b, q] of [[-22, 2, 18], [14, 4, 24]]) { c.fillStyle = '#26406a'; c.beginPath(); c.ellipse(a, b, q + 2, q * 0.95, 0, Math.PI, 0); c.fill(); c.fillStyle = '#4c6c9c'; c.beginPath(); c.ellipse(a - 1, b, q, q * 0.86, 0, Math.PI, 0); c.fill(); schnee(a, b - q * 0.45, q * 0.8, q * 0.5); } }
  ];
  const ferntanne = (k, f, weiss) => () => { const g = 0.8 + z(k) * 0.7; c.scale(g, g); for (let i = 5; i >= 0; i--) { const y = -6 - i * 22, q = 38 - i * 5.6; form(f, [0, y - 40], [-q, y + 6], [q, y + 6]); form(weiss, [0, y - 40], [-q * 0.6, y - 12], [-q * 0.2, y - 17], [q * 0.1, y - 11], [q * 0.32, y - 18]); } c.fillStyle = f; c.fillRect(-70, 0, 140, 60); };
  const frosthimmel = () => {
    const g = c.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, '#081233'); g.addColorStop(0.4, '#163a72'); g.addColorStop(0.72, '#5a8fc4'); g.addColorStop(1, '#f3cfe0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) { c.globalAlpha = 0.4 + 0.6 * z(i * 13); kreis('#f2fbff', z(i + 0.5) * W, z(i * 3 + 0.2) * H * 0.45, 0.6 + z(i * 7) * 1.4); } c.globalAlpha = 1;
    for (const [f, y0, h, k] of [['96,255,190', 0.2, 0.24, 1], ['110,200,255', 0.29, 0.2, 2.6], ['196,130,255', 0.14, 0.2, 4.4]]) for (let a = 0; a < W; a += 5) { const u = a / W * 6.3, b = H * (y0 + 0.05 * Math.sin(u + k) + 0.022 * Math.sin(u * 2.7 + k * 2)), m = 0.2 + 0.13 * Math.sin(u * 5 + k) + 0.09 * Math.sin(u * 13 + k * 3), l = H * h * (0.7 + 0.3 * Math.sin(u * 3 + k)), q = c.createLinearGradient(0, b - l, 0, b + 14); q.addColorStop(0, `rgba(${f},0)`); q.addColorStop(0.85, `rgba(${f},${Math.max(0, m)})`); q.addColorStop(1, `rgba(${f},0)`); c.fillStyle = q; c.fillRect(a, b - l, 5.5, l + 14); }
    for (const [y0, hoch, ab, F] of [[0.7, 0.36, 400, ['#4a72ac', '#6f9acb', '#dcebf8']], [0.73, 0.24, 270, ['#38609c', '#5583ba', '#f4faff']]]) for (let n = -1; n * ab * s < W + ab * s; n++) { const a = (n + 0.3 + Math.sin(n * 71.3) * 0.12) * ab * s, y = H * y0, h = H * hoch * (0.6 + z(n * 3 + ab) * 0.4), b = ab * s * 0.8; form(F[1], [a - b, y + 60 * s], [a - b * 0.5, y - h * 0.45], [a - b * 0.36, y - h * 0.48], [a, y - h], [a + b * 0.3, y - h * 0.55], [a + b * 0.42, y - h * 0.52], [a + b, y + 60 * s]); form(F[0], [a, y - h], [a + b * 0.3, y - h * 0.55], [a + b * 0.42, y - h * 0.52], [a + b, y + 60 * s], [a + b * 0.1, y + 60 * s], [a + b * 0.16, y - h * 0.4], [a + b * 0.02, y - h * 0.6]); form(F[2], [a, y - h], [a - b * 0.26, y - h * 0.62], [a - b * 0.16, y - h * 0.56], [a - b * 0.1, y - h * 0.66], [a + b * 0.0, y - h * 0.52], [a + b * 0.07, y - h * 0.66], [a + b * 0.17, y - h * 0.58], [a + b * 0.23, y - h * 0.65]); }
  };
  // Viertes Biom: die Glutschlucht mit Vulkan, Lavafällen, Drachenskelett und Schmiede
  const FELS = ['#130b18', '#2a1b2c', '#41293a', '#62404a'];
  const glut = (w, ...p) => { for (const [f, d] of [['rgba(255,90,20,.35)', w * 3.4], ['#ff6a1c', w * 1.5], ['#ffd45c', w * 0.6]]) { c.strokeStyle = f; c.lineWidth = d; c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); } c.lineCap = 'butt'; };
  const saeule = (a, w, h, k) => { form(FELS[0], [a - w / 2 - 2, 6], [a - w / 2 - 2, -h - 1], [a - w * 0.2, -h - 8], [a + w * 0.3, -h - 6], [a + w / 2 + 2, -h + 2], [a + w / 2 + 2, 6]); form(FELS[2], [a - w / 2, 5], [a - w / 2, -h], [a - w * 0.1, -h + 4], [a - w * 0.1, 5]); form(FELS[1], [a - w * 0.1, 5], [a - w * 0.1, -h + 4], [a + w / 2, -h + 3], [a + w / 2, 5]); form(FELS[3], [a - w / 2, -h], [a - w * 0.2, -h - 6], [a + w * 0.3, -h - 4], [a + w / 2, -h + 3], [a - w * 0.1, -h + 4]); c.fillStyle = FELS[0]; for (let i = 0; i < h / 30; i++) c.fillRect(a - w / 2, -z(i * 3 + k) * h, w, 1.6); };
  const knochen = (w, ...p) => { for (const [f, d] of [['#4a2a35', w + 3], ['#d9c2a4', w], ['#fff3d6', w * 0.35]]) { c.strokeStyle = f; c.lineWidth = d; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(...p[1], ...p[2]); c.stroke(); } c.lineCap = 'butt'; };
  const SCHLUCHT = [
    () => { schein(4, -70, 105, '255,110,30', 0.5); for (const [a, w, h, k] of [[-76, 26, 78, 1], [-52, 30, 126, 2], [-24, 30, 172, 3], [44, 32, 156, 4], [72, 30, 104, 5], [94, 22, 58, 6]]) saeule(a, w, h, k); const g = c.createLinearGradient(-8, 0, 28, 0); g.addColorStop(0, '#d63a12'); g.addColorStop(0.3, '#ff8a24'); g.addColorStop(0.55, '#ffe070'); g.addColorStop(0.8, '#ff8a24'); g.addColorStop(1, '#d63a12'); c.fillStyle = g; c.beginPath(); c.moveTo(-9, -160); c.quadraticCurveTo(10, -170, 28, -158); c.lineTo(31, 4); c.lineTo(-14, 4); c.fill(); for (let i = 0; i < 24; i++) rund(-8 + z(i * 3) * 32, -150 + z(i * 7) * 130, 2, 10 + z(i) * 18, 1, i % 2 ? '#fff0a0' : '#e8501a'); c.fillStyle = '#ff8a24'; c.beginPath(); c.ellipse(9, 4, 46, 9, 0, 0, 7); c.fill(); c.fillStyle = '#ffe070'; c.beginPath(); c.ellipse(9, 3, 30, 5, 0, 0, 7); c.fill(); },
    () => { for (let i = 6; i >= 0; i--) { const a = 66 - i * 24, h = 52 + Math.sin((i + 0.7) * 0.5) * 40; knochen(6, [a, -h - 8], [a - 26, -h * 0.7], [a - 10, 3]); knochen(7, [a, -h - 8], [a + 28, -h * 0.7], [a + 10, 5]); } knochen(11, [-108, -22], [-20, -148], [74, -62]); for (let i = 0; i < 9; i++) { const q = i / 8, a = (1 - q) ** 2 * -108 + 2 * q * (1 - q) * -20 + q * q * 74, b = (1 - q) ** 2 * -22 + 2 * q * (1 - q) * -148 + q * q * -62; form('#fff3d6', [a - 5, b - 4], [a + 5, b - 4], [a - 3, b - 19]); } c.save(); c.translate(76, -40); knochen(6, [-4, -18], [-14, -44], [-36, -52]); knochen(6, [6, -20], [0, -46], [-16, -62]); form('#4a2a35', [-16, -24], [10, -28], [36, -8], [38, 6], [10, 8], [-16, 6]); form('#d9c2a4', [-13, -21], [9, -25], [33, -7], [35, 4], [9, 5], [-13, 4]); form('#fff3d6', [-13, -21], [9, -25], [33, -7], [4, -12]); kreis('#4a2a35', 6, -9, 6); schein(6, -9, 15, '255,120,30', 0.9); kreis('#ffb03c', 6, -9, 2.6); form('#d9c2a4', [-10, 12], [30, 12], [34, 18], [-8, 22]); for (let i = 0; i < 6; i++) form('#fff3d6', [2 + i * 5.4, 4], [6 + i * 5.4, 4], [4 + i * 5.4, 11]); c.restore(); },
    () => { schein(0, -52, 95, '255,120,30', 0.5); for (const [a, w, h, k] of [[-66, 34, 118, 8], [66, 34, 118, 9], [-40, 26, 144, 10], [40, 26, 144, 11]]) saeule(a, w, h, k); form(FELS[0], [-60, -132], [0, -190], [60, -132], [52, -106], [-52, -106]); form(FELS[2], [-55, -132], [0, -185], [0, -108], [-49, -108]); form(FELS[1], [0, -185], [55, -132], [49, -108], [0, -108]); for (const q of [-1, 1]) { schein(q * 19, -136, 20, '255,140,40', 0.9); form('#ffd45c', [q * 9, -132], [q * 29, -145], [q * 25, -130]); } for (let i = 0; i < 7; i++) form('#e8d5b5', [-24 + i * 7, -114], [-18 + i * 7, -114], [-21 + i * 7, -103]); rund(-28, -92, 56, 96, [28, 28, 0, 0], FELS[0]); const g = c.createLinearGradient(0, -86, 0, 4); g.addColorStop(0, '#8a1f14'); g.addColorStop(0.6, '#ff7a20'); g.addColorStop(1, '#ffe070'); c.fillStyle = g; c.beginPath(); c.roundRect(-23, -87, 46, 91, [23, 23, 0, 0]); c.fill(); rund(-11, -18, 22, 7, 2, '#241722'); rund(-5, -12, 10, 10, 1, '#241722'); rund(-14, -3, 28, 7, 2, '#241722'); c.fillStyle = '#241722'; for (const a of [-23, 13]) c.fillRect(a, -87, 2.5, 20); },
    () => { schein(0, -90, 90, '255,110,30', 0.25); const F = ['#0d0710', '#2b1a22', '#4b2e32']; for (const [a, b, a2, b2, w] of [[0, -84, -46, -146, 11], [0, -98, 40, -158, 11], [-26, -118, -62, -124, 6], [24, -128, 60, -128, 6], [-40, -138, -34, -176, 5], [34, -148, 22, -184, 5], [0, -64, 38, -90, 6]]) for (const [f, d] of [[F[0], w + 4], [F[1], w], [F[2], w * 0.35]]) { c.strokeStyle = f; c.lineWidth = d; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + a2) / 2, b, a2, b2); c.stroke(); } c.lineCap = 'butt'; stamm(34, 108, [F[0], F[1], F[2], '#6e4440'], 12, 1.3, FELS); glut(2, [-6, -8], [2, -30], [-5, -48], [4, -72], [-2, -92]); glut(1.4, [2, -30], [13, -40]); for (let i = 0; i < 16; i++) { const a = -62 + z(i * 3) * 124, b = -118 - z(i * 7) * 66; schein(a, b, 7, '255,140,40', 0.8); kreis('#ffcf60', a, b, 1.6); } }
  ];
  const GLUTKRAM = [
    () => { for (const [a, h, w, d] of [[-26, 34, 9, -0.3], [-8, 58, 12, -0.05], [14, 44, 11, 0.2], [32, 24, 8, 0.45]]) { c.save(); c.translate(a, 4); c.rotate(d); form(FELS[0], [-w - 2, 2], [-w * 0.5, -h - 2], [w + 2, 2]); form('#4b3a63', [-w, 1], [-w * 0.4, -h], [0, 1]); form('#241a35', [0, 1], [-w * 0.4, -h], [w, 1]); form('#a78fd0', [-w * 0.7, -h * 0.3], [-w * 0.4, -h], [-w * 0.3, -h * 0.4]); c.restore(); } },
    () => { schein(0, 0, 60, '255,120,30', 0.6); c.fillStyle = FELS[0]; c.beginPath(); c.ellipse(0, 2, 50, 11, 0, 0, 7); c.fill(); c.fillStyle = '#ff6a1c'; c.beginPath(); c.ellipse(0, 2, 44, 8, 0, 0, 7); c.fill(); c.fillStyle = '#ffd45c'; c.beginPath(); c.ellipse(-4, 1, 30, 4.6, 0, 0, 7); c.fill(); for (const [a, b, q] of [[-20, -5, 5], [12, -8, 7], [30, -3, 4]]) { kreis('#ff6a1c', a, b, q); kreis('#ffe89a', a - q * 0.3, b - q * 0.3, q * 0.4); } },
    () => { schein(0, -62, 62, '255,140,40', 0.7); for (const q of [-1, 1]) balken(q * 15, 4, q * -9, -40, 4); rund(-19, -50, 38, 14, [2, 2, 12, 12], FELS[0]); rund(-16, -48, 32, 9, [1, 1, 9, 9], '#6b4b58'); for (const [f, g] of [['#ff5a1c', 1], ['#ff9a30', 0.72], ['#ffe89a', 0.4]]) { c.fillStyle = f; c.beginPath(); c.moveTo(-15 * g, -50); c.quadraticCurveTo(-19 * g, -66, -5 * g, -50 - 36 * g); c.quadraticCurveTo(0, -50 - 18 * g, 7 * g, -50 - 30 * g); c.quadraticCurveTo(19 * g, -64, 15 * g, -50); c.fill(); } },
    () => { for (const [a, b, q] of [[-20, 2, 17], [16, 4, 25]]) { c.fillStyle = FELS[0]; c.beginPath(); c.ellipse(a, b, q + 2, q * 0.95, 0, Math.PI, 0); c.fill(); c.fillStyle = FELS[2]; c.beginPath(); c.ellipse(a - 1, b, q, q * 0.86, 0, Math.PI, 0); c.fill(); c.fillStyle = FELS[3]; c.beginPath(); c.ellipse(a - q * 0.3, b - q * 0.5, q * 0.45, q * 0.2, -0.3, 0, 7); c.fill(); } glut(1.5, [6, 2], [14, -8], [10, -14], [20, -20]); }
  ];
  const zacken = (k, f, licht) => () => { for (let i = 0; i < 4; i++) { const a = -54 + i * 34 + z(k + i) * 12, h = 70 + z(k * 3 + i * 5) * 150, w = 20 + z(k + i * 7) * 16; form(f, [a - w, 50], [a - w * 0.5, -h * 0.55], [a - w * 0.25, -h * 0.6], [a, -h], [a + w * 0.3, -h * 0.7], [a + w * 0.45, -h * 0.4], [a + w, 50]); if (licht && i % 2) glut(1.3, [a - 3, 30], [a + 4, 4], [a - 4, -h * 0.2], [a + 2, -h * 0.42]); } c.fillStyle = f; c.fillRect(-75, 4, 150, 50); };
  const gluthimmel = () => {
    const g = c.createLinearGradient(0, 0, 0, H * 0.84); g.addColorStop(0, '#12081c'); g.addColorStop(0.35, '#3a1230'); g.addColorStop(0.65, '#8c2a2c'); g.addColorStop(0.88, '#f07030'); g.addColorStop(1, '#ffc060'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { c.globalAlpha = 0.25 + 0.4 * z(i * 13); kreis('#ffd9b0', z(i + 0.5) * W, z(i * 3) * H * 0.3, 0.6 + z(i * 7)); } c.globalAlpha = 1;
    const a = W * (W < 700 ? 0.6 : 0.64), y = H * 0.76, h = H * 0.42, b = h * 1.15; schein(a, y - h, h * 0.9, '255,130,40', 0.75);
    for (let i = 0; i < 46; i++) { const q = z(i * 3), u = i / 46; c.globalAlpha = 0.5 * (1 - u * 0.6); kreis(['#2a1226', '#4a1c30', '#6e2a34'][i % 3], a + (q - 0.5) * h * (0.16 + u * 0.8) + u * h * 0.45, y - h * (1.02 + u * 0.85), h * (0.05 + u * 0.11)); } c.globalAlpha = 1;
    c.fillStyle = '#ffb440'; c.beginPath(); c.ellipse(a, y - h * 0.955, b * 0.135, h * 0.035, 0, 0, 7); c.fill();
    form('#3a1c30', [a - b, y + 40], [a - b * 0.45, y - h * 0.45], [a - b * 0.15, y - h], [a - b * 0.05, y - h * 0.95], [a + b * 0.05, y - h * 0.96], [a + b * 0.14, y - h], [a + b * 0.5, y - h * 0.4], [a + b, y + 40]); form('#572838', [a - b, y + 40], [a - b * 0.45, y - h * 0.45], [a - b * 0.15, y - h], [a - b * 0.05, y - h * 0.95], [a - b * 0.16, y - h * 0.5], [a - b * 0.3, y + 40]);
    c.save(); c.translate(a, y); c.scale(h / 200, h / 200); for (const [w, ...p] of [[4, [0, -191], [-6, -150], [10, -118], [2, -80], [18, -40], [10, 10]], [2.6, [10, -118], [36, -84], [44, -40], [62, 6]], [2.6, [-6, -150], [-30, -110], [-34, -62], [-58, -20], [-64, 14]]]) glut(w, ...p); c.restore();
  };
  // Zusammenbau: jedes Biom ohne die Stadt besteht aus denselben Ebenen, nur mit eigenen Bildern und Farben
  const weglage = (grund, F, stein_, moos) => sprite(330, 66, 0, () => { c.fillStyle = grund; c.fillRect(-165, -66, 330, 66); for (let i = 0; i < 230; i++) for (const u of [0, 330]) { const a = -145 + z(i * 3.1) * 330 - u, q = z(i * 1.7); rund(a, -60 + z(i * 5.7) * 58, 5 + q * 15, 2 + q * 3.4, 2, F[i % 4]); } for (let i = 0; i < 9; i++) for (const u of [0, 330]) { const a = -150 + i * 36 - u + z(i * 9) * 14, y = -44 + z(i * 4) * 34; rund(a, y, 20, 8, 4, stein_[0]); rund(a + 3, y + 1.2, 11, 2, 1, stein_[1]); } moos?.(); });
  const schwelle = (grund, F) => { c.fillStyle = grund; c.fillRect(-19, 0, 38, 70); for (let i = 0; i < 7; i++) rund(-23 + (i % 2) * 6, i * 10, 40, 9, 4, F[i % 3]); };
  const BAUPLAN = [null, () => ({
    riese: RIESEN.map(f => sprite(230, 276, 8, f)), unter: UNTERHOLZ.map(f => sprite(130, 90, 8, f)),
    weit: [1, 2, 3, 4].map(i => sprite(190, H / s + 40, 40, schemen(i * 7, '#2b7f7c'))), fern: [1, 2, 3, 4].map(i => sprite(190, H / s + 40, 40, schemen(i * 11 + 2, '#175058', '#d9ff9a'))),
    krone: [1, 2].map(k => sprite(300, 150, 140, () => { laub(Array.from({ length: 9 }, (_, i) => [-128 + i * 32, -8 + z(i * k + 3) * 24, 26 + z(i * 5 + k) * 14]), ['#071f2a', '#0c3138', '#124844', '#1c6655'], 420, k * 5); for (let i = 0; i < 8; i++) ranke(-120 + i * 32 + z(i * k) * 14, 12, 24 + z(i * 9 + k) * 74, i * 3 + k); })),
    weg: sprite(330, 66, 0, () => { c.fillStyle = '#2a2036'; c.fillRect(-165, -66, 330, 66); for (let i = 0; i < 230; i++) for (const u of [0, 330]) { const a = -165 + z(i * 3.1) * 330 - u + 20, y = -60 + z(i * 5.7) * 58, q = z(i * 1.7); rund(a, y, 5 + q * 15, 2 + q * 3.4, 2, ['#3b2d49', '#4a3954', '#211930', '#5a4660'][i % 4]); } for (let i = 0; i < 9; i++) for (const u of [0, 330]) { const a = -150 + i * 36 - u + z(i * 9) * 14, y = -44 + z(i * 4) * 34; rund(a, y, 20, 8, 4, '#3c5a70'); rund(a + 3, y + 1.2, 11, 2, 1, '#6d92a2'); } for (let i = 0; i < 80; i++) for (const u of [0, 330]) kreis(['#1f7a5c', '#2f9a68', '#45b079', '#176050'][i % 4], -165 + i * 4.125 * 2 - u + 2, -64 + z(i * 3) * 6, 4 + z(i * 7) * 3); }),
    kante: sprite(260, 40, 12, () => { for (let k = 0; k < 130; k++) { const a = -126 + z(k) * 252, h = 7 + z(k * 3) * 17; form(['#176050', '#23845f', '#0f4a48', '#3bab78'][k % 4], [a - 2, 4], [a + (z(k * 5) - 0.5) * 16, -h], [a + 2, 4]); } for (let k = 0; k < 6; k++) { const a = -112 + z(k * 13) * 224, y = -8 - z(k * 4) * 8; schein(a, y, 9, '120,250,230', 0.5); kreis('#c9fff4', a, y, 1.9); } })
    }), () => ({
      riese: GIPFEL.map(f => sprite(230, 250, 12, f)), unter: SCHNEEKRAM.map(f => sprite(130, 110, 10, f)),
      weit: [1, 2, 3, 4].map(i => sprite(150, 270, 40, ferntanne(i * 7, '#5e8dc2', '#bcd8f0'))), fern: [1, 2, 3, 4].map(i => sprite(150, 270, 40, ferntanne(i * 11 + 2, '#2f5a90', '#d8eaf9'))),
      weg: weglage('#7fa6d0', ['#93b8de', '#a9c9e8', '#6f97c4', '#c6dff4'], ['#4c6c9c', '#86a8d0'], () => { for (let i = 0; i < 56; i++) for (const u of [0, 330]) kreis(i % 3 ? '#f7fcff' : '#dcecf9', -165 + i * 5.9 - u + 4, -64 + z(i * 3) * 5, 6 + z(i * 7) * 3); }),
      kante: sprite(260, 40, 12, () => { for (let k = 0; k < 34; k++) { const a = -120 + z(k) * 240, w = 9 + z(k * 3) * 13; c.fillStyle = ['#f7fcff', '#d3e6f6', '#e8f3fc'][k % 3]; c.beginPath(); c.ellipse(a, 5, w, 5 + z(k * 5) * 8, 0, Math.PI, 0); c.fill(); } for (let k = 0; k < 7; k++) { const a = -110 + z(k * 13) * 220; form(EIS[1], [a - 3, 3], [a + 1, -10 - z(k) * 9], [a + 4, 3]); form(EIS[3], [a - 3, 3], [a + 1, -10 - z(k) * 9], [a, 3]); } })
    }), () => ({
      riese: SCHLUCHT.map(f => sprite(240, 220, 12, f)), unter: GLUTKRAM.map(f => sprite(130, 110, 12, f)),
      weit: [1, 2, 3, 4].map(i => sprite(150, 270, 40, zacken(i * 7, '#7a3038'))), fern: [1, 2, 3, 4].map(i => sprite(150, 270, 40, zacken(i * 11 + 2, '#421c30', 1))),
      weg: weglage('#1b1019', ['#2c1c2a', '#38242f', '#140b14', '#452c36'], ['#4b3440', '#6e4c54'], () => { for (const [a, y] of [[-150, -34], [-62, -22], [20, -40], [96, -20]]) glut(1.3, [a, y], [a + 14, y + 7], [a + 26, y - 2], [a + 44, y + 9], [a + 56, y + 4]); for (let i = 0; i < 40; i++) for (const u of [0, 330]) rund(-165 + i * 8.25 - u, -66 + z(i * 3) * 4, 13, 8, 3, FELS[1 + i % 3]); }),
      kante: sprite(260, 40, 12, () => { for (let k = 0; k < 44; k++) { const a = -122 + z(k) * 244, h = 5 + z(k * 3) * 14, w = 4 + z(k * 5) * 6; form(FELS[1], [a - w, 5], [a - 1, -h], [a + w, 5]); form(FELS[3], [a - w, 5], [a - 1, -h], [a - 1, 5]); } for (let k = 0; k < 6; k++) { const a = -110 + z(k * 13) * 220; schein(a, 0, 12, '255,120,30', 0.7); kreis('#ffb03c', a, 0, 2); } })
    })];
  // Übergänge: Stadtturm, Riesenstamm, Eiswand und Basaltsäule stehen da, wo das Biom beginnt
  const TOR = [
    () => { const h = H / s; c.fillStyle = '#1f2947'; c.fillRect(-20, 0, 40, 70); for (let i = 0; i < 7; i++) rund(-24 + (i % 2) * 6, i * 10, 42, 9, 3, ['#6d80b8', '#50619a', '#3e4d80'][i % 3]); stein(-64, -h, 128, h + 4, 77); const g = c.createLinearGradient(-64, 0, 64, 0); g.addColorStop(0, 'rgba(20,14,60,.1)'); g.addColorStop(1, 'rgba(14,10,46,.6)'); c.fillStyle = g; c.fillRect(-64, -h, 128, h + 4); for (const y of [-128, -270]) { rund(-72, y, 144, 11, 2, '#8b9bd0'); rund(-72, y + 9, 144, 4, 1, '#3e4d80'); } fenster(-11, -214, 22, 36, { bogen: 1 }); fenster(-11, -360, 22, 36, { bogen: 1 }); tuer(0, 44, 72); laterne(-42, -64); laterne(42, -64); banner(-42, -114, '#c8323f'); banner(42, -114, '#3a58a8'); },
    () => { const h = H / s; c.fillStyle = '#1d1630'; c.fillRect(-17, 0, 34, 70); for (let i = 0; i < 7; i++) rund(-22 + (i % 2) * 6, i * 10, 38, 9, 4, ['#3c5a70', '#4c6f82', '#2f485d'][i % 3]); ast(-30, -170, -128, -236, 20); ast(30, -210, 126, -262, 20); stamm(122, h, HOLZ, 31, 1.05); laub([[-126, -244, 30], [126, -268, 30]], LAUB[0], 200, 3); for (const [a, b, g] of [[-38, -60, 1.1], [-26, -92, 0.8], [36, -76, 1.2], [44, -44, 0.8], [-34, -190, 0.9], [30, -160, 0.8]]) leuchtpilz(a, b, g); ranke(-96, -214, 90, 3); ranke(98, -240, 110, 5); schein(0, -130, 46, '120,250,220', 0.55); c.strokeStyle = '#d2fff2'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -130, 15, 0.6, 5.6); c.moveTo(0, -152); c.lineTo(0, -104); c.stroke(); },
    () => { const h = H / s; schwelle('#26406a', ['#a9c9e8', '#7fa6d0', '#dcecf9']); form(EIS[0], [-92, 6], [-72, -h * 0.4], [-80, -h], [82, -h], [70, -h * 0.5], [94, 6]); form(EIS[1], [-87, 5], [-67, -h * 0.4], [-75, -h], [76, -h], [64, -h * 0.5], [88, 5]); for (let i = 0; i < 26; i++) { const a = -64 + z(i * 3) * 112, y = -h * z(i * 5 + 1), l = 50 + z(i) * 110, w = 7 + z(i * 7) * 15; form(a < 0 ? EIS[2] : ['#7dbfe8', '#4a90c8'][i % 2], [a, y], [a + w, y + l * 0.3], [a + w * 0.5, y + l], [a - w * 0.4, y + l * 0.5]); if (a < 0) form(EIS[3], [a, y], [a + w * 0.4, y + l * 0.3], [a - w * 0.4, y + l * 0.5]); } kristall(-88, 8, 92, 17, -0.24); kristall(86, 8, 112, 18, 0.22); kristall(-58, 10, 60, 12, -0.1); kristall(56, 10, 66, 13, 0.1); schein(0, -150, 52, '190,240,255', 0.7); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i < 3; i++) { const w = i * Math.PI / 3; c.moveTo(Math.cos(w) * -19, -150 - Math.sin(w) * 19); c.lineTo(Math.cos(w) * 19, -150 + Math.sin(w) * 19); } c.stroke(); schnee(-60, 10, 56, 15); schnee(64, 10, 54, 13); },
    () => { const h = H / s; schwelle('#130b18', ['#4b3440', '#38242f', '#62404a']); for (const [a, w, u, k] of [[-68, 34, 0.42, 1], [70, 34, 0.5, 2], [-42, 36, 1.1, 3], [44, 36, 1.1, 4], [0, 54, 1.1, 5], [-90, 24, 0.2, 6], [92, 24, 0.26, 7]]) saeule(a, w, h * u, k); schein(0, -140, 110, '255,110,30', 0.4); for (let q = 0; q < 3; q++) { const p = [[-26, 0], [2, 0], [28, 0]][q][0]; glut(2.6 - (q % 2), ...Array.from({ length: Math.ceil(h / 26) + 1 }, (_, i) => [p + (z(i * 3 + q * 7) - 0.5) * 20, -i * 26 * (q === 1 ? 1 : 0.6)])); } }
  ].map(f => () => sprite(350, H / s + 40, 70, f));
  const waldhimmel = () => {
    const g = c.createLinearGradient(0, 0, 0, H * 0.86); g.addColorStop(0, '#071428'); g.addColorStop(0.35, '#0d3547'); g.addColorStop(0.65, '#1c6c6c'); g.addColorStop(0.88, '#5fb99a'); g.addColorStop(1, '#bff0b4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.3 + 0.5 * z(i * 13); kreis('#d5fff0', z(i + 0.5) * W, z(i * 3) * H * 0.42, 0.6 + z(i * 7) * 1.2); } c.globalAlpha = 1;
    const a = W * 0.68, b = H * 0.27, r = Math.min(W * 0.11, H * 0.1); schein(a, b, r * 4.5, '190,255,226', 0.4); schein(a, b, r * 1.8, '220,255,236', 0.5); kreis('#e6ffee', a, b, r); for (const [p, q, m] of [[-0.35, -0.2, 0.2], [0.3, 0.25, 0.26], [0.2, -0.45, 0.12], [-0.3, 0.45, 0.13]]) kreis('#b9e6cf', a + p * r, b + q * r, m * r);
    for (let i = 0; i < 6; i++) { const u = a + (i - 2.5) * r * 0.9, q = c.createLinearGradient(0, b, 0, H * 0.84); q.addColorStop(0, 'rgba(200,255,226,0)'); q.addColorStop(0.3, 'rgba(200,255,226,.15)'); q.addColorStop(1, 'rgba(200,255,226,0)'); form(q, [u, b], [u + r * 0.4, b], [u + (i - 2.5) * r * 1.5 + r, H * 0.84], [u + (i - 2.5) * r * 1.5 - r * 0.3, H * 0.84]); }
  };
  const lager = { biom: [], tor: [] }, biom = i => i && (lager.biom[i] ||= BAUPLAN[i]()), torbild = i => lager.tor[i] ||= TOR[i]();
  const OPTIK = [null,
    { himmel: waldhimmel, weit: [86, 0.72, 1], fern: [118, 0.77, 1.12], riese: 236, dunst: ['120,220,180', '40,130,120'], boden: ['#176050', '#0d3b39', '#0b2a2c'], glanz: '120,250,210', funke: ['110,255,230', '#d8fff6'] },
    { himmel: frosthimmel, weit: [70, 0.71, 0.9], fern: [96, 0.78, 1.05], riese: 230, dunst: ['214,232,250', '120,165,214'], boden: ['#eaf4fc', '#b4d2ec', '#3a5f90'], glanz: '255,255,255', funke: null },
    { himmel: gluthimmel, weit: [104, 0.76, 0.85], fern: [120, 0.8, 1], riese: 246, dunst: ['255,140,60', '120,40,40'], boden: ['#38242f', '#1b1019', '#120a12'], glanz: '255,130,50', funke: ['255,130,40', '#ffe09a'] }];
  const stueck = i => () => {
    const B = biom(i), O = OPTIK[i], N = (L, n) => L[mod(n, L.length)];
    c.drawImage(himmelbild[i] ||= flaeche(O.himmel), 0, 0, W, H);
    reihe(0.1, O.weit[0] * s, H * O.weit[1], (a, y, n) => setze(N(B.weit, n * 3), a, y, O.weit[2])); dunst(H * (O.weit[1] + 0.02), 150 * s, O.dunst[0]);
    reihe(0.18, O.fern[0] * s, H * O.fern[1], (a, y, n) => setze(N(B.fern, n * 5 + (n >> 2)), a, y, O.fern[2])); dunst(G - 6 * s, 120 * s, O.dunst[1]);
    if (B.krone) reihe(0.25, 262 * s, 0, (a, y, n) => setze(N(B.krone, n), a, y));
    reihe(0.4, O.riese * s, G - 14 * s, (a, y, n) => setze(N(B.riese, n), a, y));
    const g = c.createLinearGradient(0, G - 22 * s, 0, G); g.addColorStop(0, O.boden[0]); g.addColorStop(1, O.boden[1]); c.fillStyle = g; c.fillRect(0, G - 16 * s, W, 24 * s);
    reihe(0.55, 148 * s, G - 7 * s, (a, y, n) => setze(B.unter[[0, 1, 3, 2, 0, 3, 1][mod(n, 7)]], a, y)); reihe(0.8, 250 * s, G + 2 * s, (a, y) => setze(B.kante, a, y));
    c.fillStyle = O.boden[2]; c.fillRect(0, G + 60 * s, W, H); for (let n = Math.floor(x / (330 * s)); n * 330 * s < x + W; n++) c.drawImage(B.weg.cv, Math.floor(n * 330 * s - x), G - 2, Math.ceil(330 * s) + 1, 62 * s);
    const u = c.createLinearGradient(0, G, 0, G + 60 * s); u.addColorStop(0, `rgba(${O.glanz},.12)`); u.addColorStop(0.5, `rgba(${O.glanz},0)`); u.addColorStop(1, 'rgba(4,14,28,.5)'); c.fillStyle = u; c.fillRect(0, G - 2, W, 62 * s); reihe(1, 250 * s, G + 62 * s, (a, y) => setze(B.kante, a, y, 1.05));
    if (O.funke) for (let k = 0; k < 18; k++) { const v = i === 3 ? 34 : 8, a = mod(z(k * 4 + 1) * W + Math.sin(uhr * 0.4 + k) * 30 - x * 0.5, W), b = G - mod(z(k * 6) * 260 + uhr * (v + z(k) * v * 1.4), 270) * s; c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(uhr * 0.8 + k)); schein(a, b, 9 * s, O.funke[0], 0.6); kreis(O.funke[1], a, b, 1.7 * s); }
    else { c.globalAlpha = 0.85; for (let k = 0; k < 60; k++) { const q = z(k * 5); c.fillStyle = '#fff'; c.fillRect(mod(z(k * 3) * W + Math.sin(uhr + k) * 18 - x * (0.3 + q * 0.5) - uhr * 20, W), mod(z(k * 7) * H + uhr * (36 + q * 60) * s, H), (1.6 + q * 2.6) * s, (1.6 + q * 2.6) * s); } }
    c.globalAlpha = 1;
  };
  const fern = (k, mauer, dachf, licht) => () => {
    const b = 46 + z(k) * 34, h = 48 + z(k + 9) * 66, kopf = b * (0.65 + z(k + 4) * 0.35), turm = z(k + 2) > 0.66;
    const g = c.createLinearGradient(0, -h - kopf, 0, 20); g.addColorStop(0, mauer[0]); g.addColorStop(1, mauer[1]); c.fillStyle = g; c.fillRect(-b / 2, -h, b, h + 40); c.fillStyle = 'rgba(20,14,60,.22)'; c.fillRect(b * 0.12, -h, b * 0.38, h + 40);
    c.fillStyle = dachf[1]; c.beginPath(); c.moveTo(0, -h - kopf); c.quadraticCurveTo(-b * 0.18, -h - kopf * 0.3, -b * 0.68, -h + 5); c.lineTo(b * 0.68, -h + 5); c.quadraticCurveTo(b * 0.18, -h - kopf * 0.3, 0, -h - kopf); c.fill();
    c.fillStyle = dachf[0]; c.beginPath(); c.moveTo(0, -h - kopf); c.quadraticCurveTo(-b * 0.18, -h - kopf * 0.3, -b * 0.68, -h + 5); c.lineTo(0, -h + 5); c.fill();
    if (turm) { c.fillStyle = dachf[1]; c.fillRect(-1, -h - kopf - 20, 2, 22); form('#c0455c', [1, -h - kopf - 20], [15, -h - kopf - 15], [1, -h - kopf - 10]); }
    c.fillStyle = dachf[1]; c.fillRect(-b / 2, -h * 0.5, b, 2.5); for (const a of [-b / 2, -b * 0.02, b / 2 - 2.5]) c.fillRect(a, -h, 2.5, h + 40);
    for (let r = 0; r < Math.floor(h / 26); r++) for (const a of [-0.3, 0.2]) if (z(k * 5 + r * 3 + a) > 0.3) { const x0 = b * a, y0 = -h + 9 + r * 26; schein(x0 + 4, y0 + 5, 15, '255,180,80', 0.35); rund(x0, y0, 8, 11, [4, 4, 0, 0], licht); }
  };
  let bau = null, bauart = '';
  const bauen = () => {
    const k = s.toFixed(3) + dichte; if (k === bauart) return; bauart = k; lager.biom = []; lager.tor = [];
    bau = {
      haus: HAEUSER.map(f => sprite(236, 262, 6, f)), baum: BAEUME.map(f => sprite(130, 190, 8, f)), kram: KRAM.map(f => sprite(130, 160, 8, f)),
      fern: [1, 2, 3, 4, 5, 6].map(i => sprite(130, 270, 40, fern(i * 7, ['#66508f', '#8a5a94'], ['#54417f', '#43336c'], '#ffd06a'))),
      weit: [1, 2, 3, 4, 5].map(i => sprite(130, 270, 40, fern(i * 11 + 3, ['#80609f', '#b06f94'], ['#735694', '#634a87'], '#ffdc95'))),
      mauer: sprite(80, 250, 8, () => { for (let r = 0; r < 23; r++) for (let n = -1; n < 4; n++) { const a = -26 + n * 17 + (r % 2) * 8, l = Math.max(-26, a), e = Math.min(26, a + 16); if (e - l < 2) continue; rund(l, -10 - r * 9.4, e - l, 8.6, 1.5, ['#b5483f', '#9a3836', '#c95c4c', '#7d2a2e'][Math.floor(z(r * 7 + n) * 4)]); c.fillStyle = 'rgba(255,200,180,.25)'; c.fillRect(l + 1, -9.5 - r * 9.4, e - l - 3, 1.4); } rund(-31, -228, 62, 12, 2, '#d9705c'); rund(-31, -219, 62, 4, 1, '#7d2a2e'); c.strokeStyle = '#3d1216'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -150); c.lineTo(4, -128); c.lineTo(-5, -108); c.lineTo(9, -84); c.lineTo(0, -60); c.moveTo(4, -128); c.lineTo(17, -120); c.moveTo(-5, -108); c.lineTo(-19, -98); c.stroke(); c.strokeStyle = '#ffe9c8'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-15, -196); c.quadraticCurveTo(-15, -182, 0, -182); c.quadraticCurveTo(15, -182, 15, -196); c.stroke(); kreis('#ffe9c8', 0, -174, 7); }),
      dorn: [1, 2].map(k => sprite(84, 150, 8, () => { for (let i = 0; i < 9; i++) { const a = -34 + i * 8.5; c.lineCap = 'round'; for (const [f, w] of [['#2c170d', 9], ['#6b4223', 6], ['#94622f', 2]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(a, 4); c.bezierCurveTo(a + (z(i * k) - 0.5) * 50, -40, a + (z(i * 3 * k) - 0.5) * 60, -70, a + (z(i * 5 * k) - 0.5) * 34, -92 - z(i * 7 * k) * 22); c.stroke(); } } for (let i = 0; i < 26; i++) { const a = -32 + z(i * k * 1.3) * 64, b = -8 - z(i * k * 2.1) * 98, w = z(i * 4 + k) * 6.3; form('#2c170d', [a + Math.cos(w) * 13, b + Math.sin(w) * 13], [a + Math.cos(w + 1.7) * 4.6, b + Math.sin(w + 1.7) * 4.6], [a + Math.cos(w - 1.7) * 4.6, b + Math.sin(w - 1.7) * 4.6]); form('#ffb45e', [a + Math.cos(w) * 11, b + Math.sin(w) * 11], [a + Math.cos(w + 1.7) * 2.6, b + Math.sin(w + 1.7) * 2.6], [a + Math.cos(w - 1.7) * 2.6, b + Math.sin(w - 1.7) * 2.6]); } })),
      bruecke: sprite(170, 250, 8, () => { c.save(); c.beginPath(); c.rect(-66, -226, 132, 226); c.moveTo(48, 0); c.lineTo(48, -46); c.arc(0, -46, 48, 0, Math.PI, true); c.lineTo(-48, 0); c.closePath(); c.clip('evenodd'); stein(-66, -226, 132, 226, 9); c.restore(); for (let i = 0; i <= 10; i++) { const w = Math.PI + i * Math.PI / 10; c.save(); c.translate(Math.cos(w) * 53, -46 + Math.sin(w) * 53); c.rotate(w); rund(-7, -7, 14, 14, 2, i % 2 ? '#8b9bd0' : '#6d80b8'); c.restore(); } for (let i = 0; i < 5; i++) rund(-72 + i * 31, -242, 20, 18, 2, '#6d80b8'); rund(-74, -228, 148, 9, 2, '#8b9bd0'); laterne(0, -140); for (let i = 0; i < 26; i++) kreis(['#2f7d4b', '#4fa05a'][i % 2], -62 + z(i) * 30, -222 + z(i * 3) * 70, 4); }),
      rune: sprite(120, 90, 8, () => { for (const a of [-38, 38]) { form('#2c1f45', [a - 15, 4], [a - 11, -50], [a, -62], [a + 11, -50], [a + 15, 4]); form('#5b4585', [a - 12, 2], [a - 8, -48], [a, -58], [a + 3, 2]); schein(a, -30, 26, '206,140,255', 0.8); c.strokeStyle = '#f0d4ff'; c.lineWidth = 2.6; c.beginPath(); c.arc(a, -30, 8, 0, 7); c.stroke(); kreis('#f0d4ff', a, -30, 3); } }),
      pflaster: sprite(330, 66, 0, () => { c.fillStyle = '#1c2546'; c.fillRect(-165, -66, 330, 66); for (let r = 0; r < 5; r++) for (let n = 0; n < 10; n++) for (const u of [0, 330]) { const q = z(r * 23 + n * 5), a = -165 + n * 33 + (r % 2) * 16 - u + (z(r + n * 3) - 0.5) * 5, h = 9 + r * 1.2, y = -65 + r * 12.6; rund(a, y, 30, h, 5, ['#46568f', '#57689f', '#3b4a7f', '#6476b0'][Math.floor(q * 4)]); rund(a + 4, y + 1.6, 13 + q * 8, 2.2, 1, 'rgba(196,212,255,.3)'); } }),
      gras: sprite(260, 34, 12, () => { for (let k = 0; k < 120; k++) { const a = -126 + z(k) * 252, h = 6 + z(k * 3) * 13; form(['#2f7d4b', '#3f9a56', '#24633d', '#62b562'][k % 4], [a - 1.8, 4], [a + (z(k * 5) - 0.5) * 9, -h], [a + 1.8, 4]); } for (let k = 0; k < 7; k++) kreis(['#ffd35c', '#ff8d9b', '#cdb6ff'][k % 3], -110 + z(k * 13) * 220, -8 - z(k * 4) * 6, 1.9); })
    };
  };
  const reihe = (tempo, ab, y, malt) => { const v = x * tempo; for (let n = Math.floor(v / ab) - 1; n * ab < v + W + ab * 1.5; n++) malt(n * ab - v + Math.sin(n * 91.7) * ab * 0.08, y, n); };
  const mod = (n, m) => ((n % m) + m) % m;
  const dunst = (y, h, f) => { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, `rgba(${f},0)`); g.addColorStop(1, `rgba(${f},.55)`); c.fillStyle = g; c.fillRect(0, y - h, W, h); };
  const RAUCH = { 0: [31, -180], 1: [-45, -176], 3: [37, -154] };
  const ORT = [0, 3, 1, 2, 0, 4];
  const rauch = () => reihe(0.4, 182 * s, G - 16 * s, (a, y, n) => {
    const R = RAUCH[ORT[mod(n, 6)]]; if (!R) return;
    for (let i = 0; i < 5; i++) { const q = (uhr * 0.12 + i / 5 + n * 0.37) % 1; c.fillStyle = `rgba(214,200,232,${0.26 * (1 - q) * Math.min(1, q * 6)})`; c.beginPath(); c.arc(a + (R[0] + Math.sin(q * 5 + n) * 6 + q * 22) * s, y + (R[1] - q * 60) * s, (4 + q * 11) * s, 0, 7); c.fill(); }
  });
  // Ganze Fläche vorzeichnen, damit pro Bild wenig Arbeit bleibt
  const flaeche = malt => { const cv = document.createElement('canvas'); cv.width = W * dichte; cv.height = H * dichte; const alt = c; c = cv.getContext('2d'); c.setTransform(dichte, 0, 0, dichte, 0, 0); malt(); c = alt; return cv; };
  const stadt = () => {
    reihe(0.1, 74 * s, H * 0.66, (a, y, n) => setze(bau.weit[mod(n * 3, 5)], a, y, 0.78)); dunst(H * 0.7, 120 * s, '240,140,120');
    reihe(0.18, 92 * s, H * 0.74, (a, y, n) => setze(bau.fern[mod(n * 5, 6)], a, y)); dunst(G - 10 * s, 130 * s, '110,62,120');
    reihe(0.4, 182 * s, G - 16 * s, (a, y, n) => setze(bau.haus[ORT[mod(n, 6)]], a, y));
    const g = c.createLinearGradient(0, G - 22 * s, 0, G); g.addColorStop(0, '#2f7d4b'); g.addColorStop(1, '#1f5638'); c.fillStyle = g; c.fillRect(0, G - 18 * s, W, 24 * s);
    reihe(0.55, 164 * s, G - 8 * s, (a, y, n) => { const m = mod(n, 6); if (m % 2) setze(bau.baum[(m - 1) / 2], a + 40 * s, y, 0.95); else setze(bau.kram[[2, 0, 1][m / 2]], a + 40 * s, y); });
    const v = x * 0.8, ab = 46 * s;
    for (let n = Math.floor(v / ab) - 1; n * ab < v + W + ab; n++) { const m = mod(n, 14), a = n * ab - v; if (m > 6) continue; c.save(); c.translate(a, G); c.scale(s, s); if (m < 6) { balken(4, -24, 50, -25, 5); balken(4, -11, 50, -11, 5); } balken(4, 2, 4, -33, 7); hirn(4, -34, 4.4); c.restore(); }
    reihe(0.8, 644 * s, G, (a, y) => { setze(bau.kram[3], a + 440 * s, y); setze(bau.kram[4], a + 490 * s, y); });
    reihe(0.8, 250 * s, G + 2 * s, (a, y) => setze(bau.gras, a, y));
  };
  // Druide und seine Tiergestalten. Bogen: 4 Spalten zu 56 x 46 Pixeln, eine Zeile je Bewegung.
  const FORMEN = {
    druide: { zeile: 1, takt: 10 },
    stier: { zeile: 2, takt: 11, gegen: 'mauer', licht: '221,90,82' },
    vogel: { zeile: 3, takt: 9, gegen: 'dorn', licht: '214,160,90' },
    otter: { zeile: 4, takt: 10, gegen: 'fluss', licht: '105,174,222' },
    maulwurf: { zeile: 6, takt: 11, gegen: 'bann', licht: '170,120,214' }
  };
  const GEGNER = { mauer: ['stier', 1], dorn: ['vogel', 2], fluss: ['otter', 3], bann: ['maulwurf', 4] };
  const zelle = (zeile, spalte, a, b, g = 1) => {
    if (!druide.width) return; const p = Math.max(1, Math.round(2.9 * s * g * dichte)) / dichte;
    c.imageSmoothingEnabled = false; c.drawImage(druide, spalte * 56, zeile * 46, 56, 46, a - 28 * p, b - 46 * p, 56 * p, 46 * p); c.imageSmoothingEnabled = true;
  };
  const schatten = (a, w) => { c.fillStyle = 'rgba(10,12,24,.45)'; c.beginPath(); c.ellipse(a, G + 2, w * s, 6 * s, 0, 0, 7); c.fill(); };
  const huegelchen = (a, g) => { for (let i = 0; i < 9; i++) kreis(['#4b2f1c', '#6b4527', '#8a5c35'][i % 3], a + (i - 4) * 9 * s * g, G - (10 - Math.abs(i - 4) * 2 + z(i + Math.floor(t * 12)) * 5) * s * g, (9 - Math.abs(i - 4)) * s * g); };
  const figur = () => {
    const px = figX(), n = Math.floor(t * FORMEN[fig.form].takt) % 4;
    if (!laeuft) { schatten(px, 30); zelle(0, 0, px, G + 3 * s); return; }
    if (fig.unten) { huegelchen(px, 1.8); return; }
    if (!fig.nass) schatten(px, 34 - Math.min(16, fig.y / 14));
    if (fig.neu > 0) schein(px, G - fig.y - 50 * s, 110 * s * (1 + fig.neu), FORMEN[fig.form].licht || '140,220,120', fig.neu * 1.6);
    const b = G - fig.y + 3 * s;
    if (fig.form === 'druide' && fig.luft) zelle(0, 1, px, b); else zelle(fig.nass ? 5 : FORMEN[fig.form].zeile, fig.luft && fig.form !== 'vogel' ? 0 : n, px, b);
  };
  const figX = () => laeuft ? Math.min(W * (W < 700 ? 0.31 : 0.22), 220) : W * (W < 700 ? 0.27 : 0.52);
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
  const himmelsbild = () => {
    const schmal = W < 700, himmel = c.createLinearGradient(0, 0, 0, H * 0.74);
    himmel.addColorStop(0, '#0e1540'); himmel.addColorStop(0.3, '#262668'); himmel.addColorStop(0.58, '#5e3f88'); himmel.addColorStop(0.8, '#c65c80'); himmel.addColorStop(1, '#ffb26b');
    c.fillStyle = himmel; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) { const a = z(i + 0.5) * W, b = Math.pow(z(i * 3 + 0.2), 1.4) * H * 0.5, q = 0.6 + z(i * 7) * 1.5; if (!laeuft && b > H * 0.07 && a < (schmal ? W : Math.max(860, W * 0.6)) && b < H * 0.52) continue; c.globalAlpha = 0.4 + 0.6 * z(i * 13); kreis('#fff1c4', a, b, q); if (q > 1.9) { c.fillRect(a - 5, b - 0.4, 10, 0.8); c.fillRect(a - 0.4, b - 5, 0.8, 10); } } c.globalAlpha = 1;
    const sx = W * 0.83, sy = H * (schmal ? 0.53 : W < 1100 ? 0.44 : 0.24), r = Math.min(W * 0.1, H * (W < 1100 ? 0.075 : 0.1));
    schein(sx, sy, r * 4, '255,226,170', 0.42); schein(sx, sy, r * 1.9, '255,236,190', 0.5); kreis('#ffeec2', sx, sy, r);
    c.save(); c.beginPath(); c.arc(sx, sy, r, 0, 7); c.clip(); kreis('rgba(214,160,112,.3)', sx + r * 0.95, sy + r * 0.55, r * 1.05);
    for (const [a, b, g] of [[-0.35, -0.2, 0.2], [0.3, 0.25, 0.26], [0.2, -0.45, 0.12], [-0.3, 0.45, 0.13], [-0.7, 0.2, 0.09], [0.62, -0.18, 0.1]]) { kreis('#fff8dd', sx + a * r - 1.5, sy + b * r - 1.5, g * r); kreis('#eccf92', sx + a * r, sy + b * r, g * r); kreis('#f4dda6', sx + a * r + g * r * 0.2, sy + b * r + g * r * 0.2, g * r * 0.72); } c.restore();
    // Wolkenbänder
    for (let i = 0; i < 7; i++) { const b = H * (0.4 + z(i * 5) * 0.16) - (i % 3 === 0 && !schmal ? H * 0.12 : 0), l = (120 + z(i) * 150) * s, a = mod(z(i * 9) * W * 1.4, W + 2 * l) - l; if (!laeuft && b < H * 0.52 && a < (schmal ? W : 860)) continue; for (const [f, dy] of [['rgba(255,176,150,.5)', 3], ['rgba(118,80,150,.8)', 0]]) { c.fillStyle = f; c.beginPath(); for (let k = 0; k < 9; k++) { const u = k / 8, hh = Math.sin(u * 3.1) * (7 + z(i * 11 + k) * 11) + 3; c.moveTo(a, b); c.ellipse(a + (u - 0.5) * l * 1.1, b + dy * s - hh * 0.35 * s, (l / 8) * (0.8 + z(k + i) * 0.5), hh * s, 0, 0, 7); } c.fill(); } }
    // Berge mit Lichtkante
    for (const [basis, hoch, ab, F] of [[0.66, 0.26, 300, ['#7c4f8c', '#935c90', '#c98599']], [0.68, 0.17, 210, ['#66437f', '#7a4d86', '#a5688f']]]) for (let n = -1; n * ab * s < W + ab * s; n++) { const a = (n + 0.3 + Math.sin(n * 91.7) * 0.08) * ab * s, y = H * basis; const h = H * hoch * (0.6 + z(n * 3 + ab) * 0.4), b = ab * s * 0.95; form(F[1], [a - b, y + 60 * s], [a - b * 0.45, y - h * 0.42], [a - b * 0.3, y - h * 0.5], [a, y - h], [a + b * 0.22, y - h * 0.68], [a + b * 0.36, y - h * 0.62], [a + b, y + 60 * s]); form(F[0], [a - b, y + 60 * s], [a - b * 0.45, y - h * 0.42], [a - b * 0.3, y - h * 0.5], [a, y - h], [a - b * 0.05, y - h * 0.66], [a + b * 0.08, y - h * 0.4], [a - b * 0.06, y + 60 * s]); form(F[2], [a, y - h], [a + b * 0.22, y - h * 0.68], [a + b * 0.12, y - h * 0.7], [a + b * 0.05, y - h * 0.58], [a - b * 0.03, y - h * 0.76]); }
  };
  const stadtstueck = () => {
    c.drawImage(himmelbild[0] ||= flaeche(himmelsbild), 0, 0, W, H); stadt();
    c.fillStyle = '#17352c'; c.fillRect(0, G + 60 * s, W, H);
    for (let n = Math.floor(x / (330 * s)); n * 330 * s < x + W; n++) c.drawImage(bau.pflaster.cv, Math.floor(n * 330 * s - x), G - 2, Math.ceil(330 * s) + 1, 62 * s);
    const nass = c.createLinearGradient(0, G, 0, G + 60 * s); nass.addColorStop(0, 'rgba(255,180,90,.16)'); nass.addColorStop(0.5, 'rgba(255,180,90,0)'); nass.addColorStop(1, 'rgba(12,18,44,.55)'); c.fillStyle = nass; c.fillRect(0, G - 2, W, 62 * s);
    reihe(1, 250 * s, G + 62 * s, (a, y) => setze(bau.gras, a, y, 1.05)); if (laeuft) { rauch(); lichter(); }
  };
  // Stadt und Wald wechseln sich nach fester Strecke ab, die Grenze liegt hinter Stamm oder Turm
  const strecke = () => 7800 * s, STUECK = [stadtstueck, stueck(1), stueck(2), stueck(3)];
  const kulisse = () => {
    const l = strecke(), n = Math.floor(x / l), rand = (n + 1) * l - x;
    if (rand >= W) STUECK[n % 4](); else for (const [a, b, k] of [[0, rand, n], [rand, W, n + 1]]) { c.save(); c.beginPath(); c.rect(a, 0, b - a, H); c.clip(); STUECK[k % 4](); c.restore(); }
    if (n && rand > l - 200 * s) setze(torbild(n % 4), n * l - x, G); if (rand < W + 200 * s) setze(torbild((n + 1) % 4), rand, G);
  };
  const vorrat = () => { for (const i of [1, 2, 3]) biom(i); for (const i of [0, 1, 2, 3]) torbild(i); };
  const ortsname = () => { if (ortSeit > 3.4) return; const a = Math.min(1, ortSeit * 2, (3.4 - ortSeit) * 1.6), g = Math.min(58 * s, W * 0.105), oben = H * (W < 700 ? 0.37 : 0.27); c.save(); c.globalAlpha = Math.max(0, a); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${g}px "Grenze Gotisch",Georgia,serif`; c.lineJoin = 'round'; c.lineWidth = g * 0.16; c.strokeStyle = '#141a33'; const w = ['Zurück in der Stadt', 'Der Flüsterwald', 'Die Frostgipfel', 'Die Glutschlucht'][ortNr % 4]; c.strokeText(w, W / 2, oben); c.fillStyle = '#ffe9b0'; c.fillText(w, W / 2, oben); c.restore(); };
  const lichter = () => {
    if (laeuft || W >= 1100) for (let i = 0; i < 9; i++) { const a = W * (0.62 + z(i * 8) * 0.36), b = H * (0.03 + z(i * 5 + 1) * 0.3), q = 2 + 3 * Math.abs(Math.sin(uhr * (0.7 + z(i)) + i * 2)); c.fillStyle = '#fff1c4'; c.fillRect(a - q, b - 0.4, 2 * q, 0.8); c.fillRect(a - 0.4, b - q, 0.8, 2 * q); }
    for (let i = 0; i < 16; i++) { const a = mod(z(i * 4) * W + Math.sin(uhr * 0.5 + i) * 26 - x * 0.7, W), b = G - (12 + z(i * 6) * 95) * s + Math.sin(uhr * 0.9 + i * 2) * 9; c.globalAlpha = Math.max(0, Math.sin(uhr * 1.3 + i * 1.9)); schein(a, b, 10 * s, '226,255,130', 0.6); kreis('#f4ffb0', a, b, 1.5 * s); } c.globalAlpha = 1;
  };
  function malen() {
    const art = [W, H, s, dichte, laeuft].join(); if (art !== bildart) { bildart = art; ruhebild = null; himmelbild = []; }
    if (!laeuft) { ruhebild ||= flaeche(() => { kulisse(); vorne(); }); c.drawImage(ruhebild, 0, 0, W, H); if (x < strecke() - W) { rauch(); lichter(); } return; }
    kulisse(); vorne(); ortsname();
  }
  const zeichneDing = d => {
    const a = d.x - x; if (a > W + 200 * s || a + (d.b || 0) < -200 * s) return;
    if (d.art === 'stern') stern(a, G - d.y + Math.sin(t * 4 + d.x) * 4);
    else if (d.art === 'pilz') pilz(a, d.g);
    else if (d.art === 'mauer') { if (!d.weg) setze(bau.mauer, a + 26 * s, G + 6 * s); }
    else if (d.art === 'dorn') { const n = Math.round(d.b / (58 * s)), q = d.b / n; for (let i = 0; i < n; i++) setze(bau.dorn[i % 2], a + (i + 0.5) * q, G + 6 * s); }
    else if (d.art === 'fluss') {
      const g = c.createLinearGradient(0, G - 4 * s, 0, G + 62 * s); g.addColorStop(0, '#5fb4e4'); g.addColorStop(0.3, '#2f72b4'); g.addColorStop(1, '#16305c'); c.fillStyle = g; c.fillRect(a, G - 4 * s, d.b, 66 * s);
      c.fillStyle = 'rgba(214,240,255,.6)'; for (let i = 0; i < d.b / (34 * s); i++) c.fillRect(a + mod(i * 34 * s + Math.sin(i * 9) * 12 * s - uhr * 26 * s, d.b - 18 * s), G + (4 + mod(i * 17, 48)) * s, 15 * s, 2 * s);
      for (const r of [a, a + d.b]) for (let i = 0; i < 6; i++) rund(r - 9 * s + (i % 2) * 5 * s, G - 6 * s + i * 11 * s, 15 * s, 11 * s, 3 * s, ['#6d80b8', '#50619a', '#3e4d80'][i % 3]);
    }
    else if (d.art === 'bann') {
      const m = a + d.b / 2, o = 270 * s, p = 0.75 + Math.sin(uhr * 5) * 0.25; const g = c.createLinearGradient(m - 34 * s, 0, m + 34 * s, 0); g.addColorStop(0, 'rgba(150,80,220,0)'); g.addColorStop(0.5, `rgba(206,140,255,${0.75 * p})`); g.addColorStop(1, 'rgba(150,80,220,0)'); c.fillStyle = g; c.fillRect(m - 34 * s, G - o, 68 * s, o);
      c.fillStyle = '#f6e4ff'; c.fillRect(m - 1.5 * s, G - o, 3 * s, o); for (let i = 0; i < 9; i++) { const b = G - mod(i * 41 + uhr * 60, 270) * s, w = Math.sin(uhr * 3 + i * 2) * 15 * s; c.save(); c.translate(m + w, b); c.rotate(uhr + i); c.fillStyle = '#d9a8ff'; c.fillRect(-4 * s, -4 * s, 8 * s, 8 * s); c.restore(); }
      setze(bau.rune, m, G + 6 * s);
    }
  };
  // Der Brückenbogen steht vor dem Otter, die Tafel zeigt beim ersten Mal, welches Tier hilft
  const davor = d => {
    const a = d.x - x;
    if (d.art === 'fluss') { setze(bau.bruecke, a + d.b / 2, G + 8 * s); c.fillStyle = 'rgba(47,114,180,.55)'; if (fig.nass) c.fillRect(Math.max(a, figX() - 90 * s), G - 3 * s, Math.min(180 * s, a + d.b - figX() + 90 * s), 40 * s); }
    if (!d.tafel || d.weg) return;
    const [tier, taste] = GEGNER[d.art], m = Math.min(W - 60 * s, a + d.b / 2), y = G - (d.art === 'dorn' ? 250 : 200) * s; if (m < figX()) return;
    c.save(); c.translate(m, y); rund(-52 * s, -40 * s, 104 * s, 84 * s, 10 * s, '#c49a52'); rund(-48 * s, -36 * s, 96 * s, 76 * s, 7 * s, '#faf1d9'); c.restore();
    zelle(FORMEN[tier].zeile, 0, m, y + 34 * s, 0.5); c.fillStyle = `rgb(${FORMEN[tier].licht})`; c.beginPath(); c.arc(m - 38 * s, y - 30 * s, 17 * s, 0, 7); c.fill(); c.fillStyle = '#1c1020'; c.font = `800 ${20 * s}px "Alegreya Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(taste, m - 38 * s, y - 29 * s);
  };
  const vorne = () => {
    if (laeuft) {
      dinge.forEach(zeichneDing); figur(); dinge.forEach(davor);
      for (const p of teile) { c.globalAlpha = Math.min(1, p.l * 2); c.fillStyle = p.f; c.fillRect(p.x - x - p.r / 2, G - p.y - p.r / 2, p.r, p.r); } c.globalAlpha = 1;
    } else {
      const f = figX(), stell = (d, y, zeile, n) => { if (f + d * s < W + 40 * s) { if (!y) schatten(f + d * s, 34); zelle(zeile, n, f + d * s, G - y * s + 3 * s); } };
      stell(135, 0, 2, 0); if (W >= 700) stell(-310, 34, 3, 0); stell(285, 0, 6, 0); if (W >= 700) stell(-150, 0, 4, 0);
      figur();
    }
  };
  const funken = (n, a, y, F, kraft = 1) => { for (let i = 0; i < n; i++) teile.push({ x: a, y: y + Math.random() * 40 * s, vx: (Math.random() - 0.3) * 520 * s * kraft, vy: (Math.random() - 0.1) * 520 * s * kraft, l: 0.4 + Math.random() * 0.5, f: F[i % F.length], r: (4 + Math.random() * 8) * s }); };
  const werde = f => { if (fig.form === f) return; fig.form = f; fig.seit = 0; fig.neu = 0.4; if (f !== 'vogel' && fig.y > 0 && !fig.luft) { fig.luft = 1; fig.v = 0; } funken(16, x + figX(), fig.y + 30 * s, ['#8ccf5c', '#4c9a4a', '#e8d9b0']); form_(f); klang(f); };
  const setzen = v => {
    const o = x + W + v * 0.9, erste = ['pilz', 'pilz', 'mauer', 'pilz', 'dorn', 'fluss', 'pilz', 'bann'];
    let art = erste[nr++]; while (!art || (nr > erste.length && art === zuletzt && art !== 'pilz')) art = Math.random() < 0.3 ? 'pilz' : ['mauer', 'dorn', 'fluss', 'bann'][Math.floor(Math.random() * 4)];
    zuletzt = art; let b = 0; const st = (a, y) => dinge.push({ art: 'stern', x: a, y: y * s });
    if (art === 'pilz') { dinge.push({ art, x: o, g: 0.75 + Math.random() * 0.4 }); if (Math.random() < 0.8) st(o, 125); if (Math.random() < 0.5) st(o + v * 0.4, 34); }
    else {
      b = { mauer: 52 * s, dorn: v * 1.15, fluss: v * 1.35, bann: 230 * s }[art]; gesehen[art] = (gesehen[art] || 0) + 1;
      dinge.push({ art, x: o, b, tafel: gesehen[art] < 3 });
      if (art === 'mauer') [90, 135, 180].forEach(a => st(o + b + a * s, 40));
      if (art === 'dorn') [0.2, 0.5, 0.8].forEach(a => st(o + b * a, 190));
      if (art === 'fluss') [0.2, 0.5, 0.8].forEach(a => st(o + b * a, 30));
      if (art === 'bann') [40, 85, 130].forEach(a => st(o + b + a * s, 40));
    }
    naechstes = x + b + v * (art === 'pilz' ? 1.15 + Math.random() * 0.5 : 1.45 + Math.random() * 0.5);
  };
  const schritt = dt => {
    const v = ((W < 700 ? 230 : 300) + Math.min(190, t * 4)) * s, fx = figX() + x; t += dt; x += v * dt; fig.seit += dt; fig.neu = Math.max(0, fig.neu - dt);
    if (fig.form === 'vogel') { fig.y += Math.max(-300 * s * dt, Math.min(560 * s * dt, 150 * s - fig.y)); fig.luft = 0; fig.v = 0; }
    else if (fig.luft) { fig.v -= 2300 * s * dt; fig.y += fig.v * dt; if (fig.y <= 0) Object.assign(fig, { y: 0, v: 0, luft: 0 }); }
    if (x > naechstes) setzen(v);
    for (const p of teile) { p.vy -= 1400 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; } teile = teile.filter(p => p.l > 0);
    const nassWar = fig.nassAlt, untenWar = fig.untenAlt; fig.nass = fig.unten = false; let drin = false; const aus = g => { if (laeuft) klang('ende'); laeuft = false; grund = g; };
    const hier = Math.floor(fx / strecke()); ortSeit += dt; if (hier !== ortNr) { ortNr = hier; ortSeit = 0; ort_(hier % 4); }
    dinge = dinge.filter(d => {
      const n = Math.abs(d.x - fx), innen = d.b && fx > d.x - 26 * s && fx < d.x + d.b + 26 * s, held = d.b && GEGNER[d.art][0] === fig.form;
      if (d.art === 'stern' && n < 34 * s && Math.abs(d.y - Math.max(0, fig.y) - 40 * s) < 50 * s) { punkte(++score); klang('kristall'); return false; }
      if (d.art === 'pilz' && n < 30 * s * d.g && fig.y < 34 * s * d.g) { if (fig.form !== 'stier') aus('pilz'); else { klang('pilz'); funken(12, d.x, 0, ['#ff5d73', '#ffe3dc']); return false; } }
      if (innen) {
        drin = true;
        if (d.art === 'mauer' && !d.weg) { if (held) { d.weg = true; klang('krach'); funken(46, d.x, 20 * s, ['#b5483f', '#8a2f2f', '#d9705c', '#5e2024'], 1.5); } else aus('mauer'); }
        if (d.art === 'dorn' && fig.y < 92 * s && fx > d.x && fx < d.x + d.b) aus('dorn');
        if (d.art === 'fluss' && fx > d.x + 8 * s && fx < d.x + d.b - 8 * s) { if (held && fig.y < 20 * s) { fig.nass = true; fig.y = -30 * s; fig.luft = 0; } else if (fig.y < 6 * s || Math.abs(fx - d.x - d.b / 2) < 62 * s) aus('fluss'); }
        if (d.art === 'bann') { if (held && fig.y < 4 * s) fig.unten = true; else if (Math.abs(fx - d.x - d.b / 2) < 28 * s) aus('bann'); }
      }
      // Hindernis geschafft: zurück zum Druiden
      if (d.b && !d.fertig && fx > d.x + d.b + 30 * s) { d.fertig = true; if (held) werde('druide'); }
      return d.x + (d.b || 0) > x - 200 * s;
    });
    if (fig.nass && !nassWar) klang('platsch'); if (fig.unten && !untenWar) klang('graben'); fig.nassAlt = fig.nass; fig.untenAlt = fig.unten;
    if (!fig.nass && fig.y < 0) fig.y = 0;
    if (!drin && fig.form !== 'druide' && fig.seit > 7) werde('druide');
  };
  // Vor dem Spiel bewegen sich nur Rauch, Sterne und Glühwürmchen, höchstens 24-mal pro Sekunde und nur im Blickfeld.
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; let sichtbar = false;
  const bild = jetzt => {
    const dt = Math.max(0, (jetzt - last) / 1000);
    // Schafft ein Gerät das Spiel nicht flüssig, wird es gröber gezeichnet
    if (laeuft && dichte > 1 && (traege = dt > 0.024 ? traege + 1 : Math.max(0, traege - 1)) > 12) { grenze = 1; groesse(); }
    if (laeuft) { schritt(Math.min(0.033, dt)); uhr += Math.min(0.033, dt); last = jetzt; malen(); if (!laeuft) { ende(score, grund); weiter(); return; } }
    else { if (ruhig || !sichtbar) return; if (dt > 0.041) { uhr += Math.min(0.1, dt); last = jetzt; if (W) malen(); } }
    raf = requestAnimationFrame(bild);
  };
  const weiter = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(bild); };
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) weiter(); }).observe(canvas);
  const ro = new ResizeObserver(groesse); reset(); ro.observe(canvas); groesse();
  return {
    start() { cancelAnimationFrame(raf); reset(); punkte(0); laeuft = true; last = performance.now(); raf = requestAnimationFrame(bild); },
    stopp() { cancelAnimationFrame(raf); laeuft = false; reset(); ruhebild = null; if (W) malen(); weiter(); },
    springen() { if (laeuft && !fig.nass && !fig.unten && fig.form !== 'vogel' && fig.luft < (fig.form === 'druide' ? 2 : 1)) { fig.v = (fig.luft ? 640 : 780) * s; klang(fig.luft ? 'sprung2' : 'sprung'); fig.luft++; fig.y += 1; } },
    verwandeln(f) { if (laeuft && !fig.nass && !fig.unten) werde(fig.form === f ? 'druide' : f); },
    get laeuft() { return laeuft; }
  };
}
