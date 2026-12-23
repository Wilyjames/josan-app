const FALLE = id => FALL.find(f => f.id === id);
/* Leitung (Geschäftsführung, Administrator): alle offenen Fälle. Jedes andere Profil: seine Fälle, zuerst die, bei denen es selbst dran ist.
   Darin gilt überall dieselbe Reihenfolge (klar.js): was eine Schicht kostet, das Nächste zuerst, dann die Woche, das Büro, die App. */
const FAELLE = {};
function faelleVon(p) { if (p === 'lo') return []; if (FAELLE[p]) return FAELLE[p]; const l = KLAR.leitung(p), q = FALL.filter(f => f.id !== 'lohn-aussen' && (l || f.p.split(' ').includes(p))); return (FAELLE[p] = q.sort((a, b) => (l ? 0 : (b.werc === p) - (a.werc === p)) || KLAR.nach(a, b))); }
function faelle() { return faelleVon(S.profil); }
const F = () => FALLE(S.fall) || KEINER, stufe = () => Math.max(0, Math.min(F().s.length - 1, Math.floor(S.t / DAU))), schritt = () => F().s[stufe()], hatFall = () => faelle().length > 0;
/* ein Weg der Szene: [von, nach, Figur, Farbe, Art, Stil] ; Art 'w' = wartet am Start (gestrichelt) ; Stil = ['wartet', Wort an der Linie], wenn der Grund dastehen soll */
const wegVon = w => { const [von, nach, fig, f, a, st] = w; return { von, nach, r: Wege.route(ort(von), ort(nach)), fig, c: C[f] || C.lila, a: a || 'm', ...(st ? { st } : {}) }; };
const ereignis = i => { const e = FAKT[i], n = HORT(e.nach), v = HORT(e.von), b = e.b >= 0 ? 'bs.' + e.b : '', w = []; if (v !== n) w.push([v, n, e.fig, e.c, 'm']); if (b) w.push([n, b, e.fig, e.c, 'm']); return { o: n, c: C[e.c], w: w.map(wegVon), b: {}, ziel: b, plus: n, k: /bestaetigt|abgelehnt/.test(e.a) ? '3' : /^plan|schicht_|aenderung/.test(e.a) ? '2' : /ist_|praesenz|checkin/.test(e.a) ? '4' : '0' }; };
/* Audit 23.12. (Seite 5): Vom jetzigen Schritt aus liegt der nächste schon auf der Karte, gestrichelt und mit den Worten „als Nächstes“. Er ist nicht passiert: Auf ihm ist nichts unterwegs.
   Genommen wird der nächste Schritt mit einem anderen Weg als dem jetzigen, höchstens drei Striche. */
function naechsteWege(f, W) {
  const da = new Set(W.flatMap(q => [oid(q.von) + '>' + oid(q.nach), oid(q.nach) + '>' + oid(q.von)]));
  for (const s of f.s.slice(f.j + 1)) { const l = s.w.filter(q => q[0] && q[1] && ort(q[0]) !== ort(q[1]) && !da.has(oid(q[0]) + '>' + oid(q[1]))).slice(0, 3); if (l.length) return l.map(q => ({ ...wegVon(q), a: 'm', c: s.art === 'danach' ? C.lila : C.blau, st: ['probe', 'als Nächstes'], ohne: 1, naechst: 1 })); }
  return [];
}
function szene() {
  if (S.live) return ereignis(S.live.i); if (S.modus === 1) return ereignis(S.vf);
  if (S.modus === 3) { const h = RE.m.kommt.k.h[S.hor], g = new Set(), l = [...h.jo.map(q => q[0]), ...h.rot.map(q => q[5] && OBJ[q[5][2]] ? OBJ[q[5][2]].l.find(y => /^bs\./.test(y)) : null)].filter(k => k && O[oid(k)] && oid(k) !== 'zw.tuerme' && !g.has(k) && g.add(k)).slice(0, 6); return { o: 'ort.zeit', c: C.gelb, w: l.map(k => wegVon(['vo', k, 'uhr', h.k === '1h' ? 'rot' : 'gelb', 'v'])), k: '0', b: {}, org: 'org.voraus' }; }
  if (S.modus === 2) return simSzene();
  if (!hatFall()) return S.profil === 'lo' ? { o: 'prof.lohn', c: C.soft, w: [], k: '6', b: {} } : { o: oid(S.profil), c: !UNGELESEN.has('faelle') && ohneFall(S.profil) ? C.gelb : C.soft, w: [], k: '0', b: {} };   /* kein Fall: Das eigene Haus steht vorn */
  const s = schritt(), f = F();
  if (S.folgen) { const st = oid(f.ort), g = new Set(); return { o: st, c: C[s.c], k: s.k, b: s.b || {}, w: s.r.filter(x => oid(x.k) !== st && !g.has(x.k) && g.add(x.k)).map(x => wegVon([f.ort, x.k, FOLGF[x.k] || 'blatt', x.a === 'x' ? 'rot' : x.a === 'w' ? 'gelb' : 'mint', 'm'])), folgen: 1 }; }
  const W = s.w.map(wegVon); if (s.art === 'jetzt') W.push(...naechsteWege(f, W));
  return { o: oid(s.o), c: C[s.c], w: W, k: s.k, b: s.b || {}, an: s.an, ziel: f.b >= 0 ? 'bs.' + f.f.b : f.ort, plan: s.art === 'plan' || s.art === 'danach' };
}
/* ---------- Die Wege kommen aus der Rechnung (R) mit den Annahmen der Probe. Nichts ist vorbereitet: Jede Ansicht fragt R. ---------- */
const NM = i => (i >= 0 && MA[i] ? MA[i].n : 'Name nicht gelesen'), FZN = i => (i >= 0 && OBJ[i] ? OBJ[i].n : 'Fahrzeug'), stdM = m => (m == null ? 'nicht gelesen' : std(m / 60)), ABC = i => 'ABCDEF'[i] || '?';
const PKEY = { einsatzleiter: 'el', projektmanager: 'pm', teamleiter: 'tl', lnb: 'ln', statistiker: 'st', verwaltung: 'vw', qm: 'qm', fuhrpark: 'fp', fahrgemeinschaft: 'fg', unterkunft: 'uk', material: 'ma', kraftstoff: 'kr', master: 'ad', mitarbeiter: 'mi', sakra: 'sa', chefin: 'gf', lohn: 'lo' };
/* Die Form, die Tafeln und Fenster schon kennen ; x ist der gerechnete Weg selbst (Personen, Fahrzeuge, Schichten, Kette, Bedingungen). */
/* Der Titel zählt, was man auf der Karte sieht: verschiedene Personen und verschiedene Fahrzeuge (der Rechenkern zählt Fahrzeugwechsel je Schicht). */
const titelO = o => { const nf = o.wahl.filter(s => s.fz && s.fz.art !== 'bleibt').length, t = [o.p.length ? (o.p.length === 1 ? '1 Person springt ein' : o.p.length + ' Personen springen ein') : '', o.f.length ? (o.f.length === 1 ? '1 Fahrzeug wechselt' : o.f.length + ' Fahrzeuge wechseln') + (nf > o.f.length ? ' (in ' + nf + ' Schichten)' : '') : ''].filter(Boolean).join(', '); return t || o.titel; };
/* std = was mit der Anfahrt noch zu schaffen ist (ANFAHRT) ; voll = wie der Rechenkern ohne Fahrzeiten rechnet ; anf = die Anfahrt dieses Vorschlags. Fehlt eine Fahrzeit, ist std nur eine Obergrenze (anf.wartet). */
const altO = r => { const o = ANFAHRT.nurErreichbar(r), anf = ANFAHRT.plan(o), std = Math.max(0, o.ger - anf.verl) / 60; return ({ n: titelO(o), t: o.satz, std, voll: o.ger / 60, anf, si: Math.min(std, o.sic / 60), p: o.p.map(NM), f: o.f.map(FZN), raenge: [o.rang], s: o.schritte.map(q => [q.text, q.p >= 0 ? NM(q.p) : '', q.o, q.f >= 0 ? FZN(q.f) : '', q.zb, null]), w: o.warum.map(t => t.replace(/Option (\d)/g, (_, d) => 'Vorschlag ' + ABC(d - 1))), neb: o.eff.map(e => [e.text, e.min ? e.min / 60 : 0]), x: o }); };
/* Ein Ziel oder ein Plan rettet auch Schichten, denen nur ein Fahrzeug fehlt. Der Rechenkern zählt in o.ger nur, was der Wochenplan als offen führt: Hier zählen alle Schichten des Vorschlags, wie nach der Übernahme auch. */
const altZiel = a => { return { ...a, std: Math.max(0, a.anf.voll - a.anf.verl) / 60, voll: a.anf.voll / 60 }; };
/* Fällt eine Schicht weg, die niemand mehr erreicht, können zwei Vorschläge gleich werden: Dann steht nur der erste da (raenge = welche Vorschläge des Rechenkerns er vertritt). */
const zeichenO = o => o.x.wahl.map(s => s.id + ':' + s.bes.map(q => q.p + '.' + q.fn).join('+') + ':' + (s.fz && s.fz.art !== 'bleibt' ? s.fz.f : '')).join(';'), einmal = l => { const m = new Map(), da = []; for (const o of l) { const k = zeichenO(o), v = m.get(k); if (v && o.x.wahl.length && (v.x.ur || o.x.ur)) { v.raenge.push(...o.raenge); continue; } m.set(k, o); da.push(o); } return da; };
/* die Empfehlung des Rechenkerns (g.rat = Rang) in der Liste, die man sieht */
const ratIn = (l, g) => (g && g.gelesen && g.rat ? Math.max(0, l.findIndex(o => o.raenge && o.raenge.includes(g.rat))) : 0);
const RF = () => (hatFall() ? R.fall(S.fall) : null), ALT = r => { if (!r || !r.gelesen) return []; const k = ANFAHRT.stand(); if (!r.alt || r.altK !== k) { r.alt = einmal(r.opt.map(altO)); r.altK = k; } return r.alt; };
/* Drei Fälle haben keine gerechneten Wege, sondern Handgriffe der App (Fahrzeug zuordnen, an den Beleg erinnern …): Sie bleiben, wie die App sie nennt. */
const GERECHNET = id => !!ZUSATZ.kern.faelle[id], statO = (o, i) => (o.x ? o : Object.assign(o, { x: { statisch: 1, rang: i + 1, titel: o.n, satz: o.t || '', ger: (o.std || 0) * 60, sic: (o.si || 0) * 60, off: 0, kette: [], bed: [], schritte: [], eff: [], hand: [], wahl: [], p: [], f: [], fp: 'app:' + i + ':' + o.n, warum: o.w || [], lage: null } }));
const opts = () => (!hatFall() ? [] : GERECHNET(S.fall) ? ALT(RF()) : F().f.opt.map(statO)), moeglich = o => !!o, wegSatz = (o, i) => (o.x && o.x.statisch ? `Vorschlag ${ABC(i)}: ${o.n}.${o.t ? ' ' + o.t : ''}` : `Vorschlag ${ABC(i)}: ${o.n}. ${std(o.std)} gerettet${o.si > .04 ? ', davon ' + std(o.si) + ' sicher' : ''}${o.std - o.si > .04 ? ', Zusage fehlt noch' : ''}.`);
/* Empfohlen wird der Weg, der der ganzen Woche am wenigsten nimmt (Motor 4) ; bis das gerechnet ist: der erste Weg des Rechenkerns. */
const rat = () => { if (hatFall() && !GERECHNET(S.fall)) return F().f.opt.length ? 0 : -1; const r = RF(); if (!r || !r.gelesen || !r.opt.length) return -1; const i = ratIn(ALT(r), R.gegen(S.fall)); return typeof GED !== 'undefined' && GED.rat ? GED.rat(S.fall, i) : i; };
/* Was aus einem Weg folgt, bis zum Nachweis und zur Rechnung. Der Rechenkern zählt jede Stunde an dem Bahnhof, an dem sie hängen bleibt ;
   hier wird sie weitergetragen: Was an Bahnhof 2 wieder geplant ist, muss bestätigt, gearbeitet, nachgewiesen, freigegeben und berechnet werden. */
const FLUSST = ['sind wieder beauftragt', 'sind wieder geplant', 'warten auf die Zusage', 'können gearbeitet werden', 'brauchen einen Leistungsnachweis', 'gehen zur Freigabe (Lohn bleibt außen)', 'können auf die Rechnung'], FLUSSX = ['fehlen im Auftrag', 'fehlen im Plan', 'sind nicht bestätigt', 'werden nicht gearbeitet', 'bekommen keinen Leistungsnachweis', 'werden nicht freigegeben', 'fehlen auf der Rechnung'];
const fluss = kette => { let s = 0; return kette.map(g => ({ nr: g.nr, label: g.label, min: -(s += g.min) })); };
/* ue = die Übernahme dieses Weges, wenn es sie gibt: Bahnhof 3 ist dann die Zusage ; ab Bahnhof 4 zählt nur, was auch machbar ist, abzüglich der Verspätung (NEHMEN.bahnhof) */
const flussZ = (kette, sicher, ue) => fluss(kette).filter(g => g.min).map(g => { const u = ue && typeof NEHMEN !== 'undefined' && NEHMEN.bahnhof ? NEHMEN.bahnhof(ue, g.nr, g.min) : null; return u ? { n: 'Bahnhof ' + g.nr + ' · ' + g.label, t: u.t, e: u.e, a: u.a, k: 'g' + g.nr } : { n: 'Bahnhof ' + g.nr + ' · ' + g.label, t: stdM(Math.abs(g.min)) + ' ' + (g.min > 0 ? (g.nr === 3 && sicher ? 'sind bestätigt' : FLUSST[g.nr - 1]) : FLUSSX[g.nr - 1]), e: (g.min > 0 ? '+' : '−') + stdM(Math.abs(g.min)), a: g.min > 0 ? (g.nr === 3 && !sicher ? 'w' : 'ok') : 'x', k: 'g' + g.nr }; });
const folgenO = (o, ue) => [...flussZ(o.wirk || o.kette, o.sic >= o.ger, ue), ...o.bed.filter(q => q.d && q.d !== q.v).map(q => ({ n: q.label, t: q.saetze[0] || (q.v ? 'vorher: ' + { gut: 'erfüllt', achtung: 'fehlt noch', rot: 'blockiert' }[q.v] : 'neu'), e: { gut: 'erfüllt', achtung: 'fehlt noch', rot: 'blockiert' }[q.d], a: q.d === 'rot' ? 'x' : q.d === 'achtung' ? 'w' : 'ok', k: 'bed.' + q.key })), ...o.eff.filter(e => e.art !== 'FEHLT_ANDERSWO').slice(0, 3).map(e => ({ n: PN[PKEY[e.profil]] || 'Der Zwilling', t: e.text, e: e.min ? stdM(e.min) : 'beachten', a: 'w', k: PKEY[e.profil] || 'zw' }))];
/* Wege auf der Karte: genau die Personen und Fahrzeuge der gewählten Schritte, von ihrem Platz zur Baustelle. */
const FZORT = d => { for (const k in O) if (O[k].art === 'fahrzeug' && O[k].d === d) return k; return 'fp'; };
const wahlWege = (l, c = 'lila') => { const w = []; for (const x of l) { const z = x.b >= 0 ? 'bs.' + x.b : 'bs'; x.bes.forEach(q => { if (q.p >= 0) w.push(['ma.' + q.p, z, 'mensch', c, 'v']); }); if (x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0) w.push([FZORT(x.fz.f), z, 'wagen', c, 'v']); } return w; };
function wegeO(f, o) { const z = f.b >= 0 ? 'bs.' + f.b : f.ort, w = o.x ? wahlWege(o.x.wahl, 'lila').map(q => [q[0], q[1], q[2], q[3], 'm']) : []; if (!w.length) w.push(['ha', f.ort, 'hand', 'lila', 'm']); const g = new Set(); return w.filter(q => q[0] !== q[1] && !g.has(q[0] + q[1]) && g.add(q[0] + q[1])).slice(0, 8).map(q => (q[1] === 'bs' ? [q[0], z, q[2], q[3], q[4]] : q)); }
/* Der Schritt „Danach“ eines Falls: IMMER aus dem einen gewählten Weg gebaut (Karte, Text, Stunden, Personen, Folgen). */
/* ue = die Übernahme dieses Weges. Was die Karte erzählt, hängt an ihrem Stand (NEHMEN.kartenStand): Nur ein zugesagter UND machbarer Weg zeigt Leute, die losgehen.
   Sonst wartet der Weg gestrichelt am Start, und der Grund steht an der Linie. Titel und Farbe des Schritts erzählen dann keinen Erfolg. */
function danachBau(fall, o, i, zustand, ue) {
  const k = fall.s.findIndex(q => q.art === 'danach'); if (!o) { if (k >= 0) fall.s.splice(k, 1); return; }
  const M = o.x && typeof NEHMEN !== 'undefined' && NEHMEN.kartenStand ? NEHMEN.kartenStand(o, ue || null) : null;
  const SS = M && NEHMEN.stundenSatz ? NEHMEN.stundenSatz(o, ue || null) : '';   // nach der Antwort zählen die Stunden der Übernahme: zugesagt, gesichert, geleistet, verfallen
  const J = fall.s[fall.j], f = fall.f, z = f.b >= 0 ? 'bs.' + f.b : fall.ort, d = { z: 'Danach', d: zustand || 'noch nicht passiert', l: 'Vorschlag ' + ABC(i) + ': ' + o.n, t: M ? M.t : 'So kann es ausgehen', x: (SS ? 'Vorschlag ' + ABC(i) + ': ' + o.n + '. ' + SS : wegSatz(o, i)) + ' ' + (zustand ? zustand[0].toUpperCase() + zustand.slice(1) + '.' : 'Gerechnet, nicht ausgeführt.' + (M && M.satz ? ' ' + M.satz : '')), o: z, c: M ? M.c : 'mint', k: J.k.replace(/[!?]/, ''), b: {}, an: 1, w: wegeO(f, o).map(q => (M && M.wartet ? [q[0], q[1], q[2], M.c, 'w', ['wartet', M.wort]] : q)), r: o.x ? folgenO(o.x, ue || null) : J.r, machbar: M ? M.machbar : null, h: f.b >= 0 ? { ['bs.' + f.b]: [5, 4] } : J.h, q: 7, art: 'danach', weg: i, fp: o.x ? o.x.fp : '' };
  if (k >= 0) fall.s[k] = d; else fall.s.push(d);
}
/* Beim Laden und nach jeder Rechnung: Jeder Fall zeigt die Wege des Rechenkerns für den heutigen Stand der Annahmen. */
function fallGleich() {
  for (const fall of FALL) { if (!GERECHNET(fall.id)) { const g = typeof NEHMEN !== 'undefined' ? NEHMEN.von(fall.id) : null, l = fall.f.opt.map(statO), i = g ? g.i : Math.min(AN.gewaehlt[fall.id] || 0, Math.max(0, l.length - 1)); danachBau(fall, l[i], i, g ? g.wort() : '', g); continue; } const r = R.fall(fall.id); if (!r) continue; const l = ALT(r), g = typeof NEHMEN !== 'undefined' ? NEHMEN.von(fall.id) : null;
    fall.f.opt = l; const i = g ? g.i : Math.min(AN.gewaehlt[fall.id] || 0, Math.max(0, l.length - 1)); danachBau(fall, g ? g.o : l[i], i, g ? g.wort() : '', g); }
}
const KOMB = () => { const w = R.woche(); if (!w || !w.gelesen) return []; const k = ANFAHRT.stand() + (R.ziel('woche') ? '+' : ''); if (!w.komb || w.kombK !== k) { w.komb = einmal(w.opt.map(altO)).map((a, i) => { const o = a.x.ur || a.x, zw = R.ziel('woche'), voll = a.anf.voll, mit = zw && zw.gelesen; return { ...a, ...(mit ? { std: (voll - a.anf.verl) / 60, voll: voll / 60 } : {}), w: o.warum.map(t => t.replace(/Option (\d)/g, (_, d) => 'Plan ' + ABC(d - 1))), t: 'Plan ' + ABC(i), u: o.satz, of: (mit ? STUNDEN.rechne(zw, o.wahl).off - voll + a.anf.verl : o.off + a.anf.verl) / 60, pl: w.plaene.filter(p => a.raenge.includes(p.rang)).map(p => p.titel) }; }); w.kombK = k; } return w.komb; }, HALT = RE.m.halt.h;
/* Vom Ziel her: das gewählte Ziel, die gewünschten Stunden, und genau die Schritte, die dafür nötig sind. */
const ZIELE = () => { const z = R.ziel('woche'); return z && z.gelesen ? z.ziele : null; }, ZIEL = () => { const l = ZIELE(); if (l) return R.ziel((l[S.zi] || l[0]).id); const z = R.ziel('woche'); return z && !z.gelesen ? z : null; };
const MZ = () => { const l = ZIELE(); return l ? l[S.zi] || l[0] : { t: 'Die ganze Woche hält' }; };
/* h = Stellung des Reglers in ganzen Stunden ; die letzte Stellung ist genau das Mögliche, auf die Minute (H = Ziel in Stunden, nicht abgeschnitten).
   Mit einer Obergrenze gibt es mehrere Auswahlen (q.deckel.wege) ; S.zk wählt eine, 0 = die erste. Die Suche wird gemerkt, bis sich Ziel, Grenze oder ein Preis ändert. */
const ZSM = new WeakMap();
/* pool = die Schritte, die noch zu erreichen sind (ANFAHRT.zuSpaet) ; k.i zählt in diesem pool. max und die Stunden des Ziels zählen weiter alles, was der Rechenkern für möglich hält: Was davon nach der Anfahrt bleibt, sagt der Streifen.
   Ist mehr verlangt, als zu erreichen ist, gehören die unerreichbaren Schichten zur Rechnung (weg), aber nie zu den Schritten (n). */
function zielWahlT(z, zh, zd, zk) {
  const pool = z.s.filter(s => !ANFAHRT.zuSpaet(s)), max = z.s.reduce((a, x) => a + x.min, 0), pmax = pool.reduce((a, x) => a + x.min, 0), hmax = Math.max(0, Math.ceil(max / 60 - 1e-9)), h = zh == null ? Math.max(1, hmax) : Math.max(1, Math.min(zh, Math.max(1, hmax))), ziel = Math.min(h * 60, max), mitD = zd != null && KOSTEN.darf() && pool.length > 0, key = ANFAHRT.stand() + '|' + ziel + '|' + (mitD ? zd + '|' + KOSTEN.stempel() : '');
  let m = ZSM.get(z); if (!m) ZSM.set(z, m = new Map()); if (!m.has(key)) { if (m.size > 40) m.clear(); m.set(key, RECHNER.zielWahl(pool, Math.min(ziel, pmax), mitD ? { max: zd, von: KOSTEN.schnell(pool) } : null)); }
  const q = m.get(key), k = q.deckel ? (q.deckel.wege[zk] || q.deckel.wege[0]).wahl : zk && q.knapp ? q.knapp : q.wenig; return { z, pool, weg: ziel > pmax && !q.deckel ? z.s.filter(ANFAHRT.zuSpaet) : [], H: ziel / 60, h, hmax, max, ziel, q, k, n: k.i.map(i => pool[i]), r: k.min / 60 };
}
function zielSchritte() { const z = ZIEL(); return !z || !z.gelesen ? null : zielWahlT(z, S.zh, S.zd, S.zk); }
function simSzene() {
  const lw = (l, m = 8) => { const g = new Set(); return l.filter(q => ort(q[0]) !== ort(q[1]) && !g.has(q[0] + q[1]) && g.add(q[0] + q[1])).slice(0, m).map(wegVon); };
  if (S.sim === 0) { const o = opts()[S.opt] || opts()[0]; if (!o) return { o: oid(F().ort), c: C.lila, w: [], k: '0', b: {} }; return { o: F().f.b >= 0 ? 'bs.' + F().f.b : oid(F().ort), c: C.lila, w: lw(wegeO(F().f, o).map(q => [q[0], q[1], q[2], 'lila', 'v'])), k: F().s[F().j].k.replace('!', '?'), b: {} }; }
  if (S.sim === 6) { const z = WW.szene(); return { o: z.o, c: C.lila, w: lw(z.bs.map(b => ['bs.' + b, 'zw', 'lupe', z.rot.has(b) ? 'rot' : 'lila', 'v'])), k: '3?', b: {}, um: 1 }; }
  if (S.sim === 1) { const q = zielSchritte(), b = q && q.z.ziele.find(y => y.id === q.z.zid); return { o: b && b.b >= 0 ? 'bs.' + b.b : 'bs', c: C.lila, w: q ? lw(wahlWege(q.n), 12) : [], k: '3?', b: {}, um: 1 }; }
  if (S.sim === 2) { const w = R.woche(), g = w && w.gelesen ? w.bau.filter(q => q.off > 0 && q.b >= 0) : []; return { o: 'zw.tuerme', c: C.lila, w: lw(g.map(q => ['bs.' + q.b, 'zw', 'lupe', 'lila', 'v'])), k: '3?', b: w && w.gelesen ? Object.fromEntries(w.bed.filter(q => q.d === 'rot' || q.d === 'achtung').map(q => [q.key, q.d === 'rot' ? 'x' : 'w'])) : {}, alleB: 1 }; }
  if (S.sim === 3) { const k = KOMB()[S.wert] || KOMB()[0]; return { o: 'org.vorschlag', c: C.lila, w: k ? lw(wahlWege(k.x.wahl), 12) : [], k: '3?', b: {} }; }
  if (S.sim === 4) { if (S.art4 === 2) { const z = KRISE.szene(); if (z) return z; } if (S.art4 === 1) { const q = HALT.s[S.szen][1][S.sz] || HALT.s[S.szen][1][0]; return { o: q[4][0] ? oid(q[4][0]) : 'org.sim', c: q[2] ? C.rot : C.lila, w: lw(q[4].map(o => ['sm', o, 'alarm', q[2] ? 'rot' : 'lila', 'v'])), k: '3?', b: {} }; } const h = R.halt(), p = h && h.gelesen ? h.p[S.schock] || h.p[0] : null; if (!p) return { o: 'org.sim', c: C.lila, w: [], k: '4?', b: {} }; const von = p.art === 'fahrzeug' ? FZORT(p.i) : p.i >= 0 ? 'ma.' + p.i : 'mi', c = p.verl ? 'rot' : 'gelb', bs = p.b.filter(b => b >= 0), z = bs.length ? 'bs.' + bs[0] : 'bs'; return { o: z, c: C[c], w: lw([...bs.map(b => [von, 'bs.' + b, 'alarm', c, 'v']), [z, 'ln', 'blatt', c, 'v'], [z, 'st', 'rechnung', c, 'v']]), k: '4?', b: {} }; }
  { const o = opts()[S.opt]; if (o && o.x) return { o: 'prof.statistiker', c: C.lila, w: lw([...wahlWege(o.x.wahl), ['kr', 'st', 'beleg', 'lila', 'v']]), k: '7?', b: {} }; }
  return { o: 'prof.statistiker', c: C.lila, w: lw([...RE.m.kosten.c.p.slice(0, 4).map(q => ['bs.' + q[0], 'st', 'rechnung', 'lila', 'v']), ['kr', 'st', 'beleg', 'lila', 'v']].filter(q => q[0] !== 'bs.-1')), k: '7?', b: {} };
}
/* ---------- Regelkreis: jeder Schritt ist ein Organ des Zwillings ---------- */
const ORGANE = ['org.sinne', 'org.voraus', 'org.vorschlag', 'org.sim', 'org.haende', 'org.stimme', 'org.gedaechtnis'], KREISN = ['Sehen', 'Vorausdenken', 'Vorschlagen', 'Durchspielen', 'Handeln', 'Melden', 'Lernen'];
const phase = () => S.live ? 1 : S.modus === 0 ? (hatFall() ? schritt().q : 0) : S.modus === 1 ? 7 : S.modus === 2 ? 4 : 2;
const kreis = () => { const q = phase(), c = MODI[S.modus][2]; return `<div class="kreis" style="--t:${c}"><div class="split"><small>So arbeitet der Zwilling</small><b>${KREISN[q - 1] || 'Ruht'}</b></div><div class="ring">${ORGANE.map((o, i) => `<button data-do="organ:${i}" class="${i + 1 === q ? 'an' : i + 1 < q ? 'war' : ''}" title="${KREISN[i]}" aria-label="${KREISN[i]}${i + 1 === q ? ', jetzt' : ''}">${ico(icV(o))}</button>`).join('')}</div></div>`; };
