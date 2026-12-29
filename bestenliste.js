// Bestenliste für das Druiden-Spiel: drei Buchstaben und die Zahl der Kristalle.
// Ohne Adresse (INHALT.bestenliste leer) liegt sie nur im Browser des Besuchers.
// Mit der Adresse einer Firebase Realtime Database teilen sich alle Besucher eine Liste.
function bestenliste(adresse) {
  const PLAETZE = 10, KEY = 'druiden-bestenliste';
  const GESPERRT = ['NSU', 'KKK', 'FCK', 'FUK', 'FUC', 'SEX', 'ASS', 'NSD', 'NIG', 'KZZ', 'FAG', 'CUM'];
  const gueltig = x => x && /^[A-Z]{3}$/.test(x.name) && Number.isInteger(x.punkte) && x.punkte > 0;
  const ordnen = l => l.filter(gueltig).sort((a, b) => b.punkte - a.punkte || (a.zeit || 0) - (b.zeit || 0)).slice(0, PLAETZE);
  const lokal = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? ordnen(l) : []; } catch { return []; } };
  const url = adresse && adresse.replace(/\/+$/, '') + '/liste.json';
  const holen = async (u, o) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  return {
    gemeinsam: !!url,
    pruefen: name => !/^[A-Z]{3}$/.test(name) ? 'Bitte genau drei Buchstaben von A bis Z.' : GESPERRT.includes(name) ? 'Diese Buchstaben gehen leider nicht. Nimm bitte andere.' : '',
    async laden() { return url ? ordnen(Object.values(await holen(`${url}?orderBy="punkte"&limitToLast=${PLAETZE}`) || {})) : lokal(); },
    reicht: (liste, punkte) => punkte > 0 && (liste.length < PLAETZE || punkte > liste[PLAETZE - 1].punkte),
    async eintragen(name, punkte) {
      if (url) { await holen(url, { method: 'POST', body: JSON.stringify({ name, punkte, zeit: { '.sv': 'timestamp' } }) }); return; }
      localStorage.setItem(KEY, JSON.stringify(ordnen([...lokal(), { name, punkte, zeit: Date.now() }])));
    }
  };
}
