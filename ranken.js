// Ranken in Anlehnung an IndusTree: Sie wachsen beim Scrollen von der Stadt bis zu den Wurzeln im Kontaktbereich.
(() => {
  const main = document.querySelector('main'), start = document.getElementById('start'), kontakt = document.getElementById('kontakt');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  main.insertAdjacentHTML('beforeend', '<svg id="ranken" aria-hidden="true"></svg>');
  const svg = document.getElementById('ranken');
  let blaetter = [], clip, hoch = 0, breit = 0, oben = 0;
  const zufall = n => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;
  const blatt = (x, y, g, w, i) => {
    const [a, b] = [['#7cc24a', '#559a35'], ['#a3d65c', '#6fae3f'], ['#4f9440', '#386f33']][i % 3];
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w.toFixed(0)}) scale(${g.toFixed(2)})"><g class="bl" data-y="${y.toFixed(0)}"><path d="M0 0C10-22 34-24 54 0 34 20 12 18 0 0" fill="${a}" stroke="#1d3a1c" stroke-width="2.500"/><path d="M0 0C14 4 34 4 54 0 34 20 12 18 0 0" fill="${b}"/><path d="M0 0H42" stroke="#1d3a1c" stroke-width="2"/></g></g>`;
  };
  const bauen = () => {
    breit = main.clientWidth; hoch = main.scrollHeight; oben = start.offsetHeight * 0.9;
    const rand = parseFloat(getComputedStyle(kontakt).paddingLeft), tief = kontakt.offsetTop + kontakt.offsetHeight * 0.72;
    const mitte = Math.min(rand * 0.42, 120), aus = Math.min(rand * 0.22, 42), dick = Math.max(5, Math.min(18, rand * 0.13)), gr = Math.max(0.36, Math.min(1.15, rand / 105));
    let h = '';
    [0, 1].forEach(seite => {
      const X = y => { const v = mitte + Math.sin(y / 190 + seite * 2) * aus + Math.sin(y / 83) * aus * 0.3; return seite ? breit - v : v; };
      for (let k = 0; k < 4; k++) {   // unten dicker als oben
        const a = oben + (tief - oben) * k / 4; let d = `M${X(a).toFixed(1)} ${a.toFixed(0)}`;
        for (let y = a + 24; y <= a + (tief - oben) / 4 + 24 && y <= tief; y += 24) d += `L${X(y).toFixed(1)} ${y.toFixed(0)}`;
        const s = dick * (0.6 + k * 0.2);
        h += `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#2a1a10" stroke-width="${s + 5}"/><path d="${d}" stroke="#8a5a30" stroke-width="${s}"/><path d="${d}" stroke="#b98148" stroke-width="${s * 0.3}" transform="translate(${-s * 0.2} 0)"/></g>`;
      }
      let i = 0;
      for (let y = oben + 30; y < kontakt.offsetTop - 20; y += 58 + zufall(i) * 46) {
        const re = i % 2, w = re ? -35 + zufall(i + 9) * 60 : 180 + 35 - zufall(i + 9) * 60;
        h += blatt(X(y), y, gr * (0.7 + zufall(i + 3) * 0.45), w, i++);
      }
      for (let k = 0; k < 5; k++) {   // Wurzeln
        const x = X(tief), r = seite ? -1 : 1, l = breit * (0.1 + k * 0.07), t = (kontakt.offsetTop + kontakt.offsetHeight - tief) * (0.95 - k * 0.16);
        h = `<path d="M${x} ${tief - 26 - k * 9}C${x + r * l * 0.3} ${tief + t * 0.2} ${x + r * l * 0.5} ${tief + t} ${x + r * l} ${tief + t * (0.75 + zufall(k) * 0.25)}" fill="none" stroke="${k % 2 ? '#96622f' : '#b07a42'}" stroke-width="${dick * (1.1 - k * 0.13)}" stroke-linecap="round"/>` + h;
      }
    });
    svg.setAttribute('viewBox', `0 0 ${breit} ${hoch}`); svg.style.height = hoch + 'px';
    svg.innerHTML = `<clipPath id="wuchs"><rect width="${breit}" height="0"/></clipPath><g clip-path="url(#wuchs)">${h}</g>`;
    clip = svg.querySelector('rect'); blaetter = [...svg.querySelectorAll('.bl')].map(b => [b, +b.dataset.y]); weit = 0; wachsen();
  };
  let weit = 0, bild = 0;
  const wachsen = () => {
    bild = 0; const y = ruhig.matches ? hoch : Math.min(hoch, scrollY + innerHeight * 0.92 - main.offsetTop);
    if (y <= weit) return; weit = y; clip.setAttribute('height', y);
    blaetter = blaetter.filter(([b, h]) => h > y - 30 || (b.classList.add('da'), false));
  };
  addEventListener('scroll', () => { bild ||= requestAnimationFrame(wachsen); }, { passive: true });
  let gh = 0, gb = 0;
  new ResizeObserver(() => { const h = kontakt.offsetTop, b = main.clientWidth; if (h !== gh || b !== gb) { gh = h; gb = b; const w = weit; bauen(); if (w) wachsen(); } }).observe(main);
})();
