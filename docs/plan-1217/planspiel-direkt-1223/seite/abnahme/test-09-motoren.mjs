// Abnahme 09 · Die fünf Motoren, jeder mit seiner entscheidenden Probe (Pflichtenheft, Abschnitt 6 ; Audit V2).
// Jede Zahl wird in der Seite aus R, RECHNER, KOSTEN und den gelesenen Plandaten nachgerechnet und mit dem Text der Tafel verglichen: nie ein fester Satz.
//   Motor 1 · Vom Ziel zum Plan     Motor 2 · Machbarkeit     Motor 3 · Auswirkungen     Motor 4 · Die Planempfehlung     Motor 5 · Ausfallsicherheit
// Zu jedem Motor: mindestens ein Bild je Größe und eine Gegenprobe. Aufruf: node abnahme/test-09-motoren.mjs [datei.html]
// In den Ergebnissen stehen keine Namen und keine Beträge: Was Namen oder Geld vergleicht, läuft in der Seite und kommt als wahr/falsch zurück.
import { probe, direktDa } from './lib.mjs';
const LANG = 420000;
const rechne = async (T, d, ms = 350) => { await T.tu(d, ms); await T.rechnet(LANG); };
const zu = async (T, t) => { await T.js((t) => { const h = [...document.querySelectorAll('#tafelR h3, #tafelR h2, #tafelR p, #tafelR .vgl, #tafelR .genau')].find(x => x.textContent.includes(t)); if (h) h.scrollIntoView({ block: 'start' }); }, t); await T.p.waitForTimeout(250); };
/* vor jedem Teil: kein Fenster, keine Übernahme, keine Annahme, keine Kostengrenze */
const sauber = async (T) => { await T.js(() => { try { act('zu'); } catch (e) { /* kein Fenster offen */ } let n = 0; while (AN.genommen.length && n++ < 6) act('rueck'); if (AN.zahl()) act('anleer'); S.zd = null; }); await T.p.waitForTimeout(300); await T.rechnet(LANG); };

/* Eine Welt, in der zwei Baustellen dieselbe Person verlangen: Seit bei Gleichstand die Person mit weniger offenen Punkten vorgeht, streitet sich in der Musterwoche niemand mehr.
   Die Probe sucht dann einen Ausfall, der den Streit schafft, und setzt ihn als Annahme. Gibt die Nummer der Person zurück, oder -1. */
const streitSetzen = async (T) => { const n = 120;
  for (let i = 0; i < n; i++) { let q = null; for (let k = 0; k < 200 && !q; k++) { q = await T.js(i => { const e = R.hole({ art: 'einzeln' }, { ...AN.s(), aus: [i] }, 1); return e ? { dp: e.l && e.doppelt ? e.doppelt.length : 0, weg: e.naiv ? e.naiv.weg : 0, mehr: e.naiv ? e.zusammen > e.naiv.summe : false } : null; }, i); if (!q) await T.p.waitForTimeout(40); }
    if (q && q.dp && q.weg && q.mehr) { await T.js(i => act('anSetz:aus:' + i), i); await T.rechnet(LANG); return i; } } return -1; };
/* ---------- Motor 2 · einzeln gegen zusammen ---------- */
const lies2 = (T) => T.js(() => {
  const e = R.einzeln(), w = R.woche(); if (!e || !e.l || !w || !w.gelesen) return null;
  const und = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]), minT = m => Math.round(m).toLocaleString('de-DE') + ' Min.';
  document.querySelectorAll('#tafelR details').forEach(d => { d.open = true; }); /* die Rechnung im Einzelnen steht jetzt zum Aufklappen */
  const t = document.getElementById('tafelR').innerText, plan = w.opt[0] ? w.opt[0].wahl : [], je = new Map(), wag = new Map();
  plan.forEach(s => { s.bes.forEach(q => { const k = je.get(q.p) || []; k.push(s); je.set(q.p, k); }); if (s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0) { const k = wag.get(s.fz.f) || []; k.push(s); wag.set(s.fz.f, k); } });
  let zugleich = 0; for (const m of [je, wag]) for (const k of m.values()) for (let a = 0; a < k.length; a++) for (let c = a + 1; c < k.length; c++) if (k[a].von < k[c].bis && k[c].von < k[a].bis) zugleich++;
  const nv = e.naiv || null;
  return { n: e.l.length, loesbar: e.l.filter(x => x.ger > 0).length, summe: e.summe, zus: e.zusammen, nach: e.nach.summe, naivS: nv ? nv.summe : null, naivW: nv ? nv.weg : null,
    dp: e.doppelt.length, dpIn2: e.doppelt.every(x => e.l.filter(q => q.p.includes(x.p)).length >= 2), dpText: e.doppelt.every(x => t.includes('Einzeln gerechnet stünde ' + NM(x.p) + ' in derselben Zeit in ' + und(x.bn))),
    dfz: (e.doppeltFz || []).length, dfzText: (e.doppeltFz || []).every(x => t.includes('Einzeln gerechnet führe das Fahrzeug ' + FZN(x.f))), zd: e.zusDoppelt, zugleich, voll: e.voll,
    s: { summe: stdM(e.summe), zus: stdM(e.zusammen), zusMin: minT(e.zusammen), nach: stdM(e.nach.summe), nachMehr: stdM(e.zusammen - e.nach.summe), nachMehrMin: minT(e.zusammen - e.nach.summe), naiv: nv ? stdM(nv.summe) : '', weg: nv ? stdM(nv.weg) : '', mehr: nv ? stdM(e.zusammen - nv.summe) : '', mehrMin: nv ? minT(e.zusammen - nv.summe) : '', kn: e.knoten.toLocaleString('de-DE'), off: stdM(w.lage.d.off) },
    verl: nv ? nv.l.filter(x => x.weg).map(x => x.bn + ' verliert ' + stdM(x.weg)) : [], reihe: e.nach.l.map(x => x.bn).join(', dann '), off: w.lage.d.off, an: AN.zahl(), t };
});
const stimmt2 = (X) => { if (!X) return ['nicht gelesen']; const t = X.t, f = [];
  if (!(X.dp ? X.dpIn2 && X.dpText : /Keine Person (und kein Fahrzeug )?wird von zwei Baustellen zugleich gebraucht/.test(t))) f.push('doppelte Person');
  if (!(X.dfz ? X.dfzText : /[Kk]ein Fahrzeug wird von zwei Baustellen zugleich gebraucht/.test(t))) f.push('Fahrzeug');
  if (!(X.zd === 0 && X.zugleich === 0)) f.push('Gesamtplan');
  if (X.naivW > 0 ? !(t.includes('stehen ' + X.s.weg + ' nur auf dem Papier') && X.verl.length > 0 && X.verl.every(v => t.includes(v)) && t.includes('Wirklich gerettet wären so ' + X.s.naiv) && t.includes('Zusammen gesucht sind es ' + X.s.zus + ': ' + X.s.mehr + ' mehr (' + X.s.mehrMin + ')')) : !/überschneidet sich nichts/.test(t)) f.push('erster Zugriff');
  if (!(t.includes('neu gerechnet (' + X.reihe + '): ' + X.s.nach) && (X.nach < X.zus ? t.includes('Zusammen gerechnet sind es ' + X.s.nachMehr + ' mehr (' + X.s.nachMehrMin + ')') : t.includes('Zusammen gerechnet kommt dasselbe heraus (' + X.s.zusMin + ' auf beiden Wegen)')))) f.push('nacheinander');
  if (!(t.includes('(' + X.s.kn + ' Kombinationen)') && (X.voll ? /Die Suche war vollständig/ : /Die Suche wurde begrenzt/).test(t))) f.push('Suchgrenze');
  return f; };

/* ---------- Motor 4 · die Planempfehlung ---------- */
const lies4 = (T) => T.js(() => {
  const w = R.woche(), e = R.einzeln(), l = KOMB(); if (!w || !w.gelesen || !e || !e.l) return null;
  document.querySelectorAll('#tafelR details').forEach(d => { d.open = true; });
  const minT = m => Math.round(m).toLocaleString('de-DE') + ' Min.', t = document.getElementById('tafelR').innerText, nv = e.naiv || null, aus = [...Object.keys(AN.ab), ...Object.keys(AN.aus)].map(Number);
  return { n: l.length, kn: w.suche.knoten.toLocaleString('de-DE'), voll: !!w.suche.voll, erst: l[0] ? l[0].x.ger : null, stds: l.map(x => x.x.ger), /* wie der Kern vergleicht: ohne Anfahrt, nur was der Wochenplan als offen führt */ zus: e.zusammen, nach: e.nach.summe, naivS: nv ? nv.summe : null, naivW: nv ? nv.weg : null,
    s: { zus: stdM(e.zusammen), zusMin: minT(e.zusammen), nach: stdM(e.nach.summe), nachMehr: stdM(e.zusammen - e.nach.summe), nachMehrMin: minT(e.zusammen - e.nach.summe), naiv: nv ? stdM(nv.summe) : '', weg: nv ? stdM(nv.weg) : '', mehr: nv ? stdM(e.zusammen - nv.summe) : '', mehrMin: nv ? minT(e.zusammen - nv.summe) : '' },
    verl: nv ? nv.l.filter(x => x.weg).map(x => x.bn + ' verliert ' + stdM(x.weg)) : [], empf: (t.match(/Empfohlen/g) || []).length, ohneAusgefallene: l[0] ? l[0].x.wahl.every(s => s.bes.every(q => !aus.includes(q.p))) : null, an: AN.zahl(), t };
});
const lies40 = (T) => T.js(() => {
  const G = R.gegen(S.fall), l = opts(); if (!G || !G.gelesen) return null;
  return { n: l.length, frei: G.frei, voll: G.voll, karten: l.map((x, i) => { const gz = G.l.find(y => y.rang === x.x.rang), b = document.querySelector('#tafelR button.wahl[data-do="opt:' + i + '"]'), t = b ? b.innerText : '';
    return { rest: gz ? gz.rest : null, bau: gz ? gz.bau.length : null, nimmt: !!gz && gz.rest > G.frei, ok: !gz || gz.rest == null ? false : gz.rest > G.frei ? /Dafür (verliert|verlieren|bleiben anderswo) /.test(t) && gz.bau.every(q => t.includes(q[0] + ' ' + stdM(q[2]))) && (!!gz.bau.length || t.includes('bleiben anderswo ' + stdM(gz.rest - G.frei) + ' offen')) : !/Dafür (verliert|verlieren|bleiben)/.test(t) && (t.includes('Nimmt keiner anderen Baustelle etwas weg.') || (l.every((y) => { const g = G.l.find(z => z.rang === y.x.rang); return g && g.rest <= G.frei; }) && (!G.frei || document.getElementById('tafelR').innerText.includes('In der ganzen Woche bleiben danach ' + stdM(G.frei) + ' offen.')) && /Möglichkeiten nimmt einer anderen Baustelle etwas weg\.|Vorschlag nimmt einer anderen Baustelle nichts weg\./.test(document.getElementById('tafelR').innerText))) }; }), an: AN.zahl() };
});

/* ---------- Motor 5 · ein Punkt genau ---------- */
const lies5 = (T) => T.js(() => {
  const h = R.halt(), x = h.p[S.schock] || h.p[0], D = R.punkt(x.art, x.i); if (!D || !D.gelesen) return null;
  const o = D.opt[0] || null, d = D.lage.d, nach = o ? o.off : d.off, g = document.querySelector('#tafelR .genau'), t = g ? g.innerText : '', K = ZUSATZ.kern, jetzt = K.jetzt;
  const zut = K.welt.personal.zuteilungen, P = id => K.p[+String(id).slice(1)], bel = K.welt.fahrzeug.belegt, FI = id => K.f[+String(id).slice(1)], W = R.woche(), vor = W && W.gelesen ? W.lage.d.off : null;
  /* Stunden und Minuten schreibt die Probe hier selbst: So vergleicht sie nicht die Seite mit sich selbst */
  const dt = m => { const h = Math.floor(m / 60), r = m % 60; return (h || !r ? h.toLocaleString('de-DE') + ' Std.' : '') + (h && r ? ' ' : '') + (r ? r + ' Min.' : ''); }, kz = k => { const e = document.querySelector('#tafelR .genau [data-kz="' + k + '"]'); return e ? [+e.dataset.min, e.innerText.replace(/\s+/g, ' ')] : [null, '']; }, zahlDa = (k, m) => kz(k)[0] === m && kz(k)[1].includes(dt(m));
  const text = s => { const e = document.querySelector('#tafelR .genau ' + s); return e ? e.innerText : ''; }, at = text('[data-ausfall]'), eig = Math.max(0, x.betr - x.verl), karte = document.querySelector('#tafelR [data-do="schock:' + h.p.indexOf(x) + '"]');
  const aus = { art: x.art, verl: x.verl, betr: x.betr, hat: !!o, nach, vor, s: { ged: dt(d.ged), gef: dt(d.gef), mit: dt(d.gef - nach), nach: dt(nach), betr: dt(x.betr), verl: dt(x.verl) },
    stunden: t.includes('Ohne Handeln bleiben ' + dt(d.ged) + ' von ' + dt(d.gef) + ' gedeckt (') && t.includes('mit dem besten Ersatz ' + dt(d.gef - nach) + ' (') && t.includes('Offen bleiben dann ' + dt(nach)),
    /* zuerst steht da, was ohne Eingreifen offen ist (Audit 05, Seite 7) ; der Ersatz zählt erst mit der Zusage, darum ist nichts gesichert */
    vier: [...document.querySelectorAll('#tafelR .genau [data-kz]')].map(e => e.dataset.kz).join() === 'offen,besetzbar,bleibt,sicher' && zahlDa('offen', x.betr) && zahlDa('besetzbar', eig) && zahlDa('bleibt', x.verl) && zahlDa('sicher', 0),
    ausfall: at.includes('Der Ausfall reißt ' + dt(x.betr) + ' auf') && (o ? at.includes('Der beste Ersatz könnte davon ' + dt(eig) + ' besetzen, wenn er zusagt') && (x.verl ? at.includes(dt(x.verl) + ' gehen verloren') : at.includes('Dann geht nichts verloren')) : at.includes('Dafür findet die App keinen Ersatz')),
    bilanz: vor != null && d.off - vor === x.betr && (!o || nach === vor + x.betr - o.ger), karte: !!karte && karte.innerText.includes(dt(x.betr)) && karte.innerText.includes(x.verl ? dt(x.verl) + ' ohne Ersatz' : 'hängt an einer Zusage') };
  if (!o) return aus;
  /* der Ersatz: echt (es gibt ihn, er ist nicht der Ausgefallene, keine Annahme nimmt ihn weg) und frei (zur selben Zeit in keiner anderen Schicht ; das Fahrzeug niemandem zugeordnet) */
  const frei = o.wahl.every(s => s.bes.every(q => q.p >= 0 && !zut.some(z => P(z.ressourceId) === q.p && z.engagementId !== s.id && z.segment && z.segment.von < s.bis && s.von < z.segment.bis)));
  const wg = o.wahl.filter(s => s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0), fzFrei = wg.every(s => !bel.some(z => FI(z.ressourceId) === s.fz.f && z.segment && z.segment.von < s.bis && s.von < z.segment.bis));
  Object.assign(aus, { p: o.p.length, f: o.f.length, ger: o.ger, echtP: o.p.every(p => p >= 0 && !!MA[p] && !!MA[p].n && !(x.art === 'person' && p === x.i) && !AN.aus[p] && !AN.ab[p]), echtF: o.f.every(f => f >= 0 && !!FZN(f) && !(x.art === 'fahrzeug' && f === x.i) && !AN.fz[f]), frei, fzFrei,
    nameDa: o.p.every(p => t.includes(NM(p))) && o.f.every(f => t.includes(FZN(f))), gerDa: t.includes('könnte ' + dt(o.ger) + ' besetzen, gesichert ' + (o.sic ? 'sind ' + dt(o.sic) : 'ist noch nichts')) });
  /* letzte Abfahrt je Ersatzperson: Beginn der ersten kommenden Schicht minus Fahrzeit ; eine Schicht, die schon läuft, heißt „sofort“ */
  const je = new Map(); [...o.wahl].sort((a, b) => a.beginn - b.beginn).forEach(s => s.bes.forEach(q => { const e = je.get(q.p) || { p: q.p, lauf: null, erst: null }; if (s.beginn <= jetzt) e.lauf = e.lauf || s; else e.erst = e.erst || s; je.set(q.p, e); }));
  const ab = [...je.values()].map(e => { const z = text('[data-abfahrt="' + e.p + '"]'), fz = e.erst ? KOSTEN.fahrzeit(e.p, e.erst.b) : null, wann = e.erst && fz != null ? e.erst.beginn - fz : null;
    return { lauf: !!e.lauf, erst: !!e.erst, gelesen: fz != null, wann, spaeter: wann != null && wann > jetzt, ok: !!z && (!e.erst || (z.includes(uhrM(e.erst.beginn)) && (fz == null ? z.includes('letzte Abfahrt nicht gelesen') : z.includes('letzte Abfahrt ' + (wann <= jetzt ? 'sofort' : uhrM(wann)))))) && (!e.lauf || z.includes('die Schicht läuft schon: sofort los')) }; });
  const zeiten = ab.filter(a => a.erst).map(a => (a.wann != null ? a.wann : null)).filter(v => v != null), frueh = zeiten.length ? Math.min(...zeiten) : null, gt = text('[data-gueltig]'), wk = wg.filter(s => s.beginn > jetzt).sort((a, b) => a.beginn - b.beginn)[0] || null;
  Object.assign(aus, { ab: ab.map(a => ({ lauf: a.lauf, erst: a.erst, gelesen: a.gelesen, spaeter: a.spaeter, ok: a.ok })), abOk: ab.every(a => a.ok),
    gueltig: /^Gültig:/.test(gt) && gt.includes('Stand ' + AN.stand + ' Uhr') && (o.p.length ? (frueh == null || frueh <= jetzt || gt.includes('bis ' + uhrM(frueh) + ' Uhr')) && (!ab.some(a => a.lauf) || gt.includes('Für die laufende Schicht nur noch sofort')) : !wk || gt.includes('bis ' + uhrM(wk.beginn) + ' Uhr')),
    gueltigBis: o.p.length ? (frueh == null ? '' : uhrM(frueh)) : wk ? uhrM(wk.beginn) : '' });
  /* Rückfall: ein anderer echter Ersatz (nicht der erste, nicht der Ausgefallene), mit Stunden */
  const rp = D.rueck && D.rueck.opt ? D.rueck.opt : null, rf = D.rueckFz && D.rueckFz.opt ? D.rueckFz.opt : null, tp = text('[data-rueck="p"]'), tf = text('[data-rueck="f"]');
  Object.assign(aus, { rueckP: o.p.length ? (D.rueck ? (rp ? rp.p.length > 0 && rp.p.every(p => !o.p.includes(p) && !(x.art === 'person' && p === x.i)) && tp.includes('könnte ' + dt(rp.ger) + ' besetzen, ' + dt(rp.off) + ' bleiben offen') && rp.p.every(p => tp.includes(NM(p))) : tp.includes((D.rueck.voll === false ? 'Dann ist bisher kein Ersatz gefunden (die Suche war begrenzt): ' : 'Dann findet die App keinen Ersatz mehr: ') + dt(D.rueck.off) + ' bleiben offen')) : false) : null,
    rueckF: o.f.length ? (D.rueckFz ? (rf ? rf.f.every(f => !o.f.includes(f) && !(x.art === 'fahrzeug' && f === x.i)) && tf.includes('könnte ' + dt(rf.ger) + ' besetzen, ' + dt(rf.off) + ' bleiben offen') && rf.f.every(f => tf.includes(FZN(f))) : tf.includes((D.rueckFz.voll === false ? 'Dann ist bisher kein Ersatzfahrzeug gefunden (die Suche war begrenzt): ' : 'Dann findet die App kein Ersatzfahrzeug mehr: ') + dt(D.rueckFz.off) + ' bleiben offen')) : false) : null, rueckArt: (rp ? 'andere Person' : '') + (rf ? 'anderes Fahrzeug' : '') || 'kein weiterer Ersatz' });
  return aus;
});

/* ---------- Motor 3 · was daran hängt ---------- */
const lies3 = (T) => T.js(() => {
  /* wie die Tafel: Ist ein Weg übernommen, gilt der Fall, wie er bei der Übernahme stand (mit allen Wegen) */
  const gN = NEHMEN.von(S.fall), gA = gN && !gN.verfallen && gN.e ? gN : null, rV = gA ? R.hole(gA.e.f, gA.e.an, 1) : null, r = rV && rV.gelesen ? rV : RF(), ol = rV && rV.gelesen ? ALT(rV) : opts(), v = S.fv >= 0 && ol[S.fv] ? S.fv : -1, o = v >= 0 ? ol[v] : null, g = gN && o && !gN.verfallen && gN.i === v ? gN : null, fall = F().f, st = r && r.gelesen ? r.st : (fall.st || 0) * 60, t = document.getElementById('tafelR').innerText;
  const WORT = { x: 'offen', v: 'gerechnet', w: 'läuft', ok: 'geregelt' }, soll = abhaengig(o, g, st).map(q => [q[0], WORT[q[1]]]);
  const ist = [...document.querySelectorAll('#tafelR .log.oz:not([data-schritt])')].map(e => { const b = e.querySelector('span > b'); return b && b.nextSibling ? [b.textContent, String(b.nextSibling.textContent).replace(/^\s*·\s*/, '').trim()] : null; }).filter(Boolean);
  const k = o && !o.x.statisch ? KOSTEN.von(o.x) : null, gd = document.querySelector('#tafelR [data-geld]'), gt = gd ? gd.innerText : '', e = o ? KOSTEN.erloes(o.x) : null, fo = fall.fo || [];
  return { fall: S.fall, profil: S.profil, fv: v, wege: ol.length, ist: Object.fromEntries(ist), nIst: ist.length, gleich: ist.length === soll.length && soll.every((q, i) => ist[i][0] === q[0] && ist[i][1] === q[1]), fahrten: k ? k.fahrten : null, naechte: k ? k.naechte : null,
    per: g ? g.per.map(q => q.stand) : null, stufe: g ? g.ist.length : 0, uebern: !!g, zeile: (t.match(/(\d+) von (\d+) Abhängigkeiten (?:ist|sind) geregelt, (\d+) (?:ist|sind) offen/) || []).slice(1).map(Number),
    einVorgang: /Es bleibt ein Vorgang: Alles hier gehört zu diesem einen Ereignis/.test(t), nichts: /Noch ist nichts übernommen: Alles hier ist gerechnet/.test(t), uebT: /ist übernommen: /.test(t), andere: /Übernommen ist (Weg|Vorschlag) [A-F], nicht dieser Vorschlag: Alles hier ist nur gerechnet/.test(t), vergleich: !!document.querySelector('#tafelR [data-vergleich]'), chipUeb: [...document.querySelectorAll('#tafelR .chips button')].filter(b => /übernommen/.test(b.textContent)).length, titel: !!fall.ti && t.includes(fall.ti), fo: fo.length, foEin: new Set(fo.map(q => q[0] + '|' + q[1])).size === fo.length,
    kette: /bekommen keinen Leistungsnachweis/.test(t) && /fehlen auf der Rechnung/.test(t), bahn: (document.querySelector('#tafelR [data-bahn]') || { innerText: '' }).innerText,
    geldArt: gd ? gd.dataset.geld : '', geldEuro: /\d[\d.]*(,\d\d)?\s?€/.test(gt), geldNurGf: /Den Betrag (sieht|sehen) nur [^.]*Geschäftsführung/.test(gt), geldStimmt: e && e.minMit ? gt.includes(KOSTEN.zahlE(e.eur)) : null, geldStd: o ? gt.includes(stdM(o.x.ger) + ' mehr als ohne Handeln') : /Rechnung: /.test(gt) && gt.includes(stdM(st)), euroInTafel: /\d\s?€/.test(t), s: { ger: o ? stdM(o.x.ger) : stdM(st) } };
});

/* ---------- Motor 1 · vom Ziel her ---------- */
const lies1 = async (T) => { await T.warte('!!zielSchritte()', LANG).catch(() => {}); await T.rechnet(LANG); return lies1x(T); };   // die Seite fragt nach dem Neuzeichnen eine zweite Runde ; gelesen wird erst, wenn das Ziel wirklich dasteht
const lies1x = (T) => T.js(() => {
  const q = zielSchritte(), l = ZIELE() || []; if (!q) return null;
  const z = q.z, K = ZUSATZ.kern, zut = K.welt.personal.zuteilungen, P = id => K.p[+String(id).slice(1)], t = document.getElementById('tafelR').innerText, D = q.q.deckel || null, kv = q.n.length ? KOSTEN.von({ wahl: q.n }) : null;
  /* in den Plandaten nachgezählt: Steht eine einspringende Person zur selben Zeit schon in einer anderen Schicht? */
  const versetzt = z.s.reduce((n, x) => n + x.bes.filter(b => b.p >= 0 && zut.some(u => P(u.ressourceId) === b.p && u.engagementId !== x.id && u.segment && u.segment.von < x.bis && x.von < u.segment.bis)).length, 0);
  const kAlle = z.s.length ? KOSTEN.schnell(z.s)(z.s.map((_, i) => i)) : 0, Z0 = AN.zahl() ? R.basis({ art: 'ziel', zid: z.zid }) : null, kn = document.querySelector('[data-do="nehmen"]');
  return { zi: S.zi, zid: z.zid, wahlId: l[S.zi] ? l[S.zi].id : '', nS: z.nSchichten, frist: z.frist ? uhrM(z.frist) : '', offen: z.min.offen, mitUns: z.min.mitUns, zusatz: z.min.mitZusatz || 0, schritte: z.s.length, ki: q.k.i.length, kp: q.k.p.length, kf: q.k.f.slice(), H: q.H, hmax: q.hmax, gesch: z.gesch, versch: z.versch, versetzt,
    kz: Object.fromEntries([...document.querySelectorAll('#tafelR .kz')].map(e => [(e.querySelector('small') || {}).textContent || '', (e.querySelector('b') || {}).textContent || ''])),
    fehlt: z.fehlt.map(x => ({ code: x.code, n: x.n, gleich: x.gleich, o: x.o.length })), fehltText: z.fehlt.every(x => t.includes(x.text)), fehltFuer: z.fehlt.every(x => t.includes('für ' + zahl(x.o.length, 'Schicht', 'Schichten'))), nicht: z.nicht.length, fahrer: z.fahrer.slice(), err: z.erreichbar, satz: t.includes(z.satz),
    kPos: kAlle > 0, kHalb: Math.floor(kAlle / 2), kGanz: Math.ceil(kAlle) + 1, unvoll: !!(kv && kv.unvoll), s: { offen: stdM(z.min.offen), mitUns: stdM(z.min.mitUns), zusatz: stdM(z.min.mitZusatz || 0), H: komma(q.H) },
    basis: Z0 && Z0.gelesen ? { offen: Z0.min.offen, schritte: Z0.s.length, s: { offen: stdM(Z0.min.offen), mitUns: stdM(Z0.min.mitUns) } } : null,
    D: D ? { haelt: D.haelt, wmin: D.wahl.min, wminT: stdM(D.wahl.min), zk: D.zielKosten != null, unter: D.kosten <= D.max + 1e-6, urteil: D.urteil, regel: D.kosten > D.max + .005 ? 'ueber' : KOSTEN.von({ wahl: q.n }).offen ? 'offen' : 'haelt', ganz: D.wege.map(w => w.art + ':' + w.urteil).join(), fest: D.wege.some(w => w.art === 'fest'), fehltOk: D.zielKosten == null || Math.abs(D.fehlt - Math.round((D.zielKosten - D.max) * 100) / 100) < 0.011,
      tief: t.includes('Vollständig berechnet passt dein Ziel nicht unter ' + KOSTEN.zahlE(D.max)) && t.includes('Unter der Grenze sind ' + stdM(D.wahl.min) + ' möglich statt ' + komma(q.H) + ' Std.') && (D.zielKosten == null ? t.includes('Was das ganze Ziel kostet, ist offen: Dafür fehlt noch ein Preis.') : t.includes('Für das ganze Ziel fehlen ' + KOSTEN.zahlE(D.fehlt) + ': Das ist die kleinste Lockerung der Grenze')),
      haeltT: t.includes('Grenze eingehalten. ' + KOSTEN.zahlE(D.kosten) + ' von höchstens ' + KOSTEN.zahlE(D.max) + '. Alles hat einen Preis') } : null, wagenN: q.k.f.length,
    knopfAus: [...document.querySelectorAll('#tafelR [data-do^="anSetz:aus:"]')].map(b => +b.dataset.do.split(':')[2]), knopfFz: [...document.querySelectorAll('#tafelR [data-do^="anSetz:fz:"]')].map(b => +b.dataset.do.split(':')[2]), gesperrt: !!kn && kn.disabled === true, an: AN.zahl(), t };
});

await probe('test-09', process.argv[2], async (T) => {
  await T.p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const teil = async (name, f) => { try { await sauber(T); await f(); } catch (e) { T.pruefe(name + ' · läuft bis zum Ende', false, String((e && e.message) || e).split('\n')[0].slice(0, 180)); } };
  let A = null, B = null;   // die Werte des Ausgangsplans für Motor 2 und Motor 4: gebraucht für die Gegenprobe unter einer Annahme

  // ===================== Motor 2 · Machbarkeit =====================
  await teil('M2', async () => {
    await T.tu('profil:gf'); await T.tu('modus:2'); await rechne(T, 'sim:2'); A = await lies2(T); let f = stimmt2(A); const A0 = A;
    if (A && !A.dp) { T.pruefe('M2 · Verlangt niemand dieselbe Person, steht genau das da, und jede Zahl stimmt', !f.length && A.naivW === 0 && A.naivS === A.summe, f.join(', ')); await streitSetzen(T); await rechne(T, 'sim:2'); A = await lies2(T); f = stimmt2(A); }
    T.pruefe('M2 · Mindestens zwei Baustellen sind für sich allein lösbar', !!A && A.loesbar >= 2, A ? A.loesbar + ' von ' + A.n + ' offenen Baustellen' : 'nicht gelesen');
    T.pruefe('M2 · Einzeln gerechnet braucht dieselbe Person mehrere Baustellen zur selben Zeit: Die Tafel nennt sie', A.dp >= 1 && !f.includes('doppelte Person'), A.dp + ' Person(en)');
    T.pruefe('M2 · Fahrzeuge: ' + (A.dfz ? 'Das doppelt gebrauchte Fahrzeug ist benannt' : 'Keines wird doppelt gebraucht, und so steht es da'), !f.includes('Fahrzeug'));
    T.pruefe('M2 · Der Gesamtplan ordnet neu: Im Plan steht niemand und kein Fahrzeug doppelt (nachgezählt)', !f.includes('Gesamtplan') && /Niemand steht doppelt/.test(A.t), 'Überschneidungen im Plan: ' + A.zugleich);
    T.pruefe('M2 · Greift jede Baustelle nur für sich zu, geht ein Teil verloren: benannt, mit Stunden, und die Summe stimmt', A.naivW > 0 && !f.includes('erster Zugriff') && A.naivS + A.naivW === A.summe, A.s.naiv + ' wirklich gerettet statt ' + A.s.summe + ' auf dem Papier');
    T.pruefe('M2 · „Zusammen“ schlägt den ersten Zugriff: der Abstand in Stunden und Minuten', A.zus > A.naivS && A.t.includes(A.s.mehr + ' mehr (' + A.s.mehrMin + ')'), A.s.mehr + ' = ' + A.s.mehrMin);
    T.pruefe('M2 · „Nacheinander entschieden“ gegen „zusammen“: beide Zahlen, der Abstand in Minuten', !f.includes('nacheinander'), A.s.nach + ' gegen ' + A.s.zus + ' (' + A.s.zusMin + ')');
    T.pruefe('M2 · Die Grenze der Suche ist gesagt', !f.includes('Suchgrenze'), A.s.kn + ' Kombinationen, ' + (A.voll ? 'vollständig' : 'begrenzt'));
    await zu(T, 'Einzeln möglich, zusammen auch?'); await T.bild('m2-einzeln-und-zusammen');
    if (A !== A0) { await sauber(T); await rechne(T, 'sim:2'); A = A0; }   // weiter mit dem Ausgangsplan
    // --- der Nachweis für die Disposition
    await T.tu('dispoNachweis', 700);
    const N = await T.js((direkt) => { const D = NACHWEIS.daten(), f = document.getElementById('fenster'), t = f ? f.innerText : '', w = R.woche(); if (!D) return null; const jetzt = ZUSATZ.kern.jetzt, naechste = w.woche.filter(z => z.off > 0).sort((a, b) => a.von - b.von).find(z => z.von > jetzt);
      return { offen: /Machbarkeit der ganzen Woche, zusammen gerechnet/.test(t), felder: ['Erstellt', 'Umfang', 'Stand des Wochenplans', 'Probe Nr.', 'Gültig', 'Verantwortlich'].filter(n => !(D.kopf.some(q => q[0].startsWith(n)) && t.includes(n))), werte: D.kopf.slice(1).filter(q => !t.includes(String(q[1]))).map(q => q[0]), erstellt: /Erstellt\s*\d\d\.\d\d\.\d{4}, \d\d:\d\d:\d\d Uhr von /.test(t),
        stand: t.includes((direkt ? 'Lesung vom ' : 'Kopie von ') + AN.stand + ' Uhr'), fassung: t.includes(AN.nr + (AN.zahl() || AN.genommen.length ? ' · mit ' : ' · ohne Annahmen')), gueltig: naechste ? t.includes('längstens bis ' + uhrM(naechste.von) + ' Uhr (Beginn der nächsten offenen Schicht)') : /längstens bis Sonntag, 24:00 Uhr/.test(t), gueltigBis: naechste ? uhrM(naechste.von) : 'Sonntag',
        bed: w.bed.length, bedFehlt: w.bed.filter(q => !t.includes(q.label)).length, annahmen: AN.zahl() || AN.genommen.length ? /gilt in dieser Rechnung/.test(t) : /Keine\. Gerechnet ist der Wochenplan, wie er in der (Kopie|App) steht\./.test(t), bestaet: /Erwartete Bestätigungen/.test(t) && (AN.genommen.some(g => !g.verfallen && g.per.some(q => q.stand === 'wartet')) ? /Antwort (nötig bis |sofort nötig)/.test(t) : /Keine Anfrage wartet\./.test(t)), verantw: /Verantwortlich\s*Einsatzleitung/.test(t.replace(/\n/g, ' ')), umfang: t.includes(zahl(w.lage.d.n, 'Schicht', 'Schichten') + ' auf ' + zahl(w.bau.length, 'Baustelle', 'Baustellen')), kopieKnopf: !!document.querySelector('#fenster [data-do="nachweisKopie"]'), offeneN: w.woche.filter(z => z.off > 0).length, offeneT: t.includes('Offene Schichten (' + w.woche.filter(z => z.off > 0).length + ')') }; }, direktDa);
    T.pruefe('M2 · Der Nachweis für die Disposition öffnet sich mit Erstellt, Umfang, Stand des Wochenplans, Fassung, Gültig, Verantwortlich', !!N && N.offen && !N.felder.length && N.erstellt && N.verantw, N ? 'fehlt: ' + (N.felder.join(', ') || 'nichts') : 'nicht gelesen');
    T.pruefe('M2 · Im Nachweis: Umfang, Stand der Kopie und Fassung der Probe stimmen mit den Daten', N.umfang && N.stand && N.fassung && !N.werte.length, 'abweichend: ' + (N.werte.join(', ') || 'nichts'));
    T.pruefe('M2 · Im Nachweis: die geprüften Bedingungen, die Annahmen, die erwarteten Bestätigungen und die offenen Schichten', N.bed >= 8 && !N.bedFehlt && N.annahmen && N.bestaet && N.offeneT, N.bed + ' Bedingungen · ' + N.offeneN + ' offene Schichten');
    T.pruefe('M2 · Im Nachweis: gültig bis zum Beginn der nächsten offenen Schicht, wie nachgerechnet', N.gueltig, 'bis ' + N.gueltigBis);
    await T.bild('m2-nachweis-disposition');
    const K = await T.js(async () => { const soll = NACHWEIS.text(), toast = document.getElementById('toast'); if (toast) toast.hidden = true; act('nachweisKopie'); await new Promise(r => setTimeout(r, 800)); const tt = toast && !toast.hidden ? toast.innerText : ''; let ist = null; try { ist = await navigator.clipboard.readText(); } catch (e) { ist = null; }
      return { len: soll.length, zeilen: soll.split('\n').length, kopf: /^Nachweis für die Disposition/.test(soll), gleich: ist === soll, gelesen: ist != null, ok: /liegt als Text in der Zwischenablage/.test(tt), gesperrt: /Kopieren ist in diesem Browser gesperrt/.test(tt) }; });
    T.pruefe('M2 · „Als Text kopieren“: Der ganze Nachweis liegt in der Zwischenablage, Zeichen für Zeichen', N.kopieKnopf && K.kopf && K.len > 500 && K.ok && K.gleich, K.len + ' Zeichen in ' + K.zeilen + ' Zeilen' + (K.gesperrt ? ' · der Browser sperrt das Kopieren' : ''));
    await T.tu('zu');
  });

  // ===================== Motor 4 · Die Planempfehlung =====================
  await teil('M4', async () => {
    await T.tu('profil:gf'); await T.tu('modus:2'); await rechne(T, 'sim:3'); B = await lies4(T); const B0 = B;
    if (B && !B.naivW) { T.pruefe('M4 · Nimmt der erste Zugriff niemandem etwas, steht genau das da', /überschneidet sich nichts/.test(B.t) && B.naivS === B.zus); await streitSetzen(T); await rechne(T, 'sim:3'); B = await lies4(T); }
    T.pruefe('M4 · Der erste Zugriff je Baustelle nimmt einer anderen Baustelle ihre Wahl: benannt und mit Stunden', !!B && B.naivW > 0 && B.verl.length > 0 && B.verl.every(v => B.t.includes(v)) && B.t.includes('stehen ' + B.s.weg + ' nur auf dem Papier'), B ? B.verl.length + ' Baustelle(n) verlieren zusammen ' + B.s.weg : 'nicht gelesen');
    T.pruefe('M4 · Die gemeinsame Kombination wird vorgezogen: Sie ist der empfohlene Plan, mit dem Abstand in Stunden und Minuten', B.n >= 1 && Math.abs(B.erst - B.zus) <= 1 && B.stds.every(s => s <= B.erst + 1) && B.empf >= 1 && B.t.includes('Alle zusammen gesucht: ' + B.s.zus) && B.t.includes('Zusammen gesucht sind es ' + B.s.zus + ': ' + B.s.mehr + ' mehr (' + B.s.mehrMin + ')'), B.s.zus + ' zusammen: ' + B.s.mehr + ' (' + B.s.mehrMin + ') mehr als der erste Zugriff');
    T.pruefe('M4 · „Baustelle für Baustelle“ und „alle zusammen“ stehen nebeneinander, bis auf die Minute', B.t.includes('Baustelle für Baustelle entschieden und nach jeder Baustelle neu gerechnet: ' + B.s.nach) && (B.nach < B.zus ? B.t.includes('das sind ' + B.s.nachMehr + ' mehr (' + B.s.nachMehrMin + ')') : B.t.includes('dasselbe (' + B.s.zusMin + ')')), B.s.nach + ' gegen ' + B.s.zus);
    T.pruefe('M4 · Die Grenze der Suche ist gesagt', B.t.includes(B.kn + ' Kombinationen geprüft') && (B.voll ? /Kombinationen geprüft, alle/ : /Die Suche wurde begrenzt/).test(B.t), B.kn + ' Kombinationen, ' + (B.voll ? 'alle' : 'begrenzt'));
    await zu(T, 'Baustelle für Baustelle entschieden'); await T.bild('m4-bester-plan');
    if (B !== B0) { await sauber(T); B = B0; }
    // --- je Weg eines Falls: was er der ganzen Woche nimmt
    await rechne(T, 'fallId:~abgesagt'); await T.tu('modus:2'); await rechne(T, 'sim:0'); const G = await lies40(T);
    T.pruefe('M4 · Jeder Vorschlag eines Falls sagt, was er der ganzen Woche nimmt und welche Baustelle dadurch offen bliebe', !!G && G.n >= 2 && G.karten.every(k => k.ok), G ? G.karten.filter(k => k.nimmt).length + ' von ' + G.n + ' Wegen nehmen der Woche etwas' : 'nicht gelesen');
    await zu(T, 'anderen Baustelle'); await T.bild('m4-wege-und-woche');
  });

  // ===================== Motor 5 · Ausfallsicherheit =====================
  await teil('M5', async () => {
    await T.tu('profil:gf'); await T.tu('modus:2'); await T.tu('sim:4'); await rechne(T, 'art4:0');
    const H5 = await T.js(() => { const h = R.halt(); if (!h || !h.gelesen) return null; const t = document.getElementById('tafelR').innerText, kosten = h.p.filter(x => x.einzel).length; return { n: h.n, voll: h.voll, kosten, knapp: h.p.filter(x => x.knapp).length, punkte: h.p.length, p: h.p.map((x, i) => ({ i, art: x.art, verl: x.verl, betr: x.betr })), kopf: t.includes(h.n + ' Ausfälle geprüft' + (h.voll ? ', alle' : ' (begrenzt)')) && (b => !!b && +b.dataset.geprueft === h.n && +b.dataset.ohne === kosten && +b.dataset.zusage === h.p.length - kosten)(document.querySelector('#tafelR [data-bilanz4]')) && (kosten ? t.includes('Bei ' + kosten + ' findet die App keinen vollen Ersatz') : t.includes('Für jeden gibt es einen Vorschlag')) }; });
    T.pruefe('M5 · Jeder einzelne Ausfall ist durchgerechnet: Anzahl, Grenze der Prüfung und was Stunden kostet', !!H5 && H5.kopf && H5.n >= H5.punkte, H5 ? H5.n + ' Ausfälle geprüft, ' + H5.kosten + ' kosten Stunden' : 'nicht gelesen');
    /* die Uhr: Was schon läuft, läuft zu Ende ; und nichts, was jetzt entschieden wird, beginnt vor jetzt */
    const U5 = await T.js(() => { const K = ZUSATZ.kern, j = K.jetzt, h = R.halt(), seg = new Map(K.welt.engagements.map(e => [e.engagementId, e.segment])), plaetze = new Map(K.welt.engagements.map(e => [K.eo[e.engagementId], e.posten.reduce((n, q) => n + (Number(q.anzahl) || 1), 0)])), lauf = new Set(Object.keys(K.eo).filter(id => { const s = seg.get(id); return s && s.von < j && s.bis > j; }).map(id => K.eo[id]));
      const alle = o => { const l = []; const geh = x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(geh); return; } if ('beginn' in x && 'von' in x && 'min' in x) l.push(x); Object.values(x).forEach(geh); }; geh(o); return l; };
      const schritte = [...faelle().flatMap(f => { const r = R.fall(f.id); return r && r.gelesen ? alle(r.opt) : []; }), ...alle(R.woche())];
      return { laufend: lauf.size, getroffen: h.p.filter(x => x.o.some(o => lauf.has(o))).length, satz: /Was um \d\d:\d\d Uhr schon läuft, läuft zu Ende/.test(document.getElementById('tafelR').innerText), schritte: schritte.length, zuFrueh: schritte.filter(x => x.min > 0 && x.beginn < j).length, mehrAlsRest: schritte.filter(x => x.von < j && x.min > (x.bis - Math.max(j, x.beginn)) * (plaetze.get(x.o) || 1)).length }; });
    T.pruefe('M5 · Was schon läuft, läuft zu Ende: Kein Ausfall zählt eine Schicht, die zur Zeit der Kopie schon läuft, und so steht es da', U5.laufend > 0 && U5.getroffen === 0 && U5.satz, U5.laufend + ' laufende Schichten, ' + U5.getroffen + ' davon in einem Ausfall gezählt');
    T.pruefe('M4 · Die Uhr gilt für jeden Schritt: Keiner beginnt vor der Zeit der Kopie, und keiner rettet mehr, als von seiner Schicht noch übrig ist', U5.schritte > 0 && U5.zuFrueh === 0 && U5.mehrAlsRest === 0, U5.schritte + ' Schritte in allen Fällen und in der Planempfehlung');
    /* die Person, deren Ausfall am meisten kostet ; kostet keiner Stunden (jeder hat einen Ersatz), die, deren Ausfall am meisten aufreißt */
    const beste = art => { const l = H5.p.filter(x => x.art === art).sort((a, b) => b.verl - a.verl || b.betr - a.betr); return l.length ? l[0].i : -1; };
    const ip = beste('person'), ifz = beste('fahrzeug'), Z = {}; await T.js(() => { S.dt = 'k4rf,k4zt,k4log,k4std'; malen(); });   /* Rückfall, Gültigkeit, Prüfungen und Wochenstunden stehen in Fächern: für die Probe offen */
    for (const [was, i, bild] of [['Person', ip, 'm5-person-faellt-aus'], ['Fahrzeug', ifz, 'm5-fahrzeug-faellt-aus']]) {
      if (i < 0) { T.pruefe('M5 · ' + was + ' fällt aus: Ein solcher Punkt ist unter den geprüften Ausfällen', false); continue; }
      await rechne(T, 'schock:' + i); const P = await lies5(T); Z[was] = P;
      T.pruefe('M5 · ' + was + ' fällt aus: gedeckte Stunden ohne Handeln und mit dem besten Ersatz, wie gerechnet ; zuerst, was ohne Eingreifen offen ist, gesichert 0', !!P && P.stunden && P.karte && P.vier, P ? P.s.ged + ' von ' + P.s.gef + ' · mit Ersatz ' + P.s.mit : 'nicht gelesen');
      T.pruefe('M5 · ' + was + ' fällt aus: was der Ausfall aufreißt, was der Ersatz davon rettet und was verloren geht (die Bilanz geht auf die Minute auf)', P.ausfall && P.bilanz, P.s.betr + ' aufgerissen · ' + P.s.verl + ' verloren · danach ' + P.s.nach + ' offen');
      T.pruefe('M5 · ' + was + ' fällt aus: Der Ersatz ist echt (es gibt ihn, er ist nicht der Ausgefallene) und frei (in den Plandaten nachgezählt)', P.hat && (was === 'Person' ? P.p > 0 && P.echtP && P.frei : P.f > 0 && P.echtF && P.fzFrei) && P.nameDa && P.gerDa, P.hat ? P.p + ' Person(en), ' + P.f + ' Fahrzeug(e)' : 'kein Ersatz');
      if (was === 'Person') T.pruefe('M5 · Person fällt aus: letzte Abfahrt je Ersatzperson = Beginn der ersten kommenden Schicht minus Fahrzeit ; was schon läuft, heißt „sofort“', P.ab.length > 0 && P.abOk && P.ab.some(a => a.spaeter), P.ab.length + ' Ersatzperson(en), davon ' + P.ab.filter(a => a.lauf).length + ' in einer laufenden Schicht');
      T.pruefe('M5 · ' + was + ' fällt aus: Wie lange diese Antwort gilt, steht da, mit dem Stand der Kopie', P.gueltig, 'bis ' + P.gueltigBis);
      T.pruefe('M5 · ' + was + ' fällt aus: Der Rückfall ist ein anderer echter Ersatz, mit Stunden', was === 'Person' ? P.rueckP === true : P.rueckF === true, P.rueckArt);
      await zu(T, 'Echter Ersatz'); await T.bild(bild);
    }
    T.pruefe('M5 · Gegenprobe: Zwei verschiedene Ausfälle geben zwei verschiedene Rechnungen (Stunden, Ersatz, Gültigkeit)', !!Z.Person && !!Z.Fahrzeug && (Z.Person.nach !== Z.Fahrzeug.nach || Z.Person.betr !== Z.Fahrzeug.betr) && Z.Person.gueltigBis !== Z.Fahrzeug.gueltigBis, Z.Person && Z.Fahrzeug ? Z.Person.s.betr + ' gegen ' + Z.Fahrzeug.s.betr : '');
    const UK = await T.js(() => { const h = R.halt(), e = [...document.querySelectorAll('#tafelR .wahl')].find(x => /Eine Unterkunft fällt aus/.test(x.textContent)), t = e ? e.innerText : ''; return { uk: h.uk || null, da: !!e, null0: /0 Häuser gelesen/.test(t), grenze: /lässt sich darum nicht durchrechnen/.test(t) && /Bewiesen ist damit nur/.test(t), falsch0: /[−-]\s?0(,0)?\s?Std\./.test(t), nichtGer: /gerechnet|reißt Schichten auf|reißen Schichten auf/.test(t), nichtGel: /nicht gelesen/.test(t) }; });
    T.pruefe('M5 · Unterkunft fällt aus: gelesen ist, was die App führt (hier 0 Häuser), die Grenze der Aussage steht da, und nie eine erfundene 0 Std.', UK.da && !UK.falsch0 && (UK.uk && UK.uk.gelesen ? (UK.uk.n === 0 ? UK.null0 && UK.grenze : UK.nichtGer) : UK.nichtGel), UK.uk ? (UK.uk.gelesen ? UK.uk.n + ' Häuser, ' + UK.uk.betten + ' Betten gelesen' : 'nicht gelesen') : 'keine Angabe');
    await T.js(() => { const e = [...document.querySelectorAll('#tafelR .wahl')].find(q => /Eine Unterkunft fällt aus/.test(q.textContent)); if (e) e.scrollIntoView({ block: 'center' }); }); await T.p.waitForTimeout(250); await T.bild('m5-unterkunft');
  });

  // ===================== Motor 3 · Auswirkungen =====================
  await teil('M3', async () => {
    await T.tu('profil:gf'); await rechne(T, 'fallId:~abgesagt'); await T.tu('mfolgen'); await rechne(T, 'fv:-1'); const O = await lies3(T);
    T.pruefe('M3 · Ohne Handeln bleibt jede Abhängigkeit offen (Posten, Fahrt, Leistungsnachweis, Rechnung)', !!O && O.fv === -1 && O.nIst === 4 && O.gleich && Object.values(O.ist).every(z => z === 'offen'), O ? O.nIst + ' Abhängigkeiten, alle offen' : 'nicht gelesen');
    T.pruefe('M3 · Es bleibt ein einziger Vorgang: ein Ereignis, eine Kette ohne doppelten Eintrag', O.einVorgang && O.titel && O.fo > 0 && O.foEin, O.fo + ' Glieder der Kette');
    T.pruefe('M3 · Ohne Handeln reicht die Kette bis zum Leistungsnachweis und zur Rechnung, mit dem Betrag aus dem Vertrag', O.kette && O.geldArt === 'ohne' && O.geldStd && O.geldEuro, O.s.ger + ' fehlen auf der Rechnung');
    await zu(T, 'Durch die sieben Bahnhöfe'); await T.bild('m3-ohne-handeln');
    await rechne(T, 'fv:0'); const W1 = await lies3(T);
    T.pruefe('M3 · Mit einem gewählten Vorschlag ist nichts „geregelt“, was erst noch geschehen muss: Posten, Fahrt, Fahrzeug, Material sind nur „gerechnet“', W1.fv === 0 && W1.gleich && W1.nichts && W1.ist.Posten === 'gerechnet' && W1.ist.Fahrt === (W1.fahrten ? 'gerechnet' : 'geregelt') && !['Posten', 'Leistungsnachweis', 'Rechnung'].some(n => W1.ist[n] === 'geregelt'), Object.values(W1.ist).filter(z => z === 'gerechnet').length + ' gerechnet, ' + Object.values(W1.ist).filter(z => z === 'offen').length + ' offen');
    T.pruefe('M3 · Mit einem gewählten Vorschlag bleiben offen: Leistungsnachweis, Rechnung und ein nötiges Bett, das niemand vergeben hat', W1.ist.Leistungsnachweis === 'offen' && W1.ist.Rechnung === 'offen' && W1.ist.Unterkunft === (W1.naechte ? 'offen' : 'geregelt') && W1.zeile.length === 3 && W1.zeile[2] === Object.values(W1.ist).filter(z => z === 'offen').length, W1.zeile.join(' / ') + ' (geregelt / alle / offen) · Nächte ohne Bett: ' + W1.naechte);
    T.pruefe('M3 · Was der Weg auf der Rechnung hält: die Stunden gegen „Ohne Handeln“ und der Betrag aus dem Vertrag (Geschäftsführung)', W1.geldArt === 'weg' && W1.geldStd && W1.geldStimmt === true && /Gemessen an „Ohne Handeln“/.test(W1.bahn), W1.s.ger + ' mehr als ohne Handeln');
    await zu(T, 'Was dieser Vorschlag wirklich regelt'); await T.bild('m3-weg-gerechnet');
    // --- die Einsatzleitung sieht dieselbe Kette, aber keinen Betrag
    await T.tu('profil:el'); await T.rechnet(LANG); await T.tu('mfolgen'); await rechne(T, 'fv:0'); const EL = await lies3(T);
    T.pruefe('M3 · Einsatzleitung: dieselbe Kette bis zur Rechnung, aber kein Betrag (den sieht nur die Geschäftsführung)', EL.profil === 'el' && EL.fv === 0 && EL.geldArt === 'weg' && EL.geldStd && EL.geldNurGf && !EL.geldEuro && !EL.euroInTafel, EL.s.ger + ' mehr als ohne Handeln, ohne Betrag');
    await zu(T, 'Durch die sieben Bahnhöfe'); await T.bild('m3-einsatzleitung-ohne-betrag');
    // --- übernehmen, zusagen, ausführen: Stufe für Stufe schließt sich nur, was wirklich erledigt ist
    await T.tu('profil:gf'); await rechne(T, 'fallId:~abgesagt'); await T.tu('modus:2'); await T.tu('sim:0'); await rechne(T, 'opt:0');
    await T.tu('nehmen', 700); const fen = await T.js(() => /Das passiert nach deinem Ja/.test((document.getElementById('fenster') || { innerText: '' }).innerText)); await T.tu('ja', 700); await T.rechnet(LANG);
    const gi = await T.js(() => AN.genommen.findIndex(g => g.fall .startsWith('abgesagt-') && !g.verfallen));
    await rechne(T, 'mfolgen'); const U0 = await lies3(T);
    T.pruefe('M3 · Nach dem Ja öffnet „Auswirkungen“ auf dem übernommenen Vorschlag: Er ist übernommen, aber der Posten läuft nur, die Antworten fehlen noch', fen && gi >= 0 && U0.fv === 0 && U0.chipUeb === 1 && U0.uebern && U0.uebT && U0.gleich && U0.per.length > 0 && U0.per.every(s => s === 'wartet') && U0.ist.Posten === 'läuft' && U0.ist.Rechnung === 'offen', U0.per ? U0.per.length + ' Anfragen warten' : 'nicht übernommen');
    for (let i = 0; i < (U0.per ? U0.per.length : 0); i++) { await T.tu('antwort:' + gi + ':' + i + ':1', 500); await T.rechnet(LANG); }
    await T.tu('zu'); const U1 = await lies3(T);
    T.pruefe('M3 · Nach der Zusage schließt sich allein der Posten: Fahrt, Leistungsnachweis und Rechnung bleiben, wie sie sind', U1.gleich && U1.per.every(s => s === 'ja') && U1.ist.Posten === 'geregelt' && U1.ist.Fahrt === (U1.fahrten ? 'gerechnet' : 'geregelt') && U1.ist.Leistungsnachweis === 'offen' && U1.ist.Rechnung === 'offen' && U1.ist.Unterkunft === (U1.naechte ? 'offen' : 'geregelt'), U1.zeile.join(' / ') + ' (geregelt / alle / offen)');
    await zu(T, 'Was dieser Vorschlag wirklich regelt'); await T.bild('m3-zugesagt');
    // Zugesagt heißt noch nicht machbar (Audit vom 23.12.2026, Priorität 1): Die Abfahrt bleibt gesperrt, bis jede offene Bedingung geklärt ist. Geklärt wird hier über die Knöpfe im Stand der Übernahme, als Annahmen der Probe.
    const TF = await T.text('#tafelR');
    const SP = await T.js((gi) => { const g = AN.genommen[gi], mb = NEHMEN.machbar(g), m = NEHMEN.minuten(g); return { mb, r: mb ? null : NEHMEN.weiter(gi, 0), n: g.ist.length, offen: NEHMEN.lage(g).offen.length, sicher: m.sicher, zugesagt: m.zugesagt }; }, gi);
    T.pruefe('M3 · Zugesagt heißt noch nicht machbar: Mit offenen Bedingungen ist keine Stunde gesichert, die Abfahrt bleibt gesperrt, und nichts gilt als geschehen', SP.mb ? SP.offen === 0 && SP.sicher > 0 : SP.r === false && SP.n === 0 && SP.sicher === 0 && SP.zugesagt > 0 && /Gesichert ist davon noch nichts/.test(TF), SP.offen + ' Bedingungen offen');
    await T.tu('nehmenZeig:' + gi); let klicks = 0; for (let k = 0; k < 10; k++) { const d = await T.js((gi) => { const L = NEHMEN.lage(AN.genommen[gi]); if (L.machbar) return ''; const c = L.offen.find(q => (q.z === 'x' ? q.nein : q.ja && !q.nurAntwort)); return c ? 'nbed:' + gi + ':' + (c.z === 'x' ? 'x' : 'ok') + ':' + c.key : ''; }, gi); if (!d) break; await T.klick('#fenster [data-do="' + d + '"]', 450); await T.rechnet(LANG); klicks++; }
    const MB = await T.js((gi) => { const g = AN.genommen[gi], m = NEHMEN.minuten(g); return { mb: NEHMEN.machbar(g), verfallen: g.verfallen, sicher: m.sicher, zugesagt: m.zugesagt, knopf: document.querySelectorAll('#fenster [data-do^="nweiter"]').length, prot: PROT.l.filter(e => e.art === 'bedingung' && /\(Probe\)/.test(e.titel)).length }; }, gi); await T.tu('zu');
    T.pruefe('M3 · Sind die Bedingungen geklärt (jede als Annahme der Probe im Protokoll), ist der Einsatz machbar, die Stunden sind gesichert, die Abfahrt ist möglich', MB.mb && !MB.verfallen && MB.sicher > 0 && MB.zugesagt === 0 && MB.knopf >= 1 && MB.prot >= klicks, klicks + ' Bedingungen geklärt, gesichert ' + MB.sicher + ' Min.');
    const folge = []; for (let n = 1; n <= 5; n++) { await T.tu('nweiter:' + gi + ':0', 450); await T.tu('zu', 200); folge.push(await lies3(T)); if (n === 2) { await zu(T, 'Was dieser Vorschlag wirklich regelt'); await T.bild('m3-angekommen'); } }
    const st = (n, k) => folge[n - 1].ist[k], fahrt = folge[0].fahrten > 0;
    T.pruefe('M3 · Abfahrt und Ankunft: Die Fahrt läuft erst unterwegs und ist erst mit der Ankunft geregelt', folge.every((x, i) => x.stufe === i + 1 && x.gleich) && (!fahrt || (st(1, 'Fahrt') === 'läuft' && st(2, 'Fahrt') === 'geregelt')) && st(2, 'Leistungsnachweis') === 'offen' && st(2, 'Rechnung') === 'offen', fahrt ? 'Fahrt: ' + st(1, 'Fahrt') + ' → ' + st(2, 'Fahrt') : 'keine Fahrt nötig');
    T.pruefe('M3 · Der Leistungsnachweis läuft erst nach der Arbeit und ist erst geregelt, wenn er da ist', st(3, 'Leistungsnachweis') === 'läuft' && st(3, 'Rechnung') === 'offen' && st(4, 'Leistungsnachweis') === 'geregelt', 'Nachweis: ' + st(2, 'Leistungsnachweis') + ' → ' + st(3, 'Leistungsnachweis') + ' → ' + st(4, 'Leistungsnachweis'));
    T.pruefe('M3 · Die Rechnung läuft erst mit dem Nachweis und ist erst am Ende geregelt', st(4, 'Rechnung') === 'läuft' && st(5, 'Rechnung') === 'geregelt', 'Rechnung: ' + st(3, 'Rechnung') + ' → ' + st(4, 'Rechnung') + ' → ' + st(5, 'Rechnung'));
    T.pruefe('M3 · Ein nötiges Bett bleibt nicht bis zum Schluss offen: Ohne Vergabe gab es keine Abfahrt, also ist die Unterkunft nach der Ausführung geregelt', st(5, 'Unterkunft') === 'geregelt' && folge[4].zeile[2] === 0, folge[4].zeile.join(' / ') + ' (geregelt / alle / offen)');
    await zu(T, 'Was dieser Vorschlag wirklich regelt'); await T.bild('m3-bis-zur-rechnung');
    // --- Gegenprobe: Der übernommene Weg A schließt nichts an Weg B
    if (folge[4].wege > 1) { await rechne(T, 'fv:1'); const WB = await lies3(T);
      T.pruefe('M3 · Gegenprobe: Die Übernahme von Vorschlag A schließt nichts an Vorschlag B (dort ist alles nur gerechnet oder offen)', WB.fv === 1 && !WB.uebern && WB.andere && WB.gleich && WB.ist.Posten === 'gerechnet' && WB.ist.Leistungsnachweis === 'offen' && WB.ist.Rechnung === 'offen', WB.zeile.join(' / ') + ' (geregelt / alle / offen)'); }
    else T.pruefe('M3 · Gegenprobe: Es gibt einen zweiten Weg zum Vergleich', false);
    await rechne(T, 'fv:-1'); const WO = await lies3(T);
    T.pruefe('M3 · Gegenprobe: „Ohne Handeln“ bleibt als Vergleich stehen, mit lauter offenen Abhängigkeiten, und sagt, welcher Vorschlag übernommen ist', WO.fv === -1 && WO.vergleich && WO.nIst === 4 && Object.values(WO.ist).every(z => z === 'offen'), WO.nIst + ' Abhängigkeiten, alle offen');
    await T.tu('modus:2'); await rechne(T, 'sim:0'); const kopf0 = await T.js(() => { const t = document.getElementById('tafelR').innerText; return /Vorschlag A ist übernommen/.test(t) && !/Kein gerechneter Vorschlag/.test(t); });
    T.pruefe('M3 · In „Dieser Fall“ steht nach der Übernahme „Vorschlag A ist übernommen“, nicht „Kein gerechneter Vorschlag“', kopf0);
    await T.tu('rueck', 500); await T.rechnet(LANG); const leer = await T.js(() => AN.genommen.length === 0 && !NEHMEN.von('abgesagt-offenbach'));
    T.pruefe('M3 · „Zurücknehmen“ stellt den Stand vor der Übernahme wieder her', leer);
    await rechne(T, 'mfolgen'); await rechne(T, 'fv:0'); const R0 = await lies3(T);
    T.pruefe('M3 · Gegenprobe: Nach dem Zurücknehmen ist derselbe Weg wieder nur gerechnet, nichts ist geregelt', R0.fv === 0 && !R0.uebern && R0.nichts && R0.gleich && R0.ist.Posten === 'gerechnet' && R0.ist.Rechnung === 'offen', R0.zeile.join(' / ') + ' (geregelt / alle / offen)');
  });

  // ===================== Motor 1 · Vom Ziel zum Plan =====================
  await teil('M1', async () => {
    await T.tu('profil:gf'); await T.tu('modus:2'); await rechne(T, 'sim:1');
    const zi = await T.js(() => (ZIELE() || []).findIndex(z => z.id === 'naechte3'));
    T.pruefe('M1 · Das Ziel „Die nächsten drei Nächte halten“ steht zur Wahl', zi >= 0); if (zi < 0) return;
    await rechne(T, 'ziel:' + zi); const M = await lies1(T), schrittK = (X) => X.kz[X.ki === 1 ? 'Schritt nötig' : 'Schritte nötig'] === String(X.ki);
    T.pruefe('M1 · Das gewählte Ziel steht da mit der Zahl seiner Schichten und seiner Frist', !!M && M.zid === 'naechte3' && M.t.includes(M.nS === 1 ? 'gehört 1 Schicht' : 'gehören ' + M.nS + ' Schichten') && !!M.frist && M.t.includes('Frist: bis ' + M.frist + ' Uhr'), M ? M.nS + ' Schichten · Frist ' + M.frist : 'nicht gelesen');
    T.pruefe('M1 · Offene Stunden und die nötigen Schritte, wie gerechnet', M.offen > 0 && M.t.includes(M.s.offen + ' sind offen') && M.ki === M.schritte && schrittK(M) && (M.ki < M.schritte ? /gewählten Schicht/ : /Das ist alles, was mit eigenen Leuten und Fahrzeugen möglich ist/).test(M.t), M.s.offen + ' offen · ' + M.ki + ' Schritte');
    T.pruefe('M1 · Kein bestätigter Posten wird verschoben: Es steht da, und in den Plandaten ist es nachgezählt', M.t.includes('Bestätigte Besetzungen werden dabei nicht verschoben') && M.versch === 0 && M.versetzt === 0 && /Nachgerechnet: /.test(M.t) && M.t.includes(M.gesch + ' bestätigte Schichten bleiben, wie sie sind'), M.gesch + ' bestätigte Schichten bleiben · versetzt: ' + M.versetzt);
    await T.bild('m1-ziel-drei-naechte');
    // --- ein Fahrer fällt aus (der erste, dessen Ausfall das Ziel ändert: im Hauptfaden vorgerechnet)
    const fahrer = await T.js(() => { const z0 = RECHNER.frage({ art: 'ziel', zid: 'naechte3' }, RECHNER.AN0); for (const p of z0.fahrer) { const z = RECHNER.frage({ art: 'ziel', zid: 'naechte3' }, { ...RECHNER.AN0, aus: [p] }); if (z.gelesen && (z.min.offen !== z0.min.offen || z.s.length !== z0.s.length)) return { p, offen: z.min.offen, schritte: z.s.length }; } return null; });
    T.pruefe('M1 · Ein Fahrer, an dem das Ziel hängt, steht zur Probe bereit', !!fahrer && M.knopfAus.includes(fahrer.p), M.fahrer.length + ' Fahrer hängen am Ziel'); if (!fahrer) return;
    await rechne(T, 'anSetz:aus:' + fahrer.p); const A1 = await lies1(T);
    T.pruefe('M1 · Nach dem Ausfall bleibt das gewählte Ziel stehen (es springt nicht zurück auf die ganze Woche)', A1.zid === 'naechte3' && A1.wahlId === 'naechte3' && A1.an === 1);
    T.pruefe('M1 · Fahrer fällt aus: offene Stunden vorher → nachher, wie neu gerechnet', !!A1.basis && A1.basis.offen === M.offen && A1.offen === fahrer.offen && A1.t.includes('Offen im Ziel: ' + A1.basis.s.offen + ' → ' + A1.s.offen), M.s.offen + ' → ' + A1.s.offen);
    T.pruefe('M1 · Fahrer fällt aus: Schritte vorher → nachher', !!A1.basis && A1.basis.schritte === M.schritte && A1.schritte === fahrer.schritte && A1.t.includes('Schritte: ' + A1.basis.schritte + ' → ' + A1.schritte) && schrittK(A1), M.schritte + ' → ' + A1.schritte);
    T.pruefe('M1 · Fahrer fällt aus: Die Tafel sagt, welche Bedingung sich ändert', A1.fehlt.length ? /Unmöglich geworden mit eigenen Leuten und Fahrzeugen/.test(A1.t) && A1.fehltText : /mehr hängen jetzt an einer Zusage|Neu unerreichbar|Neu offen ist die Bedingung|weniger offen/.test(A1.t), A1.err);
    T.pruefe('M1 · Auch danach wird niemand versetzt (nachgezählt)', A1.versch === 0 && A1.versetzt === 0 && /Niemand wird versetzt/.test(A1.t), A1.kp + ' Person(en) springen ein');
    await zu(T, 'Gegenüber dem Wochenplan der App'); await T.bild('m1-fahrer-faellt-aus');
    // --- die Kostengrenze: einmal zu tief, einmal hoch genug
    const deckel = async (v) => { await T.js((v) => { const x = document.querySelector('#tafelR [data-deckel]'); x.value = v == null ? '' : String(v); x.dispatchEvent(new Event('change', { bubbles: true })); }, v); await T.p.waitForTimeout(500); };
    T.pruefe('M1 · Für die Kostengrenze gibt es bekannte Mehrkosten zu diesem Ziel', A1.kPos);
    if (A1.kPos) {
      /* Zu tief oder hoch genug lässt sich nur sagen, wenn alles einen Preis hat (Audit Revue 05, Seite 2): Darum bekommen Fahrzeugwechsel und Bett zuerst einen Probewert. */
      const preis = async (v) => { for (const k of ['wechsel', 'bett']) { await T.js(([k, v]) => { const x = document.querySelector('#tafelR [data-geld="' + k + '"]'); if (!x) return; x.value = v == null ? '' : String(v); x.dispatchEvent(new Event('change', { bubbles: true })); }, [k, v]); await T.p.waitForTimeout(500); } await T.rechnet(); };
      await preis(1); const A2 = await lies1(T); await deckel(A2.kHalb); const T1 = await lies1(T);
      T.pruefe('M1 · Kostengrenze zu tief: „nicht zu erreichen“, was unter der Grenze möglich ist, und die kleinste Lockerung der Grenze als Betrag', !A2.unvoll && !!T1.D && !T1.D.haelt && T1.D.tief && T1.D.zk && T1.D.fehltOk && T1.D.unter && T1.D.urteil === T1.D.regel && T1.D.wmin < T1.H * 60, T1.D ? T1.D.wminT + ' unter der Grenze statt ' + T1.s.H + ' Std.' : 'keine Grenze gelesen');
      await zu(T, 'Was darf es kosten?'); await T.bild('m1-kostengrenze-zu-tief');
      await deckel(A2.kGanz); const T2 = await lies1(T);
      T.pruefe('M1 · Kostengrenze hoch genug und alles hat einen Preis: „Grenze eingehalten“ mit den Kosten der günstigsten Auswahl', !!T2.D && T2.D.haelt && T2.D.haeltT && T2.D.unter && T2.D.wmin >= T2.H * 60 - 59, T2.D ? T2.D.wminT + ' für das Ziel von ' + T2.s.H + ' Std.' : 'keine Grenze gelesen');
      T.pruefe('M1 · „Eingehalten“ gibt es nur ohne offenen Posten', !T2.unvoll, 'alle Beträge bekannt');
      await zu(T, 'Was darf es kosten?'); await T.bild('m1-kostengrenze-haelt');
      /* dieselbe hohe Grenze, aber wieder ohne die Preise: Alles Bekannte passt darunter, und trotzdem heißt das ganze Ziel nicht „eingehalten“ */
      await preis(null); await deckel(A2.kGanz); const T0 = await lies1(T); T.pruefe('M1 · Alles Bekannte passt unter die Grenze, aber ein Preis fehlt: Das ganze Ziel heißt „zu bestätigen“, nicht „eingehalten“', !!T0.D && T0.D.urteil === T0.D.regel && (A1.unvoll ? !T0.D.haelt && /offen:offen/.test(T0.D.ganz) : T0.D.haelt), T0.D ? T0.D.ganz : 'keine Grenze gelesen');
      await deckel(null);
    }
    // --- Gegenprobe für Motor 2 und 4: dieselbe Annahme, dieselben Sätze, andere Zahlen
    if (A) { await rechne(T, 'sim:2'); const A2 = await lies2(T), f2 = stimmt2(A2);
      T.pruefe('M2 · Gegenprobe unter der Annahme „Fahrer fällt aus“: neu gerechnet (andere Stunden, andere Kombinationen), und jede Zahl der Tafel stimmt wieder', !!A2 && A2.an === 1 && !f2.length && (A2.zus !== A.zus || A2.s.kn !== A.s.kn) && A2.t.includes('Im Wochenplan der App waren ' + A.s.off + ' offen'), A2 ? A.s.zus + ' → ' + A2.s.zus + ' · ' + A.s.kn + ' → ' + A2.s.kn + ' Kombinationen' + (f2.length ? ' · falsch: ' + f2.join(', ') : '') : 'nicht gelesen');
      await zu(T, 'Einzeln möglich, zusammen auch?'); await T.bild('m2-gegenprobe-annahme'); }
    if (B) { await rechne(T, 'sim:3'); const B2 = await lies4(T);
      T.pruefe('M4 · Gegenprobe unter derselben Annahme: Die Planempfehlung ist neu gesucht, ohne die ausgefallene Person, und der Abstand zum ersten Zugriff ist neu beziffert', !!B2 && B2.an === 1 && B2.ohneAusgefallene === true && (B2.zus !== B.zus || B2.kn !== B.kn) && B2.t.includes('Alle zusammen gesucht: ' + B2.s.zus) && (B2.naivW > 0 ? B2.t.includes('Zusammen gesucht sind es ' + B2.s.zus + ': ' + B2.s.mehr + ' mehr (' + B2.s.mehrMin + ')') : /überschneidet sich nichts/.test(B2.t)), B2 ? B.s.zus + ' → ' + B2.s.zus + ' · ' + B.kn + ' → ' + B2.kn + ' Kombinationen' : 'nicht gelesen');
      await zu(T, 'Baustelle für Baustelle entschieden'); await T.bild('m4-gegenprobe-annahme'); }
    // --- zurück zum Ausgangsplan, dann fällt ein Fahrzeug aus
    await rechne(T, 'anleer'); await rechne(T, 'sim:1'); const M0 = await lies1(T);
    T.pruefe('M1 · „Zurücksetzen“ bringt den Ausgangsplan zurück, und das Ziel bleibt gewählt', M0.zid === 'naechte3' && M0.an === 0 && M0.offen === M.offen && M0.schritte === M.schritte, M0.s.offen + ' offen · ' + M0.schritte + ' Schritte');
    const f0 = M0.kf[0];
    T.pruefe('M1 · Ein Fahrzeug, an dem das Ziel hängt, steht zur Probe bereit', f0 != null && M0.knopfFz.includes(f0), M0.kf.length + ' Fahrzeug(e) im Weg');
    if (f0 != null) { await rechne(T, 'anSetz:fz:' + f0); const V1 = await lies1(T);
      T.pruefe('M1 · Fahrzeug fällt aus: neu gerechnet ohne dieses Fahrzeug ; offene Stunden und Schritte vorher → nachher', V1.zid === 'naechte3' && V1.an === 1 && !V1.kf.includes(f0) && !!V1.basis && V1.t.includes('Offen im Ziel: ' + V1.basis.s.offen + ' → ' + V1.s.offen) && V1.t.includes('Schritte: ' + V1.basis.schritte + ' → ' + V1.schritte), V1.basis ? V1.basis.s.offen + ' → ' + V1.s.offen + ' · Schritte ' + V1.basis.schritte + ' → ' + V1.schritte + ' · ' + V1.err : 'kein Vergleich');
      await zu(T, 'Gegenüber dem Wochenplan der App'); await T.bild('m1-fahrzeug-faellt-aus'); }
    // --- alle freien Fahrzeuge fallen aus: Jetzt wird eine Bedingung unmöglich. Welche, und was ist die kleinste Lockerung?
    const wagen = await T.js(() => { let fz = Object.keys(AN.fz).map(Number); for (let r = 0; r < 30; r++) { const z = RECHNER.frage({ art: 'ziel', zid: 'naechte3' }, { ...RECHNER.AN0, fz }); if (!z.gelesen) return null; if (z.fehlt.length) return { fz, n: fz.length, fehlt: z.fehlt.length }; const neu = [...new Set(z.s.filter(x => x.fz && x.fz.art !== 'bleibt' && x.fz.f >= 0).map(x => x.fz.f))].filter(f => !fz.includes(f)); if (!neu.length) return { fz, n: fz.length, fehlt: 0 }; fz = [...fz, ...neu]; } return null; });
    T.pruefe('M1 · Es gibt eine Zahl freier Fahrzeuge, nach deren Ausfall dem Ziel etwas fehlt (vorgerechnet)', !!wagen && wagen.fehlt > 0, wagen ? wagen.n + ' Fahrzeuge' : 'nicht gefunden');
    if (wagen && wagen.fehlt) {
      await T.js((fz) => { fz.forEach(f => { if (!AN.fz[f]) AN.setze('fz', f, 1); }); }, wagen.fz); await T.p.waitForTimeout(700); await T.rechnet(LANG); await rechne(T, 'sim:1'); const V2 = await lies1(T);
      T.pruefe('M1 · Fallen alle freien Fahrzeuge aus, ist das Ziel mit eigenen Mitteln nicht mehr erreichbar: Die Tafel sagt, welche Bedingung unmöglich wurde', V2.zid === 'naechte3' && (V2.err === 'mit_zusatz' || (V2.err === 'nicht' && V2.nicht > 0 && /Geht nicht mehr: |bleiben auch mit Verstärkung offen/.test(V2.t))) && V2.fehlt.length > 0 && V2.t.includes('Unmöglich geworden mit eigenen Leuten und Fahrzeugen: ' + V2.s.zusatz) && V2.fehltText && V2.satz, V2.an + ' Annahmen · ' + V2.s.zusatz + ' nur mit Verstärkung');
      T.pruefe('M1 · Die kleinste Lockerung ist beziffert: was fehlt, für wie viele Schichten, und wie viel davon zur selben Zeit', /Das fehlt: die kleinste Lockerung/.test(V2.t) && /Das ist zugleich die kleinste Lockerung/.test(V2.t) && V2.fehltFuer && V2.fehlt.every(x => !(x.n > 1 && x.gleich === 1 && x.code === 'FAHRZEUG') || /Ein einziges Fahrzeug genügt für alle/.test(V2.t)), V2.fehlt.map(x => x.n + ' × ' + x.code + ', höchstens ' + x.gleich + ' zugleich').join(' · '));
      T.pruefe('M1 · Unmöglich heißt: Kein Schritt wird angeboten, und „Übernehmen“ ist gesperrt', V2.schritte === 0 && V2.ki === 0 && V2.gesperrt);
      await zu(T, 'Gegenüber dem Wochenplan der App'); await T.bild('m1-unmoeglich-kleinste-lockerung');
      // --- Gegenprobe für Motor 4: Unter dieser Annahme darf kein Weg so aussehen, als nähme er der Woche eine Schicht, die schon vorbei ist
      await rechne(T, 'fallId:~abgesagt'); await T.tu('modus:2'); await rechne(T, 'sim:0'); const G2 = await lies40(T);
      T.pruefe('M4 · Gegenprobe unter der Annahme „Fahrzeuge fallen aus“: Jede Karte stimmt mit der neu gerechneten Woche, und kein Vorschlag nimmt ihr etwas, das er nicht berührt', !!G2 && G2.an === wagen.n && G2.n >= 1 && G2.karten.every(k => k.ok) && G2.karten.every(k => !k.nimmt && k.bau === 0), G2 ? G2.karten.filter(k => k.nimmt).length + ' von ' + G2.n + ' Wegen nehmen der Woche etwas' : 'nicht gelesen');
      await zu(T, 'Passt zur Planempfehlung der Woche'); await T.bild('m4-gegenprobe-fahrzeuge');
    }
    await rechne(T, 'anleer'); const ende = await T.js(() => AN.zahl() === 0 && AN.genommen.length === 0);
    T.pruefe('M1 · Am Ende gilt wieder der Ausgangsplan: keine Annahme, keine Übernahme', ende);
  });

  // ===================== Kosten: die Bettregel kommt aus den Betriebswerten =====================
  await teil('Kosten', async () => {
    const BT = await T.js(() => { const da = typeof BETR !== 'undefined' && !!BETR && !!BETR.da, r = KOSTEN.bettRegel ? KOSTEN.bettRegel() : null, b = da ? BETR.bett() : null; return { da, r, gleich: !da || (!!r && b.km === r.km && b.min === r.min), std: !!r && r.km === KOSTEN.BETT_KM && r.min === KOSTEN.BETT_MIN }; });
    T.pruefe('Kosten · Die Bettregel der Probe kommt aus den Betriebswerten ; solange nichts umgestellt ist, gilt der Standard der App', !!BT.r && BT.gleich && BT.std, BT.r ? BT.r.km + ' km oder ' + BT.r.min + ' Min.' + (BT.da ? '' : ' (Betriebswerte nicht geladen)') : 'nicht gelesen');
  });
});
