/* ---------- Nicht gelesen: ein Teil fehlt, die Stadt bleibt offen ----------
   Fällt in der App ein Teil aus (Fälle, Motoren, Stunde, Profile, Signale, Abläufe …), kommt sein Stück von D2 leer an und steht mit seinem Grund in REST.ng.
   Hier bekommt jedes fehlende Stück seine leere Form: keine Zahl, sondern „–“, und als Satz „Nicht gelesen.“. Nie eine 0, die niemand gezählt hat.
   Läuft vor allen anderen Skripten. Ist alles gelesen, ändert diese Datei nichts. UNGELESEN: die Namen der fehlenden Stücke, zum Nachfragen. */
/* Ein Motor oder der Verlauf kann auch nur zum Teil fehlen (nur die letzten Einträge, nicht neu gerechnet): Dann ist er gelesen, und nur das Band nennt es. */
const UNGELESEN = new Set((REST.ng || []).map(q => q[0]).filter(k => !/^(motor |verlauf$)/.test(k)));
if (!REST.e && REST.ng) UNGELESEN.add('verlauf');
/* Nur was D2 selbst als fehlend nennt (ng). Eine kaputte Lesung nennt nichts: Sie soll scheitern, dann bleibt die letzte gute Seite stehen. */
if ((REST.ng || []).length) {
  const N = 'Nicht gelesen.', O = '–', D = REST, m = D.m || (D.m = {}), NAME = { f: 'faelle', sh: 'stunde', pr: 'profile', si: 'signale', ab: 'ablaeufe', ei: 'einstellen' }, leg = (k, form) => { if (D[k] == null) { D[k] = form; return UNGELESEN.add(k).add(NAME[k]); } };   /* beide Namen gelten: der des Stücks und der seines Teils in REST.ng */
  const motor = (id, name, k, form) => { const q = m[id] || (m[id] = { n: name, macht: '', wort: 'nicht gelesen', satz: N, um: '' }); if (q[k] == null) { q[k] = form; UNGELESEN.add('motor ' + id); } };
  leg('f', []);
  motor('ziel', 'Vom Ziel her rechnen', 'z', []); if (!m.ziel.w) m.ziel.w = { ma: [], va: [], x: N, hw: [], ng: [] };
  motor('geht', 'Geht das überhaupt?', 'g', { x: N, sch: O, so: O, st: { gefordert: O, gedeckt: O, offen: O }, b: [], ng: [], we: [] });
  motor('folgen', 'Was folgt daraus?', 'e', { n: O, v: O, a: [], l: [], li: [], w: [] });
  motor('plan', 'Der beste Plan', 'p', { x: N, v: O, k: O, o: [], kr: { t: 'nicht gelesen', x: N, oh: '', fr: [], pl: [], em: '' }, en: { x: N, d: '', v: [], e: '', st: '' } });
  motor('halt', 'Was hält die Woche aus?', 'h', { x: N, g: O, p: [], b: [], s: [['Nicht gelesen', [['jetzt', N, null, null, [], '', '']]]], ng: [] });
  motor('kommt', 'Was kommt auf uns zu?', 'k', { fr: [], fu: [], x: N, ue: O, seit: '', wo: O, vo: [], lw: [], h: [['1h', 'die nächste Stunde'], ['heute', 'heute'], ['7', '7 Tage'], ['30', '30 Tage'], ['90', '90 Tage']].map(([k, t]) => ({ k, t, von: '', bis: '', n: O, sch: [O, O], jo: [], li: 0, rot: [], be: [], gr: N, ve: '', pr: [] })) });
  motor('kosten', 'Was es kostet', 'c', { x: N, w: '', lohn: '', g: { vertraege: O, kostenBekannt: O, kosten: null, unvollstaendig: O, erloes: null, ergebnis: null, defizitVermutet: O, unbekannt: O }, r: { margeGruen: O, margeOrange: O }, p: [], b: [] });
  motor('gelernt', 'Was wir gelernt haben', 'l', { x: N, vo: O, en: O, au: O, wo: O, ge: [O, null, []], st: [], et: '', ei: [] });
  motor('selbst', 'Was der Zwilling selbst macht', 'a', { x: N, x28: N, st: [], re: [], du: { l: 'nicht gelesen', n: 'nicht gelesen', t: N, v: O, li: [] }, be: [], lohn: 'Lohn bleibt geschlossen.' });
  const BN = [['Beauftragt', 'pm'], ['Geplant', 'el'], ['Bestätigt', 'el'], ['Durchgeführt', 'el'], ['Nachgewiesen', 'ln'], ['Freigegeben', 'lo'], ['Bilanz', 'st']];
  leg('sh', { su: { stunden: null, verloren: null, unterwegs: null }, wo: { schichten: null, stunden: null, einsaetze: null }, eng: { bahnhof: '', name: 'nicht gelesen', stunden: null }, b: BN.map(([n, o]) => ({ n, o, w: N, x: '', j: [null, null, null, null, null, null, null], wo: [], z: null, g: [], p: '', wf: [] })), k: [] });
  const PRO = () => ({ n: 'nicht gelesen', ro: N, tr: [], vt: '', z: [['Aufgaben', O, '', 's'], ['Heute', O, '', 's'], ['Diese Woche', O, '', 's']], zt: N, rk: { ziel: N, satz: N, abw: '', s: [], zi: [], zt: '', st: [], nb: '' }, ma: [], he: [], er: [O, O, O], dr: { g: O, ja: [], top: [] }, la: [O, O, O], an: [], mo: [] });
  leg('pr', { l: Object.fromEntries('gf pm el tl ln lo st vw qm fp fg uk ma kr ad mi sa'.split(' ').map(c => [c, PRO()])), eng: [], su: {}, fu: [], fs: [] });
  leg('si', { n: O, o: O, l: [], oh: [] });
  leg('ab', { z: { katalog: O, bereiche: O, schritte: O, modelle: O, laufend: O, links: O, folgen: O }, be: [], k: [], m: [], l: [], f: [] });
  leg('ei', { z: { einstellungen: O, jeGruppe: {}, geaendert: O, gezeigt: O }, st: {}, g: { zwilling: { m: null, h: 'Die Einstellungen sind nicht gelesen.', l: [] } } });
}
/* Die Zusätze (D3) können genauso fehlen (C2-NICHT-GELESEN, 23.12.2026). „kom“, „ged“, „betr“, „bew“ und „einst“ fragt jede Ansicht selbst ab; ohne „profil“ oder „kern“ bliebe die Seite schwarz. */
if (!ZUSATZ.profil || !ZUSATZ.profil.liste) { ZUSATZ.profil = { liste: 'gf el pm tl ln fp fg uk ma kr vw qm st ad mi sa lo'.split(' ').map(c => { const f = c === 'lo' ? null : REST.f.find(x => (x.p || []).includes(c)); return [c, f ? f.id : null]; }) }; UNGELESEN.add('profil'); }
if (!ZUSATZ.kern || ZUSATZ.kern.ohne) { ZUSATZ.kern = { heute: '', jetzt: null, ...ZUSATZ.kern, ohne: 1, wk: '', welt: { engagements: [], personal: { ressourcen: [], zuteilungen: [] }, fahrzeug: { fahrzeuge: [] }, betten: { unterkuenfte: [] }, material: {} }, p: [], f: [], eo: {}, km: [], tarif: {}, faelle: {}, nichtGelesen: ['Wochenplan'] }; UNGELESEN.add('kern'); }
for (const k of ['kom', 'ged', 'betr', 'bew', 'einst']) if (!ZUSATZ[k]) UNGELESEN.add(k);
/* Dasselbe für die Stücke von D3. Nur D1, D2 und der Rechenkern sind nötig ; fehlt eines der anderen, bleibt die Seite offen und sagt es an seiner Stelle.
   UNGELESEN.has('stück bew'): nicht gelesen. Das ist etwas anderes als gelesen und leer. */
for (const k of ['kom', 'ged', 'betr', 'bew', 'einst', 'profil']) if (!ZUSATZ[k] || (k === 'profil' && !Array.isArray(ZUSATZ.profil.liste))) UNGELESEN.add('stück ' + k);
/* Ohne die Startfälle beginnt jedes Profil mit seinem ersten offenen Fall. „ich“ (wer.js) bleibt, wie die App es gelegt hat. */
if (UNGELESEN.has('stück profil')) { const f = REST.f || [], z = c => f.find(q => q.wer === c) || f.find(q => (q.p || []).includes(c)) || (c === 'gf' ? f[0] : null); ZUSATZ.profil = { ...ZUSATZ.profil, liste: 'gf pm el tl ln lo st vw qm fp fg uk ma kr ad mi sa'.split(' ').map(c => [c, c === 'lo' || !z(c) ? null : z(c).id]) }; }
