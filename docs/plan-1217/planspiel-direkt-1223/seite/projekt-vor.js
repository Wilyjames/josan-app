/* ---------- „Als Projekt vorbereiten“ (L6): von „Was wäre wenn?“ zum Formular „Neues Projekt“ ----------
   Die Seite schreibt nichts. Sie nennt der App Ort, Tage, Stunden und Team nach Funktion: nie den Namen einer Person, nie einen Preis.
   Die App prüft das Recht und öffnet „Projekte“, vorausgefüllt. Ein Projekt gibt es erst, wenn dort ein Mensch „Anlegen“ drückt.
   Vertrag: src/modules/planspielFassung/projekt/vertrag.js (josan-app). Ohne die Marke der App (Schalter aus) gibt es den Knopf nicht. */
const PROJEKTVOR = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-projekt-an', ABLAGE = 'josan-planspiel-projekt'; let L = null, uhr = 0;
  const imRahmen = () => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } }, rein = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const geht = () => { try { return /^https?:$/.test(location.protocol) && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  function botschaft(q, v) {
    const x = q[v] || q.A, s = WENNWELT.schichtVon(x, x.tage[0]);
    return { kanal: KANAL, v: 1, art: 'projekt', ruf: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), projekt: { ort: q.bn, von: x.tage[0], tage: x.tage.length, stundenJeTag: RECHNER.arbeitAb(s.von, s.bis, s.von) / 60, team: x.posten.map(p => ({ funktion: WW.fnN(p.funktion), anzahl: p.anzahl })) } };
  }
  const satz = () => (L ? ico('info') + rein(L.satz) : 'Öffnet „Neues Projekt“ in der App, vorausgefüllt. Angelegt wird erst mit „Anlegen“.');
  const zeigen = () => { document.querySelectorAll('[data-projektvor]').forEach(e => { if (!L || e.dataset.projektvor === L.fp) e.innerHTML = satz(); }); };
  const knopf = (q, v) => (geht() ? `<div class="paar eng">${kn('projektVor:' + q.id + ':' + v, 'Als Projekt vorbereiten', 'next', 'neben')}</div><p class="kleinp" role="status" data-projektvor="${q.id + v}">${L && L.fp === q.id + v ? satz() : (() => { const l = L; L = null; const t = satz(); L = l; return t; })()}</p>` : '');
  window.addEventListener('message', e => { const d = e.data; if (e.origin !== location.origin || e.source !== window.parent || !d || d.kanal !== KANAL || d.art !== 'stand' || !L || d.ruf !== L.ruf) return; clearTimeout(uhr); L.stand = String(d.stand); L.satz = String(d.satz || ''); if (L.stand === 'offen') PROT.neu({ art: 'ausfuehrung', titel: 'In der App: ' + rein(L.satz), wer: 'du' }); zeigen(); toast(rein(L.satz)); });
  ACT.projektVor = (n, id, v) => {
    const q = AN.wenn.find(x => x.id === id); if (!q || q.art !== 'neu' || !geht()) return; const m = botschaft(q, v);
    if (!imRahmen()) { try { sessionStorage.setItem(ABLAGE, JSON.stringify({ am: Date.now(), geste: m })); } catch (e) { return toast('Das Projekt konnte nicht an die App gegeben werden.'); } location.href = '/?ort=%2Fmein_zwilling'; return; }
    L = { ruf: m.ruf, fp: id + v, stand: 'fragt', satz: 'Die App wird gefragt …' }; clearTimeout(uhr); uhr = setTimeout(() => { if (L && L.ruf === m.ruf && L.stand === 'fragt') { L.stand = 'still'; L.satz = 'Die App antwortet nicht. Es ist nichts passiert.'; zeigen(); toast(L.satz); } }, 5000);
    parent.postMessage(m, location.origin); zeigen();
  };
  return { geht, knopf, botschaft, get letzte() { return L; } };
})();
