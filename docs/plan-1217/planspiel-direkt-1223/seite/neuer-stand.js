/* ---------- „Was ist neu seit 09:18?“ : bevor ein neuer Stand deine Simulation ablöst ----------
   Durchsicht 05, Seite 4: Während einer Simulation bleibt die Lesung stehen. Bevor sie ersetzt wird, steht hier, wer und was nicht mehr frei ist
   (zuerst das, was die Simulation braucht), und wie sich Stunden und Mehrkosten ändern. Dann entscheidet der Mensch.
   So geht es: Die Bühne baut den neuen Stand unsichtbar auf (PSBUEHNE.vorbereiten). Die alte Seite gibt ihre Simulation in NAMEN mit (bild), die neue Seite
   stellt sich dieselbe Frage mit denselben Annahmen (gegen) und antwortet. An ihrem eigenen Zustand ändert sie dabei nichts.
   Alles kommt aus dem Rechenkern (R) und den gelesenen Daten. Was nicht zu rechnen ist, heißt „nicht berechnet“, nie 0.
   Ist im neuen Stand etwas nicht gelesen, steht genau das da: Eine leere Liste beweist nicht, dass jemand oder etwas weg ist.
   Haken: NEUERSTAND.an({ raus, rein, kurz, stand, neues, folgen, fehlt }) aus teile/e1-direkt.js · ACT.dneu öffnet, ACT.dnimm übernimmt, ACT.dlass bleibt. */
const NEUERSTAND = (() => {
  let H = null, V = null; const L = x => (Array.isArray(x) ? x : []), RUHE = 660, SONST = 6, FRIST = 45000;
  const Z = () => ZUSATZ.kern || {}, W = () => Z().welt || {}, liste = (o, k) => L(o && o[k]), nr = (a, i, n) => a + String(i).padStart(n, '0'), uhr = t => KERN.berlinTeile(t).uhr, schnitt = (a, b) => a.von < b.bis && b.von < a.bis;
  /* ---------- Namen statt Nummern: Nummern wechseln von Lesung zu Lesung ---------- */
  const pName = id => { const i = L(Z().p)[+String(id).slice(1)]; return i == null ? null : H.raus('ma', i); }, pId = k => { const i = H.rein('ma', k), r = i < 0 ? -1 : L(Z().p).indexOf(i); return r < 0 ? null : nr('p', r, 3); };
  const wagen = () => liste(W().fahrzeug, 'fahrzeuge'), kz = q => (q && q.eigenschaften && q.eigenschaften.kennzeichen) || null, fzKz = o => { const r = L(Z().f).indexOf(o); return r < 0 ? null : kz(wagen().find(q => q.id === nr('f', r, 2))); }, fzO = k => { const q = wagen().find(q => kz(q) === k), o = q ? L(Z().f)[+String(q.id).slice(1)] : null; return o == null ? -1 : o; };
  const sName = id => { const e = liste(W(), 'engagements').find(q => q.engagementId === id); return e ? [e.baustelle, e.segment.von, e.segment.bis].join('|') : null; }, einsatz = k => liste(W(), 'engagements').find(q => [q.baustelle, q.segment.von, q.segment.bis].join('|') === k), sId = k => { const e = einsatz(k); return e ? e.engagementId : null; };
  const voll = e => { const soll = L(e.posten).reduce((n, p) => n + (Number(p.anzahl) || 0), 0); return soll > 0 && new Set(liste(W().personal, 'zuteilungen').filter(z => z.engagementId === e.engagementId).map(z => z.ressourceId)).size >= soll; };
  const amTag = s => liste(W(), 'engagements').filter(q => q.baustelle === s.ort && KERN.tagVon(q.segment.von) === KERN.tagVon(s.von)), zeitK = q => q.segment.von + '|' + q.segment.bis;
  /* gelesen und leer ist etwas anderes als nicht gelesen */
  const kennt = { person: () => !Z().ohne && liste(W().personal, 'ressourcen').length > 0, fahrzeug: () => !Z().ohne && wagen().length > 0, schicht: () => !Z().ohne && liste(W(), 'engagements').length > 0 }, namenT = l => (l.length > 4 ? l.slice(0, 3).join(', ') + ' und ' + (l.length - 3) + ' weitere' : und(l));
  const alle = l => (l.every(q => q != null && q !== -1) ? l : null);
  const frageN = f => (!f ? null : f.art === 'bau' ? { art: 'bau', s: L(f.ids).map(sName), ...(f.zid != null ? { zid: f.zid } : {}) } : f.art === 'punkt' ? { art: 'punkt', wie: f.wie, k: f.wie === 'fahrzeug' ? fzKz(f.i) : H.raus('ma', f.i) } : { ...f });
  const frageR = f => { if (f.art === 'bau') { const ids = alle(L(f.s).map(sId)); return ids ? { art: 'bau', ids: ids.sort(), ...(f.zid != null ? { zid: f.zid } : {}) } : null; } if (f.art === 'punkt') { const i = f.wie === 'fahrzeug' ? fzO(f.k) : H.rein('ma', f.k); return i < 0 ? null : { art: 'punkt', wie: f.wie, i }; } return f; };
  /* ---------- Ein Vorschlag, wie ihn beide Seiten verstehen ---------- */
  const geld = x => { try { const k = KOSTEN.von(x); return { eur: k.eur, unvoll: !!k.unvoll, gesch: !!k.gesch, leer: !k.fahrten && !k.wechsel && !k.naechte, fehlt: L(k.fehlt) }; } catch (e) { return null; } };   // ohne Rechnung kein Betrag
  /* Die Stunden wie auf der Karte: was der Vorschlag rettet, ohne die Zeit, die die Anfahrt kostet (anfahrt.js) ; bis = für eine Schicht fehlt die Fahrzeit. summe: Das Ziel und der Plan der Woche zählen ihre Schichten. */
  const summe = f => f.art === 'ziel' || f.art === 'woche', rettet = (x, f) => { const A = ANFAHRT.plan(x); return { ger: Math.max(0, (summe(f) ? A.voll : x.ger) - A.verl), bis: A.wartet > 0 }; };
  const vorschlag = (x, f, titel) => ({ titel: titel || '', ...rettet(x, f), geld: geld(x), s: L(x.wahl).map(s => ({ ort: s.bn, von: s.von, bis: s.bis, p: s.bes.filter(q => q.p >= 0).map(q => [H.raus('ma', q.p), q.fn]), f: s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0 ? fzKz(s.fz.f) : null })) });
  const abdruck = v => v.s.map(s => [s.ort, s.von, s.bis, s.p.map(q => q[0]).sort().join('+'), s.f || ''].join('|')).sort().join(';');
  /* ---------- Warum ist jemand nicht frei? Dieselben Regeln und Worte wie im Rechenkern (v2/personal/motor.js) ---------- */
  const punkt = (l, t) => L(l).some(q => q.von <= t && t < q.bis), tage = l => { const t = [...new Set(l.map(tagT))]; return t.length > 2 ? t[0] + ' und ' + (t.length - 1) + ' weiteren Tagen' : und(t); };
  function nichtFreiP(k, S) {
    const id = pId(k), r = id && liste(W().personal, 'ressourcen').find(q => q.id === id); if (!r) return [['weg', 'steht nicht mehr im Wochenplan']]; const e = r.eigenschaften || {}, aus = [], EN = new Map(liste(W(), 'engagements').map(q => [q.engagementId, q]));
    const ab = S.filter(s => punkt(e.sperren, s.von)).map(s => s.von), nein = S.filter(s => !punkt(e.sperren, s.von) && punkt(e.nein, s.von)).map(s => s.von);
    if (ab.length) aus.push(['ab', 'abwesend am ' + tage(ab)]); if (nein.length) aus.push(['nein', 'hat für ' + tage(nein) + ' „nein“ erklärt']);
    for (const z of liste(W().personal, 'zuteilungen')) { if (z.ressourceId !== id) continue; const q = EN.get(z.engagementId), ort = q ? q.baustelle : 'andere Schicht', s = S.find(s => schnitt({ von: s.von - RUHE, bis: s.bis + RUHE }, z.segment)); if (!s) continue; const wo = `${ort}, ${tagT(z.segment.von)}, ${uhr(z.segment.von)}–${uhr(z.segment.bis)} Uhr`, eng = schnitt(s, z.segment);
      aus.push(eng && ort === s.ort ? ['da|' + wo, 'dort schon eingeteilt: ' + wo, 1] : ['ein|' + wo, eng ? 'jetzt eingeteilt: ' + wo : 'weniger als 11 Std. Ruhe zur Schicht ' + wo]); }
    for (const fn of new Set(S.map(s => s.fn).filter(Boolean))) { const c = Object.keys(e.funktionen || {}).find(c => KERN.funktionName(c) === fn), q = c ? e.funktionen[c] : null; if (!e.funktionen) continue; const M = S.filter(s => s.fn === fn), zu = M.some(s => L(q && q.gesperrt).some(g => schnitt(g, s))), ohne = !q || M.some(s => ![...L(q.gueltig), ...L(q.offen)].some(g => schnitt(g, s)));
      if (zu) aus.push(['akte|' + fn, `laut Personalakte nicht einsetzbar als ${klarF(fn)}`]); else if (ohne) aus.push(['quali|' + fn, `darf dann nicht als ${klarF(fn)} arbeiten`]); }
    return aus;
  }
  const FZW = { werkstatt: 'in der Werkstatt', stillgelegt: 'stillgelegt' };
  function nichtFreiF(k, S) {
    const q = wagen().find(q => kz(q) === k); if (!q) return [['weg', 'steht nicht mehr im Fuhrpark']]; const e = q.eigenschaften, aus = [], v = L(q.verfuegbar);
    if (e.sperre) aus.push(['sperre', String(e.sperre).split(' — ')[0]]); else if (FZW[e.status]) aus.push(['stand|' + e.status, FZW[e.status]]); else if (v.length && S.some(s => !v.some(g => g.von <= s.von && g.bis >= s.bis))) aus.push(['zeit', 'dann nicht verfügbar']);
    for (const z of liste(W().fahrzeug, 'belegt')) if (z.ressourceId === q.id && (!S.length || S.some(s => !z.segment || schnitt(s, z.segment)))) { const n = z.personId ? pName(z.personId) : null; aus.push(['bei|' + (n || ''), n ? 'jetzt bei ' + n : 'jetzt vergeben']); }
    return aus;
  }
  /* wer die Vorschläge der Simulation trägt: Person → ihre Schichten, Fahrzeug → seine Schichten */
  const braucht = T => { const P = new Map(), F = new Map(), zu = (m, k, s) => { if (k) m.set(k, [...(m.get(k) || []), s]); }; for (const t of T) for (const s of t.alt.s) { s.p.forEach(([k, fn]) => zu(P, k, { von: s.von, bis: s.bis, ort: s.ort, fn })); if (s.f) zu(F, s.f, { von: s.von, bis: s.bis, ort: s.ort }); } return { P: [...P], F: [...F] }; };
  /* die Schichten der Vorschläge, wie sie jetzt im Wochenplan stehen ; tag: alle Zeiten dieser Baustelle an dem Tag (verlegt ist eine Schicht nur, wenn dort eine Zeit steht, die es vorher nicht gab) */
  const schichtenJetzt = T => { const da = new Map(); for (const t of T) for (const s of t.alt.s) { const k = [s.ort, s.von, s.bis].join('|'), e = da.has(k) ? null : einsatz(k); if (e) da.set(k, { ort: s.ort, von: s.von, bis: s.bis, voll: voll(e), tag: amTag(s).map(zeitK) }); } return [...da.values()]; };
  /* alle anderen: was jede Lesung ab jetzt über sie weiß (für „außerdem nicht mehr frei“) */
  function belegung() {
    const EN = new Map(liste(W(), 'engagements').map(q => [q.engagementId, q])), j = Z().jetzt || 0, P = {}, F = {}, zu = (o, k, c, t) => { if (k) (o[k] = o[k] || []).push([c, t]); };
    for (const z of liste(W().personal, 'zuteilungen')) { const q = EN.get(z.engagementId); if (q && z.segment.bis > j) zu(P, pName(z.ressourceId), 'ein|' + q.baustelle + '|' + KERN.tagVon(z.segment.von), `jetzt eingeteilt: ${q.baustelle}, ${tagT(z.segment.von)}, ${uhr(z.segment.von)}–${uhr(z.segment.bis)} Uhr`); }
    for (const r of liste(W().personal, 'ressourcen')) for (const g of L((r.eigenschaften || {}).sperren)) if (g.bis > j) zu(P, pName(r.id), 'ab|' + KERN.tagVon(g.von), 'abwesend am ' + tagT(g.von));
    for (const q of wagen()) for (const [c, t] of nichtFreiF(kz(q), [])) if (c !== 'zeit') zu(F, kz(q), c, t);
    return { P, F };
  }
  /* ---------- Die alte Seite: was die Simulation gerade zeigt. null: Sie rechnet noch ---------- */
  const nachNamen = o => Object.entries(o || {}).map(([k, v]) => { const [m, b] = k.split('|'); return [H.raus('ma', m), H.raus('bs', b), v]; });
  function bild() {
    const T = [], da = new Set(); let wartet = 0;
    const dazu = (titel, f, x) => { if (!x || x.statisch || !L(x.wahl).length) return; const t = { titel, f: frageN(f), alt: vorschlag(x, f) }, k = abdruck(t.alt); if (da.has(k)) return; da.add(k); T.push(t); };
    AN.genommen.forEach(g => { if (g.e && g.o && !g.verfallen) dazu('Übernommen: ' + g.titel, g.e.f, g.o.x); });
    const fall = () => { if (!hatFall() || !GERECHNET(S.fall)) return; const l = opts(); if (!RF()) wartet = 1; const i = l[S.opt] ? S.opt : 0; if (l[i]) dazu(VORS(i) + ': ' + l[i].n, { art: 'fall', id: S.fall }, l[i].x); };
    if (S.modus === 2 && S.sim === 1) { const q = zielSchritte(); if (!q) wartet = 1; else dazu('Vom Ziel her: ' + MZ().t.replace(/[„“]/g, ''), { art: 'ziel', zid: q.z.zid, zh: S.zh, zd: S.zd, zk: S.zk }, { wahl: q.n, ger: q.k.min }); }
    else if (S.modus === 2 && (S.sim === 2 || S.sim === 3)) { const k = KOMB(); if (!R.woche()) wartet = 1; const o = k[S.sim === 3 ? S.wert : 0] || k[0]; if (o) dazu('Der beste Plan der Woche: ' + o.n, { art: 'woche' }, o.x); }
    else if (S.modus === 2 && S.sim === 4) { const h = R.halt(), p = h && h.gelesen && !S.art4 ? h.p[S.schock] || h.p[0] : null; if (!h) wartet = 1; if (p && p.i >= 0) { const f = { art: 'punkt', wie: p.art, i: p.i }, r = R.hole(f); if (!r) wartet = 1; else if (r.gelesen && r.opt[0]) dazu(`Was hält es aus? ${p.art === 'fahrzeug' ? FZN(p.i) : NM(p.i)} fällt aus`, f, r.opt[0]); } }
    else if (S.modus === 2 || AN.zahl()) fall();
    if (wartet) return null; const a = AN.s(), g = AN.geld, N = braucht(T);
    return { T, fall: hatFall() ? { id: S.fall, n: F().karte[0] } : null, an: { ab: a.ab.map(i => H.raus('ma', i)), aus: a.aus.map(i => H.raus('ma', i)), fz: a.fz.map(fzKz), wenn: WW.raus((k, i) => (k === 'ma' ? H.raus('ma', i) : fzKz(i))) }, geld: { bett: g.bett, wechsel: g.wechsel == null ? null : g.wechsel, km: nachNamen(g.km), min: nachNamen(g.min), kmh: AN.kmh, regel: AN.kmh === TEMPO(), ohnePreis: AN.ohnePreis },
      P: N.P.map(([k, s]) => [k, s, nichtFreiP(k, s).map(q => q[0])]), F: N.F.map(([k, s]) => [k, s, nichtFreiF(k, s).map(q => q[0])]), S: schichtenJetzt(T), rest: belegung(), ng: H.fehlt(), ohne: !!Z().ohne };
  }
  /* ---------- Die neue Seite: dieselbe Frage, dieselben Annahmen. fertig(e) kommt einmal ---------- */
  function mitGeld(g, tu) { const war = [AN.geld, AN.kmh, AN.ohnePreis], paare = l => { const o = {}; L(l).forEach(([m, b, v]) => { const i = H.rein('ma', m), j = H.rein('bs', b); if (i >= 0 && j >= 0) o[i + '|' + j] = v; }); return o; }; AN.geld = { ...AN.geld, bett: g.bett, wechsel: g.wechsel, km: paare(g.km), min: paare(g.min) }; if (!g.regel) AN.kmh = g.kmh; AN.ohnePreis = g.ohnePreis; try { return tu(); } finally { [AN.geld, AN.kmh, AN.ohnePreis] = war; } }
  /* Eigene Rechnung im Hintergrund: Die neue Seite stellt sich beim Aufbau selbst ein Dutzend Fragen, diese hier soll nicht dahinter warten. Erlaubt der Browser das nicht, rechnet R wie sonst. */
  function eigen(da) {
    const C = new Map(), offen = new Set(); let w = null, bereit = 0; const aus = () => { if (w) w.terminate(); w = null; }, ohne = () => { aus(); da(); };
    try { const q = document.getElementById('kq');   /* in der App ist der Rechenkern eine Datei (src), im Entwurf steht er im Blatt */
      if (q && !Z().ohne) { w = new Worker(q.src || URL.createObjectURL(new Blob([q.textContent], { type: 'text/javascript' }))); w.onmessage = e => { const d = e.data; if (d.bereit) bereit = 1; if (d.k && d.r) { C.set(d.k, d.r); da(); } }; w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); ohne(); };
        w.postMessage({ los: { kern: ZUSATZ.kern, ma: MA.map(m => m.n), bs: BS.map(b => b.n) }, s: 0 }); setTimeout(() => { if (w && !bereit) ohne(); }, 10000); } } catch (e) { aus(); }
    return { aus, hole: (f, an) => { if (!w) return R.hole(f, an, 1); const k = RECHNER.schluessel(f, an); if (C.has(k)) return C.get(k); if (!offen.has(k)) { offen.add(k); w.postMessage({ k, f, an, nr: 0, halten: 1, s: 0 }); } return null; } };
  }
  function teil(t, an, hole, ng) {
    const weg = () => (ng.length ? { ohne: `Im neuen Stand nicht gelesen: ${namenT(ng)}.` } : { weg: 1 }); if (Z().ohne) return { ohne: 'Der Wochenplan ist im neuen Stand nicht gelesen.', steht: 1 };   // steht: Der Satz steht schon im Hinweis darunter
    const f = frageR(t.f); if (!f) return weg(); const wahl = l => { const k = abdruck(t.alt), i = l.findIndex(q => abdruck(vorschlag(q, f)) === k); return i; };
    if (f.art === 'ziel') { const z = hole({ art: 'ziel', zid: f.zid }, an); if (!z) return null; if (!z.gelesen) return { ohne: z.grund || 'nicht gerechnet' }; if (!z.ziele.some(q => q.id === z.zid) || (f.zid !== 'woche' && z.zid !== f.zid)) return weg(); if (!z.s.length) return { leer: 1 };
      const max = z.s.reduce((n, x) => n + x.min, 0), hm = Math.max(1, Math.ceil(max / 60 - 1e-9)), Hh = f.zh == null ? hm : Math.max(1, Math.min(f.zh, hm)) /* wie zielSchritte (teile/a2-szene.js) ; Probe 22b, N3b */, q = RECHNER.zielWahl(z.s, Math.min(Hh * 60, max), f.zd != null && KOSTEN.darf() ? { max: f.zd, von: KOSTEN.schnell(z.s) } : null), k = q.deckel ? (q.deckel.wege[f.zk] || q.deckel.wege[0]).wahl : f.zk && q.knapp ? q.knapp : q.wenig, x = { wahl: k.i.map(i => z.s[i]), ger: k.min }; return { gleich: wahl([x]) === 0, neu: vorschlag(x, f, zahl(x.wahl.length, 'Schritt', 'Schritte')) }; }
    if (f.art === 'fall') { if (!FALLE(f.id)) return weg(); if (!GERECHNET(f.id)) return { ohne: 'Für diesen Fall rechnet der Zwilling keinen Vorschlag.' }; }
    const r = hole(f, an); if (!r) return null; if (!r.gelesen) return { ohne: r.grund || 'nicht gerechnet' }; if (!r.opt.length) return { leer: 1 };
    let i = wahl(r.opt); const gleich = i >= 0; if (!gleich) { i = 0; if (f.art === 'fall') { const g = hole({ art: 'gegen', id: f.id }, an); if (!g) return null; if (g.gelesen && g.rat) i = g.rat - 1; } } const x = r.opt[i] || r.opt[0]; return { gleich, neu: vorschlag(x, f, titelO(x)) };
  }
  function gegen(text, fertig) {
    const A = JSON.parse(text), idx = (l, f) => l.map(f).filter(i => i >= 0).sort((a, b) => a - b), an = { ab: idx(A.an.ab, k => H.rein('ma', k)), aus: idx(A.an.aus, k => H.rein('ma', k)), fz: idx(A.an.fz, fzO), ...(A.an.wenn && A.an.wenn.length ? { wenn: WW.hinein(A.an.wenn, (k, s) => (k === 'ma' ? H.rein('ma', s) : fzO(s))) } : {}), gen: [] }, ng = H.fehlt().filter(n => !A.ng.includes(n)); let zu = 0;
    const neue = (k, s, war, wie) => wie(k, s).filter(q => !war.includes(q[0])), frei = () => [...(kennt.person() ? A.P : []).map(([k, s, war]) => ({ art: 'person', n: k, g: neue(k, s, war, nichtFreiP) })), ...(kennt.fahrzeug() ? A.F : []).map(([k, s, war]) => ({ art: 'fahrzeug', n: k, g: neue(k, s, war, nichtFreiF) }))].filter(q => q.g.length).map(q => ({ art: q.art, n: q.n.replace(/#\d+$/, ''), t: q.g.map(x => x[1]), gut: q.g.every(x => x[2]) }));
    const unbekannt = () => [A.P.length && !kennt.person() ? 'Personen' : '', A.F.length && !kennt.fahrzeug() ? 'Fahrzeuge' : '', A.S.length && !kennt.schicht() ? 'Schichten' : ''].filter(Boolean);
    const schichten = () => (kennt.schicht() ? A.S : []).map(s => { const zeit = `${tagT(s.von)}, ${uhr(s.von)}–${uhr(s.bis)} Uhr`, e = einsatz([s.ort, s.von, s.bis].join('|')); if (e) return voll(e) && !s.voll ? { art: 'schicht', n: s.ort, t: [zeit + ': inzwischen voll besetzt'], gut: 1 } : null;
      const n = amTag(s).find(q => schnitt(q.segment, s) && !s.tag.includes(zeitK(q))); return { art: 'schicht', n: s.ort, t: [zeit + (n ? `: jetzt ${uhr(n.segment.von)}–${uhr(n.segment.bis)} Uhr` : ': steht nicht mehr im Wochenplan')] }; }).filter(Boolean);
    const andere = () => { const n = belegung(), mein = new Set([...A.P, ...A.F].map(q => q[0])), aus = []; for (const [art, a, b] of [['person', A.rest.P, n.P], ['fahrzeug', A.rest.F, n.F]]) for (const k in b) { if (mein.has(k)) continue; const war = new Set((a[k] || []).map(q => q[0])), g = b[k].filter(q => !war.has(q[0])); if (g.length) aus.push({ art, n: k.replace(/#\d+$/, ''), t: g.map(q => q[1]) }); } return aus; };
    const ende = T => { if (zu) return; zu = 1; clearTimeout(uhrz); E.aus(); const i = R.hoerer.indexOf(runde); if (i >= 0) R.hoerer.splice(i, 1); let e; try { e = { T, frei: frei(), sch: schichten(), unb: unbekannt(), ng, andere: andere(), fallWeg: !!A.fall && !Z().ohne && !ng.length && !FALLE(A.fall.id), ohne: !!Z().ohne }; } catch (x) { e = { fehler: String((x && x.message) || x).slice(0, 160) }; } fertig(JSON.stringify(e)); };
    const runde = () => { if (zu) return; let T; try { T = mitGeld(A.geld, () => A.T.map(t => teil(t, an, E.hole, ng))); } catch (x) { return ende(A.T.map(() => ({ ohne: 'Die Rechnung ist abgebrochen.' }))); } if (T.every(Boolean)) ende(T); };
    const E = eigen(() => runde()), uhrz = setTimeout(() => ende(A.T.map(() => ({ ohne: 'Die Rechnung hat zu lange gedauert.' }))), FRIST); R.hoerer.push(runde); runde();
  }
  /* ---------- Das Fenster ---------- */
  const euro = v => Math.round(v).toLocaleString('de-DE') + ' €', geldT = g => (!KOSTEN.darf() ? 'für dein Profil nicht sichtbar' : !g ? 'nicht berechnet' : g.leer ? 'keine' : g.unvoll ? (g.eur >= 1 ? 'mindestens ' + euro(g.eur) : 'nicht berechnet') : (g.gesch ? 'ca. ' : '') + euro(g.eur));
  const zeitraum = l => { const s = l.flatMap(v => (v ? v.s : [])), a = tagT(Math.min(...s.map(q => q.von))), b = tagT(Math.max(...s.map(q => q.von))); return a === b ? a : a + ' bis ' + b; };
  const wer = q => `<div class="nst-w" data-art="${q.art}" data-gut="${q.gut ? 1 : 0}" style="--t:${q.gut ? C.mint : C.rot}">${ico(q.art === 'fahrzeug' ? 'car' : q.art === 'schicht' ? 'clock' : 'user')}<span><b>${q.n}</b>${q.t.slice(0, 3).map(t => `<small>${t}</small>`).join('')}${q.t.length > 3 ? `<small>und ${zahl(q.t.length - 3, 'weiterer Grund', 'weitere Gründe')}</small>` : ''}</span></div>`;
  const zaehl = l => { const p = l.filter(q => q.art === 'person').length, f = l.length - p; return [p ? zahl(p, 'Person', 'Personen') : '', f ? zahl(f, 'Fahrzeug', 'Fahrzeuge') : ''].filter(Boolean).join(' und '); };
  const stdT = v => (v.bis ? 'bis zu ' : '') + std(v.ger / 60);
  const wieVorher = (t, r) => r.gleich && stdT(t.alt) === stdT(r.neu) && geldT(t.alt.geld) === geldT(r.neu.geld);
  const tafelT = (t, r, a, n) => {
    const neu = r.neu || null, zelle = (x, y) => `<td${x === y ? '' : ' class="anders"'}>${y}</td>`, sA = stdT(t.alt), sN = neu ? stdT(neu) : r.weg ? 'nicht mehr offen' : r.leer ? 'kein Vorschlag' : 'nicht berechnet', gA = geldT(t.alt.geld), gN = neu ? geldT(neu.geld) : r.weg || r.leer ? 'keine' : 'nicht berechnet', f = neu && neu.geld && neu.geld.unvoll && KOSTEN.darf() ? neu.geld.fehlt : [];
    const satz = r.weg ? 'Das ist im neuen Stand nicht mehr offen.' : r.leer ? 'Der neue Stand lässt dafür keinen Vorschlag zu.' : r.ohne ? r.ohne : r.gleich ? 'Derselbe Vorschlag geht weiter.' : `So geht es nicht mehr. Verglichen ist der beste neue Vorschlag: ${neu.titel}.`;
    return `<div class="nst-t" data-gleich="${r.gleich ? 1 : 0}"><h3 class="grp">${t.titel}</h3><table class="nst"><thead><tr><th scope="col"><span class="nurvor">Zahl</span></th><th scope="col">Stand ${a}</th><th scope="col">Neu ${n}</th></tr></thead><tbody><tr data-z="std"><th scope="row">Stunden zu retten<small>${zeitraum([t.alt, neu])}</small></th><td>${sA}</td>${zelle(sA, sN)}</tr>${KOSTEN.darf() ? `<tr data-z="geld"><th scope="row">Mehrkosten<small>derselbe Zeitraum</small></th><td>${gA}</td>${zelle(gA, gN)}</tr>` : ''}</tbody></table>${r.steht ? '' : `<p class="kleinp">${satz}${f.length ? ' In den Mehrkosten fehlt: ' + f.join(', ') + '.' : ''}</p>`}</div>`;
  };
  function zeichne() {
    if (!V) return; const tA = H.stand().gelesen, gleichM = H.kurz(tA) === H.kurz(V.gelesen), [a, n] = [tA, V.gelesen].map(gleichM ? H.lang : H.kurz) /* in derselben Minute: mit Sekunden */, e = V.e, l = H.folgen(), knoepfe = `<div class="paar nst-k">${kn('dlass', `Beim Stand von ${a} bleiben`, '', 'neben')}${kn('dnimm', 'Neuen Stand übernehmen', 'check', 'haupt', e && !e.zu ? '' : 'disabled')}</div>`;
    let h = '';
    if (!e) h = `<div class="warte" role="status"><i></i><span>Der neue Stand von ${n} Uhr wird geprüft …<small>Bis dahin bleibt alles, wie es ist.</small></span></div>`;
    else if (e.fehler) h = `<p class="hinw">${ico('warn')}<span>${e.zu ? `Der neue Stand von ${n} Uhr lässt sich nicht öffnen. Es bleibt beim Stand von ${a} Uhr.` : `Der neue Stand von ${n} Uhr ist nicht geprüft. Wer nicht mehr frei ist, Stunden${KOSTEN.darf() ? ' und Mehrkosten' : ''}: nicht berechnet.`}</span></p>`;
    else {
      const A = V.A, sicher = !e.ohne && !e.unb.length && !e.ng.length, still = A.T.length > 0 && sicher && !e.frei.length && !e.sch.length && A.T.every((t, i) => wieVorher(t, e.T[i])), rest = e.andere;
      const spielt = A.T.length > 0 || S.modus === 2 || AN.zahl() + AN.geldZahl() > 0;   // Wiedergabe, Führung, Autopilot: keine Simulation, also auch kein Satz über sie
      h = `<p>Neuer Stand: ${n} Uhr. ${spielt ? 'Deine Simulation rechnet mit' : 'Du siehst noch den Stand von'} ${a} Uhr.</p>`
        + (e.fallWeg ? `<p class="hinw">${ico('info')}<span>„${A.fall.n}“ steht nicht mehr in der Liste der offenen Fälle.</span></p>` : '')
        + (still ? `<p class="nst-gut" data-still="1">${ico('check')}<span>Für deine Simulation ändert sich nichts: Personen und Fahrzeuge sind weiter frei, ${KOSTEN.darf() ? 'Stunden und Mehrkosten' : 'die Stunden'} bleiben gleich.</span></p>`
          : (e.frei.length ? `<h3 class="grp">In deiner Simulation nicht mehr frei</h3><div class="nst-l" data-n="${e.frei.length}">${e.frei.map(wer).join('')}</div>` : A.T.length ? (e.ohne || e.unb.length ? '' : `<p class="nst-gut">${ico('check')}<span>${e.ng.length ? 'Soweit gelesen, sind Personen und Fahrzeuge deiner Simulation' : 'Personen und Fahrzeuge deiner Simulation sind'} weiter frei.</span></p>`) : spielt ? '<p>Deine Simulation braucht gerade keine Person und kein Fahrzeug.</p>' : '')
            + (e.sch.length ? `<h3 class="grp">Schichten deiner Simulation, die sich geändert haben</h3><div class="nst-l" data-sch="${e.sch.length}">${e.sch.slice(0, SONST).map(wer).join('')}${e.sch.length > SONST ? `<p class="kleinp">und ${e.sch.length - SONST} weitere</p>` : ''}</div>` : '') + A.T.map((t, i) => tafelT(t, e.T[i], a, n)).join(''))
        + (sicher ? '' : `<p class="hinw" data-ng="1">${ico('warn')}<span>${e.ohne ? 'Der Wochenplan ist im neuen Stand nicht gelesen' : `Im neuen Stand nicht gelesen: ${namenT([...new Set([...e.unb, ...e.ng])])}`}.${e.ohne || e.unb.length ? ` Ob ${e.ohne ? 'Personen und Fahrzeuge' : und(e.unb)} noch frei sind, ist nicht bekannt.` : ' Was davon abhängt, kann hier fehlen.'}</span></p>`)
        + (rest.length ? `<details class="simd nst-r"><summary><b>Außerdem nicht mehr frei</b><span>${zaehl(rest)}</span>${ico('next')}</summary><div class="nst-l">${rest.slice(0, SONST).map(wer).join('')}${rest.length > SONST ? `<p class="kleinp">und ${rest.length - SONST} weitere</p>` : ''}</div></details>` : '');
    }
    V.war = 1; fenster(`Was ist neu seit ${a}?`, `<div class="nst-f" data-fertig="${e ? 1 : 0}">${h}</div>${e && l.length ? `<h3 class="grp">Wenn du übernimmst</h3>${l.map(t => `<p>${t}</p>`).join('')}` : ''}${knoepfe}`);
  }
  function auf() {
    const m = H.neues(); if (!m) return; const v = V = { gelesen: m.gelesen, A: null, e: null, war: 0 }, gilt = () => V === v; zeichne();
    const los = () => { if (!gilt()) return; const A = bild(); if (!A) { if (performance.now() - ab > FRIST) return aus({ fehler: 'rechnet noch' }); return setTimeout(los, 250); } v.A = A; BUEHNE.vorbereiten((api, meta) => { if (!gilt()) return; if (!api) return aus({ fehler: 'nicht aufgebaut', zu: 1 }); v.gelesen = meta.gelesen; api.gegen(JSON.stringify(A), s => aus(JSON.parse(s))); }); }, aus = e => { if (!gilt()) return; if (!$('fenster').open || !$('fenster').querySelector('.nst-f')) return lass(); v.e = e; zeichne(); }, ab = performance.now(); setTimeout(los, 30);
  }
  const lass = () => { if (!V) return; V = null; BUEHNE.lassen(); };
  ACT.dlass = () => { zuF(); lass(); };
  return { an: h => { H = h; const f = $('fenster'); f.addEventListener('close', () => { if (V && V.war) lass(); }); }, auf, gegen, bild, nimm: () => { V = null; },
    /* Der neue Stand ist inzwischen wieder derselbe wie dieser hier: Es gibt nichts zu entscheiden. Ließ er sich nicht öffnen, bleibt der Satz dazu stehen */
    weg: () => { if (!V || (V.e && V.e.zu)) return; V = null; zuF(); toast('Es gilt wieder der Stand, den du siehst.'); }, offen: () => !!V, stand: () => (V ? { gelesen: V.gelesen, fertig: !!V.e, e: V.e, A: V.A } : null) };
})();
window.NEUERSTAND = NEUERSTAND;   // für die Proben (abnahme/test-22b)
