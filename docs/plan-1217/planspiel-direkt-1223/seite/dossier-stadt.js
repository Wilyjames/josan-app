/* JUMEAU-1 · 25.12.2026 · „Jetzt | Danach“ (DOSSIER-SMART-1225.md, V6 ; Schalter zwilling:dossier_1225)
   Dieselbe Stadt, eine Taste: „Jetzt“ zeigt die Orte, die sich ändern werden, wie sie heute sind. „Danach“ zeigt sie, wie sie mit dem gewählten Vorschlag wären.
   Die Karte bleibt genau stehen. Gerechnet wird hier nichts: Schichten, Personen und Fahrzeuge kommen aus dem Vorschlag selbst (opts, KOMB, zielSchritte). */
const DANACH = (() => {
  if (!DOS.an) return { an: false };
  let wahl = null, fuer = '';   /* wahl: 0 Jetzt, 1 Danach, null = wie die Ansicht es braucht */
  const L = x => (Array.isArray(x) ? x : []), hatWeg = o => !!(o && o.x && L(o.x.wahl).length);
  /** Der Vorschlag, von dem die Ansicht gerade spricht ; null: Hier ändert sich nichts auf der Karte */
  function weg() {
    if (S.live || S.bezug || S.tour || S.folgen || S.haus || S.einst || S.auto || S.modus === 1 || S.modus === 3) return null; let o = null;
    /* Was die Person im Dossier gewählt hat, gilt auch hier: der Vorschlag (A, B, C) und die Tage */
    const D = DOS.dossier(), vi = D && D.variante ? 'ABC'.indexOf(D.variante) : -1, T = DOS.tage(), nur = o => { if (!T || !hatWeg(o)) return o; const w = o.x.wahl.filter(s => T.has(KERN.tagVon(s.von))); return w.length === o.x.wahl.length ? o : w.length ? { ...o, std: null, teil: 1, x: { ...o.x, wahl: w } } : null; };
    const fall = () => { const l = opts(); return nur(l[vi >= 0 && l[vi] ? vi : S.opt] || l[0] || null); }, woche = () => { const l = KOMB(); return l[S.wert] || l[0] || null; };
    if (S.modus === 0) { if (!DOS.fall()) return null; const l = opts(); o = nur(l[vi >= 0 && l[vi] ? vi : AN.gewaehlt[S.fall] || Math.max(0, rat())] || l[0]); }
    else if (S.sim === 0) o = fall(); else if (S.sim === 1) { const q = zielSchritte(); o = q && q.n.length ? { x: { wahl: q.n } } : null; } else if (S.sim === 3) o = woche(); else if (S.sim === 5) o = hatWeg(fall()) ? fall() : woche();
    return hatWeg(o) ? o : null;
  }
  const stand = () => { const s = [S.modus, S.sim, S.fall, S.opt, S.wert, S.zi, (DOS.dossier() || {}).variante || ''].join('|'); if (s !== fuer) { fuer = s; wahl = null; } return wahl == null ? (S.modus === 2 ? 1 : 0) : wahl; };
  /** Was sich ändert: Baustellen mit ihren Schichten, Personen, Fahrzeuge. Jede Sache einmal. */
  function orte(o) {
    const b = new Map(), p = new Set(), f = new Set(); let ohneB = 0;
    for (const s of o.x.wahl) { if (s.b >= 0 && O['bs.' + s.b]) b.set('bs.' + s.b, (b.get('bs.' + s.b) || 0) + 1); else ohneB++; L(s.bes).forEach(q => { if (q.p >= 0) p.add(q.p); }); if (s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0) f.add(s.fz.f); }
    return { b, p: [...p], f: [...f], n: o.x.wahl.length, ohneB };
  }
  /** Sicher ist es erst, wenn nichts mehr zu bestätigen ist: bis dahin gelb, nie grün */
  const sicher = o => huerdeO(o) === 0 && L(o.x.wahl).every(s => L(s.bes).every(q => q.sicher));
  /* Der Satz neben der Taste. Stunden nennt er nur beim Fall ; bei Woche und Ziel stehen sie schon darüber. „besetzt“ sagt er nie: Ein Vorschlag kann eine Schicht auch nur zum Teil füllen. */
  const satz = (o, d) => { const q = orte(o), r = S.modus === 0 || S.sim === 0 ? RF() : null, of = r && r.gelesen && r.st && !o.teil ? r.st / 60 : null, t = []; if (of != null) t.push(d ? (o.anf && o.anf.wartet ? 'bis zu ' + std(o.std) + ' besetzt' /* eine Fahrzeit fehlt: mehr als „bis zu“ weiß niemand */ : of - o.std > .04 ? std(of - o.std) + ' offen' : 'nichts mehr offen') : std(of) + ' offen'); else if (!d) t.push(q.b.size ? zahl(q.b.size, 'Baustelle wartet', 'Baustellen warten') : zahl(q.n, 'Schicht wartet', 'Schichten warten'));
    if (d) { if (q.p.length) t.push(zahl(q.p.length, 'Person springt ein', 'Personen springen ein')); if (q.f.length) t.push(zahl(q.f.length, 'Fahrzeug wechselt', 'Fahrzeuge wechseln')); if (!sicher(o)) t.push('Zusage fehlt noch'); } const x = t.join(' · '); return x && x[0].toUpperCase() + x.slice(1); };
  { const alt = szene; szene = () => { const z = alt(); let o; try { o = weg(); } catch (e) { o = null; } if (!o) return z; const d = stand(), q = orte(o), c = d ? (sicher(o) ? C.mint : C.gelb) : C.rot, k = [...q.b.keys()], leute = q.p.map(i => 'ma.' + i).filter(x => O[x]), wagen = q.f.map(FZORT).filter(x => O[x]);
    const ringe = [...(z.ringe || []), ...k.map(x => [x, c, 62]), ...leute.map(x => [x, d ? c : C.soft, 14]), ...wagen.map(x => [x, d ? c : C.soft, 22])], w = !d ? (S.modus === 0 ? z.w : []) : S.modus === 2 ? z.w : wegeO(F().f, o).map(x => wegVon([x[0], x[1], x[2], 'lila', 'v', ['probe', 'Danach']]));
    return { ...z, ...(d && S.modus === 0 ? { c, k: String(z.k || '0').replace(/[!?]/, '') } : {}), w, ringe, hell: [...(z.hell || []), ...k], wandel: d ? 'danach' : 'jetzt', wc: c }; }; }
  const E = document.createElement('div'); E.id = 'wandel'; E.hidden = true; E.innerHTML = '<div role="group" aria-label="Die Stadt jetzt oder danach"><button type="button" data-do="wandel:0">Jetzt</button><button type="button" data-do="wandel:1">Danach</button></div><p aria-live="polite"></p>'; $('werte').after(E);
  const K = [...E.querySelectorAll('button')], P = E.querySelector('p');
  function zeigen() { let o; try { o = weg(); } catch (e) { o = null; } if (E.hidden !== !o) E.hidden = !o; if (!o) return; const d = stand(); K.forEach((k, i) => k.setAttribute('aria-pressed', i === d ? 'true' : 'false')); const t = satz(o, d); if (P.textContent !== t) P.textContent = t; E.dataset.d = d; }
  { const alt = werte; werte = (...a) => { const r = alt(...a); zeigen(); return r; }; } { const alt = tafelR; tafelR = (...a) => { const r = alt(...a); zeigen(); return r; }; }
  /* Nur die Karte ändert sich: Zoom, Ausschnitt und Tafel bleiben */
  ACT.wandel = n => { stand(); wahl = n ? 1 : 0; S.ph = 0; zeigen(); boden(); akteure(); lage(); wecken(); };
  R.hoerer.push(zeigen); zeigen();
  return { an: true, weg, stand, orte, zeigen };
})();
window.DANACH = DANACH;
