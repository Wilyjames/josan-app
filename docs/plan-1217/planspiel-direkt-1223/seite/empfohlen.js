/* ---------- EMPFOHLEN (R.2): der beste Wert ist schon ausgefüllt, ein Knopf genügt (C2-SIM-FREI, 23.12.2026) ----------
   Quelle: der Wert, den die App selbst empfiehlt, mit ihrem Grund (Einstellung im Haus, Feld 13) ; dazu die Werte, die in der App fehlen und für die sie einen Vorschlag hat (ZUSATZ.einst.fehlt).
   Hier wird kein eigener bester Wert erfunden. Hat die App keinen, steht das da. Eingetragen wird erst mit dem Knopf ; vorher zählt nichts davon in einer Probe. */
const EMPFOHLEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), roh = t => String(t || '').replace(/&lt;/g, '<').replace(/&amp;/g, '&'), esc = t => roh(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  /** → [{ i: Zeile im Haus oder -1, id, n, jetzt, neu, wert, warum, gilt, tief }] */
  function von(haus) {
    const l = EIN(haus).l, h = EINK(haus), r = l.map((q, i) => (q[13] ? { i, n: q[0], jetzt: q[5], neu: q[13].text, wert: q[13].wert, warum: q[13].warum, gilt: q[13].wert === q[4], tief: !q[14] || einTief(q) } : null)).filter(Boolean);
    const namen = new Set(l.map(q => roh(q[0]))); if (EINST.da) for (const f of L(EINST.Z.fehlt)) { const z = EINST.rid(f[0]); if (z && z[18] === h && !namen.has(roh(z[3]))) r.push({ i: -1, id: f[0], n: z[3], jetzt: 'In der App steht kein Wert', neu: f[3], wert: f[2], warum: f[4], gilt: false, tief: !z[15] || (EINST.zuTief(z) && !RECHTP.tief()) }); }
    return r;
  }
  function karte(haus) {
    if (UNGELESEN.has('einstellen')) return ''; const l = von(haus), e = S.ein[haus] || {}, neu = l.filter(x => !x.gilt), geht = neu.filter(x => !x.tief), drin = x => (x.i < 0 ? EINST.P.w[x.id] === x.wert : e[x.i] === x.wert);
    if (!l.length) return EIN(haus).l.length ? teil('<p class="kleinp" data-emp="0">Für diese Werte hat die App keinen besseren Vorschlag. Es gilt, was unten steht.</p>', 'eng') : '';
    return teil(`<h3>Empfohlen</h3>` + l.map(x => `<div class="wahl${x.gilt ? '' : ' an'}" data-emp="${x.gilt ? 'gilt' : 'neu'}"><strong>${esc(x.n)}</strong><p>${x.gilt ? `<b>${esc(x.neu)}</b> gilt schon.` : `Heute: ${esc(x.jetzt)}. Empfohlen: <b>${esc(x.neu)}</b>${drin(x) ? ', eingetragen' : ''}`}</p><p class="kleinp">${esc(x.gilt ? roh(x.warum).replace(/\s*Mit „Übernehmen“ gilt er als dein Ziel\.?/, '') : x.warum)}</p></div>`).join('')
      + (geht.length && !NURLESEN.einstellen() ? `<div class="paar eng">${kn('empNimm', geht.length === 1 ? 'Empfohlenen Wert übernehmen' : `${geht.length} empfohlene Werte übernehmen`, 'check')}</div>` : neu.length ? (NURLESEN.einstellen() ? NURLESEN.hinweis : `<p class="kleinp">${RECHTP.TIEFSATZ} stellt diesen Wert ein.</p>`) : ''), 'eng');
  }
  ACT.empNimm = () => { if (NURLESEN.einstellen()) return toast(NURLESEN.satz); const h = S.einst, l = von(h).filter(x => !x.gilt && !x.tief); if (!l.length) return; const e = S.ein[h] || (S.ein[h] = {}); l.forEach(x => { if (x.i < 0) EINST.P.w[x.id] = x.wert; else e[x.i] = x.wert; }); tafelR(); act(l.some(x => x.i >= 0) ? 'einstJa' : 'eFertigFrage'); };
  ACT.eFertigFrage = () => (ACT.eJa ? ACT.eJa() : null);
  return { von, karte };
})();
