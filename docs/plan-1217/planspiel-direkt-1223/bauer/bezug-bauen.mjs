// Bezugsminute: der Montag 21.12.2026 als fester Prüf-Fall. Baut echt/bau/zusatz-bew.json.
//   node echt/bezug-bauen.mjs
// Nichts Erfundenes: Der Rechenkern der App rechnet den Montag um 05:40 Uhr mit dem Ausfall der Person, die auf dem ersten Posten
// der Frühschicht eingetragen ist. Das Ergebnis wird über INDIZES festgehalten (MA, BS, OBJ). In dieser Datei und in der Ausgabe
// steht kein Name: Namen im Text des Kerns werden durch {MA:i} und {BS:i} ersetzt, der Entwurf setzt sie erst im Bild wieder ein.
// Seit dem Audit vom 23.12.2026 (Priorität 2) stehen hier auch die Tatsachen DIESER Schicht: ihre Bedingungen (nicht die der Woche),
// Fahrzeug, Führerschein und Fahrt der vorgeschlagenen Personen, die freien Fahrzeuge im Hof, die Zeiten der Schicht und die Regel
// der App für verlorene Minuten bei einer späten Ankunft. Jede Rechnung der Probe wird hier mit dem Rechenkern nachgerechnet.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
process.env.TZ = 'Europe/Berlin';
/* Alle Pfade hängen am Ort dieses Skripts: Kern, Rohdaten und Ausgabe liegen in derselben Kopie des Entwurfs. */
const HIER = path.dirname(fileURLToPath(import.meta.url)), KERND = path.join(HIER, '../kern/'), ROH = path.join(HIER, 'roh/');
const lies = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const KERN = vm.runInThisContext(fs.readFileSync(KERND + 'kern.js', 'utf8') + ';KERN'), roh = lies(KERND + 'daten/welt-roh.json');
const H = lies(path.join(HIER, 'bau/haeuser.json')), KENN = lies(path.join(HIER, 'bau/kennung.json')), MA = H.ma, BS = H.bs, OBJ = H.o;

/* ---------- der feste Fall ---------- */
const TAG = '2026-12-21', UM = '05:40', EINSATZ = '21.12-27.12.26|2|0';
const namen = new Map(Object.entries(roh.namen)), maVon = new Map(MA.map((m, i) => [m.n, i])), bsVon = new Map(BS.map((b, i) => [b.n, i]));
const ma = id => { const n = namen.get(id); if (n == null || !maVon.has(n)) throw new Error('Person der Schicht steht nicht in MA'); return maVon.get(n); };
const jetzt = KERN.berlinMinuten(TAG, UM), T0 = KERN.berlinMinuten(TAG, '00:00'), hm = m => { const r = (((m - T0) % 1440) + 1440) % 1440; return String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); };
const e = roh.welt.engagements.find(x => x.engagementId === EINSATZ); if (!e) throw new Error('Die Frühschicht des Montags fehlt in der Welt des Kerns');
const zu = e.posten.map(p => roh.welt.personal.zuteilungen.find(z => z.engagementId === EINSATZ && z.rolle === p.funktion)).filter(Boolean);
const bsI = bsVon.get(e.baustelle); if (bsI == null) throw new Error('Baustelle der Schicht steht nicht in BS');

/* ---------- der Kern rechnet ---------- */
KERN.weltSetzen({ ...roh, namen });
const EIN = { stand: { weeks: [{ tag: 'x' }] }, heute: TAG, jetzt, wege: null, gruppen: null, huellen: null, ln: null, katalog: null };
const r = KERN.rechnen(EIN, [{ art: 'ausfall', personId: zu[0].ressourceId, von: TAG, bis: TAG }], { anzahl: 3 });
if (!r.gelesen || r.schreibt) throw new Error('Der Kern hat nicht gelesen oder will schreiben');

/* ---------- Namen aus den Texten des Kerns nehmen ---------- */
const GANZ = [...MA.map((m, i) => [m.n, '{MA:' + i + '}']), ...BS.map((b, i) => [b.n, '{BS:' + i + '}'])].filter(q => q[0]).sort((a, b) => b[0].length - a[0].length);
const ohne = s => { let t = String(s); for (const [n, p] of GANZ) t = t.split(n).join(p); return t; };
const text = v => typeof v === 'string' ? ohne(v) : Array.isArray(v) ? v.map(text) : v;
const lage = l => ({ gefordert: l.minutenGefordert, gedeckt: l.minutenGedeckt, offen: l.minutenOffen, zuBestaetigen: l.minutenZuBestaetigen, schichten: l.schichten, schichtenOffen: l.schichtenOffen, text: text(l.stunden) });

/* ---------- die echten Sachen der Stadt, über ihre Kennung ---------- */
const wo = k => (KENN[k] || []).map(q => ({ haus: q[0], raum: q[1], obj: q[2] }));
const schichtO = wo('schicht:' + EINSATZ.split('|').slice(1).join('-'));
/* Räume eines Hauses als { n: Name, d: [OBJ-Index, …] } ; Baustellen und Personen haben ihre Räume in BS[i].r und MA[i].r */
const raeume = h => /^bs\.\d+$/.test(h) ? H.achseBs.map((a, k) => ({ n: a[0], d: BS[+h.slice(3)].r[k] || [] })) : /^ma\.\d+$/.test(h) ? H.achseMa.map((a, k) => ({ n: a[0], d: MA[+h.slice(3)].r[k] || [] })) : ((H.h[h] || {}).r || []).map(q => ({ n: q.n, d: q.d || [] }));
const inHaus = (h, f) => raeume(h).map((q, i) => q.d.map((d, k) => ({ raum: i, k, obj: d })).filter(x => f(OBJ[x.obj], x))).flat();
const zuBs = o => (o.l || []).includes('bs.' + bsI);
/* Funkgeräte: was im Lager für diese Baustelle bereitliegt, und was schon auf der Baustelle ist */
const funkLager = inHaus('material', o => o.a === 'funk' && (zuBs(o) || ohne(o.n).includes('{BS:' + bsI + '}'))), funkBau = inHaus('bs.' + bsI, o => o.a === 'funk');
const funkArtikel = funkLager.length ? roh.welt.material.artikel.find(a => OBJ[funkLager[0].obj].n.startsWith(a.name)) : null;
const reserviert = roh.welt.material.reservierungen.filter(q => q.engagementId === EINSATZ).length;
/* Fahrzeug: nur, was für diese Schicht eingetragen ist */
const fzB = roh.welt.fahrzeug.belegt.find(q => q.engagementId === EINSATZ), fzO = fzB ? (l => [...l.filter(q => q.haus === 'fuhrpark'), ...l.filter(q => q.haus !== 'fuhrpark')])(wo('fahrzeug:' + fzB.ressourceId)) : [];   /* zuerst das Fahrzeug im Fuhrpark: Sein Raum ist der Raum des vierten Halts */
const fzHaus = raeume('fuhrpark'), fzBereit = fzHaus.findIndex(q => /^Bereit/.test(q.n)), fzAnfrage = fzHaus.findIndex(q => /^Anfrage/.test(q.n));
/* Leistungsnachweis dieser Schicht, falls es ihn als Blatt schon gibt */
const tagDe = TAG.split('-').reverse().join('.'), lnBlatt = inHaus('berichte', o => o.a === 'blatt' && zuBs(o) && (String(o.u).includes(tagDe) || String(o.f).includes(tagDe)) && (o.l || []).some(x => x === 'ma.' + ma(zu[0].ressourceId)));
/* gemeldete Fahrten zu dieser Baustelle (aus den Tank-Anfragen der Kopie): hin und zurück */
const fahrten = OBJ.map((o, i) => [o, i]).filter(([o]) => (o.a === 'brief' || o.a === 'beleg') && zuBs(o) && /Fahrt am .*? km/.test((o.q || [])[0] || '')).map(([o, i]) => ({ obj: i, km: +/, ([\d.,]+) km/.exec(o.q[0])[1].replace('.', '').replace(',', '.') }));

/* ---------- Bett: die Regel der App, mit den Werten der Kopie ---------- */
const { kandidatPruefen, ENTSCHEIDUNG_PARAMETER_STANDARD: STD } = await import('/APP/src/modules/unterkunft/entscheidung.js');
const regelZ = lies(ROH + 'unterkunft_kv_eintraege.json').find(q => q.quelle === 'state:unterkunft_entscheidung_regeln'), regel = regelZ ? regelZ.daten : null;
const tageInFolge = (() => { /* Tage in Folge der Schicht auf dieser Baustelle für die Person, die einspringt: sie ist nur für diesen Tag vorgeschlagen */ return 1; })();
const bett = kandidatPruefen({ entfernung: null, tageInFolge, regeln: regel });

/* ---------- Uhr der Bezugsminute: neun feste Marken wie im Heft (Abnahme 06: 13:30 Uhr LN-Management, Eingang 13:32 Uhr). Die echte Schicht steht daneben in schicht.von und schicht.bis. ---------- */
const ENDE_WIE_HEFT = true;   /* false: die letzten zwei Marken aus dem echten Schichtende (Ende und Ende + 2 Minuten) */
const ende = e.segment.bis, uhr = [[0, '05:39'], [5, '05:40'], [12, '05:41'], [20, '05:43'], [28, '05:44'], [36, '05:48'], [45, '05:52'], [54, ENDE_WIE_HEFT ? '13:30' : hm(ende)], [60, ENDE_WIE_HEFT ? '13:32' : hm(ende + 2)]];
if (hm(e.segment.von) <= '05:52') throw new Error('Die Schicht beginnt vor der Ankunft der Bezugsminute');

/* ---------- Audit 23.12.2026, Priorität 2 · B1: die Tatsachen DIESER Schicht (nicht die der Woche) ---------- */
const SEG = e.segment, DAUER = SEG.bis - SEG.von, ueb = (a, b) => !!a && !!b && a.von < b.bis && a.bis > b.von, minTag = m => (((m - T0) % 1440) + 1440) % 1440, zaehl = l => l.reduce((z, k) => { z[k] = (z[k] || 0) + 1; return z; }, {});
/* die Bedingungen, wie der Rechenkern sie für genau diese Schicht liest: vor dem Ausfall, danach, und mit dem ersten Weg */
const jeSchicht = w => { const x = KERN.schichtenLesen(w).get(EINSATZ); return x ? { zustand: x.zustand, offen: x.minutenOffen, minuten: x.minuten, bed: x.bed, gruende: text(x.gruende.map(g => g.text)) } : null; };
const wocheVor = KERN.wocheHolen(EIN);
const schichtBed = { vor: wocheVor && wocheVor.gelesen ? jeSchicht(wocheVor.welt) : null, nach: jeSchicht(r._danach), mit: r.optionen[0] ? jeSchicht(r.optionen[0]._w) : null };
/* die acht Bedingungen über die ganze Woche: Wie viele Schichten stehen wie, ist diese dabei, und woran liegt ein Rot? */
const alleNach = [...KERN.schichtenLesen(r._danach).values()];
const wocheBed = r.bedingungen.map(b => { const n = { rot: 0, achtung: 0, gut: 0, ohne: 0 }; alleNach.forEach(x => { n[x.bed[b.key] || 'ohne']++; }); const rote = alleNach.filter(x => x.bed[b.key] === 'rot');
  return { key: b.key, ...n, schichten: alleNach.length, diese: (schichtBed.nach && schichtBed.nach.bed[b.key]) || null, roteAndere: rote.filter(x => x.id !== EINSATZ).length, gruende: text([...new Set(rote.flatMap(x => x.gruende.filter(g => g.bedingung === b.key).map(g => g.text)))]) }; });
/* Fahrzeug und Führerschein der Personen: was in der Zeit der Schicht eingetragen ist */
const FZW = roh.welt.fahrzeug, fzObj = id => { const l = wo('fahrzeug:' + id), q = l.find(x => x.haus === 'fuhrpark') || l[0]; return q ? q.obj : null; };   /* ein Fahrzeug liegt in zwei Häusern ; gemeint ist das im Fuhrpark (es steht auch auf der Karte) */
const person = id => ({ ma: ma(id), haelt: FZW.belegt.filter(b => b.rolle !== 'ausfall' && b.personId === id && ueb(b.segment, SEG)).map(b => fzObj(b.ressourceId)).filter(x => x != null), schein: r._schein ? r._schein(id) || null : null });
const neuIn = o => { const w = o._o.wahl.find(x => x.engagementId === EINSATZ); return { w: w || null, b: w ? w.besetzung.find(x => x.neu) || null : null }; };
const kandidaten = r.optionen.map(o => { const { w, b } = neuIn(o); return { ...person(o.schritte[0].personId), fahrt: b ? { art: b.fahrt.art, minuten: b.fahrt.minuten == null ? null : b.fahrt.minuten, text: text(b.fahrt.text) } : null, bett: b ? { art: b.unterkunft.art, text: text(b.unterkunft.text) } : null, zustand: w ? w.zustand : null }; });
const kollegen = zu.slice(1).map(z => person(z.ressourceId));
/* der Hof: alle Fahrzeuge des Rechenkerns, und welche in der Zeit der Schicht frei und einsatzbereit sind */
const flotte = FZW.fahrzeuge.map(f => { const E = f.eigenschaften || {}; return { obj: fzObj(f.id), status: E.status || null, sperre: !!E.sperre, sitze: E.sitze == null ? null : E.sitze, belegt: FZW.belegt.filter(b => b.rolle !== 'ausfall' && b.ressourceId === f.id && ueb(b.segment, SEG)).length }; });
const hofBereit = fzBereit >= 0 ? fzHaus[fzBereit].d : [];
const hof = { gesamt: flotte.length, status: zaehl(flotte.map(f => f.status || 'ohne')), sperre: flotte.filter(f => f.sperre).length, belegtInDerSchicht: flotte.filter(f => f.belegt).length, bereit: hofBereit, frei: flotte.filter(f => f.obj != null && f.status === 'verfuegbar' && !f.sperre && !f.belegt).map(f => ({ obj: f.obj, sitze: f.sitze, bereit: hofBereit.includes(f.obj) })),
  schichtenMitFahrzeug: roh.welt.engagements.filter(x => x.fahrzeug).length, schichten: roh.welt.engagements.length, dieseSchicht: !!e.fahrzeug, fahrgemeinschaften: EIN.gruppen ? 'gelesen' : 'nicht gelesen' };

/* ---------- B3: was eine späte Ankunft kostet. Die Tafel kommt aus dem Rechenkern selbst: ein Lauf je Minute Verspätung. ----------
   Die Probe rechnet: Ankunft = Abfahrt + Fahrt ; Verspätung = Ankunft − Schichtbeginn ; gerettet = Tafel des Kerns ; Woche = Stand nach dem Ausfall + gerettet.
   Der Kern bekommt dazu die Uhr der Antwort und die Fahrzeit. Die Tafel wird neben diesem Skript aufgehoben (echt/bezug-kerntafel.json) und nur
   neu gerechnet, wenn sich Kern, Welt, Schicht oder Uhr ändern. Bei jedem Lauf werden Stichproben mit dem vollen Kern nachgerechnet: Weicht eine Zahl ab, wird nichts geschrieben. */
const zuMin = t => { const q = t.split(':'); return +q[0] * 60 + +q[1]; }, ANTWORT = zuMin(uhr[5][1]) - zuMin(uhr[4][1]);   /* Minuten von der Anfrage bis zur Antwort in der festen Uhr */
const PLAETZE = e.posten.reduce((a, p) => a + p.anzahl, 0), MINUTEN = r.schichten[0].minuten, BEGINN = zuMin(hm(SEG.von));
if (r.lage.vorher.minutenGedeckt - r.lage.danach.minutenGedeckt !== MINUTEN) throw new Error('Der Ausfall kostet in der Woche nicht genau die Minuten der Schicht');
if (KERN.stundenText(64128) !== '1068,8 Std.' || KERN.stundenText(4) !== '0,1 Std.' || KERN.stundenText(960) !== '16 Std.') throw new Error('Der Kern schreibt Stunden anders als der Entwurf (bezug.js, stdK)');
const A_ID = r.optionen[0] ? r.optionen[0].schritte[0].personId : null, B_ID = r.optionen[1] ? r.optionen[1].schritte[0].personId : null;
const umA = uhr[5][1], umB = hm(KERN.berlinMinuten(TAG, umA) + ANTWORT), VOR = BEGINN - zuMin(umA), FUSS_KMH = 5, KMH = 60;
if (VOR < 0 || zuMin(umB) > BEGINN) throw new Error('Die Antworten der Probe kämen nach dem Schichtbeginn');
const kernLauf = (um, N, ohneIds, eng) => { const E2 = { ...EIN, jetzt: KERN.berlinMinuten(TAG, um), stand: { weeks: [{ tag: 'x' }], ...(ohneIds.length ? { fremdPlus: ohneIds } : {}) }, wege: (id, en) => (en.engagementId === EINSATZ ? { minuten: N, km: null, quelle: 'Probe' } : null) };
  const q = KERN.rechnen(E2, [{ art: 'ausfall', personId: zu[0].ressourceId, von: TAG, bis: TAG }], eng ? { umfang: [EINSATZ], anzahl: 1 } : { anzahl: 3 }), o = q.gelesen && q.optionen[0], { w, b } = o ? neuIn(o) : { w: null, b: null };
  return o && w && b ? { wer: o.schritte[0].personId, ankunft: b.fahrt.ankunft == null ? null : b.fahrt.ankunft - SEG.von, spaet: w.beginn - SEG.von, gerettet: o.minutenGerettet, entsperrt: w.minutenEntsperrt, gedeckt: o.lage.minutenGedeckt, text: text(b.fahrt.text) } : null; };
const sha = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'), TAFEL = path.join(HIER, 'bezug-kerntafel.json'), schluessel = [sha(KERND + 'kern.js'), sha(KERND + 'daten/welt-roh.json'), EINSATZ, umA].join('|');
let gerettet = null, tafelNeu = false; try { const c = lies(TAFEL); if (c.schluessel === schluessel && c.gerettet.length === DAUER + 1) gerettet = c.gerettet; } catch (x) { /* noch keine Tafel */ }
if (!gerettet && A_ID) { gerettet = []; tafelNeu = true;
  for (let sp = 0; sp < DAUER; sp++) { const k = kernLauf(umA, sp + VOR, [], true); if (!k || k.wer !== A_ID || k.spaet !== sp) throw new Error('Tafel des Kerns: kein Ergebnis für ' + sp + ' Minuten Verspätung'); gerettet.push(k.gerettet); }
  gerettet.push(0); fs.writeFileSync(TAFEL, JSON.stringify({ schluessel, gerettet })); }
if (!gerettet) throw new Error('Ohne einen ersten Weg gibt es keine Tafel');
if (gerettet[0] !== MINUTEN || gerettet.some((g, i) => i && g > gerettet[0])) throw new Error('Tafel des Kerns: Eine pünktliche Ankunft rettet nicht die ganze Schicht');
const geprueft = [];
const pruefe = (weg, um, N) => { const k = kernLauf(um, N, weg === 'B' ? [A_ID] : [], false), an = zuMin(um) + N - BEGINN, spaet = Math.max(0, an), g = gerettet[Math.min(spaet, DAUER)], wer = weg === 'B' ? B_ID : A_ID;
  if (spaet >= DAUER) { if (k && k.wer === wer) throw new Error('Der Kern rettet trotz Ankunft nach dem Ende der Schicht'); geprueft.push({ weg, um, minuten: N, spaet, verloren: MINUTEN, gerettet: 0 }); return; }
  if (!k || k.wer !== wer || k.spaet !== spaet || k.ankunft !== an || k.gerettet !== g || k.gedeckt !== r.lage.danach.minutenGedeckt + g) throw new Error(`Die Rechnung der Probe weicht vom Rechenkern ab (Weg ${weg}, ${um} Uhr, ${N} Min.): Probe ${spaet}/${g}, Kern ${k ? k.spaet + '/' + k.gerettet + '/' + k.gedeckt + (k.wer === wer ? '' : ', andere Person') : 'kein Weg'}`);
  geprueft.push({ weg, um, minuten: N, ankunft: hm(SEG.von + an), spaet, verloren: MINUTEN - g, gerettet: g, gedeckt: k.gedeckt, kern: k.text }); };
const einfach = fahrten.map(q => q.km / 2).sort((a, b) => a - b), mittel = einfach.length ? (einfach.length % 2 ? einfach[(einfach.length - 1) / 2] : (einfach[einfach.length / 2 - 1] + einfach[einfach.length / 2]) / 2) : null;
const dauern = [...new Set([...[...einfach, ...(mittel == null ? [] : [mittel])].flatMap(km => [Math.round(km / KMH * 60), Math.round(km / FUSS_KMH * 60)]), 1, VOR, VOR + 1, VOR + 149, VOR + 150, VOR + 179, VOR + 180, 300, VOR + DAUER])].sort((a, b) => a - b);
if (A_ID) dauern.forEach(N => pruefe('A', umA, N));
if (B_ID) [...new Set([...einfach.map(km => Math.round(km / KMH * 60)), zuMin(hm(SEG.von)) - zuMin(umB), 9, 20])].sort((a, b) => a - b).forEach(N => pruefe('B', umB, N));

const raumNr = (h, re) => Math.max(0, raeume(h).findIndex(q => re.test(q.n)));
const aus = {
  stand: (d => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} Uhr`)(new Date()),
  quelle: { heute: TAG, um: UM, jetzt, einsatz: EINSATZ, ereignis: 'ausfall', vertrag: r.vertrag, schreibt: r.schreibt, kopie: roh.stand, gerechnetFuer: r.gerechnetFuer },
  schicht: { obj: schichtO.map(q => q.obj), orte: schichtO.map(q => [q.haus, q.raum]), bs: bsI, tag: tagDe, von: hm(e.segment.von), bis: hm(ende), posten: e.posten.map(p => [p.funktion, p.anzahl]), personen: zu.map(z => ma(z.ressourceId)), wann: text(r.schichten[0].wann), minuten: r.schichten[0].minuten, vorher: r.schichten[0].vorher, danach: r.schichten[0].danach, grund: text(r.schichten[0].gruende.map(g => g.text)) },
  aus: ma(zu[0].ressourceId), rolle: zu[0].rolle,
  ereignis: text(r.ereignisse.map(x => [x.titel, x.satz])),
  lage: { vor: lage(r.lage.vorher), nach: lage(r.lage.danach), mit: r.optionen[0] ? lage(r.optionen[0].lage) : null },
  summe: { minuten: r.summe.minuten, text: text(r.summe.text) },
  kette: r.kette.map(k => ({ nr: k.nr, label: k.label, minuten: k.minuten, text: text(k.text) })),
  marken: r.marken.map(m => ({ an: m.an, zustand: m.zustand, text: text(m.text) })),
  profile: r.profile.map(p => ({ key: p.key, label: p.label, rolle: p.rolle, grund: text(p.grund), ziel: p.ziel })),
  bruecken: r.bedingungen.map(b => ({ key: b.key, label: b.label, vorher: b.vorher, danach: b.danach })),
  nichtGelesen: text(r.nichtGelesen), suche: r.suche,
  optionen: r.optionen.map(o => ({ rang: o.rang, titel: text(o.titel), satz: text(o.satz), gerettet: o.minutenGerettet, sicher: o.minutenSicher, ma: o.schritte.map(s => ma(s.personId)), schritte: text(o.schritte.map(s => s.text)), zuBestaetigen: text(o.schritte.flatMap(s => s.zuBestaetigen || [])), handarbeit: text(o.handarbeit.map(h => h.text)), warum: text(o.warum), effekte: text(o.effekte.map(x => x.text)), aktionen: o.aktionen.length })),
  fahrzeug: fzO.length ? fzO[0].obj : null, fzBereit: fzBereit >= 0 ? fzHaus[fzBereit].d.length : null, fzGesamt: H.fz.length,
  funk: { lager: funkLager.map(q => q.obj), lagerRaum: funkLager.length ? funkLager[0].raum : raumNr('material', /Lager/), baustelle: funkBau.map(q => q.obj), bauRaum: funkBau.length ? funkBau[0].raum : null, imLager: funkArtikel ? funkArtikel.imLager : null, bestand: funkArtikel ? funkArtikel.bestand : null, reserviert },
  bett: { stand: bett.stand, kandidat: bett.kandidat, gruende: text(bett.gruende), tageReichen: bett.tageReichen, tageInFolge, regel: regel ? { km: regel.kandidatAbKm, min: regel.kandidatAbMinuten, verkn: regel.kandidatVerknuepfung, tage: regel.mindestTageInFolge, bestaetigtAm: (regel.bestaetigtAm || '').split('-').reverse().join('.') } : null, standard: { km: STD.kandidatAbKm, min: STD.kandidatAbMinuten, tage: STD.mindestTageInFolge }, unterkuenfte: roh.welt.betten.unterkuenfte.length, quelle: roh.welt.betten.quellen['Unterkünfte'], fahrten },
  ln: { blatt: lnBlatt.map(q => q.obj), raum: lnBlatt.length ? lnBlatt[0].raum : raumNr('berichte', /Nachweis einholen/) },
  uhr,
  /* Audit 23.12.2026, Priorität 2: die Tatsachen dieser Schicht, die Zeiten und die Regel der App, alles über Indizes */
  schichtBed, wocheBed, kandidaten, kollegen, hof,
  zeit: { von: BEGINN, bis: BEGINN + DAUER, dauer: DAUER, minuten: MINUTEN, plaetze: PLAETZE, antwort: ANTWORT, antwortA: umA, antwortB: umB, fussKmh: FUSS_KMH, gerettet, geprueft },
  /* sechs Halte: t der Karte, Haus, Raum (Raum = dort, wo die echte Sache liegt oder wo die Frage gestellt wird) */
  halte: [[12.7, 'einsatzleitung', raumNr('einsatzleitung', /^Besetzung/)], [28.5, 'unterkunft', raumNr('unterkunft', /^Bedarf/)], [33, 'material', funkLager.length ? funkLager[0].raum : raumNr('material', /Lager/)], [36.5, 'fuhrpark', fzO.length ? fzO[0].raum : fzBereit >= 0 && fzHaus[fzBereit].d.length ? fzBereit : Math.max(0, fzAnfrage)], [46, 'bs.' + bsI, raumNr('bs.' + bsI, /^Einsatz/)], [58.5, 'berichte', lnBlatt.length ? lnBlatt[0].raum : raumNr('berichte', /Nachweis einholen/)]],
};

/* ---------- Sperre: kein Name darf in der Datei stehen (geprüft werden alle Werte ; die Schlüssel sind feste Wörter dieser Datei) ---------- */
const roh2 = JSON.stringify(aus), WERTE = []; (function sammle(v) { if (typeof v === 'string') WERTE.push(v); else if (v && typeof v === 'object') for (const k in v) sammle(v[k]); })(aus);
const TEILE = new Set(); [...MA.map(m => m.n), ...namen.values()].forEach(n => String(n).split(/[\s-]+/).forEach(t => { if (t.length > 2) TEILE.add(t); })); [...namen.keys()].forEach(k => TEILE.add(k));
const drin = t => { const re = new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-zÄÖÜäöüß])'); return WERTE.some(w => re.test(w)); }, fund = [...TEILE].filter(drin);
if (fund.length) throw new Error('In der Ausgabe stünde ein Name oder ein Teil davon (' + fund.length + ' Treffer, Längen ' + fund.map(t => t.length).join(',') + '). Nichts geschrieben.');
if (BS.some(b => b.n && WERTE.some(w => w.includes(b.n)))) throw new Error('In der Ausgabe stünde der Name einer Baustelle. Nichts geschrieben.');
fs.writeFileSync(path.join(HIER, 'bau/zusatz-bew.json'), JSON.stringify(aus, null, 1));
console.log('zusatz-bew.json geschrieben:', roh2.length, 'Zeichen. Fall: Ausfall von MA', aus.aus, '(Posten ' + aus.rolle + '), Baustelle BS', bsI + ', Schicht', aus.schicht.von + '–' + aus.schicht.bis + ', Optionen', aus.optionen.length + ', erster Ersatz MA', (aus.optionen[0] || { ma: [] }).ma.join(','),
  '| Fahrzeug:', aus.fahrzeug, '| Funk im Lager (OBJ):', aus.funk.lager.join(','), 'auf der Baustelle:', aus.funk.baustelle.length, '| Bett:', aus.bett.stand, '| LN-Blatt:', aus.ln.blatt.join(',') || 'keins', '| Uhr bis', uhr[8][1]);
console.log('Diese Schicht:', JSON.stringify(schichtBed.nach && schichtBed.nach.bed), '→ mit Weg A', JSON.stringify(schichtBed.mit && schichtBed.mit.bed), '| Woche rot:', wocheBed.filter(b => b.rot).map(b => b.key + ' ' + b.rot + ' (andere ' + b.roteAndere + ')').join(', ') || 'nichts',
  '| Kandidaten:', kandidaten.map(k => 'MA ' + k.ma + ' hält ' + k.haelt.length + ', Schein ' + k.schein + ', Fahrt ' + (k.fahrt ? k.fahrt.art : '?')).join(' ; '), '| Hof frei (OBJ):', hof.frei.map(f => f.obj + (f.bereit ? '*' : '')).join(','),
  '| Plätze', PLAETZE, 'Minuten', MINUTEN, 'Antwort A', umA, 'B', umB, '| Tafel des Kerns', tafelNeu ? 'neu gerechnet' : 'aus der Ablage', '| mit dem Kern nachgerechnet:', geprueft.length, 'Fälle:', geprueft.map(g => g.weg + g.minuten + '→' + (g.ankunft || 'zu spät') + '/' + g.verloren).join(' '));
