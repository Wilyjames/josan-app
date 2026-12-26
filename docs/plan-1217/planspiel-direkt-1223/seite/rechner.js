/* ---------- RECHNER: die Annahmen der Probe → Eingaben für den Rechenkern der App (KERN) → kleine Ergebnisse für die Stadt ----------
   Rein: kein Bildschirm, kein Netz, kein Speicher, nichts wird geschrieben. Derselbe Text läuft beim Bauen (Node), im Hintergrund (Worker)
   und, wenn der Browser keinen Hintergrund erlaubt, im Vordergrund. Jede Zahl kommt aus KERN (rechnen, besteKombination, wasMuessteSein,
   schwachstellenLauf) ; hier wird nur übersetzt, gezählt und ausgewählt.
   an = { ab: [MA-Index], aus: [MA-Index], fz: [OBJ-Index], gen: [{ f, an, rang, weg: [Schicht-Id] }] }
     ab : springt diese Woche nirgends ein (bleibt in den eigenen Schichten) · aus : fällt bis Sonntag aus · fz : Fahrzeug fällt bis Sonntag aus
     wenn : freie Annahmen aus „Was wäre wenn?“ (wenn-welt.js) ; ohne sie fehlt das Feld, damit alte Antworten gültig bleiben
     gen : übernommene Wege ; jeder trägt die Frage und die Annahmen, mit denen er gerechnet wurde (so entsteht dieselbe Welt immer wieder gleich). */
var RECHNER = (() => {
  let Z = null, WELT = null, E0 = null, MONTAG = '', SONNTAG = '', BIS = 0, TAG0 = 0;
  const pIdx = {}, maId = {}, fIdx = {}, objFz = {}, BSI = new Map(), ROH = new Map(), ZROH = new Map();
  const P3 = i => 'p' + String(i).padStart(3, '0'), F2 = i => 'f' + String(i).padStart(2, '0'), L = x => (Array.isArray(x) ? x : []);
  const AN0 = { ab: [], aus: [], fz: [], gen: [] }, anN = an => ({ ab: L(an && an.ab), aus: L(an && an.aus), fz: L(an && an.fz), ...(L(an && an.wenn).length ? { wenn: an.wenn } : {}), gen: L(an && an.gen) });
  const schluessel = (f, an) => JSON.stringify([f, anN(an)]);
  function los(d) {
    Z = d.kern; ROH.clear(); ZROH.clear(); BSI.clear(); SCHJ = '[]'; for (const m of [pIdx, maId, fIdx, objFz]) for (const k of Object.keys(m)) delete m[k];   // neue Daten: nichts vom alten Stand bleibt
    Z.p.forEach((m, r) => { pIdx[P3(r)] = m; maId[m] = P3(r); }); Z.f.forEach((o, r) => { fIdx[F2(r)] = o; objFz[o] = F2(r); });
    d.bs.forEach((n, i) => { if (!BSI.has(String(n).trim().toLowerCase())) BSI.set(String(n).trim().toLowerCase(), i); });
    WELT = { welt: Z.welt, fremd: Z.fremd, schein: Z.schein, mehrdeutig: Z.mehrdeutig, nichtGelesen: Z.nichtGelesen, namen: new Map(Z.p.map((m, r) => [P3(r), d.ma[m]])) }; KERN.weltSetzen(WELT);
    const [y, mo, t] = Z.heute.split('-').map(Number); MONTAG = KERN.plusTage(Z.heute, -((new Date(Date.UTC(y, mo - 1, t)).getUTCDay() + 6) % 7)); SONNTAG = KERN.plusTage(MONTAG, 6);
    BIS = KERN.berlinMinuten(KERN.plusTage(MONTAG, 7), '00:00'); TAG0 = KERN.berlinMinuten(Z.heute, '00:00');
    E0 = { heute: Z.heute, jetzt: Z.jetzt, wege: null, gruppen: null, huellen: Z.huellen && Object.keys(Z.huellen).length ? Z.huellen : null, ln: null, katalog: null };
  }
  const oi = id => (Z.eo[id] == null ? -1 : Z.eo[id]), bi = n => { const i = BSI.get(String(n || '').trim().toLowerCase()); return i == null ? -1 : i; }, mi = id => (pIdx[id] == null ? (String(id).startsWith('neu:e') ? -100 - +String(id).slice(5) : -1) : pIdx[id]) /* unter −100: eine neue Person der Probe (wenn-welt.js) */, fi = id => (fIdx[id] == null ? -1 : fIdx[id]);
  /* Ein Zeitraum, in dem jemand nicht vorgeschlagen wird, ohne seine eigenen Schichten anzufassen (wie im Kern: ohneEigene). */
  function ohneEigene(id, zeit, zut) { let l = [zeit]; for (const z of L(zut)) if (z.ressourceId === id) l = l.flatMap(s => (z.segment.von >= s.bis || z.segment.bis <= s.von ? [s] : [{ von: s.von, bis: z.segment.von }, { von: z.segment.bis, bis: s.bis }].filter(x => x.von < x.bis))); return l.map(s => ({ id, ...s })); }

  /* ---------- Die Welt mit den übernommenen Wegen ---------- */
  const WH = { person: i => maId[i] || null, wagen: o => objFz[o] || null, get jetzt() { return Z.jetzt; }, get bis() { return BIS; } };
  /* Die freien Annahmen ändern die Kopie der Woche: einmal, hier. Wurde nach ihnen ein Weg übernommen, stecken sie schon in seiner Welt ; dazu kommen nur die neueren. */
  const mitWenn = (w, neu) => (neu.length ? KERN.fahrerSetzen(WENNWELT.anwenden(w || Z.welt, neu, WH)) : w), wennNeu = an => { const g = anN(an).gen; return typeof WENNWELT === 'undefined' ? [] : WENNWELT.kommtDazu(anN(an).wenn, g.length ? anN(g[g.length - 1].an).wenn : []); };
  const weltVon = an => mitWenn(weltOhne(an), wennNeu(an));
  /* Ein Führerschein, der in der Annahme abläuft, gilt nur für diese eine Rechnung */
  let SCHJ = '[]';
  function mitSchein(an, f) {
    const setz = j => { SCHJ = j; const l = JSON.parse(j); KERN.weltSetzen(l.length ? { ...WELT, schein: WENNWELT.scheine(Z.schein, l, WH, Z.welt) } : WELT); };
    const vor = SCHJ, k = JSON.stringify(L(anN(an).wenn).filter(q => q.art === 'schein' || q.art === 'dazu')); if (k === vor) return f(); setz(k); try { return f(); } finally { setz(vor); }
  }
  function weltOhne(an) {
    const g = anN(an).gen; if (!g.length) return null;
    const e = g[g.length - 1], r = roh(e.f, e.an), o = r && r.gelesen ? r.optionen[e.rang - 1] : null;
    if (!o || !o._o) return weltVon(e.an);
    const weg = new Set(L(e.weg)), wahl = o._o.wahl.filter(x => !weg.has(x.engagementId));
    /* Annahmen (Ausfall, Panne) und das Ereignis des Falls gelten ab jetzt, nicht ab Mitternacht: Sonst verliert eine Schicht, die heute früh schon zu Ende war,
       mit der Übernahme nachträglich ihr Fahrzeug oder ihre Person, und jeder Weg sähe aus, als nähme er der Woche Stunden. */
    const abJetzt = l => L(l).map(x => (x.von >= TAG0 && x.von < Z.jetzt ? { ...x, von: Z.jetzt } : x)), st = r._st ? { ...r._st, ohnePersonen: abJetzt(r._st.ohnePersonen), ohneFahrzeuge: abJetzt(r._st.ohneFahrzeuge) } : r._st;
    return KERN.fahrerSetzen(KERN.optionAnwenden(r._a, st, { ...o._o, wahl }, { fuehrerschein: r._schein }));
  }
  /* Schichten, die angefragt sind und noch keine Zusage haben: sie zählen nicht als sicher. */
  function angefragt(an, s = new Map()) { for (const e of anN(an).gen) { angefragt(e.an, s); const r = roh(e.f, e.an), o = r && r.gelesen ? r.optionen[e.rang - 1] : null; if (o && o._o) for (const x of o._o.wahl) if (x.zustand !== 'nicht_moeglich' && !L(e.weg).includes(x.engagementId)) s.set(x.engagementId, (L(o.woche).find(z => z.schichtId === x.engagementId) || {}).minutenOffen || 0); } return s; }
  /* Eine übernommene Schicht, die erst später beginnen kann, verliert diesen Teil weiter: die Welt kennt nur „besetzt“, also wird er hier abgezogen. */
  function spaetVon(r, an) { const ang = angefragt(an), gen = []; let spaet = 0; for (const s of L(r.woche)) if (ang.has(s.schichtId)) { const v = Math.min(ang.get(s.schichtId), s.minuten - s.minutenOffen); spaet += v; gen.push([s.schichtId, s.minuten - s.minutenOffen - v, v]); } return { spaet, gen }; }
  const eingang = an => { const a = anN(an), w = weltVon(a); return { ...E0, stand: { weeks: [{ tag: 'x' }], ...(w ? { welt: w } : {}), fremdPlus: a.ab.map(i => maId[i]).filter(Boolean) } }; };
  const ereignisse = an => { const a = anN(an); return [...a.aus.filter(i => maId[i]).map(i => ({ art: 'ausfall', personId: maId[i], von: Z.heute, bis: SONNTAG })), ...a.fz.filter(o => objFz[o]).map(o => ({ art: 'panne', fahrzeugId: objFz[o], von: Z.heute, bis: SONNTAG }))]; };
  /* Für die Rechnungen, die den Kern direkt fragen (Ziel, Halt): dieselben Annahmen als Störung. */
  /* Die Regel des Hauses, auf die Minute (wie im Kern): Was schon läuft, läuft zu Ende. Ein angenommener Ausfall gilt für die Schichten, die noch nicht begonnen haben. */
  const laufEnde = (welt, personen, nurMitFahrzeug) => { const s = new Set(personen), e = new Map(L(welt.engagements).map(x => [x.engagementId, x])); return Math.max(TAG0, Z.jetzt, ...L(welt.personal.zuteilungen).filter(z => s.has(z.ressourceId)).map(z => e.get(z.engagementId)).filter(x => x && x.segment && x.segment.von < Z.jetzt && x.segment.bis > Z.jetzt && (!nurMitFahrzeug || x.fahrzeug)).map(x => x.segment.bis)); };
  const halter = (welt, fz) => L(welt.fahrzeug && welt.fahrzeug.belegt).filter(z => z && z.ressourceId === fz && z.personId && (!z.segment || (z.segment.von <= Z.jetzt && z.segment.bis > Z.jetzt))).map(z => z.personId);
  const stoerung = (an, welt) => { const a = anN(an), zut = welt.personal.zuteilungen; return { ohnePersonen: [...a.aus.filter(i => maId[i]).map(i => ({ id: maId[i], von: Math.min(BIS - 1, laufEnde(welt, [maId[i]])), bis: BIS })), ...a.ab.filter(i => maId[i]).flatMap(i => ohneEigene(maId[i], { von: 0, bis: 9e12 }, zut))], ohneFahrzeuge: a.fz.filter(o => objFz[o]).map(o => ({ id: objFz[o], von: Math.min(BIS - 1, laufEnde(welt, halter(welt, objFz[o]), true)), bis: BIS })) }; };

  /* ---------- Roh rechnen (mit Zwischenspeicher im Rechner) ---------- */
  function roh(f, an) {
    const k = schluessel(f, an); if (ROH.has(k)) return ROH.get(k);
    const r = mitSchein(an, () => wennKette(rohNeu(f, an), an)); if (ROH.size > 60) ROH.delete(ROH.keys().next().value); ROH.set(k, r); return r;
  }
  /* Der Kern vergleicht mit der Woche, die er bekommt: Darin stecken die freien Annahmen schon. Damit die sieben Bahnhöfe und das „Vorher“ sie trotzdem zeigen,
     wird die Woche ohne sie mit demselben Richter gelesen (KERN.schichtenLesen) und der Unterschied dazugezählt. Eine weggefallene Schicht verliert ihre Stunden am ersten Bahnhof. */
  function wennKette(r, an) {
    if (!r || !r.gelesen || !wennNeu(an).length) return r; const vorW = weltOhne(an) || KERN.fahrerSetzen(Z.welt), nachW = weltVon(an), imBild = s => { const t = KERN.tagVon(s.segment.von); return t >= MONTAG && t <= SONNTAG; };
    const lese = (w, plan) => { const g = new Map(); for (const z of L(plan.personal.zuteilungen)) g.set(z.engagementId, [...(g.get(z.engagementId) || []), { ressourceId: z.ressourceId, rolle: String(z.rolle || '') }]); return [...KERN.schichtenLesen(w, { geplant: g }).values()].filter(imBild); };
    const anV = { ...anN(an), wenn: anN(an).gen.length ? L(anN(anN(an).gen[anN(an).gen.length - 1].an).wenn) : [] }, S0 = mitSchein(anV, () => lese(KERN.fahrerSetzen(vorW), vorW)), S1 = lese(KERN.fahrerSetzen(nachW), vorW), da = new Set(S1.map(s => s.id)), v = l => { const m = Array(8).fill(0); for (const s of l) if (s.minutenOffen) m[s.glied] += s.minutenOffen; return m; };
    const v0 = v(S0), v1 = v(S1); for (const s of S0) if (!da.has(s.id)) v1[1] += s.minuten; const plus = k => L(k).map(g => ({ ...g, minuten: g.minuten + v1[g.nr] - v0[g.nr] })).map(g => ({ ...g, text: g.minuten ? KERN.stundenText(Math.abs(g.minuten)) + (g.minuten > 0 ? ' weniger' : ' mehr') : 'keine Änderung' })), RG = { gut: 0, achtung: 1, rot: 2 };
    const bed0 = key => S0.map(s => s.bed[key]).filter(x => x != null).reduce((a, x) => (a == null || RG[x] > RG[a] ? x : a), null);
    return { ...r, lage: { ...r.lage, vorher: KERN.lageVon(S0) }, kette: plus(r.kette), summe: { ...r.summe, minuten: plus(r.kette).reduce((n, g) => n + g.minuten, 0) }, bedingungen: L(r.bedingungen).map(b => (b.vorher == null ? b : { ...b, vorher: bed0(b.key) || 'gut' })), optionen: r.optionen.map(o => ({ ...o, kette: plus(o.kette) })) };
  }
  /* Die nächste Woche (naechste.js): Ihr Kern bringt den Sonntag davor mit, wegen der Ruhezeit. Er zählt nicht zu ihr: Ein Ausfall davor gilt erst ab ihrem Montag, eine Schicht davor ist keine von ihr.
     In der laufenden Woche ist TAG0 nie nach jetzt, dort ändert sich nichts. */
  const nurHier = l => (TAG0 > Z.jetzt ? l.filter(x => x.bis == null || x.bis >= MONTAG).map(x => (x.von < MONTAG ? { ...x, von: MONTAG } : x)) : l), davor = e => TAG0 > Z.jetzt && e.segment.von < TAG0;
  function rohNeu(f, an) {
    const E = eingang(an), ev = ereignisse(an); let r;
    if (f.art === 'fall') {
      const sp = Z.faelle[f.id]; if (!sp) r = { gelesen: false, grund: 'Für diesen Fall rechnet der Zwilling keinen Vorschlag.' };
      else if (sp.ids) r = KERN.rechnen(E, ev, { umfang: sp.ids, anzahl: 3 });
      else { const b = anN(an), leer = !b.ab.length && !b.aus.length && !b.fz.length && !b.gen.length && !L(b.wenn).length; if (leer) r = KERN.rechnen(E, sp.ev, { anzahl: 3 }); else { const r0 = roh(f, AN0), ids = r0.gelesen ? r0._k.betroffen.map(x => x.engagementId) : []; r = KERN.rechnen(E, [...sp.ev, ...ev], { umfang: ids, anzahl: 3 }); } }
    } else if (f.art === 'woche') { const w = KERN.wocheHolen(E); r = w.gelesen ? KERN.rechnen(E, [.../* eine Absage am Montag danach zöge sonst die ganze nächste Woche mit herein */ nurHier(KERN.schonAusgefallen(w.welt, w.jetzt).filter(x => x.von <= SONNTAG)), ...ev], { umfang: 'alle', anzahl: 3 }) : { gelesen: false, grund: w.grund };
      /* Fehlt überall nur das Fahrzeug, gilt die Schicht im Wochenplan als gedeckt: Der Kern zählt keine gerettete Stunde und lässt den Weg fallen. Dann gilt derselbe Weg, den „Vom Ziel zum Plan“ zeigt (beweis-motoren.mjs, 25.12.2026). */
      if (r.gelesen && !r.optionen.length) { ziel({ art: 'ziel', zid: 'woche' }, an); const z = ZROH.get(schluessel({ art: 'ziel', zid: 'woche' }, an)); if (z) zielWeg(r, { zid: 'woche', ids: L(z.wahl).map(x => x.engagementId) }, an); } }
    else if (f.art === 'bau') { r = KERN.rechnen(E, ev, { umfang: f.ids, anzahl: 1 }); if (f.zid != null && r.gelesen) zielWeg(r, f, an); }
    else if (f.art === 'person') r = KERN.rechnen(eingangPlus(an, Object.keys(maId).map(Number).filter(i => i !== f.p)), ev, { umfang: [f.sid], anzahl: 1 });   /* nur diese eine Person darf einspringen, die anderen behalten ihre Schichten */
    else if (f.art === 'punkt') r = KERN.rechnen(eingangPlus(an, f.ohne), [...ev, f.wie === 'fahrzeug' ? { art: 'panne', fahrzeugId: objFz[f.i], von: Z.heute, bis: SONNTAG } : f.wie === 'haus' ? { art: 'unterkunft_weg', hausId: f.hid } : { art: 'ausfall', personId: maId[f.i], von: Z.heute, bis: SONNTAG }], { anzahl: 2 });
    else r = { gelesen: false, grund: 'Unbekannte Frage.' };
    return r;
  }
  /* Ein Ziel („Vom Ziel her“) wird genau so übernommen, wie es auf der Tafel steht: dieselben Schichten, dieselben Personen, dieselben Fahrzeuge. f = { art: 'bau', zid, ids }.
     Der Kern rechnet dazu die Kette und die Bedingungen. Sucht er für dieselben Schichten andere Leute aus, gilt trotzdem die Auswahl des Ziels.
     Fehlt nur ein Fahrzeug, führt der Wochenplan die Stunden als gedeckt: Der Kern zählt dann keine gerettete Stunde und nennt keinen Weg. Auch das ist hier ein Vorschlag, mit genau diesen Schichten. */
  function zielWeg(r, f, an) {
    const k = schluessel({ art: 'ziel', zid: f.zid }, an); if (!ZROH.has(k)) ziel({ art: 'ziel', zid: f.zid }, an); const z = ZROH.get(k), ids = new Set(f.ids); if (!z) return;
    const wahl = L(z.wahl).filter(x => ids.has(x.engagementId) && x.zustand !== 'nicht_moeglich'), wie = l => l.filter(x => x.zustand !== 'nicht_moeglich').map(x => x.engagementId + '=' + x.besetzung.filter(q => q.neu).map(q => q.personId).sort().join('+') + '/' + (x.fahrzeug ? x.fahrzeug.fahrzeugId + ':' + x.fahrzeug.art : '')).sort().join(';'), o = r.optionen[0]; if (!wahl.length) return;
    if (o && o._o && wie(o._o.wahl) === wie(wahl)) return;
    const war = new Map(L(r.woche).map(s => [s.schichtId, s.minutenOffen])), zaehlt = x => Math.min(x.minutenEntsperrt, war.get(x.engagementId) || 0), ger = wahl.reduce((n, x) => n + zaehlt(x), 0), d = r.lage.danach;
    r.optionen = [{ kette: r.kette, bedingungen: r.bedingungen, woche: r.woche, ...(o || {}), rang: 1, id: 'option-1', titel: '', satz: KERN.stundenText(wahl.reduce((n, x) => n + x.minutenEntsperrt, 0)) + ' mit diesen Schritten.', minutenGerettet: ger, minutenSicher: wahl.reduce((n, x) => n + (x.zustand === 'bereit' ? zaehlt(x) : 0), 0), minutenOffen: Math.max(0, d.minutenOffen - ger), stunden: { gerettet: KERN.stundenText(ger), sicher: KERN.stundenText(wahl.reduce((n, x) => n + (x.zustand === 'bereit' ? zaehlt(x) : 0), 0)), offen: KERN.stundenText(Math.max(0, d.minutenOffen - ger)) }, lage: { ...d, minutenOffen: Math.max(0, d.minutenOffen - ger), minutenGedeckt: d.minutenGedeckt + Math.min(ger, d.minutenOffen) }, schritte: [], effekte: [], handarbeit: [], aktionen: [], warum: [], _o: { ...z, wahl } }];
  }
  const eingangPlus = (an, ohne) => { const E = eingang(an); return L(ohne).length ? { ...E, stand: { ...E.stand, fremdPlus: [...E.stand.fremdPlus, ...ohne.map(i => maId[i]).filter(Boolean)] } } : E; };

  /* ---------- Klein machen: Personen als MA-Index, Fahrzeuge und Schichten als OBJ-Index, Baustellen als BS-Index ---------- */
  const lageS = (l, spaet = 0) => ({ gef: l.minutenGefordert, ged: l.minutenGedeckt - spaet, off: l.minutenOffen + spaet, zub: l.minutenZuBestaetigen, n: l.schichten, no: l.schichtenOffen });
  const ketteS = k => L(k).map(g => ({ nr: g.nr, key: g.key, label: g.label, profil: g.profil, min: g.minuten, text: g.text }));
  /* Was ein Weg an jedem Bahnhof bringt, gemessen an „Ohne Handeln“. Die Kette des Kerns misst am Plan vor dem Ereignis: Macht ein Weg eine Absage ganz wett, steht dort überall 0,
     und seine Folgen bis zum Nachweis und zur Rechnung fehlten. */
  const wirkS = (k, ohne) => { const o = new Map(L(ohne).map(g => [g.nr, g.minuten])); return ketteS(k).map(g => ({ ...g, min: g.min - (o.get(g.nr) || 0) })); };
  const bedS = b => L(b).map(q => ({ key: q.key, label: q.label, profil: q.profil, v: q.vorher, d: q.danach, neuRot: q.neuRot, min: q.minuten, faelle: q.faelle, saetze: q.saetze }));
  /* Das Material je Schicht dieses Weges. Der Kern nennt nur den schlechtesten Stand der ganzen Woche: Ist der in Ordnung (oder nicht gelesen), gilt er für jede Schicht.
     Sonst liest der Kern die Woche mit diesem Weg noch einmal, Schicht für Schicht: Ein Teil, das auf einer anderen Baustelle fehlt, hält diesen Weg nicht auf. ohne = für diese Schicht ist keines eingetragen. */
  function matJe(o, r) {
    const md = (L(o.bedingungen).find(q => q.key === 'material') || {}).danach; if (md !== 'rot' && md !== 'achtung') return () => md || null; if (!r || !r._a || !o._o) return () => undefined;
    const m = KERN.schichtenLesen(KERN.fahrerSetzen(KERN.optionAnwenden(r._a, r._st, o._o, { fuehrerschein: r._schein }))); return id => (m.has(id) ? m.get(id).bed.material || 'ohne' : undefined);
  }
  function optS(o, spaet = 0, r = null) {
    const mat = matJe(o, r);
    const wahl = (o._o ? o._o.wahl : []).filter(x => x.zustand !== 'nicht_moeglich').map(x => ({ id: x.engagementId, o: oi(x.engagementId), b: bi(x.baustelle), bn: x.baustelle, von: x.segment.von, bis: x.segment.bis, beginn: x.beginn, z: x.zustand, min: x.minutenEntsperrt, mat: mat(x.engagementId),
      bes: x.besetzung.filter(q => q.neu).map(q => ({ p: mi(q.personId), fn: KERN.funktionName(q.funktion), sicher: !!q.sicher, gr: L(q.gruende).map(g => g.text), fahrt: q.fahrt ? { art: q.fahrt.art, min: q.fahrt.minuten == null ? null : q.fahrt.minuten, text: q.fahrt.text || '' } : null, uk: q.unterkunft ? { art: q.unterkunft.art, text: q.unterkunft.text || '' } : null })),
      fz: x.fahrzeug ? { f: fi(x.fahrzeug.fahrzeugId), fahrer: mi(x.fahrzeug.fahrerId), art: x.fahrzeug.art, sicher: !!x.fahrzeug.sicher, text: x.fahrzeug.text || '' } : null }));
    const p = [...new Set(wahl.flatMap(x => x.bes.map(q => q.p)))].filter(i => i >= 0), f = [...new Set(wahl.filter(x => x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0).map(x => x.fz.f))];
    return { rang: o.rang, titel: o.titel, satz: o.satz, ger: o.minutenGerettet, sic: o.minutenSicher, off: o.minutenOffen + spaet, lage: lageS(o.lage, spaet), kette: ketteS(o.kette), wirk: wirkS(o.kette, r && r.kette), bed: bedS(o.bedingungen),
      schritte: o.schritte.map(s => ({ id: s.schichtId, o: oi(s.schichtId), text: s.text, p: s.personId ? mi(s.personId) : -1, f: s.fahrzeugId ? fi(s.fahrzeugId) : -1, zb: L(s.zuBestaetigen) })),
      eff: L(o.effekte).map(e => ({ art: e.art, text: e.text, min: e.minuten == null ? null : e.minuten, profil: e.profil || '', o: L(e.schichtIds).map(oi) })), hand: L(o.handarbeit).map(h => ({ text: h.text, profil: h.profil || '' })), akt: L(o.aktionen).length,
      warum: L(o.warum), ms: o._o && o._o.mass ? { ...o._o.mass, kr: o._o.rang } : null, wahl, p, f, fp: wahl.map(x => x.id + '=' + x.bes.map(q => q.p).sort((a, b) => a - b).join('+') + '/' + (x.fz && x.fz.art !== 'bleibt' ? x.fz.f : '')).sort().join(';') };
  }
  function kandS(r, eid) {
    const l = L(r._k && r._k.kandidaten), id = eid && l.some(k => k.engagementId === eid) ? eid : (l[0] || {}).engagementId, rg = { gewaehlt: 0, moeglich: 1, ausgeschlossen: 2 }, je = new Map();
    for (const k of l) if (k.engagementId === id) { const a = je.get(k.personId); if (!a || rg[k.stand] < rg[a.stand]) je.set(k.personId, k); }
    const alle = [...je.values()], aus = alle.filter(k => k.stand === 'ausgeschlossen'), gr = new Map(); for (const k of aus) for (const g of k.gruende) gr.set(g.text, (gr.get(g.text) || 0) + 1);
    return { o: oi(id), g: alle.length, m: alle.length - aus.length, a: aus.length, w: [...gr].sort((x, y) => y[1] - x[1]).slice(0, 6), frei: alle.filter(k => k.stand === 'moeglich').sort((x, y) => x.gruende.length - y.gruende.length).slice(0, 8).map(k => mi(k.personId)).filter(i => i >= 0) };
  }
  /* Mehrere Probleme auf einer Schicht: Was kommt zurück, wenn nur eins gelöst ist? Dieselbe Regel wie im Kern (simkern/lage.js): Ein Team ist unteilbar, eine
     teilbare Schicht verliert ohne Leute nur die leeren Plätze. Trifft die Regel die Zahl des Kerns nicht genau, wird nichts behauptet (null). */
  const LEUTE = new Set(['NACHWEIS_FEHLT', 'PERSON_FEHLT', 'POSTEN_OFFEN']);
  function einzelnGeloest(s) {
    const g = L(s.gruende); if (g.length < 2 || !s.minutenOffen) return null;
    const e = L(Z.welt.engagements).find(x => x.engagementId === s.schichtId), n = e ? L(e.posten).reduce((m, p) => m + (Number(p.anzahl) || 0), 0) : 0, dauer = n ? s.minuten / n : 0;
    const rest = l => !l.length ? 0 : e && e.teilbar === true && l.every(x => LEUTE.has(x.code)) ? l.reduce((m, x) => m + (parseInt(x.text, 10) || 1), 0) * dauer : s.minuten;
    return rest(g) !== s.minutenOffen ? null : { je: g.map((x, i) => [x.text, s.minutenOffen - rest(g.filter((_, k) => k !== i))]), alle: s.minutenOffen };
  }
  function schlank(r, an, mit = {}) {
    if (!r || !r.gelesen) return { gelesen: false, grund: (r && r.grund) || 'Nicht gelesen.' };
    const { spaet, gen } = spaetVon(r, an), zeile = s => ({ id: s.schichtId, o: oi(s.schichtId), b: bi(s.baustelle), bn: s.baustelle, von: s.segment.von, bis: s.segment.bis, min: s.minuten, off: s.minutenOffen, z: s.zustand, gr: L(s.gruende).map(g => g.text), nur: einzelnGeloest(s) });
    const aus = { gelesen: true, lage: { v: lageS(r.lage.vorher, spaet), d: lageS(r.lage.danach, spaet) }, kette: ketteS(r.kette), bed: bedS(r.bedingungen), profile: L(r.profile).map(p => ({ key: p.key, label: p.label, rolle: p.rolle, grund: p.grund, min: p.minuten })),
      schichten: r.schichten.map(s => ({ id: s.schichtId, o: oi(s.schichtId), b: bi(s.baustelle), bn: s.baustelle, wann: s.wann, von: s.segment.von, bis: s.segment.bis, min: s.minuten, off: s.minutenOffen, v: s.vorher, d: s.danach, glied: s.glied, gr: L(s.gruende).map(g => g.text), p: L(s.personen).map(mi), weg: L(s.verloren).map(mi) })),
      opt: r.optionen.map(o => optS(o, spaet, r)), ohne: r.ohneOption, suche: { voll: !!r.suche.vollstaendig, knoten: r.suche.knoten }, ng: L(r.nichtGelesen), summe: r.summe.minuten, er: L(r.ereignisse).map(e => ({ art: e.art, titel: e.titel, satz: e.satz, wirkt: !!e.wirkt })), abg: L(r.abgelehnt).map(a => a.grund) };
    /* übernommene Schichten: [Schicht-Id, gedeckte Minuten, verlorene Minuten durch späten Beginn]. Ob schon zugesagt ist, weiß die Probe (nehmen.js), nicht der Kern. */
    aus.gen = gen;
    if (mit.woche) aus.woche = r.woche.map(zeile);
    if (mit.kand !== undefined) aus.kand = kandS(r, mit.kand);
    return aus;
  }

  /* ---------- Die Fragen ---------- */
  function fall(f, an) { const sp = Z.faelle[f.id] || {}, r = roh(f, an), s = schlank(r, an, { kand: sp.kand || null }); if (s.gelesen) { s.wenn = sp.wenn || ''; s.ids = L(r._k && r._k.betroffen).map(x => x.engagementId); s.st = L(r._k && r._k.betroffen).reduce((n, x) => n + x.minuten, 0); } return s; }
  function woche(f, an) {
    const r = roh(f, an), s = schlank(r, an, { woche: true }); if (!s.gelesen) return s;
    s.opt.forEach(o => { o.warum = o.warum.filter(t => !/^(davon )?[\d.,]+ Std\./i.test(t)); });
    s.plaene = KERN.dreiPlaene(r.optionen).map(p => ({ key: p.key, titel: p.titel, fehlt: !!p.fehlt, grund: p.grund || '', rang: p.option ? p.option.rang : 0 }));
    const je = new Map(); for (const z of s.woche) { const b = je.get(z.bn) || { b: z.b, bn: z.bn, n: 0, min: 0, off: 0, ab: 0, ang: 0, ids: [], gr: new Set() }; b.n++; b.min += z.min; b.off += z.off; if (z.off && z.bis > Z.jetzt) { b.ab += z.off; b.ids.push(z.id); } z.gr.forEach(g => b.gr.add(g)); je.set(z.bn, b); }
    s.bau = [...je.values()].map(b => ({ ...b, gr: [...b.gr].slice(0, 3) })).sort((a, b) => b.off - a.off || (a.bn < b.bn ? -1 : 1));
    return s;
  }
  /* Motor 2: jede offene Baustelle für sich gerechnet, und alle zusammen. Dieselbe Person darf nicht zweimal gezählt werden. */
  function einzeln(f, an) {
    const w = woche({ art: 'woche' }, an); if (!w.gelesen) return w; const l = [], wer = new Map(), wagen = new Map(), offene = w.bau.filter(x => x.ids.length), wege = [];
    for (const b of offene) { const r = roh({ art: 'bau', ids: b.ids }, an), o0 = r.gelesen && r.optionen[0] ? optS(r.optionen[0], 0, r) : null;
      /* „für sich allein“ heißt: nur die Schichten DIESER Baustelle. Mit einer Annahme (jemand fällt aus) löst der Kern sonst auch die Schichten anderer Baustellen mit und zählt sie hier doppelt. */
      const eigen = o0 ? o0.wahl.filter(x => x.bn === b.bn) : [], o = o0 ? { wahl: eigen, ger: eigen.reduce((n, x) => n + x.min, 0), p: [...new Set(eigen.flatMap(x => x.bes.map(q => q.p)))].filter(i => i >= 0), f: [...new Set(eigen.filter(x => x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0).map(x => x.fz.f))] } : null;
      l.push({ b: b.b, bn: b.bn, off: b.ab /* offen ab jetzt, wie der Balken darüber: Was vorbei ist, zählt hier nicht mit */, ger: o ? o.ger : 0, p: o ? o.p : [], f: o ? o.f : [] }); wege.push({ b: b.b, bn: b.bn, wahl: o ? o.wahl : [] });
      if (o) for (const x of o.wahl) { for (const q of x.bes) { const k = wer.get(q.p) || []; k.push({ bn: b.bn, von: x.von, bis: x.bis }); wer.set(q.p, k); } if (x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0) { const k = wagen.get(x.fz.f) || []; k.push({ bn: b.bn, von: x.von, bis: x.bis }); wagen.set(x.fz.f, k); } } }
    /* dieselbe Person (mit 11 Std. Ruhe dazwischen) oder dasselbe Fahrzeug (zur selben Zeit) an zwei Baustellen */
    const kreuz = (m, ruhe) => { const d = []; for (const [i, k] of m) { const bs = new Set(k.map(x => x.bn)); if (bs.size < 2) continue; if (k.some((x, a) => k.some((y, c) => c > a && x.bn !== y.bn && x.von < y.bis + ruhe && y.von < x.bis + ruhe))) d.push({ i, bn: [...bs] }); } return d; };
    const doppelt = kreuz(wer, 660).map(x => ({ p: x.i, bn: x.bn })), doppeltFz = kreuz(wagen, 0).map(x => ({ f: x.i, bn: x.bn }));
    /* nacheinander entschieden: Jede Baustelle nimmt für sich ihren besten Weg ; die nächste rechnet mit dem, was dann noch frei ist. */
    let a = anN(an), summeNach = 0; const folge = [];
    for (const b of offene) { const f2 = { art: 'bau', ids: b.ids }, r = roh(f2, a), o = r.gelesen ? r.optionen[0] : null, ger = o ? o.minutenGerettet : 0; folge.push({ b: b.b, bn: b.bn, ger }); summeNach += ger; if (o && o._o) a = { ...a, gen: [...a.gen, { f: f2, an: a, rang: 1, weg: [] }] }; }
    /* naiv: Jede Baustelle greift für sich zu, in dieser Reihenfolge, OHNE neu zu rechnen. Eine Schicht, deren Person (11 Std. Ruhe) oder Fahrzeug
       schon an einer anderen Baustelle steht, ist dann nur auf dem Papier gerettet: Der erste Zugriff nimmt der nächsten Baustelle ihre erste Wahl. */
    const belP = new Map(), belF = new Map(), naivL = [], stoss = []; let naivSumme = 0, naivWeg = 0;
    const kollP = (i, x, bn) => (belP.get(i) || []).some(y => y.bn !== bn && x.von < y.bis + 660 && y.von < x.bis + 660), kollF = (i, x, bn) => (belF.get(i) || []).some(y => y.bn !== bn && x.von < y.bis && y.von < x.bis);
    for (const g of wege) { let ger = 0, weg = 0;
      for (const x of g.wahl) { const hatF = !!(x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0), pk = x.bes.map(q => q.p).find(i => kollP(i, x, g.bn)), fk = hatF && kollF(x.fz.f, x, g.bn) ? x.fz.f : -1;
        if (pk != null || fk >= 0) { weg += x.min; stoss.push({ id: x.id, bn: g.bn, b: g.b, p: pk == null ? -1 : pk, f: fk, min: x.min, von: x.von, bis: x.bis }); continue; }
        ger += x.min; for (const q of x.bes) belP.set(q.p, [...(belP.get(q.p) || []), { bn: g.bn, von: x.von, bis: x.bis }]); if (hatF) belF.set(x.fz.f, [...(belF.get(x.fz.f) || []), { bn: g.bn, von: x.von, bis: x.bis }]); }
      naivL.push({ b: g.b, bn: g.bn, ger, weg }); naivSumme += ger; naivWeg += weg; }
    /* Gegenprobe am gemeinsamen Plan: Steht dort jemand (oder ein Fahrzeug) an zwei Baustellen zugleich? Erwartet: 0. */
    const zP = new Map(), zF = new Map(); for (const x of (w.opt[0] ? w.opt[0].wahl : [])) { for (const q of x.bes) zP.set(q.p, [...(zP.get(q.p) || []), { bn: x.bn, von: x.von, bis: x.bis }]); if (x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0) zF.set(x.fz.f, [...(zF.get(x.fz.f) || []), { bn: x.bn, von: x.von, bis: x.bis }]); }
    const zusDoppelt = kreuz(zP, 660).length + kreuz(zF, 0).length;
    /* Motor 4, ausdrücklich: Wer bekommt die Person? Für jede Person, die einzeln gerechnet von zwei Baustellen verlangt wird: wo jede Baustelle sie haben wollte,
       wo sie im gemeinsamen Plan steht, und wer an den anderen Stellen steht (oder dass die Stelle offen bleibt). */
    const gem = new Map((w.opt[0] ? w.opt[0].wahl : []).map(x => [x.id, x]));
    const streit = doppelt.map(d => {
      const will = wege.flatMap(g => g.wahl.filter(x => x.bes.some(q => q.p === d.p)).map(x => ({ id: x.id, o: x.o, b: g.b, bn: g.bn, von: x.von, bis: x.bis, min: x.min, fn: (x.bes.find(q => q.p === d.p) || {}).fn || '', mit: x.bes.map(q => q.p) }))).sort((a, c) => a.von - c.von || (a.bn < c.bn ? -1 : 1));
      let luecke = null; for (let i = 0; i < will.length; i++) for (let j = i + 1; j < will.length; j++) { const a = will[i], c = will[j]; if (a.bn === c.bn) continue; const g = Math.max(c.von - a.bis, a.von - c.bis); if (g < 660 && (luecke == null || g < luecke)) luecke = g; }
      /* nur die Schichten, um die es wirklich geht: Sie überschneiden sich mit einer Schicht einer ANDEREN Baustelle, oder es lägen weniger als 11 Std. Ruhe dazwischen */
      const imStreit = x => will.some(y => y.bn !== x.bn && x.von < y.bis + 660 && y.von < x.bis + 660), ruhig = will.filter(x => !imStreit(x)).length;
      const l = will.filter(imStreit).map(x => { const z = gem.get(x.id), hat = !!(z && z.bes.some(q => q.p === d.p)), statt = z && !hat ? z.bes.filter(q => q.p >= 0 && !x.mit.includes(q.p)).map(q => ({ p: q.p, fn: q.fn })) : [];
        return { id: x.id, o: x.o, b: x.b, bn: x.bn, von: x.von, bis: x.bis, min: x.min, fn: x.fn, hat, statt, offen: !z, ohne: !!z && !hat && !statt.length }; });
      const ids = new Set(will.map(x => x.id)), sonst = [...gem.values()].filter(x => !ids.has(x.id) && x.bes.some(q => q.p === d.p)).map(x => ({ id: x.id, b: x.b, bn: x.bn, von: x.von, bis: x.bis }));
      return { p: d.p, luecke, l, ruhig, sonst };
    });
    return { gelesen: true, l, summe: l.reduce((n, x) => n + x.ger, 0), zusammen: w.opt[0] ? w.opt[0].ger : 0, doppelt, doppeltFz, nach: { summe: summeNach, l: folge }, naiv: { summe: naivSumme, weg: naivWeg, l: naivL, stoss }, zusDoppelt, streit, voll: w.suche.voll, knoten: w.suche.knoten };
  }
  /* Motor 4: Was macht ein Weg dieses Falls mit der ganzen Woche? Jeder Weg wird übernommen gedacht, dann die Woche neu gesucht. */
  function gegen(f, an) {
    const r = roh({ art: 'fall', id: f.id }, an); if (!r.gelesen) return { gelesen: false, grund: r.grund };
    const offen = (w, a) => (w.gelesen ? (w.optionen[0] ? w.optionen[0].minutenOffen : w.lage.danach.minutenOffen) + spaetVon(w, a).spaet : null), w0 = roh({ art: 'woche' }, an), frei = offen(w0, an);
    const offenJe = (w, a) => { const m = new Map(); if (!w.gelesen) return m; for (const z of (w.optionen[0] ? L(w.optionen[0].woche) : L(w.woche))) if (z.minutenOffen) m.set(z.baustelle, (m.get(z.baustelle) || 0) + z.minutenOffen); const bn = new Map(L(w.woche).map(z => [z.schichtId, z.baustelle])); for (const q of spaetVon(w, a).gen) if (q[2]) m.set(bn.get(q[0]), (m.get(bn.get(q[0])) || 0) + q[2]); return m; }, je0 = offenJe(w0, an);
    const l = r.optionen.map(o => { const a = { ...anN(an), gen: [...anN(an).gen, { f: { art: 'fall', id: f.id }, an: anN(an), rang: o.rang }] }, w = roh({ art: 'woche' }, a), je = offenJe(w, a); return { rang: o.rang, rest: offen(w, a), voll: !!(w.gelesen && w.suche.vollstaendig), bau: [...je].map(([bn, m]) => [bn, bi(bn), m - (je0.get(bn) || 0)]).filter(q => q[2] > 0).sort((x, y) => y[2] - x[2]) }; });
    const gut = l.filter(x => x.rest != null).sort((a, b) => a.rest - b.rest || a.rang - b.rang)[0];
    return { gelesen: true, id: f.id, frei, l, rat: gut ? gut.rang : (r.optionen[0] ? 1 : 0), voll: !!(w0.gelesen && w0.suche.vollstaendig), knoten: w0.gelesen ? w0.suche.knoten : 0 };
  }
  /* die Auswahl eines Ziels, so wie der Kern sie gefunden hat: Beim Übernehmen gilt genau sie (zielWeg) */
  const zielMerk = (a, b, an, r) => { if (ZROH.size > 40) ZROH.delete(ZROH.keys().next().value); for (const zid of new Set([a, b])) if (zid != null) ZROH.set(schluessel({ art: 'ziel', zid }, an), r.option || null); return r; };
  /* Motor 1: vom Ziel her. Wie zieleVon / umkehrenFuer der App, mit den Annahmen als Störung. */
  function ziel(f, an) {
    const w = KERN.wocheHolen(eingang(an)); if (!w.gelesen) return { gelesen: false, grund: w.grund };
    /* Wer an seinem eingetragenen Tag abwesend ist, fällt aus, genau wie in der ganzen Woche (KERN.schonAusgefallen), auch auf Schichten, die schon vorbei sind: Er war nicht da und ist ausgeruht. Sein Fahrzeug steht dann für die Übergabe bereit. Sonst sagt das Ziel „es fehlt ein Fahrzeug“, und die Empfehlung nimmt eins. */
    const st = stoerung(an, w.welt); const weg = new Map(L(w.welt.personal.ressourcen).map(p => [p.id, L(p.eigenschaften && p.eigenschaften.sperren)])); st.ohnePersonen.push(...L(w.welt.personal.zuteilungen).filter(z => z.segment && L(weg.get(z.ressourceId)).some(q => q.von <= z.segment.von && z.segment.von < q.bis)).map(z => ({ id: z.ressourceId, von: z.segment.von, bis: z.segment.bis })));
    const kommend = L(w.welt.engagements).filter(e => e.segment.bis > w.jetzt && e.segment.von < w.bis && !davor(e));
    const K = kommend.length ? KERN.besteKombination(w.welt, st, { ...w.opt, umfang: kommend.map(e => e.engagementId), anzahl: 1, nebenwirkungen: false }) : { betroffen: [] }, je = new Map();
    for (const b of K.betroffen) je.set(b.baustelle, [...(je.get(b.baustelle) || []), b]);
    const offVon = ids => { const g = new Set(ids); return K.betroffen.reduce((n, b) => n + (g.has(b.engagementId) ? b.minuten : 0), 0); }, T3 = TAG0 + 3 * 1440, in3 = kommend.filter(e => e.segment.von < T3), nacht = e => { const h = +KERN.berlinTeile(e.segment.von).uhr.slice(0, 2); return h >= 20 || h < 4; }, n3 = in3.filter(nacht);
    const frist = [{ id: 'tage3', t: 'Die nächsten drei Tage halten', b: -1, ids: in3.map(e => e.engagementId), bis: T3 }, { id: 'naechte3', t: 'Die nächsten drei Nächte halten', b: -1, ids: n3.map(e => e.engagementId), bis: T3 + 360 }].filter(q => q.ids.length).map(q => ({ ...q, off: offVon(q.ids) }));
    /* „Morgen“ steht am Ende der Liste: Die Plätze der anderen Ziele bleiben, wie sie waren (Chef, 25.12.2026) */
    const nOff = ids => { const g = new Set(ids); return new Set(K.betroffen.filter(b => g.has(b.engagementId)).map(b => b.engagementId)).size; }, mo = kommend.filter(e => e.segment.von >= TAG0 + 1440 && e.segment.von < TAG0 + 2880).map(e => e.engagementId), morgen = mo.length ? [{ id: 'morgen', t: 'Morgen ist alles besetzt', b: -1, ids: mo, bis: TAG0 + 2880, off: offVon(mo) }] : [];
    const ziele = [{ id: 'woche', t: 'Die ganze Woche hält', b: -1, ids: kommend.map(e => e.engagementId), off: K.betroffen.reduce((n, b) => n + b.minuten, 0) }, ...frist, ...[...je].map(([n, l]) => ({ id: 'bau:' + n, t: '„' + (n || 'Baustelle ohne Namen') + '“ hält', b: bi(n), ids: kommend.filter(e => e.baustelle === n).map(e => e.engagementId), off: l.reduce((s, b) => s + b.minuten, 0) })).sort((a, b) => b.off - a.off), ...morgen];
    const z = ziele.find(q => q.id === f.zid) || ziele[0], r = zielMerk(f.zid, z.id, an, KERN.wasMuessteSein(w.welt, st, { ...w.opt, funktionText: KERN.funktionName, ziel: z.ids })), bisVon = new Map(r.schritte.map(s => [s.engagementId, s]));
    const o = r.option ? optS({ rang: 1, titel: '', satz: '', minutenGerettet: 0, minutenSicher: 0, minutenOffen: 0, lage: { minutenGefordert: 0, minutenGedeckt: 0, minutenOffen: 0, minutenZuBestaetigen: 0, schichten: 0, schichtenOffen: 0 }, schritte: [], _o: r.option }) : null, will = new Set(z.ids);
    /* Material je Schicht, wie der Kern es liest: Es hängt nicht davon ab, wer einspringt. Nicht gelesen bleibt null. So sagt die Tafel des Ziels dasselbe wie das Fenster des Ja. */
    const matDa = !!(w.welt.material && Array.isArray(w.welt.material.artikel)), lese = matDa && o ? KERN.schichtenLesen(w.welt) : new Map(), matVon = id => (!matDa ? null : ((lese.get(id) || {}).bed || {}).material || 'ohne');
    const s = (o ? o.wahl : []).filter(x => will.has(x.id) && bisVon.has(x.id)).map(x => ({ ...x, mat: matVon(x.id), spaet: bisVon.get(x.id).bis, text: bisVon.get(x.id).text, sicher: bisVon.get(x.id).sicher })).sort((a, b) => a.spaet - b.spaet);
    const gesch = kommend.filter(e => e.geschuetzt).length;
    /* Schicht für Schicht, woraus die offenen Stunden dieses Ziels bestehen: ohne vollständiges Team ('person'), oder mit Team, aber ohne nutzbares Fahrzeug ('fahrzeug'). warum = was der Kern sagt, wenn kein Schritt die Schicht rettet. */
    const warum = new Map(L(K.offen).map(x => [x.engagementId, L(x.gruende).map(g => g.text)])), stunden = K.betroffen.filter(x => will.has(x.engagementId)).map(x => ({ id: x.engagementId, o: oi(x.engagementId), b: bi(x.baustelle), bn: x.baustelle, von: x.segment.von, bis: x.segment.bis, off: x.minuten, art: L(x.offen).length || !L(x.ursachen).some(u => u.code === 'FAHRZEUG_OFFEN') ? 'person' : 'fahrzeug', gr: L(x.ursachen).map(u => u.text), warum: warum.get(x.engagementId) || [] })).sort((a, c) => a.von - c.von || (a.bn < c.bn ? -1 : 1));
    /* kleinste Lockerung: Wie viele der fehlenden Dinge werden höchstens ZUR SELBEN ZEIT gebraucht? Liegen die Schichten nacheinander, genügt eines für alle (Personen: mit 11 Std. Ruhe). */
    const segVon = new Map(kommend.map(e => [e.engagementId, e.segment])), gleichVon = (ids, ruhe) => { const g = L(ids).map(id => segVon.get(id)).filter(Boolean); let mx = 0; for (const a of g) mx = Math.max(mx, g.filter(b => b.von <= a.von && a.von < b.bis + ruhe).length); return mx; };
    /* Probe auf „nichts wird verschoben“: Steht eine einspringende Person zur selben Zeit schon in einer anderen Schicht des Plans? Erwartet: 0. */
    const zutA = L(w.welt.personal.zuteilungen), versch = s.reduce((n, x) => n + x.bes.filter(q => q.p >= 0 && zutA.some(t => mi(t.ressourceId) === q.p && t.engagementId !== x.id && t.segment && t.segment.von < x.bis && x.von < t.segment.bis)).length, 0);
    /* die Fahrer, an denen dieses Ziel hängt: einem Fahrzeug zugeordnet UND in einer Schicht des Ziels eingeteilt */
    const lenker = new Set(L(w.welt.fahrzeug && w.welt.fahrzeug.belegt).filter(b => b.rolle === 'zuordnung').map(b => b.personId)), fahrer = [...new Set(L(w.welt.personal.zuteilungen).filter(q => will.has(q.engagementId) && lenker.has(q.ressourceId)).map(q => mi(q.ressourceId)))].filter(i => i >= 0).slice(0, 6);
    return { gelesen: true, ziele: ziele.map(q => ({ id: q.id, t: q.t, b: q.b, off: q.off, nOff: nOff(q.ids), ids0: q.ids, n: q.ids.length, bis: q.bis || null })), zid: z.id, frist: z.bis || null, nSchichten: z.ids.length, fahrer, haelt: r.haelt, erreichbar: r.erreichbar, min: r.minuten, s, stunden, fehlt: r.fehlt.map(x => ({ code: x.code, fn: x.funktion ? KERN.funktionName(x.funktion) : '', n: x.anzahl, text: x.text, rolle: x.rolle, o: L(x.engagementIds).map(oi), gleich: x.code === 'FUEHRERSCHEIN' ? null : gleichVon(x.engagementIds, x.code === 'PERSON' ? 660 : 0) })), versch, nicht: r.nicht.map(x => ({ o: oi(x.engagementId), b: bi(x.baustelle), bn: x.baustelle, gr: L(x.gruende).map(g => g.text) })), satz: r.satz, ng: L(r.nichtGelesen), voll: !!r.suche.vollstaendig, gesch, matDa, jetzt: w.jetzt };
  }
  /* Die EINE Regel für jede Grenze und jedes Budget dieser Seite: Liegt schon das Bekannte darüber → 'ueber'. Hat ein Posten keinen Preis → 'offen' (zu bestätigen).
     Erst wenn alles einen Preis hat und die Summe passt → 'haelt'. Ohne Grenze gibt es kein Urteil. */
  const grenze = (max, bekannt, offen) => (max == null ? '' : bekannt > max + .005 ? 'ueber' : offen > 0 ? 'offen' : 'haelt');
  /* Arbeitsminuten je Platz, wenn jemand erst um „an“ da ist: dieselbe Pausenregel wie im Kern der App (verlustBei). Wer später kommt, arbeitet nie länger. */
  const ohnePause = d => (d >= 600 ? d - 60 : d > 540 ? d - 45 : d > 360 ? d - 30 : Math.max(0, d));
  const arbeitAb = (von, bis, an) => { const d = bis - von, rest = Math.max(0, d - Math.max(0, an - von)); return Math.min(ohnePause(rest), ...[361, 541, 600].filter(x => x > rest && x <= d).map(ohnePause)); };
  /* Auswahl für ein Ziel in Minuten: die wenigsten Mittel (Personen + Fahrzeuge), dann die kleinste Überschreitung. Und umgekehrt. */
  function zielWahl(s, ziel, deckel) {
    const n = s.length, sum = s.reduce((a, x) => a + x.min, 0), mittel = l => { const p = new Set(), f = new Set(); for (const i of l) { s[i].bes.forEach(q => p.add(q.p)); if (s[i].fz && s[i].fz.art !== 'bleibt' && s[i].fz.f >= 0) f.add(s[i].fz.f); } return { p: [...p], f: [...f] }; };
    const fertig = (l, voll) => { const m = mittel(l), min = l.reduce((a, i) => a + s[i].min, 0); return { i: [...l].sort((a, b) => s[a].spaet - s[b].spaet), min, sicher: l.reduce((a, i) => a + (s[i].sicher ? s[i].min : 0), 0), p: m.p, f: m.f, ueber: Math.max(0, min - ziel), voll }; };
    const ord = s.map((_, i) => i).sort((a, b) => s[b].min - s[a].min), rest = []; let acc = 0; for (let k = n - 1; k >= 0; k--) { acc += s[ord[k]].min; rest[k] = acc; }
    const GRENZE = 150000;
    /* Mit Obergrenze: deckel = { max: €, von: Liste von Schritt-Nummern → € der bekannten Mehrkosten, mit .offen (Zahl der Posten ohne Preis) und .lauf (dasselbe Schritt für Schritt) }.
       Eine Auswahl mit einem unbekannten Preis ist nicht billig, sie ist noch nicht berechnet. Darum getrennt:
       fest  = alles hat einen Preis, das Ziel ist erreicht, die billigste ;
       teil  = alles hat einen Preis, die Summe bleibt unter der Grenze, die meisten Stunden (nur wenn das ganze Ziel die Grenze sprengt) ;
       offen = das Ziel ist erreicht, aber mindestens ein Posten hat keinen Preis (die wenigsten solchen Posten, dann der kleinste bekannte Betrag).
       Vorn steht, was vollständig berechnet ist und passt ; offen kommt nur nach vorn, wenn es nichts Vollständiges unter der Grenze gibt. */
    const mitDeckel = erg => {
      if (!deckel || deckel.max == null || !n) return erg; const max = deckel.max, eps = .005, offenVon = deckel.von.offen || (() => 0), GR = 250000; let voll = true;
      const lauf0 = () => { const l = []; return { rein: i => l.push(i), raus: () => l.pop(), eur: () => (l.length ? deckel.von(l) : 0), offen: () => (l.length ? offenVon(l) : 0) }; }, ohne = s.map((_, i) => offenVon([i])), ganz = ord.filter(i => !ohne[i]);
      const suche = (ix, blatt, weiter) => { const la = (deckel.von.lauf || lauf0)(), R0 = [], O0 = []; let a = 0, o = 0, knoten = 0; for (let k = ix.length - 1; k >= 0; k--) { a += s[ix[k]].min; o += ohne[ix[k]]; R0[k] = a; O0[k] = o; } const l = [];
        (function such(k, min) { if (knoten++ > GR) return; const c = la.eur(), q = la.offen(); if (blatt(l, min, c, q) || k >= ix.length || !weiter(min, R0[k], c, q, O0[k])) return; l.push(ix[k]); la.rein(ix[k]); such(k + 1, min + s[ix[k]].min); la.raus(ix[k]); l.pop(); such(k + 1, min); })(0, 0); if (knoten > GR) voll = false; };
      let fest = null, teil = null, offen = null; const mehr = (c, min, b) => c > b.c + eps || (c > b.c - eps && min >= b.min);
      suche(ganz, (l, min, c) => { if (fest && mehr(c, min, fest)) return true; if (min < ziel) return false; fest = { l: [...l], c, min }; return true; }, (min, r) => min + r >= ziel);
      if (!fest || fest.c > max + eps) suche(ganz, (l, min, c) => { if (c > max + eps) return true; if (min > 0 && (!teil || min > teil.min || (min === teil.min && c < teil.c - eps))) teil = { l: [...l], c, min }; return false; }, (min, r, c) => !teil || min + r > teil.min || (min + r === teil.min && c < teil.c - eps));
      if (ohne.some(Boolean)) suche(ord, (l, min, c, o) => { if (offen && (o > offen.o || (o === offen.o && mehr(c, min, offen)))) return true; if (min < ziel) return false; if (o) offen = { l: [...l], c, min, o }; return true; }, (min, r, c, o, oRest) => min + r >= ziel && (o > 0 || oRest > 0));
      const weg = (art, x) => { const c = Math.round(deckel.von(x.l) * 100) / 100, o = offenVon(x.l); return { art, wahl: fertig(x.l, voll), kosten: c, offen: o, urteil: grenze(max, c, o), ziel: x.min >= ziel }; };
      const W = [...(fest ? [weg('fest', fest)] : []), ...(teil ? [weg('teil', teil)] : []), ...(offen ? [weg('offen', offen)] : [])], rang = { haelt: 0, offen: 1, ueber: 2 }; W.sort((a, b) => rang[a.urteil] - rang[b.urteil] || a.offen - b.offen || b.wahl.min - a.wahl.min);
      const v = W[0], zk = fest ? Math.round(deckel.von(fest.l) * 100) / 100 : null; return { ...erg, deckel: { max, wege: W, urteil: v.urteil, haelt: v.urteil === 'haelt' && v.ziel, wahl: v.wahl, kosten: v.kosten, zielKosten: zk, fehlt: zk != null && zk > max + eps ? Math.round((zk - max) * 100) / 100 : 0, voll } };
    };
    if (!n || sum <= ziel) return mitDeckel({ wenig: fertig(s.map((_, i) => i), true), knapp: null, erreicht: sum >= ziel && n > 0, max: sum });
    let bw = null, bk = null, knoten = 0; const besser = (a, b, erst) => !b || (erst === 'mittel' ? a.m < b.m || (a.m === b.m && (a.u < b.u || (a.u === b.u && a.l.length < b.l.length))) : a.u < b.u || (a.u === b.u && (a.m < b.m || (a.m === b.m && a.l.length < b.l.length))));
    (function such(k, l, min) { if (knoten++ > GRENZE) return; if (min >= ziel) { const m = mittel(l), c = { l: [...l], m: m.p.length + m.f.length, u: min - ziel }; if (besser(c, bw, 'mittel')) bw = c; if (besser(c, bk, 'ueber')) bk = c; return; } if (k >= n || min + rest[k] < ziel) return; l.push(ord[k]); such(k + 1, l, min + s[ord[k]].min); l.pop(); such(k + 1, l, min); })(0, [], 0);
    const voll = knoten <= GRENZE, W = fertig(bw.l, voll), Kn = fertig(bk.l, voll);
    return mitDeckel({ wenig: W, knapp: Kn.i.join() === W.i.join() ? null : Kn, erreicht: true, max: sum });
  }
  /* Motor 5: jeder Ausfall einzeln, mit dem echten Ersatz des Kerns. fort(fertig, von, bisher) meldet den Fortschritt, höchstens alle 150 ms ; bisher = die Ausfälle, die bis hierher Schichten aufreißen, die größten zuerst. */
  function halt(f, an, fort) {
    const w = KERN.wocheHolen(eingang(an)); if (!w.gelesen) return { gelesen: false, grund: w.grund }; if (w.jetzt >= w.bis) return { gelesen: false, grund: 'Die Woche ist zu Ende.' };
    const a = anN(an), welt = a.ab.length || a.aus.length || a.fz.length ? KERN.stoerungAnwenden(w.welt, stoerung(an, w.welt)) : w.welt, lauf = KERN.schwachstellenLauf(welt, { ...w.opt, bis: w.bis }); let x = lauf.next(), zuletzt = -1e9;
    const kurz = l => [...L(l)].sort((a, b) => b.minutenBetroffen - a.minutenBetroffen).slice(0, 6).map(q => ({ art: q.art, i: q.art === 'person' ? mi(q.id) : q.art === 'fahrzeug' ? fi(q.id) : -1, hn: q.art === 'haus' ? String((L((w.welt.betten || {}).unterkuenfte).find(u => u && String(u.id) === String(q.id)) || {}).name || '') : '', betr: q.minutenBetroffen, verl: q.minutenVerloren, bn: q.baustellen }));
    while (!x.done) { if (fort && performance.now() - zuletzt >= 150) { fort(x.value.fertig, x.value.von, { n: L(x.value.punkte).length, p: kurz(x.value.punkte) }); zuletzt = performance.now(); } x = lauf.next(); } const r = x.value;
    const bt = w.welt.betten || {}, uq = (bt.quellen || {})['Unterkünfte'] || 'nicht gelesen';
    return { gelesen: true, uk: { gelesen: uq === 'gelesen', n: L(bt.unterkuenfte).length, betten: L(bt.unterkuenfte).reduce((m, u) => m + L(u.betten || u.plaetze).length, 0) }, n: r.geprueft, voll: !!r.vollstaendig, ng: L(r.nichtGelesen), satz: r.satz, p: r.punkte.map(q => ({ art: q.art, i: q.art === 'person' ? mi(q.id) : q.art === 'fahrzeug' ? fi(q.id) : -1, hid: q.art === 'haus' ? String(q.id) : '', hn: q.art === 'haus' ? String((L(bt.unterkuenfte).find(u => u && String(u.id) === String(q.id)) || {}).name || '') : '', n: q.schichten, betr: q.minutenBetroffen, verl: q.minutenVerloren, bed: q.minutenBedingt, einzel: !!q.einzelpunkt, knapp: !!q.knapp, bn: q.baustellen, b: q.baustellen.map(bi), o: q.engagementIds.map(oi), fn: q.funktionen.map(x => KERN.funktionName(x)), grund: q.grund || '', text: q.text })), bau: r.baustellen.map(q => ({ b: bi(q.baustelle), bn: q.baustelle, n: q.punkte, min: q.minuten })) };
  }
  /* Ein Punkt genau: Deckung, echter Ersatz, und der Rückfall, wenn auch der Ersatz absagt. */
  function punkt(f, an) {
    const r = roh({ art: 'punkt', wie: f.wie, i: f.i, hid: f.hid }, an), s = schlank(r, an); if (!s.gelesen) return s; const o = s.opt[0] || null;
    if (o && o.p.length) { const r2 = roh({ art: 'punkt', wie: f.wie, i: f.i, hid: f.hid, ohne: o.p }, an), s2 = schlank(r2, an); s.rueck = s2.gelesen ? { opt: s2.opt[0] || null, ohne: s2.ohne, off: s2.lage.d.off, voll: s2.suche.voll } : null; } else s.rueck = null;
    /* Fällt auch das Ersatzfahrzeug aus: dieselbe Frage noch einmal, das Ersatzfahrzeug als weitere Panne. */
    if (o && o.f.length) { const an2 = { ...an, fz: [...new Set([...L(an.fz), ...o.f])] }, r3 = roh({ art: 'punkt', wie: f.wie, i: f.i, hid: f.hid }, an2), s3 = schlank(r3, an2); s.rueckFz = s3.gelesen ? { opt: s3.opt[0] || null, ohne: s3.ohne, off: s3.lage.d.off, f: o.f, voll: s3.suche.voll } : null; } else s.rueckFz = null;
    return s;
  }
  /* Ein Mensch wählt die Person selbst: Darf sie, ist sie frei, was deckt sie? Derselbe Richter wie bei jedem Vorschlag ; k = sein Urteil je Platz, das beste zählt. */
  function person(f, an) {
    const r = roh(f, an), s = schlank(r, an); if (!s.gelesen) return s; const rg = { gewaehlt: 0, moeglich: 1, ausgeschlossen: 2 }, l = L(r._k && r._k.kandidaten).filter(k => k.engagementId === f.sid && k.personId === maId[f.p]).sort((a, b) => rg[a.stand] - rg[b.stand] || L(a.gruende).length - L(b.gruende).length);
    s.k = l.length ? { stand: l[0].stand, fn: KERN.funktionName(l[0].funktion), gr: [...new Set(L(l[0].gruende).map(g => g.text))], codes: L(l[0].gruende).map(g => g.code) } : null; return s;
  }
  const frage = (f, an, fort) => mitSchein(an, () => antwort(f, an, fort));
  function antwort(f, an, fort) {
    switch (f.art) { case 'fall': return fall(f, an); case 'woche': return woche(f, an); case 'einzeln': return einzeln(f, an); case 'gegen': return gegen(f, an); case 'ziel': return ziel(f, an); case 'halt': return halt(f, an, fort); case 'punkt': return punkt(f, an); case 'person': return person(f, an); case 'bau': return schlank(roh(f, an), an); }
    return { gelesen: false, grund: 'Unbekannte Frage.' };
  }
  /* Der Ausgangsstand (ohne Annahmen): was die Seite gleich zeigt, zuerst. Jede Antwort kann neue Fragen nennen (Ziele, Ausfälle). */
  /* Läuft die Absicherung in ihrem eigenen Rechner (stand.js), rechnet der eine nur sie (teil 'halt') und der andere alles übrige (teil 'rest'). */
  function* vorabFolge(teil) {
    /* 100 ms Vorsprung für den ersten Rechner: Starten beide zugleich, wartet Machbarkeit am Schreibtisch rund 60 ms länger. Wer Absicherung schon drückt, beendet die Pause sofort (gemessen 26.12.2026) */
    if (teil === 'halt') { yield { pause: 100 }; const v = [...punkteVor(yield { art: 'halt' })]; if (v.length) yield v[0]; yield { pause: 1500 }; for (const q of v.slice(1)) yield q; return; }   /* der erste Ausfall gleich, die übrigen erst, wenn die Seite steht */
    /* zuerst, was Machbarkeit, Ziel, Empfehlung und Absicherung als erste Antwort zeigen ; die Vergleiche der Fälle (gegen) dauern am längsten und kommen danach */
    const ids = Object.keys(Z.faelle); yield { art: 'woche' }; const z = yield { art: 'ziel', zid: 'woche' }; for (const id of ids) yield { art: 'fall', id }; const h = teil === 'rest' ? null : yield { art: 'halt' }; for (const id of ids) yield { art: 'gegen', id }; yield { art: 'einzeln' }; for (const q of L(z && z.ziele).slice(1)) yield { art: 'ziel', zid: q.id };
    yield* punkteVor(h);
  }
  function* punkteVor(h) { for (const p of L(h && h.p).slice(0, 40)) yield p.hid ? { art: 'punkt', wie: p.art, i: p.i, hid: p.hid } : { art: 'punkt', wie: p.art, i: p.i }; }
  /* Dieselbe Lage? Nur die Uhr ging weiter, keine Schicht hat dazwischen begonnen oder geendet, und es ist keine Viertelstunde her: dann gilt das Gerechnete weiter, mit SEINER Uhrzeit. */
  function gleicheLage(a, b) {
    if (!a || !b || a.heute !== b.heute || !(b.jetzt >= a.jetzt) || b.jetzt - a.jetzt >= 15) return false;
    if (L(b.welt && b.welt.engagements).some(e => [e.segment.von, e.segment.bis].some(t => t > a.jetzt && t <= b.jetzt))) return false;
    return JSON.stringify({ ...a, jetzt: 0 }) === JSON.stringify({ ...b, jetzt: 0 });
  }
  return { los, frage, schluessel, zielWahl, grenze, arbeitAb, AN0, vorabFolge, gleicheLage, faelle: () => Object.keys(Z.faelle),
    /* Der Stand eines Fahrzeugs, wie ihn der Fuhrpark führt (nicht aus dem Zwischenspeicher): { status, sperre } ; null = nicht gelesen */
    fzStand: o => { const f = Z && L(Z.welt && Z.welt.fahrzeug && Z.welt.fahrzeug.fahrzeuge).find(q => q.id === objFz[o]), e = f && f.eigenschaften; return e ? { status: e.status || '', sperre: e.sperre || '' } : null; },
    stand: () => ({ heute: Z.heute, jetzt: Z.jetzt, montag: MONTAG, sonntag: SONNTAG, bis: BIS }) };
})();
/* Im Hintergrund: Fragen der Reihe nach beantworten ; veraltete Fragen (ältere Fassung der Annahmen) werden übersprungen.
   Ist nichts gefragt, rechnet er den Ausgangsstand vor, Frage für Frage, und schickt jede Antwort sofort. Eine Frage der Seite geht immer vor.
   s = Nummer des Datenstands: Eine Antwort zu alten Daten erkennt die Seite daran und wirft sie weg. */
if (typeof WorkerGlobalScope !== 'undefined' && typeof self !== 'undefined' && self instanceof WorkerGlobalScope) {
  const reihe = [], fertig = new Set(), schon = new Map();   /* schon: auf eine Frage hin beantwortet, das Vorausrechnen nimmt es und rechnet es nicht noch einmal */
  let laeuft = false, neueste = 0, stand = 0, folge = null, letzte, pause = 0, uhr = 0;
  const rechne = (k, f, an, mehr) => { let r; try { r = RECHNER.frage(f, an, (a, b, c) => self.postMessage({ k, s: stand, fort: [a, b, c] })); } catch (x) { r = { gelesen: false, grund: 'Die Rechnung ist abgebrochen: ' + String((x && x.message) || x).slice(0, 160) }; } self.postMessage({ k, s: stand, r, ...mehr }); return r; };
  const vor = () => { const n = folge.next(letzte); letzte = undefined; if (n.done) { folge = null; self.postMessage({ vorabFertig: 1, s: stand }); return; } if (n.value.pause) { pause = n.value.pause; return; } const k = RECHNER.schluessel(n.value, RECHNER.AN0); if (schon.has(k)) { letzte = schon.get(k); return; } letzte = rechne(k, n.value, RECHNER.AN0, { vor: 1 }); fertig.add(k); };
  /* Zuerst, worauf die offene Ansicht wartet (eil). Dann die ganze Woche und ihr Ziel: Damit antwortet Machbarkeit. Die einzelnen Fälle folgen in der Reihe, in der die Seite sie fragt */
  let eil = ''; const naechste = () => { const i = eil ? reihe.findIndex(q => q.k === eil) : -1; return reihe.splice(i >= 0 ? i : Math.max(0, reihe.findIndex(q => q.f && (q.f.art === 'woche' || (q.f.art === 'ziel' && q.f.zid === 'woche')))), 1)[0]; };
  const weiter = () => { const d = naechste(); if (d) { if (d.s !== stand || fertig.has(d.k)) { /* gehört zu alten Daten, oder die Antwort ist schon unterwegs */ } else if (d.nr < neueste && !d.halten) self.postMessage({ k: d.k, s: stand, weg: 1 }); else { const r = rechne(d.k, d.f, d.an); if (folge || d.f.art === 'halt') schon.set(d.k, r); } } else if (folge) vor(); if (!reihe.length && !folge) { laeuft = false; return; } if (pause && !reihe.length) uhr = setTimeout(() => { uhr = 0; weiter(); }, pause); else setTimeout(weiter, 0); pause = 0; };
  const an = () => { if (!laeuft) { laeuft = true; setTimeout(weiter, 0); } else if (uhr) { clearTimeout(uhr); uhr = 0; setTimeout(weiter, 0); } };   /* eine Frage beendet die Pause sofort */
  self.onmessage = e => { const d = e.data; if (d.eil) { eil = d.eil; return; } if (d.los) { stand = d.s || 0; reihe.length = 0; fertig.clear(); schon.clear(); letzte = undefined; RECHNER.los(d.los); folge = d.vorab ? RECHNER.vorabFolge(d.vorab) : null; self.postMessage({ bereit: 1, s: stand }); if (folge) an(); return; } neueste = Math.max(neueste, d.nr || 0); reihe.push({ ...d, s: d.s || 0 }); an(); };
}
