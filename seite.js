{
  const $ = id => document.getElementById(id);
  const e = t => String(t).replace(/[&<>"']/g, z => `&#${z.charCodeAt(0)};`);
  const D = INHALT;

  const bilder = p => (p.bilder || []).map(b => typeof b === 'string' ? { src: b, alt: `Bild aus ${p.titel}` } : b);
  const foto = b => `<img src="${e(b.src)}" alt="${e(b.alt)}">` + (b.src2 ? `<img src="${e(b.src2)}" alt="${e(b.alt2)}">` : '');
  const bild = (p, breit) => p.bilder ? foto(bilder(p)[0]) : breit ? MOTIVE[p.motiv].replace('slice', 'meet') : MOTIVE[p.motiv];
  const spielbar = p => p.spielen || p.extern || p.download;

  // Farbcode: Genre blau, Rolle gold, Technik violett, KI rosa
  const werte = p => {
    const z = (art, name, w) => w?.length ? `<dt class="${art}">${name}</dt><dd class="${art}">${w.join(', ')}</dd>` : '';
    return `<dl class="werte">${z('genre', 'Genre', p.genre?.map(e))}${z('rolle', 'Meine Rolle', p.rolle?.map(e))}${z('technik', 'Technik', [...(p.technik || []).map(e), ...(p.ki ? ['<span class="ki">KI-Unterstützung</span>'] : [])])}</dl>`;
  };
  // Im Projektfenster stehen dieselben Angaben als farbige Schlagwörter
  const marken = p => {
    const li = (art, w) => (w || []).map(t => `<li class="${art}">${e(t)}</li>`).join('');
    const eins = (p.status ? `<li class="${p.aktuell ? 'laeuft' : 'pause'}">${e(p.status)}</li>` : '') + li('gold', p.siegel) + li('genre', p.genre) + li('technik', p.technik) + (p.ki ? li('ki', ['Mit KI-Unterstützung']) : '') + li('themen', p.themen);
    return `<ul class="tags">${eins}</ul>${p.rolle ? `<div class="meins"><strong>Meine Rolle</strong><ul class="tags">${li('rolle', p.rolle)}</ul></div>` : ''}`;
  };
  const link = (url, text, art = 'zwei') => url ? `<a class="knopf ${art}" href="${e(url)}" target="_blank" rel="noopener">${e(text)}</a>` : '';
  const knoepfe = (p, alle) => {
    const auf = url => url === p.itch, d = p.download;
    const k = (p.spielen ? `<button class="spielen" data-id="${e(p.id)}">${e(alle && p.spielText || 'Spielen')}</button>` : '')
      + link(p.extern, auf(p.extern) ? 'Auf itch.io spielen' : 'Im Browser spielen', '')
      + link(d?.url, (auf(d?.url) ? 'Auf itch.io laden' : 'Herunterladen') + (alle && d?.info ? ` (${d.info})` : ''), 'laden')
      + link(p.steam, 'Steam', 'steam') + (auf(p.extern) || auf(d?.url) ? '' : link(p.itch, 'itch.io', 'itch'))
      + link(p.youtube, 'YouTube', 'youtube') + link(p.spotify, 'Spotify', 'spotify') + link(p.apple, 'Apple Podcasts', 'apple') + link(p.repo, 'Repository', 'repo')
      + (alle ? (p.links || []).map(l => link(l.url, l.text)).join('') : '');
    return k && `<div class="aktionen">${k}</div>`;
  };
  const karte = (p, art = '') => `<article class="karte ${art}"><div class="cover">${bild(p, art)}${p.status ? `<span class="banner ${p.aktuell ? '' : 'pause'}">${e(p.status)}</span>` : ''}${p.siegel ? `<ul class="siegel">${p.siegel.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}</div>
    <div class="inhalt"><h3><a href="#projekt-${e(p.id)}">${e(p.titel)}</a></h3>${p.zeit || p.team ? `<p class="wann">${e(p.zeit || p.team)}</p>` : ''}<p>${e(p.kurz)}</p>${werte(p)}${knoepfe(p)}</div></article>`;

  // Hauptprojekt immer oben, darunter die Galerie mit Filter. 'Alle' steht links, vorausgewählt ist 'Spielbar'.
  let filter = 'Spielbar', gleich = '';
  const passt = { Alle: () => true, Spielbar: spielbar, Aktuell: p => p.aktuell };
  for (const a of ['Studio und Studium', 'Game Jams', 'Eigene Projekte', 'Andere']) passt[a] = p => p.art === a;
  const rest = D.projekte.filter(p => !p.haupt);
  $('haupt').innerHTML = D.projekte.filter(p => p.haupt).map(p => karte(p, 'haupt')).join('');
  const galerie = () => {
    $('filter').innerHTML = Object.keys(passt).map(a => `<button data-art="${a}" class="${a === 'Alle' ? 'alle' : ''}" aria-pressed="${a === filter}">${a} <span>${rest.filter(passt[a]).length}</span></button>`).join('');
    $('galerie').innerHTML = rest.filter(passt[filter]).map(p => karte(p, ['Alle', 'Spielbar', 'Aktuell'].includes(filter) && p.breit)).join('');
  };
  $('filter').onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    filter = b.dataset.art; galerie(); $('filter').querySelector('[aria-pressed=true]').focus();
  };
  $('projekte').addEventListener('click', ev => { const b = ev.target.closest('.spielen'); if (b) { gleich = b.dataset.id; location.hash = 'projekt-' + b.dataset.id; } });
  galerie();

  // Projektfenster, jedes Projekt hat eine eigene Adresse (#projekt-…)
  const dlg = $('detail');
  const leiste = t => `<div class="titel"><h2 id="dtitel">${e(t)}</h2><button class="zu">Schließen</button></div>`;
  const oeffnen = p => {
    $('dinhalt').innerHTML = `${leiste(p.titel)}<div class="buehne${p.ganz ? ' ganz' : ''}">${bild(p, true)}</div><p class="unter" aria-live="polite">${e(bilder(p)[0]?.text || '')}</p>${p.bilder?.length > 1 ? `<div class="reihe">${bilder(p).map((b, i) => `<button aria-label="Bild ${i + 1} zeigen" aria-pressed="${!i}"><img src="${e(b.src)}" alt="" width="112" height="63" loading="lazy"></button>`).join('')}</div>` : ''}
      <div class="text"><p class="meta">${e([p.zeit, p.team].filter(Boolean).join(', '))}</p>${[].concat(p.text || p.kurz).map(t => `<p>${e(t)}</p>`).join('')}
        ${p.punkte ? `<h3>${e(p.punkteTitel || 'Highlights')}</h3><ul class="punkte">${p.punkte.map(t => `<li>${e(t)}</li>`).join('')}</ul>` : ''}
        ${marken(p)}${knoepfe(p, true)}
        ${p.offen ? `<div class="fehlt"><strong>Folgt noch:</strong><ul>${p.offen.map(o => `<li class="offen">${e(o)}</li>`).join('')}</ul></div>` : ''}
      ${p.credits ? `<p class="credits"><strong>Credits:</strong> ${e(p.credits.text)} ${p.credits.links.map(l => `<a href="${e(l.url)}" target="_blank" rel="noopener">${e(l.text)}</a>`).join(', ')}</p>` : ''}</div>`;
    $('dinhalt').querySelector('.zu').onclick = () => dlg.close();
    const reihe = $('dinhalt').querySelector('.reihe');
    if (reihe) reihe.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      reihe.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const i = [...reihe.children].indexOf(b), f = bilder(p)[i], buehne = $('dinhalt').querySelector('.buehne');
      buehne.innerHTML = foto(f); buehne.classList.toggle('ganz', i > 0); buehne.classList.toggle('paar', !!f.src2);
      $('dinhalt').querySelector('.unter').textContent = f.text || '';
    };
    const s = $('dinhalt').querySelector('.spielen');
    if (s) s.onclick = () => {
      const f = document.createElement('iframe');
      f.src = p.spielen; f.title = p.titel; f.allow = 'fullscreen; gamepad; autoplay';
      const bu = $('dinhalt').querySelector('.buehne'); bu.className = 'buehne'; bu.replaceChildren(f); $('dinhalt').querySelector('.unter').remove(); s.remove(); reihe?.remove(); dlg.classList.add('spielt'); dlg.scrollTop = 0; f.onload = () => f.focus();
    };
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    if (gleich === p.id) s?.click(); gleich = '';
  };
  const route = () => {
    const p = D.projekte.find(p => '#projekt-' + p.id === location.hash);
    if (p) { raus(); oeffnen(p); } else if (dlg.open) dlg.close();
  };
  dlg.onclose = () => {
    $('dinhalt').replaceChildren(); dlg.classList.remove('spielt');
    if (location.hash.startsWith('#projekt-')) { const y = scrollY; history.replaceState(null, '', '#projekte'); scrollTo({ top: y, behavior: 'instant' }); }
  };
  dlg.onclick = ev => { if (ev.target === dlg) dlg.close(); };

  // Lebenslauf
  $('geboren').textContent = `Geboren am ${D.geboren}`;
  const platz = a => `<li class="${a.art}"><img src="bilder/figur/${a.bild}.png" alt=""><div><strong>${e(a.titel)}</strong><small>${e(a.platz)}</small></div></li>`;
  $('bogen').innerHTML = `<h3 class="leiste">Charakterbogen</h3><div class="puppe"><ul class="links">${D.ausruestung.slice(0, 5).map(platz).join('')}</ul><div class="figur"><div class="rahmen"><img src="${e(D.portraet)}" alt="Porträt von Michael Leibner"><img class="pixelelmo" src="bilder/figur/elmo.png" alt=""></div><p>${e(D.charakter)}</p></div><ul>${D.ausruestung.slice(5).map(platz).join('')}</ul></div>
    <div class="balken">${D.werte.map(g => `<div><h3>${e(g.titel)}</h3><ul>${g.zeilen.map(([t, b, n]) => `<li><span>${e(t)}</span><img src="bilder/figur/${b}.png" alt="${n} von ${g.von} Punkten"></li>`).join('')}</ul></div>`).join('')}<div><h3>KI-Werkzeuge</h3><ul class="ki-liste">${D.ki.map(([t, b]) => `<li><img src="bilder/figur/${b}.png" alt="">${e(t)}</li>`).join('')}</ul></div><div><h3>Weitere Werkzeuge</h3><ul class="zeug">${D.werkzeuge.map(w => `<li>${e(w)}</li>`).join('')}</ul></div></div>`;
  const marke = q => q ? `<span class="marker ${q === 'Hauptquest' ? 'haupt-q' : q === 'Aktive Quest' ? 'aktiv' : ''}">${e(q)}</span>` : '';
  $('stationen').innerHTML = [...new Set(D.lebenslauf.map(s => s.bereich))].map(b => `<div class="gruppe ${b === 'Ausbildung' ? 'pfad' : ''}"><h3>${e(b)}</h3>${
    D.lebenslauf.filter(s => s.bereich === b).map(s => `<div class="station">${marke(s.quest)}<h4>${e(s.titel)}</h4><p class="ort">${s.url ? `<a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.ort)}</a>` : e(s.ort)}</p><p class="zeit">${e(s.zeit)}</p>${s.text ? `<p>${e(s.text)}</p>` : ''}</div>`).join('')}</div>`).join('');
  $('zeugnisse').innerHTML = D.zeugnisse.map((z, i) => `<button data-i="${i}"><img src="${e(z.seiten[0])}" alt=""><strong>${e(z.titel)}</strong><span>${e(z.von)}</span></button>`).join('');
  $('zeugnisse').onclick = ev => {
    const z = D.zeugnisse[ev.target.closest('button')?.dataset.i]; if (!z) return;
    $('dinhalt').innerHTML = `${leiste(z.titel)}<div class="text"><p>${e(z.von)}</p>
      ${z.seiten.map((b, i) => `<img class="seite" src="${e(b)}" alt="${e(z.titel)}, ${e(z.von)}, Seite ${i + 1}">`).join('')}</div>`;
    $('dinhalt').querySelector('.zu').onclick = () => dlg.close();
    dlg.showModal(); dlg.scrollTop = 0;
  };
  $('pdf').innerHTML = D.lebenslaufPdf ? `<a class="knopf" href="${e(D.lebenslaufPdf)}" download>Als PDF herunterladen</a>` : '<span class="offen">PDF zum Herunterladen folgt</span>';
  $('wege').innerHTML = (D.email ? `<a class="knopf" href="mailto:${e(D.email)}">${e(D.email)}</a>` : '<span class="offen">E-Mail-Adresse folgt</span>')
    + (D.github ? link(D.github, 'GitHub', 'repo') + link(D.projekte.find(p => p.youtube)?.youtube, 'YouTube', 'youtube') + link(D.projekte.find(p => p.spotify)?.spotify, 'Podcast', 'spotify') : '<span class="offen">GitHub-Profil folgt</span>');

  // Spiel im Kopfbereich
  const klang = klangwerk(), begruessung = $('intro').querySelector('p').textContent, drumherum = document.querySelectorAll('header,main>section:not(#start),footer');
  const intro = an => { $('intro').hidden = !an; $('hud').hidden = $('formen').hidden = an; $('pokal').hidden = !an; $('eintrag').hidden = true; };
  // Im Spiel füllt die Stadt das ganze Fenster: Foto, Text und Menü blenden aus, der Rest der Seite ist nicht erreichbar
  const zocken = an => { document.documentElement.classList.toggle('zockt', an); drumherum.forEach(x => x.inert = an); $('ton').hidden = $('zurueck').hidden = !an; };
  const rein = () => {
    if (!document.documentElement.classList.contains('zockt')) {
      const ort = $('intro').getBoundingClientRect(), geist = $('intro').cloneNode(true); geist.style.cssText = `top:${ort.top}px;left:${ort.left}px;width:${ort.width}px;translate:none`; geist.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); geist.classList.add('geist'); geist.inert = true; $('start').append(geist); setTimeout(() => geist.remove(), 700);
      scrollTo({ top: 0, behavior: 'instant' });
    }
    zocken(true); intro(false);
  };
  const raus = () => { klang.pause(); if (!document.documentElement.classList.contains('zockt')) return; spiel.stopp(); runde++; zocken(false); intro(true); $('intro').querySelector('p').textContent = begruessung; $('los').textContent = 'Spiel starten'; };
  const TIERE = [['stier', 'Stier', 'bricht durch Mauern'], ['vogel', 'Falke', 'fliegt über Dornen'], ['otter', 'Otter', 'schwimmt durch Flüsse'], ['maulwurf', 'Maulwurf', 'gräbt sich unter Banntore']];
  const TIPP = { pilz: 'Über Pilze musst du springen.', mauer: 'Rote Mauern durchbricht der Stier (1).', dorn: 'Über Dornen fliegt der Falke (2).', fluss: 'Unter der Brücke schwimmt nur der Otter durch (3).', bann: 'Unter dem Banntor gräbt sich der Maulwurf durch (4).' };
  $('formen').innerHTML = TIERE.map(([id, name, was], i) => `<button data-form="${id}" aria-pressed="false" title="${name} ${was}"><i></i><span><b>${i + 1}</b> ${name}</span></button>`).join('');
  $('formen').onpointerdown = ev => { const b = ev.target.closest('button'); if (b) { ev.preventDefault(); spiel.verwandeln(b.dataset.form); } };
  $('formen').onclick = ev => { const b = ev.target.closest('button'); if (b && !ev.detail) spiel.verwandeln(b.dataset.form); };
  const spiel = abendlauf($('szene'), {
    punkte: n => $('punkte').textContent = n + (n === 1 ? ' Kristall' : ' Kristalle'),
    form: f => $('formen').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.form === f)),
    klang: n => klang.spiel(n), ort: n => klang.ort(n),
    ende: (n, grund) => { klang.pause(); intro(true); $('intro').querySelector('p').textContent = `${n} ${n === 1 ? 'Kristall' : 'Kristalle'} gesammelt. ${TIPP[grund] || ''} Noch eine Runde?`; $('los').textContent = 'Nochmal spielen'; $('los').focus({ preventScroll: true }); anbieten(n); }
  });

  // Bestenliste: nach einer guten Runde drei Buchstaben eintragen, ansehen über den Pokal
  const rang = bestenliste(D.bestenliste), tafel = $('liste');
  let runde = 0, neu = null;
  const anbieten = async n => {
    const r = ++runde; if (!n) return; let l; try { l = await rang.laden(); } catch { return; }
    if (r !== runde || spiel.laeuft || !rang.reicht(l, n)) return;
    $('eintrag').hidden = false; $('hinweis').textContent = ''; $('eintrag').dataset.punkte = n; $('kuerzel').focus({ preventScroll: true }); $('kuerzel').select();
  };
  const zeigen = async () => {
    const zeile = (x, i) => `<li${neu && x && x.name === neu.name && x.punkte === neu.punkte ? ' class="neu"' : ''}><span>${i + 1}.</span><b class="pixel">${x ? e(x.name) : '---'}</b><span>${x ? x.punkte + (x.punkte === 1 ? ' Kristall' : ' Kristalle') : ''}</span></li>`;
    const fuellen = l => $('plaetze').innerHTML = Array.from({ length: 10 }, (_, i) => zeile(l[i], i)).join('');
    fuellen([]); $('lhinweis').textContent = rang.gemeinsam ? 'Wird geladen …' : ''; if (!tafel.open) tafel.showModal();
    try { const l = await rang.laden(); fuellen(l); $('lhinweis').textContent = (l.length ? '' : 'Noch ist alles frei. Hol dir Platz 1! ') + (rang.gemeinsam ? 'Einträge sind für alle sichtbar.' : 'Diese Liste gilt für deinen Browser.'); }
    catch { $('lhinweis').textContent = 'Die Bestenliste ist gerade nicht erreichbar.'; }
  };
  $('pokal').onclick = zeigen;
  tafel.querySelector('.zu').onclick = () => tafel.close();
  tafel.onclick = ev => { if (ev.target === tafel) tafel.close(); };
  tafel.onclose = () => { neu = null; };
  $('kuerzel').oninput = ev => { ev.target.value = ev.target.value.toUpperCase().replace(/[^A-Z]/g, ''); };
  $('eintrag').onsubmit = async ev => {
    ev.preventDefault();
    const name = $('kuerzel').value, n = +$('eintrag').dataset.punkte, knopf = $('eintrag').querySelector('button'), fehler = rang.pruefen(name);
    $('hinweis').textContent = fehler; if (fehler) return $('kuerzel').focus();
    knopf.disabled = true;
    try { await rang.eintragen(name, n); neu = { name, punkte: n }; klang.spiel('sieg'); $('eintrag').hidden = true; zeigen(); }
    catch { $('hinweis').textContent = 'Das hat nicht geklappt. Versuch es bitte noch einmal.'; }
    knopf.disabled = false;
  };
  $('los').onclick = () => { runde++; $('los').blur(); rein(); klang.start(); spiel.start(); };
  $('hin').onclick = raus;
  $('stopp').onclick = $('zurueck').onclick = () => { raus(); $('los').focus({ preventScroll: true }); };
  const tonbild = () => { const v = Math.round(klang.laut * 100); $('regler').value = v; $('regler').setAttribute('aria-valuetext', v + ' Prozent'); $('ton').classList.toggle('leise', !v); $('stumm').setAttribute('aria-label', v ? 'Ton ausschalten' : 'Ton einschalten'); };
  $('regler').oninput = ev => { klang.laut = ev.target.value / 100; tonbild(); };
  $('regler').onpointerup = () => $('regler').blur();
  $('stumm').onclick = ev => { klang.umschalten(); tonbild(); if (ev.detail) $('stumm').blur(); };
  tonbild();
  $('szene').onpointerdown = () => spiel.springen();
  addEventListener('keydown', ev => {
    if (dlg.open || tafel.open || !document.documentElement.classList.contains('zockt')) return;
    if (ev.code === 'Escape') return $('stopp').click();
    if (ev.code === 'KeyM' && !ev.repeat && ev.target.id !== 'kuerzel') $('stumm').click();
    if (!spiel.laeuft) return;
    if (['Space', 'ArrowUp', 'KeyW'].includes(ev.code) && !['stopp', 'stumm', 'regler'].includes(ev.target.id)) { ev.preventDefault(); if (!ev.repeat) spiel.springen(); }
    const tier = /^(?:Digit|Numpad)([1-4])$/.exec(ev.code); if (tier && !ev.repeat) spiel.verwandeln(TIERE[tier[1] - 1][0]);
  });
  const io = new IntersectionObserver(([x]) => { if (!x.isIntersecting && spiel.laeuft) $('stopp').click(); }); io.observe($('start'));

  addEventListener('hashchange', route); route();
}
