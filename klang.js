// Klang für das Laufspiel: Musik und Effekte entstehen beim Spielen im Browser, es gibt keine Tondateien.
function klangwerk() {
  let ac = null, haupt, musik, effekt, hall, rausch, uhr = 0, laeuft = false, ort = 0, takt = 0, wann = 0, reihe = 0, letzter = 0;
  const saiten = {};
  let laut = 0.5; try { const g = localStorage.getItem('druiden-ton'); if (g !== null && g >= 0 && g <= 1) laut = +g; } catch { }
  let stumm = laut === 0, vorher = laut || 0.5;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const pegel = () => { if (ac) haupt.gain.setTargetAtTime(stumm ? 0 : laut * laut * 1.7, ac.currentTime, 0.03); };

  const bauen = (kontext = new (window.AudioContext || window.webkitAudioContext)()) => {
    ac = kontext; haupt = ac.createGain(); haupt.gain.value = stumm ? 0 : laut * laut * 1.7;
    const bremse = ac.createDynamicsCompressor(); bremse.threshold.value = -12; bremse.ratio.value = 8; bremse.release.value = 0.2; haupt.connect(bremse).connect(ac.destination);
    musik = ac.createGain(); musik.gain.value = 0; musik.connect(haupt); effekt = ac.createGain(); effekt.gain.value = 1.4; effekt.connect(haupt);
    const n = ac.sampleRate; rausch = ac.createBuffer(1, n, n); const r = rausch.getChannelData(0); for (let i = 0; i < n; i++) r[i] = Math.random() * 2 - 1;
    const echo = ac.createBuffer(2, n * 1.8, n); for (let k = 0; k < 2; k++) { const d = echo.getChannelData(k); let t = 0; for (let i = 0; i < d.length; i++) { t += ((Math.random() * 2 - 1) - t) * 0.35; d[i] = t * Math.pow(1 - i / d.length, 3); } }
    hall = ac.createConvolver(); hall.buffer = echo; const h = ac.createGain(); h.gain.value = 0.5; hall.connect(h); h.connect(haupt);
  };
  const huelle = (ziel, t, spitze, an, aus) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(spitze, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + an + aus); g.connect(ziel); return g; };
  const ton = (art, von, bis, t, dauer, v, ziel = effekt, an = 0.005) => { const o = ac.createOscillator(); o.type = art; o.frequency.setValueAtTime(von, t); if (bis !== von) o.frequency.exponentialRampToValueAtTime(bis, t + dauer); o.connect(huelle(ziel, t, v, an, dauer)); o.start(t); o.stop(t + an + dauer + 0.05); return o; };
  const zisch = (filter, von, bis, t, dauer, v, ziel = effekt, an = 0.005, q = 1) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = rausch; s.loop = true; f.type = filter; f.Q.value = q; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer); s.connect(f).connect(huelle(ziel, t, v, an, dauer)); s.start(t, Math.random() * 0.8); s.stop(t + an + dauer + 0.05); };

  // Gezupfte Saite (Karplus und Strong), je Tonhöhe einmal berechnet
  const saite = m => saiten[m] ||= (() => {
    const n = ac.sampleRate, p = n / hz(m), l = Math.floor(p), b = ac.createBuffer(1, n * 1.6, n), d = b.getChannelData(0);
    let t = 0, dc = 0; for (let i = 0; i < l; i++) { t += ((Math.random() * 2 - 1) - t) * 0.55; d[i] = t; dc += t / l; } for (let i = 0; i < l; i++) d[i] -= dc;
    for (let i = l + 1; i < d.length; i++) d[i] = (d[i - l] + d[i - l - 1]) * 0.4985;
    let hoch = 0; for (const x of d) hoch = Math.max(hoch, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / 4000) / hoch;
    b.stimmung = p / (l + 0.5); return b;
  })();
  const zupf = (m, t, v, nass = 0.35) => { const s = ac.createBufferSource(), g = ac.createGain(), b = saite(m); s.buffer = b; s.playbackRate.value = 1 / b.stimmung; g.gain.value = v; s.connect(g); g.connect(musik); if (nass) { const h = ac.createGain(); h.gain.value = nass; g.connect(h); h.connect(raum()); } s.start(t); };
  let raum_ = null; const raum = () => { if (!raum_ || raum_.context !== ac) { raum_ = ac.createGain(); raum_.connect(hall); } return raum_; };
  const floete = (m, t, dauer, v) => {
    const f = hz(m), g = ac.createGain(), z = ac.createOscillator(), zg = ac.createGain(); z.frequency.value = 5.2; zg.gain.setValueAtTime(0, t); zg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.5, dauer)); z.connect(zg);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.setValueAtTime(v * 0.85, t + Math.max(0.07, dauer - 0.08)); g.gain.linearRampToValueAtTime(0.0001, t + dauer + 0.06); g.connect(musik); const h = ac.createGain(); h.gain.value = 0.5; g.connect(h); h.connect(raum());
    for (const [k, a, w] of [[1, 1, 'triangle'], [2, 0.16, 'sine']]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = w; o.frequency.value = f * k; zg.connect(o.frequency); q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + dauer + 0.1); } z.start(t); z.stop(t + dauer + 0.1);
  };
  const glocke = (m, t, v, ziel = musik) => { ton('sine', hz(m), hz(m), t, 1.5, v, ziel); ton('sine', hz(m) * 2.76, hz(m) * 2.76, t, 0.5, v * 0.3, ziel); const h = ac.createGain(); h.gain.value = 0.6; h.connect(raum()); ton('sine', hz(m), hz(m), t, 1.2, v * 0.6, h); };
  const flaeche = (ms, t, dauer, v) => { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(900, t + dauer / 2); f.frequency.linearRampToValueAtTime(420, t + dauer); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dauer * 0.3); g.gain.setValueAtTime(v, t + dauer * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dauer * 1.15); f.connect(g).connect(musik); for (const m of ms) for (const c of [-5, 5]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + dauer * 1.2); } };

  // Zwei Stücke im 6/8-Takt. Je Takt: Basston, Akkord und Melodie als [Achtel, Ton, Länge].
  const ACHTEL = 0.2;
  const STADT = {
    akkorde: [[38, 57, 62, 66], [38, 57, 62, 66], [36, 55, 60, 64], [43, 55, 59, 62], [38, 57, 62, 66], [35, 54, 59, 62], [36, 55, 60, 64], [38, 57, 62, 66]],
    lieder: [
      [[[0, 74, 2], [2, 76, 1], [3, 78, 2], [5, 76, 1]], [[0, 74, 2], [2, 71, 1], [3, 69, 3]], [[0, 72, 2], [2, 74, 1], [3, 76, 2], [5, 74, 1]], [[0, 71, 3], [3, 67, 3]], [[0, 69, 2], [2, 71, 1], [3, 74, 2], [5, 76, 1]], [[0, 78, 2], [2, 76, 1], [3, 74, 3]], [[0, 72, 1], [1, 74, 1], [2, 72, 1], [3, 71, 2], [5, 72, 1]], [[0, 74, 5]]],
      null,
      [[[0, 81, 3], [3, 78, 3]], [[0, 79, 2], [2, 78, 1], [3, 74, 3]], [[0, 76, 2], [2, 79, 1], [3, 76, 2], [5, 72, 1]], [[0, 74, 5]], [[0, 78, 2], [2, 79, 1], [3, 81, 2], [5, 78, 1]], [[0, 78, 1], [1, 76, 1], [2, 74, 1], [3, 71, 3]], [[0, 72, 2], [2, 71, 1], [3, 69, 2], [5, 72, 1]], [[0, 74, 5]]],
      null]
  };
  const WALD = {
    akkorde: [[38, 57, 62, 65], [38, 57, 62, 65], [36, 55, 60, 64], [38, 57, 62, 65], [34, 58, 62, 65], [41, 57, 60, 65], [36, 55, 60, 64], [38, 57, 62, 69]],
    lieder: [
      null,
      [[[0, 69, 6]], [[0, 74, 4], [4, 72, 2]], [[0, 67, 6]], [[0, 69, 5]], [[0, 74, 6]], [[0, 77, 4], [4, 76, 2]], [[0, 72, 3], [3, 71, 3]], [[0, 74, 5]]],
      null,
      [[[0, 77, 4], [4, 76, 2]], [[0, 74, 6]], [[0, 76, 4], [4, 72, 2]], [[0, 69, 5]], [[0, 70, 3], [3, 74, 3]], [[0, 72, 6]], [[0, 67, 3], [3, 72, 3]], [[0, 69, 5]]]]
  };
  // Frostgipfel in A-Moll mit Spieluhr, Glutschlucht in D-Phrygisch mit Trommeln
  const FROST = {
    akkorde: [[45, 57, 60, 64], [41, 57, 60, 65], [36, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [38, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64]],
    lieder: [
      [[[0, 76, 3], [3, 81, 3]], [[0, 79, 2], [2, 77, 1], [3, 72, 3]], [[0, 76, 3], [3, 79, 3]], [[0, 74, 5]], [[0, 76, 3], [3, 81, 3]], [[0, 81, 2], [2, 79, 1], [3, 77, 3]], [[0, 76, 3], [3, 80, 3]], [[0, 81, 5]]],
      null]
  };
  const GLUT = {
    akkorde: [[38, 50, 57, 62], [38, 50, 57, 62], [39, 51, 58, 63], [38, 50, 57, 62], [36, 48, 55, 60], [34, 53, 58, 62], [39, 51, 58, 63], [38, 50, 57, 62]],
    lieder: [
      null,
      [[[0, 62, 2], [2, 63, 1], [3, 65, 3]], [[0, 62, 5]], [[0, 67, 2], [2, 65, 1], [3, 63, 3]], [[0, 62, 5]], [[0, 67, 3], [3, 72, 3]], [[0, 70, 2], [2, 69, 1], [3, 65, 3]], [[0, 67, 2], [2, 65, 1], [3, 63, 3]], [[0, 62, 5]]]]
  };
  const spiele = (t, n) => {
    const S = [STADT, WALD, FROST, GLUT][ort], i = n % 8, [bass, a, b, c] = S.akkorde[i], lied = S.lieder[Math.floor(n / 8) % S.lieder.length];
    zupf(bass, t, 0.5, 0.1); if (ort % 3 === 0) zupf(bass + 12, t + 3 * ACHTEL, 0.3, 0.1);
    if (ort === 1) { flaeche([a - 12, b - 12, c - 12], t, 6 * ACHTEL, 0.028); [a, b, c, b + 12, c, b].forEach((m, k) => zupf(m, t + k * ACHTEL, k ? 0.17 : 0.24, 0.6)); if (i % 2) glocke([81, 86, 84, 89][(i >> 1)], t + 2 * ACHTEL, 0.05); }
    else if (ort === 2) { flaeche([a, b, c], t, 6 * ACHTEL, 0.018); [a, b, c, b, c, b].forEach((m, k) => zupf(m, t + k * ACHTEL, k % 3 ? 0.12 : 0.2, 0.6)); [c + 12, b + 12, a + 24].forEach((m, k) => glocke(m, t + (k * 2 + 1) * ACHTEL, 0.045)); for (let k = 0; k < 6; k += 3) zisch('highpass', 8500, 8000, t + k * ACHTEL, 0.05, 0.03, musik); }
    else if (ort === 3) { flaeche([a - 12, b - 12], t, 6 * ACHTEL, 0.035); [a, a, c, a, b, a].forEach((m, k) => zupf(m, t + k * ACHTEL, k % 3 ? 0.2 : 0.32, 0.2)); for (const [k, v] of [[0, 0.5], [2, 0.22], [3, 0.4], [5, 0.26]]) { ton('sine', 125, 44, t + k * ACHTEL, 0.24, v, musik); zisch('lowpass', 700, 200, t + k * ACHTEL, 0.08, v * 0.4, musik); } if (i % 4 === 3) zisch('bandpass', 2600, 2200, t + 4 * ACHTEL, 0.12, 0.14, musik, 0.003, 4); }
    else { [a, c, b, a, c, b].forEach((m, k) => zupf(m, t + k * ACHTEL, k % 3 ? 0.2 : 0.3)); ton('sine', 110, 52, t, 0.16, 0.34, musik); zisch('highpass', 6500, 6000, t + 3 * ACHTEL, 0.06, 0.045, musik); zisch('highpass', 7000, 7000, t + 5 * ACHTEL, 0.03, 0.025, musik); }
    if (lied) for (const [k, m, l] of lied[i]) floete(m, t + k * ACHTEL, l * ACHTEL * 0.94, [0.1, 0.085, 0.075, 0.1][ort]);
    else if (!ort && i % 2) zupf(c + 12, t + 4 * ACHTEL, 0.2, 0.5);
  };
  const planen = () => { if (wann < ac.currentTime) wann = ac.currentTime + 0.05; while (wann < ac.currentTime + 0.7) { spiele(wann, takt++); wann += 6 * ACHTEL; } };

  const EFFEKT = {
    sprung: t => { ton('triangle', 260, 560, t, 0.16, 0.3); zisch('bandpass', 700, 1800, t, 0.12, 0.09); },
    sprung2: t => { ton('triangle', 390, 840, t, 0.17, 0.28); zisch('bandpass', 1000, 2600, t, 0.14, 0.1); },
    kristall: t => { reihe = t - letzter < 1.1 ? Math.min(reihe + 1, 7) : 0; letzter = t; const m = 81 + [0, 2, 4, 7, 9, 12, 14, 16][reihe]; ton('sine', hz(m), hz(m), t, 0.28, 0.2); ton('sine', hz(m + 7), hz(m + 7), t + 0.05, 0.35, 0.16); ton('sine', hz(m) * 3, hz(m) * 3, t, 0.1, 0.05); },
    druide: t => { zisch('bandpass', 1800, 500, t, 0.22, 0.14); [69, 66].forEach((m, k) => ton('triangle', hz(m), hz(m), t + k * 0.06, 0.18, 0.13)); },
    stier: t => { zisch('bandpass', 400, 1400, t, 0.2, 0.18); const o = ton('sawtooth', 120, 62, t, 0.42, 0.17, effekt, 0.03), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 27; g.gain.value = 16; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + 0.5); },
    vogel: t => { zisch('bandpass', 500, 2400, t, 0.26, 0.2); ton('triangle', 1900, 1250, t + 0.05, 0.28, 0.12, effekt, 0.02); ton('triangle', 2500, 1700, t + 0.05, 0.2, 0.04, effekt, 0.02); },
    otter: t => { zisch('bandpass', 900, 500, t, 0.2, 0.14); [420, 560, 740].forEach((f, k) => ton('sine', f, f * 1.7, t + k * 0.07, 0.07, 0.2)); },
    maulwurf: t => { zisch('lowpass', 900, 200, t, 0.3, 0.3); [150, 125, 100].forEach((f, k) => ton('triangle', f, f * 0.7, t + k * 0.08, 0.09, 0.26)); },
    krach: t => { zisch('lowpass', 3800, 180, t, 0.5, 0.62); ton('sine', 130, 38, t, 0.35, 0.6); [0.09, 0.16, 0.25].forEach((d, k) => zisch('bandpass', 900 - k * 200, 400, t + d, 0.09, 0.35, effekt, 0.004, 3)); },
    platsch: t => { zisch('bandpass', 2600, 500, t, 0.4, 0.4, effekt, 0.01, 0.8); [380, 300, 460].forEach((f, k) => ton('sine', f, f * 1.9, t + 0.14 + k * 0.1, 0.08, 0.14)); },
    graben: t => { for (let k = 0; k < 6; k++) zisch('lowpass', 1100, 260, t + k * 0.09, 0.07, 0.34); ton('sine', 80, 45, t, 0.4, 0.3); },
    pilz: t => { ton('sine', 520, 130, t, 0.13, 0.3); zisch('lowpass', 1600, 300, t, 0.12, 0.3); },
    ende: t => { ton('sine', 170, 45, t, 0.3, 0.5); zisch('lowpass', 1800, 200, t, 0.22, 0.35); [69, 65, 62, 57].forEach((m, k) => ton('triangle', hz(m), hz(m) * 0.985, t + 0.16 + k * 0.17, k === 3 ? 0.7 : 0.24, 0.24)); },
    start: t => [62, 66, 69, 74].forEach((m, k) => ton('triangle', hz(m), hz(m), t + k * 0.075, k === 3 ? 0.5 : 0.18, 0.2)),
    biom: t => [[62, 66, 69, 74, 78, 81], [62, 65, 69, 72, 74, 77, 81], [69, 72, 76, 79, 81, 84, 88], [50, 51, 55, 57, 62, 63]][ort].forEach((m, k) => glocke(m, t + k * 0.07, 0.09, effekt)),
    sieg: t => [74, 78, 81, 86, 81, 86].forEach((m, k) => ton('triangle', hz(m), hz(m), t + k * 0.11, k === 5 ? 0.7 : 0.16, 0.22))
  };
  const an = () => { try { if (!ac) bauen(); if (ac.state !== 'running') ac.resume(); return true; } catch { return false; } };
  const melodie = ein => { if (!ac) return; const t = ac.currentTime; musik.gain.cancelScheduledValues(t); musik.gain.setTargetAtTime(ein ? 0.38 : 0, t, ein ? 0.25 : 0.35); };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : laeuft && ac.resume(); });
  return {
    // Browser erlauben Ton erst nach einem Klick, deshalb startet alles mit dem Spiel
    start() { if (!an()) return; laeuft = true; ort = takt = 0; wann = ac.currentTime + 0.45; clearInterval(uhr); uhr = setInterval(planen, 120); planen(); melodie(true); this.spiel('start'); },
    pause() { laeuft = false; clearInterval(uhr); melodie(false); },
    spiel(name) { if (ac && !stumm && ac.state !== 'suspended' || name === 'start' && ac) try { EFFEKT[name]?.(ac.currentTime + 0.005); } catch { } },
    ort(n) { if (n === ort) return; ort = n; takt = 0; this.spiel('biom'); },
    get laut() { return stumm ? 0 : laut; },
    set laut(v) { laut = Math.max(0, Math.min(1, v)); stumm = laut === 0; if (laut) vorher = laut; pegel(); try { localStorage.setItem('druiden-ton', laut); } catch { } },
    umschalten() { this.laut = stumm ? vorher : 0; },
    // Für Tests: Stück ohne Lautsprecher rechnen
    probe(kontext, n, takte) { bauen(kontext); musik.gain.value = 0.38; ort = n; for (let i = 0; i < takte; i++) spiele(0.05 + i * 6 * ACHTEL, i); }, probeEffekt(kontext, name) { bauen(kontext); EFFEKT[name](0.01); }
  };
}
