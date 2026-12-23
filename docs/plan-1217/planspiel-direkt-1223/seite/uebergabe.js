/* ---------- Übergabe (K5, direkt): Handelt jemand, liegt der Fall beim nächsten Profil. Die Tafel sagt es sofort, und die Mappe geht EINMAL vom einen Haus zum anderen. ----------
   UEBERGABE.nimm({ um, f: { fallId: { profil, fuer } }, h: [{ id, art, von, nach, titel, fall }] }), aus direkt/dranSeite.js der App.
   Während einer Probe ändert sich nichts: Der neue Stand wartet, bis sie zu Ende ist. Kamera, Fall und Haus bleiben, wie sie sind. */
const UEBERGABE = (() => {
  const code = p => PKEY[p] || '', nameVon = p => PN[code(p)] || '', GRUND = new Map(FALL.map(f => [f.id, f.p])), DAUER = 4400, HOECHST = 3;
  let letzt = '', wartet = null, geht = [], bild = 0;
  const probe = () => S.modus === 2 || AN.zahl() > 0 || $('fenster').open;   // auch ein offenes Fenster (Frage, Ja) wechselt nicht unter den Fingern
  const sieht = h => S.profil === 'gf' || code(h.von) === S.profil || code(h.nach) === S.profil || !!(h.fall && faelle().some(f => f.id === h.fall));
  const satz = h => (h.art === 'vertretung' ? `${nameVon(h.nach)} übernimmt für ${nameVon(h.von)}` : h.art === 'zurueck' ? `${nameVon(h.nach)} ist zurück und übernimmt wieder` : `Jetzt dran: ${nameVon(h.nach)}, vorher ${nameVon(h.von)}`);
  function ende() { cancelAnimationFrame(bild); bild = 0; geht.forEach(w => w.g.remove()); geht = []; }
  function takt(jetzt) {
    geht = geht.filter(w => { const u = (jetzt - w.t0) / DAUER; if (u >= 1.2) { w.g.remove(); return false; } const [x, y] = Wege.bei(w.r, GAENGE.blatt(Math.max(0, Math.min(1, u)))); w.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${w.sz.toFixed(3)})`); w.g.setAttribute('opacity', u < 0 ? 0 : u > 1 ? ((1.2 - u) / .2).toFixed(2) : 1); return true; });
    bild = geht.length ? requestAnimationFrame(takt) : 0;
  }
  /* Läuft gerade etwas anderes (Rundgang, Wiedergabe, Bezugsminute) oder ist Bewegung aus: nur die Tafel, keine Figur */
  function gehen(l) {
    if (S.ruhig || S.bezug || S.tour || S.live || S.haus || document.hidden) return; const paar = new Map(); l.forEach(h => paar.set(h.von + '>' + h.nach, h)); const w = [...paar.values()].filter(h => O[oid(code(h.von))] && O[oid(code(h.nach))] && oid(code(h.von)) !== oid(code(h.nach))).slice(0, HOECHST); if (!w.length) return;
    ende(); const e = $('akteure').parentNode, t = performance.now(), sz = Math.min(1.8, Math.max(1.05, .5 / S.scale));
    geht = w.map((h, i) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.uebergabe = code(h.von) + '>' + code(h.nach); g.setAttribute('opacity', 0); g.innerHTML = Figur('mappe', C.mint); e.appendChild(g); return { g, sz, t0: t + i * 500, r: Wege.route(ort(code(h.von)), ort(code(h.nach))) }; }); bild = requestAnimationFrame(takt);
  }
  function setzen(D) {
    let neu = 0;
    FALL.forEach(f => { const q = D.f && D.f[f.id], c = q && code(q.profil); if (!c || !PN[c]) return; const w = PN[c] + (q.fuer && nameVon(q.fuer) ? ' (für ' + nameVon(q.fuer) + ')' : ''), l = GRUND.get(f.id).split(' '); if (f.werc !== c || f.wer !== w) neu++; f.wer = w; f.werc = c; f.f.wer = c; f.p = (l.includes(c) ? l : [...l, c]).join(' '); });
    const h = (D.h || []).filter(x => x.von && x.nach && x.von !== x.nach && nameVon(x.von) && nameVon(x.nach) && sieht(x)); if (neu) malen({ innen: false }); if (!h.length) return neu;
    gehen(h); const x = h[h.length - 1]; toast(h.length === 1 ? `${x.titel ? x.titel + '. ' : ''}${satz(x)}.` : `${h.length} Aufgaben sind weitergegangen. Zuletzt: ${satz(x)}.`, x.fall && S.fall !== x.fall ? ['fallId:' + x.fall, 'Ansehen'] : null); return neu;
  }
  function nimm(D) {
    if (!D || !D.um || D.um <= letzt) return 0; letzt = D.um;
    if (probe()) { const erst = !wartet, h = [...(wartet ? wartet.h : []), ...(D.h || [])]; wartet = { ...D, f: { ...(wartet ? wartet.f : {}), ...(D.f || {}) }, h }; if (erst && h.some(sieht)) toast('Neue Daten sind da. Hier ändert sich nichts, bis du fertig bist. Dann siehst du, wer jetzt dran ist.'); return 0; }
    return setzen(D);
  }
  /* mehrere Übergaben desselben Vorgangs während der Probe: gezeigt wird nur Anfang und Ende */
  const kurz = l => { const m = new Map(); l.forEach(h => { const a = m.get(h.id); m.set(h.id, a ? { ...h, von: a.von } : h); }); return [...m.values()].filter(h => h.von !== h.nach); };
  const nachholen = () => { if (wartet && !probe()) { const D = { ...wartet, h: kurz(wartet.h) }; wartet = null; setTimeout(() => setzen(D), 0); } };
  let ich = S.profil; SIGX.push(() => { if (ich !== S.profil) { ich = S.profil; ende(); } nachholen(); return ''; }); $('fenster').addEventListener('close', nachholen);
  return { nimm, wartet: () => !!wartet, unterwegs: () => geht.length };
})(); window.UEBERGABE = UEBERGABE;
