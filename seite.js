{
  const $ = id => document.getElementById(id);
  const e = t => String(t).replace(/[&<>"']/g, z => `&#${z.charCodeAt(0)};`);
  const D = INHALT;

  const bild = (p, breit) => p.bilder ? `<img src="${e(p.bilder[0])}" alt="Bild aus ${e(p.titel)}">` : breit ? MOTIVE[p.motiv].replace('slice', 'meet') : MOTIVE[p.motiv];
  const spielbar = p => p.spielen || p.extern || p.download;
  const angebot = p => [p.spielen && 'Im Browser spielbar', p.extern && 'Im Browser spielbar', p.download && 'Download', p.repo && 'Repository'].filter(Boolean).join(', ');

  const tags = p => p.tags ? `<ul class="tags">${p.tags.map(t => `<li>${e(t)}</li>`).join('')}</ul>` : '';

  // Galerie mit Filter
  let filter = 'Alle';
  const galerie = () => {
    const arten = ['Alle', 'Aktuell', 'Spielbar', ...new Set(D.projekte.map(p => p.art))];
    $('filter').innerHTML = arten.map(a => `<button aria-pressed="${a === filter}">${e(a)}</button>`).join('');
    $('galerie').innerHTML = D.projekte.filter(p => filter === 'Alle' || p.art === filter || filter === 'Spielbar' && spielbar(p) || filter === 'Aktuell' && p.aktuell).map(p =>
      `<a class="karte ${filter === 'Alle' && p.breit || ''}" href="#projekt-${e(p.id)}"><div class="cover">${bild(p, p.breit)}</div>
       <h3>${e(p.titel)}</h3><span class="zeit">${e(p.zeit)}</span><p>${e(p.kurz)}</p>${tags(p)}${angebot(p) ? `<small>${e(angebot(p))}</small>` : ''}</a>`).join('');
  };
  $('filter').onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    filter = b.textContent; galerie(); $('filter').querySelector('[aria-pressed=true]').focus();
  };
  galerie();

  // Projektfenster, jedes Projekt hat eine eigene Adresse (#projekt-…)
  const dlg = $('detail');
  const link = (url, text, art = 'zwei') => url ? `<a class="knopf ${art}" href="${e(url)}" target="_blank" rel="noopener">${e(text)}</a>` : '';
  const oeffnen = p => {
    $('dinhalt').innerHTML = `<button class="zu">Schließen</button><div class="buehne">${bild(p, true)}</div>${p.bilder?.length > 1 ? `<div class="reihe">${p.bilder.map((b, i) => `<button aria-label="Bild ${i + 1} zeigen" aria-pressed="${!i}"><img src="${e(b)}" alt=""></button>`).join('')}</div>` : ''}<div class="text">
      <h2 id="dtitel">${e(p.titel)}</h2><p class="technik">${e([p.zeit, p.team].filter(Boolean).join(', '))}</p><p>${e(p.text || p.kurz)}</p>${tags(p)}
      ${p.rolle ? `<p class="rolle"><strong>Meine Rolle:</strong> ${e(p.rolle.join(', '))}</p>` : ''}
      <div class="aktionen">${p.spielen ? '<button class="spielen">' + e(p.spielText || 'Jetzt spielen') + '</button>' : ''}
        ${link(p.extern, 'Im Browser spielen', '')}${link(p.download?.url, 'Herunterladen' + (p.download?.info ? ` (${p.download.info})` : ''), '')}${link(p.repo, 'Repository ansehen', '')}${(p.links || []).map(l => link(l.url, l.text)).join('')}</div>
      ${p.offen ? `<div class="fehlt"><strong>Folgt noch:</strong><ul>${p.offen.map(o => `<li class="offen">${e(o)}</li>`).join('')}</ul></div>` : ''}</div>`;
    $('dinhalt').querySelector('.zu').onclick = () => dlg.close();
    const reihe = $('dinhalt').querySelector('.reihe');
    if (reihe) reihe.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      reihe.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('dinhalt').querySelector('.buehne img').src = b.firstChild.src;
    };
    const s = $('dinhalt').querySelector('.spielen');
    if (s) s.onclick = () => {
      const f = document.createElement('iframe');
      f.src = p.spielen; f.title = p.titel; f.allow = 'fullscreen; gamepad; autoplay';
      $('dinhalt').querySelector('.buehne').replaceChildren(f); s.remove(); reihe?.remove(); dlg.classList.add('spielt'); dlg.scrollTop = 0; f.onload = () => f.focus();
    };
    if (!dlg.open) dlg.showModal();
  };
  const route = () => {
    const p = D.projekte.find(p => '#projekt-' + p.id === location.hash);
    if (p) { spiel.stopp(); intro(true); oeffnen(p); } else if (dlg.open) dlg.close();
  };
  dlg.onclose = () => {
    $('dinhalt').replaceChildren(); dlg.classList.remove('spielt');
    if (location.hash.startsWith('#projekt-')) { const y = scrollY; history.replaceState(null, '', '#projekte'); scrollTo({ top: y, behavior: 'instant' }); }
  };
  dlg.onclick = ev => { if (ev.target === dlg) dlg.close(); };

  // Lebenslauf
  $('stationen').innerHTML = [...new Set(D.lebenslauf.map(s => s.bereich))].map(b => `<div class="gruppe"><h3>${e(b)}</h3>${
    D.lebenslauf.filter(s => s.bereich === b).map(s => `<div class="station"><b>${e(s.zeit)}</b><div><h4>${e(s.titel)}</h4><b>${s.url ? `<a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.ort)}</a>` : e(s.ort)}</b>${s.text ? `<p>${e(s.text)}</p>` : ''}</div></div>`).join('')}</div>`).join('');
  $('kenntnisse').innerHTML = D.kenntnisse.map(k => `<div><h3>${e(k.titel)}</h3>${k.werte.length ? `<ul>${k.werte.map(w => `<li>${e(w)}</li>`).join('')}</ul>` : '<span class="offen">Angaben folgen</span>'}</div>`).join('');
  $('zeugnisse').innerHTML = D.zeugnisse.map((z, i) => `<button data-i="${i}"><img src="${e(z.seiten[0])}" alt=""><strong>${e(z.titel)}</strong><span>${e(z.von)}</span></button>`).join('');
  $('zeugnisse').onclick = ev => {
    const z = D.zeugnisse[ev.target.closest('button')?.dataset.i]; if (!z) return;
    $('dinhalt').innerHTML = `<button class="zu">Schließen</button><div class="text"><h2 id="dtitel">${e(z.titel)}</h2><p class="technik">${e(z.von)}</p>
      ${z.seiten.map((b, i) => `<img class="seite" src="${e(b)}" alt="${e(z.titel)}, ${e(z.von)}, Seite ${i + 1}">`).join('')}</div>`;
    $('dinhalt').querySelector('.zu').onclick = () => dlg.close();
    dlg.showModal(); dlg.scrollTop = 0;
  };
  $('pdf').innerHTML = D.lebenslaufPdf ? `<a class="knopf" href="${e(D.lebenslaufPdf)}" download>Als PDF herunterladen</a>` : '<span class="offen">PDF zum Herunterladen folgt</span>';
  $('wege').innerHTML = (D.email ? `<a class="knopf" href="mailto:${e(D.email)}">${e(D.email)}</a>` : '<span class="offen">E-Mail-Adresse folgt</span>')
    + (D.github ? link(D.github, 'GitHub-Profil') : '<span class="offen">GitHub-Profil folgt</span>');

  // Spiel im Kopfbereich
  const intro = an => { $('intro').hidden = !an; $('hud').hidden = an; };
  const spiel = abendlauf($('szene'), {
    punkte: n => $('punkte').textContent = n + (n === 1 ? ' Kristall' : ' Kristalle'),
    ende: n => { intro(true); $('intro').querySelector('p').textContent = `${n} ${n === 1 ? 'Kristall' : 'Kristalle'} gesammelt. Noch eine Runde, oder weiter zu den Projekten?`; $('los').textContent = 'Nochmal spielen'; $('los').focus({ preventScroll: true }); }
  });
  $('los').onclick = () => { $('los').blur(); intro(false); spiel.start(); };
  $('stopp').onclick = () => { spiel.stopp(); intro(true); };
  $('szene').onpointerdown = () => spiel.springen();
  addEventListener('keydown', ev => {
    if (!spiel.laeuft || dlg.open) return;
    if (['Space', 'ArrowUp', 'KeyW'].includes(ev.code) && ev.target.id !== 'stopp') { ev.preventDefault(); if (!ev.repeat) spiel.springen(); }
    if (ev.code === 'Escape') $('stopp').click();
  });
  const io = new IntersectionObserver(([x]) => { if (!x.isIntersecting && spiel.laeuft) $('stopp').click(); }); io.observe($('start'));

  addEventListener('hashchange', route); route();
}
