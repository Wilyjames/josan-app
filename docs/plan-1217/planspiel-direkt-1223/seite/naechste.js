/* ---------- NÄCHSTE WOCHE: „Durchspielen“ an einer Schicht der nächsten Woche (S2-HANDELN, 23.12.2026) ----------
   Die App liefert die Woche danach als eigene Welt: ZUSATZ.kern.naechste = { montag, sonntag, schichten, kern, grund } ; kern hat dieselbe Form wie ZUSATZ.kern, sein „heute“ ist ihr Montag.
   Sie bekommt einen eigenen Rechner im Hintergrund, erst wenn jemand sie wählt. Der Rechner dieser Woche (R), ihre Antworten und ihre Annahmen bleiben, wie sie sind.
   Ihre kurzen Kennungen (p…, f…) sind nicht die dieser Woche: Wer Personen oder Fahrzeuge sucht, geht über kern().p und kern().f.
   Ohne Welt steht der Satz der App da, wie er kommt: „noch kein Plan“ und „nicht gelesen“ sind zweierlei. */
const NAECHSTE = (() => {
  const L = x => (Array.isArray(x) ? x : []), N = () => (ZUSATZ.kern && ZUSATZ.kern.naechste) || null, de = t => t.slice(8, 10) + '.' + t.slice(5, 7) + '.' + t.slice(0, 4);
  let gewaehlt = 0, DAT = null, aus = null, W = null, versucht = 0, stand = 0, nr = 0; const cache = new Map(), wartet = new Map();
  const an = () => !!(gewaehlt && N()), da = () => !!(an() && N().kern);
  /* Dieselben Vorlieben wie diese Woche (vorlieben.js), mit den Kennungen der nächsten */
  const vorl = n => L(((ZUSATZ.kern || {}).welt || {}).vorlieben).flatMap(q => { const wagen = q.art === 'fahrzeug', i = L(ZUSATZ.kern[wagen ? 'f' : 'p'])[+String(q.ressourceId).slice(1)], j = i == null || i < 0 ? -1 : L(n[wagen ? 'f' : 'p']).indexOf(i); return j < 0 ? [] : [{ ...q, ressourceId: wagen ? 'f' + String(j).padStart(2, '0') : 'p' + String(j).padStart(3, '0') }]; });
  function dat() {
    const n = N().kern, v = (ZUSATZ.kern.welt || {}).vorlieben; if (DAT && aus[0] === n && aus[1] === v) return DAT;
    const l = vorl(n); aus = [n, v]; DAT = { kern: l.length ? { ...n, welt: { ...n.welt, vorlieben: l } } : n, ma: MA.map(m => m.n), bs: BS.map(b => b.n) }; cache.clear(); wartet.clear(); stand++; if (W) W.postMessage({ los: DAT, s: stand }); return DAT;
  }
  const kern = () => (da() ? dat().kern : ZUSATZ.kern);
  const fertig = (k, r) => { if (!wartet.has(k)) return; wartet.delete(k); cache.set(k, r); R.melde(); };
  /* Ohne Hintergrund rechnet die Seite vorn: kurz mit der nächsten Woche, danach steht der Rechner wieder auf dieser */
  function vorn(k) { const s = stand; setTimeout(() => { const q = s === stand && wartet.get(k); if (!q) return; let r; try { RECHNER.los(DAT); r = RECHNER.frage(q.f, q.an); } catch (x) { r = { gelesen: false, grund: 'Die Rechnung ist abgebrochen: ' + String((x && x.message) || x).slice(0, 160) }; } finally { RECHNER.los({ kern: ZUSATZ.kern, ma: MA.map(m => m.n), bs: BS.map(b => b.n) }); } fertig(k, r); }, 30); }
  function rechner() {
    if (versucht) return; versucht = 1; const ohne = () => { if (W) W.terminate(); W = null; [...wartet.keys()].forEach(vorn); };
    try { const q = document.getElementById('kq');   /* in der App ist der Rechenkern eine Datei (src), im Entwurf steht er im Blatt */
      W = new Worker(q.src || URL.createObjectURL(new Blob([q.textContent], { type: 'text/javascript' }))); W.onmessage = e => { const d = e.data; if (d.k && d.s === stand && d.r) fertig(d.k, d.r); }; W.onerror = e => { if (e && e.preventDefault) e.preventDefault(); ohne(); }; W.postMessage({ los: DAT, s: stand }); } catch (x) { W = null; }
  }
  /** Wie R.hole: die Antwort, oder null, solange gerechnet wird. */
  function hole(f, ann, halten) {
    if (!da()) return R.hole(f, ann, halten); dat(); rechner(); const k = RECHNER.schluessel(f, ann); if (cache.has(k)) return cache.get(k);
    if (!wartet.has(k)) { wartet.set(k, { f, an: ann }); if (W) W.postMessage({ k, f, an: ann, nr: ++nr, halten: 1, s: stand }); else vorn(k); } return null;
  }
  const lese = a => WW.lese(a, da() ? hole : null), ohne = () => lese(R.AN0);
  /** Der Zeitraum der gewählten Woche, wie RECHNER.stand() */
  const zeit = () => (an() ? { montag: N().montag, sonntag: N().sonntag } : RECHNER.stand());
  const wahl = () => (!N() ? '' : `<div class="chips spwas spwo" role="group" aria-label="Welche Woche?"><button class="${an() ? '' : 'an'}" data-do="nwo:0" aria-pressed="${!an()}">Diese Woche</button><button class="${an() ? 'an' : ''}" data-do="nwo:1" aria-pressed="${an()}">Nächste Woche</button></div>${an() ? `<p class="kleinp" data-nwo-zeit>${de(N().montag)} bis ${de(N().sonntag)}${da() ? ', ' + zahl(N().schichten, 'Schicht', 'Schichten') : ''}</p>` : ''}`);
  Object.assign(ACT, { nwo: n => { if (!!+n === !!gewaehlt) return; gewaehlt = +n; SPIEL.neueWoche(); tafelR(); const e = document.querySelector(`[data-do="nwo:${gewaehlt}"]`); if (e) e.focus({ preventScroll: true }); } });
  return { an, da, kern, hole, lese, ohne, zeit, wahl, grund: () => (an() && !da() ? N().grund || 'Die nächste Woche ist nicht gelesen.' : ''), diese: () => { gewaehlt = 0; }, get laeuft() { return wartet.size; }, get imHintergrund() { return !!W; } };
})();
