// Abnahme 08 · Gedächtnis und Kontrolle: Eine gespielte Antwort ändert die Empfehlung sofort und in jeder Ansicht, jede Wahl ist mit ihrem Grund wiederzufinden, und der Autopilot liest direkt vor jedem Handeln neu: Kein Alter der Daten hält ihn an ; steht er, geht es erst nach der Freigabe eines Menschen weiter.
// (Audit V2, Seite 8 ; Motoren 8 und 9 ; Seite 7 Punkt 4)   node abnahme/test-08.mjs [datei.html]   1440×900 und 390×844, Bilder in abnahme/bilder/test-08-<breite>-<nn>-<name>.png
// Geprüft wird:  A  eine Vorhersage von damals gegen das Ergebnis von heute
//                B  eine gespielte Antwort (Übernehmen → Anfrage → „Absage (Probe)“) ändert GED.erfahrung sofort ; alle Fälle werden
//                   ohne diese Person neu gerechnet ; die Simulation zeigt dieselbe Empfehlung ; der Grund ist nachzulesen
//                C  eine Wahl und ihr Grund lassen sich wiederfinden (andere Wege, Prüfung, Anfrage, Antwort, Vorhersage, Ergebnis, Lehre),
//                   auch der gescheiterte und der zweite Versuch ; nach „Zurücknehmen“ zählt nichts davon mehr, die Einträge bleiben
//                D  Autopilot: Rechte, drei Zustände, keine Grenze von 60 Min. mehr, vor jedem Handeln neu gelesen, Unterbrechung (Lesung vor dem Handeln misslungen, von Hand), nichts wird währenddessen ausgeführt,
//                   Übernahme von Hand, Neu lesen ändert das Alter der Kopie nicht, Freigabe nur durch einen Berechtigten, Fehler wiederholt, überholte Aktionen, Einspruchsfrist, Lohn, Protokoll
// In der Ausgabe steht nie ein Name und nie ein Betrag: Personen nur als Index.
import { probe, probeUhr, wieKopie, direktDa } from './lib.mjs';

const gut = await probe('test-08', process.argv[2], async (T) => {
  const zeig = async (sel, wo = 'start', re = '') => { await T.js(([s, w, r]) => { const l = [...document.querySelectorAll(s)], e = (r ? l.find((x) => new RegExp(r).test(x.innerText)) : l[0]) || document.getElementById('tafelR'); if (e) e.scrollIntoView({ block: w }); if (innerWidth > 950) window.scrollTo(0, 0); }, [sel, wo, re]); await T.p.waitForTimeout(150); };
  const bild = async (name, sel = '#tafelR', wo = 'start', re = '') => { await zeig(sel, wo, re); const f = await T.bild(name); const s = await T.js(() => { const e = document.getElementById('fassung'), r = e && e.getBoundingClientRect(); return !!(e && r.width > 40 && r.bottom <= innerHeight + 1 && r.top >= 0 && /V2 · /.test(e.textContent)); }); T.pruefe('Bild „' + name + '“ trägt die Fassung', s); return f; };
  const tafel = async () => { return wieKopie(await T.js(() => { document.querySelectorAll('#tafelR details.ap-a').forEach(d => { d.open = true; }); return document.getElementById('tafelR').innerText; })); } /* jede Aktion steht jetzt zum Aufklappen */, zahlDe = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE');
  T.pruefe('Die Fassung ist gesetzt', /^V2 · \d\d\.\d\d\.\d{4} \d\d:\d\d · [0-9a-f]{8}$/.test(T.fassung), T.fassung);
  T.pruefe('GED, AUTO, PROT und AN sind da', await T.js(() => typeof GED === 'object' && typeof AUTO === 'object' && typeof PROT === 'object' && typeof AN === 'object'));

  /* ---------- A · Vorhersage von damals gegen das Ergebnis ---------- */
  await T.tu('mgelernt:3');
  const V = await T.js(() => ({ v: GED.vorhersage(), roh: GED.daten.vor.prognose, lw: RE.m.kommt.k.lw, plan: RE.sh.wo.stunden }));
  const d = V.v.diese, alt = V.roh.find((q) => q[1] === 2) || V.roh[0];
  T.pruefe('A1 Für diese Woche ist die Vorhersage von damals aufbewahrt', !!d && d.vorhergesagt === alt[2] && d.am === alt[3], d ? `geschrieben am ${d.am}: ${d.vorhergesagt} Std.` : 'fehlt');
  T.pruefe('A2 Sie steht neben dem Stand von heute, mit dem Fehler', !!d && d.heute === V.plan && Math.abs(d.fehler - Math.abs(d.heute - d.vorhergesagt)) < 0.06, d ? `${d.vorhergesagt} vorhergesagt, ${d.heute} im Plan, Fehler ${d.fehler}` : '');
  const lw = V.lw.filter((q) => q[1] != null && q[2] != null);
  T.pruefe('A3 Für die letzte Woche: vorhergesagt, eingetroffen und der Fehler je Bahnhof', V.v.letzte.length === lw.length && lw.length > 0 && V.v.letzte.every((q, i) => q.vorhergesagt === lw[i][1] && q.eingetroffen === lw[i][2] && Math.abs(q.fehler - Math.abs(lw[i][2] - lw[i][1])) < 0.06), V.v.letzte.map((q) => `${q.bahnhof}: ${q.vorhergesagt} → ${q.eingetroffen}, Fehler ${q.fehler}`).join(' ; '));
  const tv = await tafel();
  T.pruefe('A4 Die Tafel zeigt diese Zahlen', !!d && tv.includes(zahlDe(d.vorhergesagt) + ' Std.') && tv.includes(zahlDe(d.heute) + ' Std.') && tv.includes(zahlDe(d.fehler) + ' Std.') && V.v.letzte.every((q) => tv.includes(zahlDe(q.fehler) + ' Std.')) && /läuft noch/.test(tv));
  T.pruefe('A5 Was fehlt, heißt „nicht gelesen“ (Bahnhöfe ohne Verlauf, verpasste Risiken)', (tv.match(/nicht gelesen/g) || []).length >= 4 && /Verpasste Risiken[^.]*: nicht gelesen/.test(tv));
  await bild('vorhersage-gegen-ergebnis');
  await bild('warnungen-und-folgen', '#tafelR .teil.fuell');

  /* ---------- B · eine gespielte Antwort ändert die Erfahrung und die nächste Empfehlung ---------- */
  await T.p.waitForFunction(() => GED.wirkung().every((q) => !q.rechnet), null, { timeout: 240000 });   // erst wenn alle Fälle gerechnet sind, steht fest, wer wo empfohlen ist
  const K = await T.js(() => {
    const W = GED.wirkung(true).filter((q) => !q.rechnet && q.mit >= 0), nr = (id) => FALL.findIndex((f) => f.id === id);
    for (const x of W) { const a = x.liste[x.mit]; if (a.pers.length !== 1) continue; const p = a.pers[0], y = W.find((q) => q.fall !== x.fall && q.liste[q.mit].pers.length === 1 && q.liste[q.mit].pers[0] === p); if (!y) continue;
      return { x: x.fall, xi: nr(x.fall), xWeg: x.mit, xWege: x.liste.length, person: p, y: y.fall, yi: nr(y.fall), yWeg: y.mit, vor: GED.erfahrung(p), basisNeu: W.filter((q) => q.neu).length, draht: GED.verdrahtet() }; }
    return null;
  });
  T.pruefe('B1 Es gibt zwei Fälle, in denen dieselbe Person im empfohlenen Vorschlag steht ; am Anfang ist keine Empfehlung geändert', !!K && K.basisNeu === 0, K ? `Fall ${K.xi} und Fall ${K.yi}, Person mit Index ${K.person}` : '');
  if (K) {
    const a0 = K.vor ? K.vor.abzug : 0, b0 = K.vor ? K.vor.ab : 0, n0 = K.vor ? K.vor.n : 0;
    const L1 = await T.js((k) => { const r = NEHMEN.los(k.x, k.xWeg, { wer: 'du' }), g = r.ok ? AN.genommen[r.index] : null; return { ok: r.ok, grund: r.grund || '', gi: r.index, per: g ? g.per.map((q) => q.p) : [], arten: PROT.l.map((e) => e.art) }; }, K);
    T.pruefe('B2 Der empfohlene Vorschlag wird übernommen: Wahl, Prüfung und Anfrage stehen im Protokoll', L1.ok && ['vorschlag', 'pruefung', 'anfrage'].every((a) => L1.arten.includes(a)) && L1.per.includes(K.person), L1.ok ? L1.arten.join(', ') : L1.grund);
    const N = await T.js((k) => { const g = AN.genommen[k.gi], pi = g.per.findIndex((q) => q.p === k.person); NEHMEN.antwort(k.gi, pi, false); act('zu'); const ab = PROT.l.filter((e) => e.art === 'absage').pop(); return { e: GED.erfahrung(k.person), um: ab.um.slice(0, 5), wer: GED.personen(ab), anAb: !!AN.ab[k.person], gilt: GED.antworten().some((x) => x.nr === ab.nr), verfallen: g.verfallen }; }, { ...K, gi: L1.gi });
    T.pruefe('B3 Die gespielte Absage ändert GED.erfahrung sofort', N.e.abzug === a0 + 3 && N.e.ab === b0 + 1 && N.e.n === n0 + 1, `Abzug ${a0} → ${N.e.abzug}, Absagen ${b0} → ${N.e.ab}, Antworten ${n0} → ${N.e.n}`);
    T.pruefe('B4 Der Satz nennt die Probe und die Uhrzeit ; das Gedächtnis weiß aus dem geteilten Stand, wer abgesagt hat', N.e.satz.includes(`in dieser Probe um ${N.um} Uhr abgesagt`) && N.e.letzte === `in dieser Probe um ${N.um} Uhr` && N.wer.length === 1 && N.wer[0] === K.person && N.anAb && N.gilt && N.verfallen);
    await T.p.waitForFunction((id) => !!R.fall(id), K.y, { timeout: 180000 });
    const Y = await T.js((k) => { const e = GED.empfehlung(k.y, true); return { neu: e.neu, vorher: e.vorher ? e.vorher.pers : [], jetzt: e.mit >= 0 ? e.liste[e.mit].pers : null, arten: e.gruende.map((g) => g.art), probe: e.gruende.some((g) => /in dieser Probe um \d\d:\d\d Uhr abgesagt/.test(g.text)), mit: e.mit }; }, K);
    T.pruefe('B5 Im anderen Fall ist die Empfehlung neu gerechnet: ohne diese Person, mit dem Grund aus der Probe', Y.neu && Y.vorher.includes(K.person) && !!Y.jetzt && !Y.jetzt.includes(K.person) && Y.arten[0] === 'absage' && Y.probe, `Fall ${K.yi}: vorher mit Person ${K.person}, jetzt mit ${Y.jetzt && Y.jetzt.length ? 'Person ' + Y.jetzt.join(' und ') : 'niemandem'}`);
    await T.tu('gedFall:' + K.y);
    await T.p.waitForFunction(() => { const q = document.getElementById('tafelR').innerText; return /Empfohlen · \S/.test(q) && !/wird noch gerechnet/.test(q); }, null, { timeout: 180000 });
    const SIM = await T.js((k) => { const t = document.getElementById('tafelR'), karten = [...t.querySelectorAll('button.wahl[data-do^="opt:"]')], i = karten.findIndex((b) => /Empfohlen · /.test(b.innerText)), e = GED.empfehlung(k.y, true), txt = t.innerText.replace(/\n/g, ' '), n = MA[k.person].n;
      return { i, mit: e.mit, ohneP: i >= 0 && !karten[i].innerText.includes(n), faelltWeg: /Vorschlag [A-F] von vorhin .* fällt weg/.test(txt) && txt.includes(n + ' springt nicht ein'), band: /Probe mit \d+ Annahme/.test(txt), vorl: e.vorlaeufig }; }, K);
    T.pruefe('B6 Die Simulation zeigt dasselbe: derselbe empfohlene Vorschlag, ohne diese Person ; der alte Weg „fällt weg“', SIM.i >= 0 && SIM.i === SIM.mit && SIM.ohneP && SIM.faelltWeg && SIM.band && !SIM.vorl, `empfohlen in der Simulation: Weg ${SIM.i}, im Gedächtnis: Weg ${SIM.mit}`);
    await bild('simulation-neu-gerechnet-nach-absage', '#tafelR p.ro', 'center', 'fällt weg');
    await T.tu('mgelernt:0');
    await T.p.waitForFunction(() => GED.wirkung().every((q) => !q.rechnet && !q.vorlaeufig), null, { timeout: 240000 });
    await T.tu('mgelernt:0');
    const tu0 = await tafel(), UE = await T.js(() => ({ neu: GED.wirkung().filter((q) => q.neu || q.geaendert).length, zeilen: document.querySelectorAll('#tafelR .ged-w .ged-e:not(.ged-mehr)').length, band: !!document.querySelector('#tafelR .anband') }));
    T.pruefe('B7 Der Überblick zeigt jede geänderte Empfehlung: vorher, jetzt und der Grund', UE.neu >= 2 && UE.zeilen === UE.neu && ['neu gerechnet', 'Vorher', 'Jetzt', 'Grund'].every((w) => tu0.includes(w)) && new RegExp(`hat in dieser Probe um ${N.um} Uhr abgesagt`).test(tu0) && /1\s*in dieser Probe gelernt/.test(tu0.replace(/\n/g, ' ')) && UE.band, `${UE.neu} Empfehlungen geändert`);
    await bild('gelernt-erfahrung-aendert-empfehlung', '#tafelR .ged-w');
    await T.tu('ged:' + K.person);
    const tf = (await T.text('#fenster')).replace(/\n/g, ' ');
    T.pruefe('B8 Der Grund ist nachzulesen: diese Probe und die früheren Fälle der Kopie', /In dieser Probe/.test(tf) && new RegExp(`${N.um}\\s*abgesagt`).test(tf) && /Frühere Fälle aus der (Kopie|App)/.test(tf) && /3\s*Hat in dieser Probe um/.test(tf) && /Punkte? Abzug/.test(tf) && /in keinem Vorschlag mehr vor/.test(tf) && /davon 1 in dieser Probe/.test(tf));
    T.pruefe('B9 Der Wortlaut einer echten Absage wird nie gezeigt: Es steht da, was gelesen ist', /Nicht gelesen: der Grund einer Absage|Vom Grund einer Absage steht hier nur die Art, nie der Wortlaut/.test(tf));
    await T.p.waitForTimeout(200); const f1 = await T.bild('erfahrung-mit-grund'); T.pruefe('Bild „erfahrung-mit-grund“ ist geschrieben', !!f1);
    await T.tu('zu');

    /* ---------- C · eine Wahl und ihr Grund lassen sich wiederfinden ---------- */
    const E1 = await T.js((k) => { const r = GED.entscheidungen().find((q) => q.fall === k.x); return r ? { wahl: /^Gewählt: Vorschlag [A-F] · /.test(r.wahl ? r.wahl.titel : ''), grund: (r.grund || '').length, alt: r.alt.length, pruef: !!r.pruef, anfr: r.anfragen.length, antw: r.antworten.map((a) => a.art), pers: r.pers, weg: r.bei.weg, std: r.bei.std, verfallen: !!(r.g && r.g.verfallen), lehre: r.lehre.length } : null; }, K);
    T.pruefe('C1 Die Wahl ist wiederzufinden: welcher Vorschlag, warum, welche anderen Vorschläge es gab', !!E1 && E1.wahl && E1.grund > 3 && E1.alt === K.xWege - 1 && E1.weg === K.xWeg && E1.pers.includes(K.person) && E1.std > 0, E1 ? `Weg ${E1.weg}, ${E1.alt} andere Vorschläge, ${E1.std} Std. vorhergesagt` : '');
    T.pruefe('C2 Dazu Prüfung, Anfrage, Antwort und Lehre: Der gescheiterte Versuch bleibt sichtbar', !!E1 && E1.pruef && E1.anfr >= 1 && E1.antw.join() === 'absage' && E1.verfallen && E1.lehre >= 1);
    const Z1 = await T.js((k) => {
      const e = GED.empfehlung(k.y, true), r = NEHMEN.los(k.y, e.mit, { wer: 'du' }); if (!r.ok) return { ok: false, grund: r.grund };
      const g = AN.genommen[r.index], pp = g.per.map((q) => q.p), vor = pp.map((i) => { const x = GED.erfahrung(i); return x ? [x.n, x.zu, x.abzug] : [0, 0, 0]; });
      g.per.forEach((q, i) => NEHMEN.antwort(r.index, i, true)); NEHMEN.alleKlaeren(r.index, { frei: true, still: true }); [0, 30, 0, 0, 0].forEach((spaet) => NEHMEN.weiter(r.index, spaet)); act('zu');
      const nach = pp.map((i) => { const x = GED.erfahrung(i); return [x.n, x.zu, x.abzug, x.letzte, x.satz.includes('in dieser Probe um') && x.satz.includes('zugesagt')]; }), rec = GED.entscheidungen().find((q) => q.fall === k.y);
      return { ok: true, gi: r.index, pp, vor, nach, antw: rec.antworten.map((a) => a.art), stufen: rec.stufen.length, lehre: rec.lehre.some((t) => /^Vorhersage gegen Ergebnis: (Abweichung zur Probe|Keine Abweichung zur Probe)/.test(t)), std: rec.bei.std, sicher: NEHMEN.minuten(g).sicher };
    }, K);
    T.pruefe('C3 Zweite Wahl im anderen Fall, diesmal mit Zusage: Auch sie ändert GED.erfahrung sofort', Z1.ok && Z1.pp.length >= 1 && Z1.pp.every((i, j) => Z1.nach[j][0] === Z1.vor[j][0] + 1 && Z1.nach[j][1] === Z1.vor[j][1] + 1 && Z1.nach[j][2] === Z1.vor[j][2] && /^in dieser Probe um \d\d:\d\d Uhr$/.test(Z1.nach[j][3]) && Z1.nach[j][4]), Z1.ok ? `Person ${Z1.pp.join(' und ')}: Zusagen ${Z1.vor.map((v) => v[1]).join(', ')} → ${Z1.nach.map((v) => v[1]).join(', ')}` : Z1.grund);
    T.pruefe('C4 Abfahrt, Ankunft, Stunden, Nachweis und Rechnung sind gespielt: Die Vorhersage steht neben dem Ergebnis', Z1.ok && Z1.antw.every((a) => a === 'antwort') && Z1.stufen === 5 && Z1.lehre && Z1.std > 0 && Z1.sicher > 0, Z1.ok ? `${Z1.std} Std. vorhergesagt, ${Math.round(Z1.sicher / 6) / 10} Std. zugesagt, 30 Min. zu spät angekommen` : '');
    await T.p.waitForFunction((id) => !!R.fall(id), K.x, { timeout: 240000 });
    const X2 = await T.js((k) => {
      const e = GED.empfehlung(k.x, true); if (e.mit < 0) return { ok: false, grund: 'kein Vorschlag mehr: ' + e.sackgasse };
      const r = NEHMEN.los(k.x, e.mit, { wer: 'du' }); if (!r.ok) return { ok: false, grund: r.grund };
      const g = AN.genommen[r.index], p2 = g.per[0].p; NEHMEN.antwort(r.index, 0, false); act('zu');
      const recs = GED.entscheidungen().filter((q) => q.fall === k.x), w = GED.erfahrung(p2);
      return { ok: true, p2, versuche: recs.map((q) => q.versuch).sort(), abF: GED.absagenJeFall()[k.x], abzug: w ? w.abzug : 0, anders: p2 !== k.person };
    }, K);
    T.pruefe('C5 Ein zweiter Versuch für denselben Fall wird auch abgesagt: Die mehrfach abgelehnte Lösung ist sichtbar', X2.ok && X2.abF === 2 && X2.versuche.join() === '1,2' && X2.anders && X2.abzug >= 3, X2.ok ? `Fall ${K.xi}: 2 Versuche, 2 Absagen (Person ${K.person}, dann Person ${X2.p2})` : X2.grund);
    await T.tu('mgelernt:1');
    const te = await tafel();
    T.pruefe('C6 Die Tafel „Entscheidungen“ zeigt Wahl, Grund, andere Vorschläge, Prüfung, Anfrage, Antwort, Vorhersage, Ergebnis und Lehre', ['Gewählt', 'Grund', 'Andere Vorschläge', 'Geprüft', 'Angefragt', 'Antwort', 'Vorhersage', 'Eingetroffen', 'Ergebnis', 'Lehre'].every((w) => te.includes(w)) && /hat zugesagt/.test(te) && /hat abgesagt/.test(te) && /So stand es im Vorschlag/.test(te) && /Vorhersage gegen Ergebnis: (Abweichung zur Probe|Keine Abweichung)/.test(te));
    T.pruefe('C7 Auch die gescheiterten Versuche stehen da: verfallen, 2. Versuch', /verfallen/.test(te) && /2\. Versuch für diesen Fall in dieser Probe/.test(te) && /Alle Fälle sind sofort ohne .* neu gerechnet/.test(te));
    T.pruefe('C8 Echte Entscheidungen der Kopie bleiben, wie sie sind (auch die zurückgenommenen)', /Unterkunft: Bedarf bestätigt/.test(te) && /wieder zurückgenommen/.test(te) && /Keine gemeinsame Entscheidung ist gespeichert/.test(te));
    await bild('entscheidung-wahl-und-grund', '#tafelR .ged-ent');
    await T.js(() => { const l = [...document.querySelectorAll('#tafelR .ged-ent .ged-e')], e = l[l.length - 1]; if (e) e.scrollIntoView({ block: 'start' }); if (innerWidth > 950) scrollTo(0, 0); });
    await T.p.waitForTimeout(200); const f2 = await T.bild('entscheidung-gescheiterter-versuch'); T.pruefe('Bild „entscheidung-gescheiterter-versuch“ ist geschrieben', !!f2);
    await T.tu('mgelernt:0');
    await T.p.waitForFunction(() => GED.wirkung().every((q) => !q.rechnet && !q.vorlaeufig), null, { timeout: 240000 });   // erst wenn alles neu gerechnet ist: Das Bild zeigt den fertigen Stand
    await T.tu('mgelernt:0');
    const t9 = (await tafel()).replace(/\n/g, ' ');
    T.pruefe('C9 Der Überblick nennt den Fall mit zwei Absagen zuerst, mit der Uhrzeit jeder Absage', /in dieser Probe schon 2-mal abgesagt/.test(t9) && /Abgesagt\s*\d\d:\d\d Uhr · /.test(t9) && await T.js(() => { const e = document.querySelector('#tafelR .ged-w .ged-e'); return !!e && /2-mal abgesagt/.test(e.innerText); }));
    await bild('gelernt-mehrfach-abgesagt', '#tafelR .ged-w .ged-e', 'center', '2-mal abgesagt');
    const R1 = await T.js((k) => { const vor = GED.antworten().length, n = PROT.l.length; NEHMEN.zurueck(0); act('zu'); const recs = GED.entscheidungen().filter((r) => r.wahl), e = GED.erfahrung(k.person); return { vor, nach: GED.antworten().length, neu: PROT.l.length - n, eintraege: PROT.l.length, abzug: e ? e.abzug : 0, ab: e ? e.ab : 0, genommen: AN.genommen.length, an: AN.zahl(), zur: recs.filter((r) => r.zurueck || r.weg).length, alle: recs.length, wirkung: GED.wirkung(true).filter((q) => q.neu).length }; }, K);
    T.pruefe('C10 Zurückgenommen: Keine Antwort der Probe zählt mehr, die Erfahrung ist wie vorher, die Einträge bleiben im Protokoll', R1.vor >= 3 && R1.nach === 0 && R1.neu >= 1 && R1.genommen === 0 && R1.an === 0 && R1.abzug === a0 && R1.ab === b0 && R1.alle === 3 && R1.zur === 3 && R1.wirkung === 0, `gültige Antworten ${R1.vor} → ${R1.nach}, ${R1.eintraege} Einträge bleiben, Abzug wieder ${R1.abzug}`);
    await T.tu('mgelernt:1');
    T.pruefe('C11 Die Tafel zeigt die drei Versuche weiter, jetzt als „zurückgenommen“', ((await tafel()).match(/zurückgenommen/g) || []).length >= 4);
    await T.tu('mgelernt:2');
    const ta = await tafel();
    T.pruefe('C12 „Antworten“: Absagen, Antwortzeit in der Mitte, Zahl der Fälle, mehrfach abgelehnte Plätze', /Antworten auf Schichten/.test(ta) && /abgelehnt/.test(ta) && /in der Mitte, nach dem Versand des Plans/.test(ta) && /Gemessen bei [\d.]+ Antworten/.test(ta) && /Plätze, die mehr als eine Person abgelehnt hat/.test(ta) && /Wer gerade Abzug hat \(\d+\)/.test(ta));
    await bild('antworten-absagen-antwortzeit');
    await T.tu('motoren');
    const tm = (await T.text('#fenster')).replace(/\n/g, ' '), SZ = await T.js(() => [GED.satz(), AUTO.satz()]);
    T.pruefe('C13 Im Fenster „Die neun Motoren“ steht für Gedächtnis und Autopilot der Stand von jetzt', tm.includes(SZ[0]) && tm.includes(SZ[1]) && /echte Antworten gelesen/.test(SZ[0]) && /Die Daten sind \d+ Min\. alt/.test(SZ[1]));
    await T.tu('zu');
  }


  /* ---------- D · Autopilot ---------- */
  /* An der direkten Seite gibt es keine angenommene Kopie: Neuere Daten sind eine wirkliche, jüngere Lesung der App, und auf „Neu lesen“ antwortet die App. Die Nachrichten der App schickt hier die Probe (T.app). */
  let GL = await T.js(() => ZUSATZ.kern.jetzt * 6e4);
  if (direktDa) await T.app({ art: 'autopilot', mensch: { name: 'Geschäftsführung', darf: true } });
  const neuere = async () => { if (!direktDa) return T.tu('apKopie'); GL = await T.js(() => Date.now()); return T.app({ art: 'autopilot', lesung: { gelesen: GL, fehlt: [] } }); };
  const neuLesen = async () => { await T.tu('apLesen'); if (direktDa) await T.app({ art: 'autopilot', lesung: { gelesen: GL, fehlt: [], antwort: 1 } }); };
  /* Ein Durchgang. Hat er etwas auszuführen, liest er direkt davor neu (Anordnung des Chefs, 24.12.2026). In der Probe nimmt er eine Kopie von jetzt an.
     An der direkten Seite fragt er die App: Diese Probe antwortet mit einer wirklich neuen, ganzen Lesung ('neu') oder nur mit der Lesung von vorher ('alt'). */
  const lauf = async (antwort = 'neu') => {
    const vor = direktDa ? await T.gefragt('lesen') : 0; await T.tu('apLauf'); if (!direktDa || (await T.gefragt('lesen')) === vor) return;
    if (antwort === 'stand') { const um = await T.js(() => Date.now()); return T.app({ art: 'autopilot', lesung: { gelesen: GL, um, fehlt: [] } }); }   /* neu gelesen, die älteste Quelle ist dieselbe: Die Fälle werden nicht getauscht */
    if (antwort === 'neu') { GL = await T.js(() => Date.now()); return T.app({ art: 'autopilot', lesung: { gelesen: GL, um: GL, fehlt: [] } }); }
    return T.app({ art: 'autopilot', lesung: { gelesen: GL - 6e4, um: GL - 6e4, fehlt: [], antwort: 1 } });
  };
  const vorGelesen = (s) => (direktDa ? s.protokoll.filter((e) => e.art === 'lesen' && /^Vor dem Handeln neu gelesen: Lesung verlangt/.test(e.text)) : s.protokoll.filter((e) => e.art === 'kopie' && /^Probe: Vor dem Handeln neu gelesen\. Kopie \d+ von /.test(e.text))).length, seitLesung = (s) => U.abs(s.uhr) - U.abs(s.kopie);
  await T.tu('mauto:0');
  const st = () => T.js(() => AUTO.stand()), art = (s, a) => s.aktionen.filter((q) => q.s === a);
  let s = await st();
  const U = await probeUhr(T), PL = U.plan(s.naechster), NV = PL.nv, UM_ = (n) => U.zeit(PL.um(n)), ALT = PL.alt, MORGEN = (n) => U.tag(1) + ', ' + UM_(n), FR = (n) => PL.frische(ALT(n)), G = (a, b) => a === b || (direktDa && a != null && b != null && a !== '' && b !== '' && (typeof a === 'number' ? Math.abs(a - b) <= 2 : Math.abs(U.abs(a) - U.abs(b)) <= 2)), RX = (n) => (direktDa ? '\\d+' : String(ALT(n)));   /* G: gleich, an der direkten Seite auf 2 Minuten genau */
  T.pruefe('D1 Am Anfang: führt aus, Daten frisch (0 Min.)', s.z === 1 && s.wort === 'führt aus' && G(s.alter, 0) && s.frische === 'frisch' && s.lauf === 0 && s.letzter === null && U.abs(s.naechster) > U.t0 && U.abs(s.naechster) <= U.t0 + 60, `${s.wort}, ${s.alter} Min., ${s.frische}`);
  /* Wartet in diesen Daten gerade kein Schritt auf ein Ja, stellt die Probe zwei Schritte darauf um: So bleibt auch dieser Weg geprüft. */
  const echtJa = art(s, 'wartetJa').map((q) => q.k);
  const gestellt = await T.js((n) => { const l = n > 0 ? AUTO.akt().filter((q) => !q.nimmt && !q.lohn && ['frist', 'vorschlag'].includes(q.s)).slice(-n) : []; l.forEach((a) => Object.assign(a, { art: 'ja', s: 'wartetJa', bis: null, ja: null })); return l.length; }, 3 - art(s, 'wartetJa').length); if (gestellt) s = await st();
  const sofort = art(s, 'bereit').map((q) => q.k), frist = art(s, 'frist').map((q) => q.k), wartet = [...echtJa, ...art(s, 'wartetJa').map((q) => q.k).filter((k) => !echtJa.includes(k))], lohn =   /* zuerst die Schritte, die von sich aus auf ein Ja warten */ s.aktionen.filter((q) => q.lohn).map((q) => q.k);
  T.pruefe('D2 Rechte je Aktion: sofort, mit Einspruchsfrist, nach einem Ja, nur Vorschlag, blockiert', sofort.length >= 1 && frist.length >= 1 && wartet.length >= 3 && art(s, 'vorschlag').length >= 1 && art(s, 'block').length >= 1 && lohn.length >= 1, `sofort ${sofort.length}, Einspruchsfrist ${frist.length}, nach Ja ${wartet.length}${gestellt ? ' (davon ' + gestellt + ' von der Probe gestellt)' : ''}, Vorschlag ${art(s, 'vorschlag').length}, blockiert ${art(s, 'block').length}`);
  let t0 = await tafel();
  T.pruefe('D3 Die Tafel nennt Zustand, Grund, Verantwortliche, den letzten und den nächsten Durchgang', /Führt aus/.test(t0) && /Der Hauptschalter ist an/.test(t0) && /Verantwortlich: Geschäftsführung/.test(t0) && /Den Autopiloten leitet/.test(t0) && /In dieser Probe: noch kein Durchgang, der nächste um \d\d:\d\d Uhr\./.test(t0.replace(/\n/g, ' ')) && t0.replace(/\n/g, ' ').includes(`der nächste um ${UM_(1)} Uhr.`) && /Echter Betrieb: letzter Durchgang /.test(t0));
  if (K) {
    const H = await T.js((k) => { const von = () => AUTO.stand().aktionen.find((q) => q.fall === k.x), a0 = von(), r = NEHMEN.los(k.x, k.xWeg, { wer: 'du' }); act('zu'); const a1 = von(), log1 = AUTO.stand().protokoll.some((e) => e.art === 'mensch' && /Ein Mensch hat selbst gewählt/.test(e.text)); NEHMEN.zurueck(0); act('zu'); const a2 = von(), s2 = AUTO.stand(); return { ok: r.ok, vor: a0.s, in: a1.s, ueb: a1.uebernommen, log1, nach: a2.s, log2: s2.protokoll.some((e) => /Übernahme zurückgenommen/.test(e.text)), ueberholt: s2.aktionen.filter((q) => q.s === 'ueberholt').length, an: AN.zahl() }; }, K);
    T.pruefe('D3a Wählt ein Mensch in der Simulation selbst, ist die Aktion von Hand erledigt ; nimmt er es zurück, ist der Fall wieder offen', H.ok && H.vor === 'vorschlag' && H.in === 'hand' && H.ueb && H.log1 && H.nach === 'vorschlag' && H.log2 && H.ueberholt === 0 && H.an === 0, `${H.vor} → ${H.in} → ${H.nach}`);
  }
  await lauf(); s = await st();
  T.pruefe(`D4 Erster Durchgang (Probe-Uhr ${UM_(1)}): Er liest direkt vor dem Handeln neu und führt aus, was er sofort darf`, G(s.uhr, UM_(1)) && G(s.letzter, UM_(1)) && G(s.naechster, UM_(2)) && G(s.alter, 0) && s.frische === 'frisch' && vorGelesen(s) === 1 && (direktDa || (s.kopieNr === 2 && s.kopieProbe && s.kopie === UM_(1))) && s.z === 1 && s.getan === sofort.length && sofort.every((k) => s.aktionen[k].s === 'getan'), `${s.getan} ausgeführt, Daten ${s.alter} Min. alt (${s.frische}), ${vorGelesen(s)} Mal vor dem Handeln gelesen`);
  T.pruefe('D5 Aktionen mit Einspruchsfrist sind verzögert und haben ein Datum', frist.every((k) => s.aktionen[k].s === 'frist' && G(s.aktionen[k].bis, MORGEN(1))), frist.length + ` verzögert bis ${MORGEN(1)} Uhr`);
  await bild('autopilot-fuehrt-aus');
  await T.tu('apT:1'); t0 = await tafel();
  T.pruefe('D6 „Aktionen“: ausgeführt, vorgeschlagen, verzögert, blockiert, mit Grund, Verantwortlichem und Einspruch', ['ausgeführt', 'vorgeschlagen', 'verzögert', 'blockiert'].every((w) => t0.includes(w)) && (direktDa ? /Einspruch möglich bis \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr \(24 Std\.\)/.test(t0) : t0.includes(`Einspruch möglich bis ${MORGEN(1)} Uhr (24 Std.)`)) && /Verantwortlich: /.test(t0) && /Darf: /.test(t0) && /Vertretung: /.test(t0) && /Der Lohn läuft in dieser Probe nicht mit/.test(t0));
  { const A = await T.js(() => { const a = ZUSATZ.ged.auto.auftraege; return { n: a.n == null ? Object.values(a.status || {}).reduce((x, y) => x + y, 0) : a.n, einspruch: (a.einspruch || []).length }; }), m = /Echte Aufträge(?: vom \d\d\.\d\d\.\d{4})? \((\d+)\)/.exec(t0), bis = (t0.match(/Einspruch möglich bis \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr(?! \()/g) || []).length;
    T.pruefe('D7 Die echten Aufträge des Tages stehen gezählt da ; ist einer in der Einspruchsfrist, mit seinem echten Datum', !!m && +m[1] === A.n && (A.einspruch ? bis >= 1 : true), `${m ? m[1] : 'keine Zahl'} Aufträge, in der Frist ${A.einspruch}`); }
  await bild('autopilot-aktionen');
  await T.tu('apF:verz'); await bild('autopilot-verzoegert-einspruch', '#tafelR .ap-a'); await T.tu('apF:');
  await T.tu('apT:0'); for (let n = 2; n < NV; n++) await lauf(); s = await st();
  T.pruefe(`D8 Nach ${NV - 1} Durchgängen (${UM_(NV - 1)}): Er führt weiter aus ; das Alter zählt ab der letzten Lesung`, G(s.uhr, UM_(NV - 1)) && G(s.alter, seitLesung(s)) && ['frisch', 'alternd'].includes(s.frische) && s.z === 1 && !s.selbst, `${s.alter} Min. alt (${s.frische}), gelesen um ${s.kopie} Uhr`);
  await T.tu('apJa:' + wartet[0]); s = await st();
  T.pruefe('D9 Ein Ja von Hand macht eine Aktion bereit', s.aktionen[wartet[0]].s === 'bereit' && s.aktionen[wartet[0]].ja);
  const getanVor = s.getan, ausgVor = await T.js(() => PROT.l.filter((e) => /^Autopilot hat ausgeführt/.test(e.titel || '')).length);
  const lesVor = vorGelesen(s);
  await lauf(); s = await st(); t0 = await tafel(); const kN = s.kopieNr;
  T.pruefe(`D10 Durchgang ${NV} (${UM_(NV)}): Seit der ersten Kopie sind ${ALT(NV)} Min. vergangen. Er hält nicht an: Er liest neu und führt die Aktion mit dem Ja aus`, ALT(NV) >= 60 && G(s.uhr, UM_(NV)) && s.z === 1 && !s.selbst && !s.hand && s.aktionen[wartet[0]].s === 'getan' && s.getan === getanVor + 1 && G(s.alter, 0) && s.frische === 'frisch' && vorGelesen(s) === lesVor + 1 && (direktDa || (s.kopie === UM_(NV) && s.kopieProbe)), `${s.wort}, Daten ${s.alter} Min. alt, Kopie ${s.kopieNr} von ${s.kopie} Uhr`);
  { const tr = await T.js(() => { act('apT:2'); const t = document.getElementById('tafelR').innerText; act('apT:0'); return t; }), alle = (t0 + ' ' + tr).replace(/\n/g, ' ');
    T.pruefe('D11 Die Tafel nennt keine Grenze von 60 Min. mehr und sagt die Regel: Direkt vor jedem Handeln liest er neu', !/60 Min|veraltet/i.test(alle) && /Kein Alter hält ihn an: Direkt vor jedem Handeln liest er neu\. Gelingt diese (Lesung|Kopie) nicht, unterbricht er sich und sagt, was nicht gelesen wurde\./.test(alle) && /Kein Alter der Daten hält den Autopiloten an\./.test(alle), (alle.match(/60 Min[^.]*\.|[^.]*veraltet[^.]*\./i) || [''])[0]); }
  await bild('autopilot-liest-vor-dem-handeln');
  /* Er steht. An der direkten Seite: Die App antwortet vor dem Handeln nur mit der Lesung von vorher. In der Probe ist die Lesung vor dem Handeln eine Annahme und kann nicht scheitern: Dort hält ihn ein Mensch an. */
  await T.tu('apJa:' + wartet[1]); const getanHalt = getanVor + 1, DG = direktDa ? 3 : 2;   /* an der direkten Seite ist der Halt selbst ein Durchgang mehr */
  if (direktDa) await lauf('alt'); else await T.tu('apHand'); s = await st(); t0 = await tafel();
  T.pruefe(direktDa ? 'D12 Die App antwortet vor dem Handeln nur mit der Lesung von vorher: Er unterbricht sich selbst, sagt warum, und führt die bereite Aktion nicht aus' : 'D12 Von Hand angehalten: Die bereite Aktion wird nicht ausgeführt', s.z === 2 && s.aktionen[wartet[1]].s === 'bereit' && s.getan === getanHalt && (direktDa ? s.selbst === 'lesung' && !s.hand && /Unterbrochen: Vor dem Handeln nicht neu gelesen/.test(t0) && /Vor dem Handeln nicht neu gelesen: Die Antwort ist die (Lesung|Kopie) von vorher\./.test(t0) && /Unterbrochen vom Autopiloten selbst um \d\d:\d\d Uhr/.test(t0) && /Er bleibt unterbrochen, bis wieder ganz gelesen ist und eine berechtigte Person ihn wieder freigibt/.test(t0) : s.hand === 1 && !s.selbst), `${s.wort}: ${s.selbst || 'von Hand'}`);
  await bild(direktDa ? 'autopilot-unterbrochen-nicht-neu-gelesen' : 'autopilot-von-hand-angehalten');
  await lauf(); s = await st();
  const ausgIn = await T.js(() => PROT.l.filter((e) => /^Autopilot hat ausgeführt/.test(e.titel || '')).length);
  T.pruefe(`D13 Auch im nächsten Durchgang (${UM_(NV + 1)}): nichts ausgeführt, solange er unterbrochen ist`, s.z === 2 && s.getan === getanHalt && ausgIn === ausgVor + 1 && s.aktionen[wartet[1]].s === 'bereit' && s.protokoll[s.protokoll.length - 1].art === 'nichts', s.protokoll[s.protokoll.length - 1].text);
  if (direktDa) {
    await T.tu('apFrei'); s = await st(); t0 = await tafel();
    T.pruefe('D14 Wieder freigeben geht nicht, solange nicht wieder ganz gelesen ist: Die Tafel sagt, was fehlt', s.z === 2 && s.freigaben.length === 0 && /Noch nicht: Seit der Unterbrechung ist noch nicht wieder ganz gelesen\. Erst neu lesen\./.test(t0));
  } else {
    const mv = await T.js(() => { const p = S.profil; S.profil = 'mi'; AUTO.frei(); const m = AUTO.st.meld; S.profil = p; return m; }); s = await st();
    T.pruefe('D14 Ohne Recht keine Freigabe: Ein Profil, das den Autopiloten nicht steuern darf, wird abgelehnt, und die Ablehnung steht im Protokoll', s.z === 2 && s.freigaben.length === 0 && mv === 'Nur das Büro kann den Autopilot steuern.' && s.protokoll.some((e) => e.art === 'mensch' && /^Freigabe abgelehnt: Das darfst du mit deinem Profil nicht freigeben\./.test(e.text)), mv);
  }
  if (direktDa) await T.tu('apHand'); else await T.tu('apT:0'); s = await st(); t0 = await tafel();
  T.pruefe('D15 Von Hand übernommen: wer und wann', s.z === 2 && s.hand === 1 && /Unterbrochen: von Hand übernommen/.test(t0) && (direktDa ? /Übernommen von Geschäftsführung um \d\d:\d\d Uhr/.test(t0) : t0.includes(`Übernommen von Geschäftsführung um ${UM_(NV)} Uhr`)));
  await bild('autopilot-von-hand-uebernommen');
  await neuLesen(); s = await st(); t0 = await tafel();
  T.pruefe('D16 Neu gelesen: Es ist dieselbe Kopie, ihr Alter bleibt, er bleibt unterbrochen', s.z === 2 && s.frische === 'alternd' && G(s.alter, seitLesung(s)) && (direktDa ? t0.includes('Es gibt keine neueren Daten. Der Autopilot bleibt unterbrochen.') : s.alter === 15 && s.kopie === UM_(NV) && s.kopieNr === kN && s.zuletzt === UM_(NV + 1) && s.lesN === 1 && t0.includes(`Es ist dieselbe Kopie von ${UM_(NV)} Uhr: Das Alter bleibt (15 Min.). Der Autopilot bleibt unterbrochen.`)), `Kopie ${s.kopieNr} von ${s.kopie} Uhr, ${s.alter} Min. alt, ${s.wort}`);
  if (direktDa) { await T.tu('apFrei'); s = await st();
    T.pruefe('D16a Auch nach dem Neu-Lesen: keine Freigabe mit derselben Lesung', s.z === 2 && s.freigaben.length === 0 && s.selbst === 'lesung'); }
  await bild('autopilot-neu-gelesen-alter-bleibt');
  await neuere(); s = await st(); t0 = await tafel();
  T.pruefe('D16b Neuere Daten sind angekommen (Probe: eine neuere Kopie). Alter 0 Min., er bleibt unterbrochen, bis ein Mensch freigibt', G(s.alter, 0) && s.frische === 'frisch' && s.z === 2 && s.freigaben.length === 0 && (direktDa ? /Neue Daten sind da\. Der Autopilot bleibt unterbrochen, bis du ihn wieder freigibst\./.test(t0) : s.kopieNr === kN + 1 && s.kopie === UM_(NV + 1) && s.kopieProbe && /Der Autopilot bleibt unterbrochen, bis eine berechtigte Person ihn wieder freigibt/.test(t0)), `Kopie ${s.kopieNr} von ${s.kopie} Uhr (Probe), ${s.alter} Min. alt, ${s.wort}`);
  await T.tu('apFrei'); s = await st();
  { const f = s.freigaben[0] || {}, um = direktDa ? await T.js(() => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' })) : UM_(NV + 1);   /* an der direkten Seite steht in der Spur die echte Zeit der Freigabe, nicht die der Probe-Uhr */
    T.pruefe('D17 Wieder freigegeben: führt aus ; die Freigabe nennt wer, wann und welche Kopie', s.z === 1 && !s.hand && !s.selbst && s.freigaben.length === 1 && f.wer === 'Geschäftsführung' && G(f.um, um) && G(f.alter, 0) && (direktDa ? !!f.kopie && !f.probe && f.nach === 'lesung' : f.profil === 'gf' && f.kopieNr === kN + 1 && f.kopie === UM_(NV + 1) && f.probe === true && f.nach === 'hand'), `${f.wer}, ${f.um} Uhr, Kopie ${f.kopieNr} von ${f.kopie} Uhr, nach „${f.nach}“`); }
  await lauf(); s = await st();
  T.pruefe(`D18 Nach der Freigabe (${UM_(NV + DG)}) wird die Aktion mit dem Ja ausgeführt`, G(s.uhr, UM_(NV + DG)) && s.aktionen[wartet[1]].s === 'getan' && s.getan === getanHalt + 1);
  const P0 = await T.js(() => ({ auto: PROT.l.filter((e) => e.art === 'autopilot').map((e) => e.titel), korr: PROT.l.filter((e) => e.art === 'korrektur').map((e) => e.titel) })), P = { auto: P0.auto.map(wieKopie), korr: P0.korr.map(wieKopie) };
  const arten = s.protokoll.map((e) => e.art);
  T.pruefe('D19 Das Protokoll enthält die Unterbrechung und jeden Eingriff von Hand', ['lauf', 'getan', 'nichts', 'mensch', 'lesen', 'frei', ...(direktDa ? ['stop', 'daten'] : ['kopie'])].every((a) => arten.includes(a)) && (!direktDa || s.protokoll.some((e) => e.art === 'stop' && /^Unterbrochen: Vor dem Handeln nicht neu gelesen/.test(e.text))) && s.protokoll.some((e) => e.art === 'mensch' && /Von Hand übernommen/.test(e.text) && e.wer === 'Geschäftsführung'), arten.length + ' Zeilen');
  T.pruefe('D20 Dasselbe steht im Protokoll der Probe (PROT)', (!direktDa || P0.auto.includes('Autopilot unterbrochen: Vor dem Handeln nicht neu gelesen')) && ['Ja gegeben', 'Freigabe abgelehnt', 'Autopilot von Hand übernommen', ...(direktDa ? [] : ['Daten neu gelesen: dieselbe Kopie', 'Neuere Kopie angekommen (Probe)']), 'Autopilot wieder freigegeben'].every((w) => P.korr.some((t) => t.startsWith(w))), `${P.auto.length} Einträge des Autopiloten, ${P.korr.length} Korrekturen von Hand`);
  await T.tu('apT:3'); t0 = await tafel();
  T.pruefe('D21 Die Tafel „Protokoll“ zeigt beides, dazu den echten Verlauf von 28 Tagen', (!direktDa || /Unterbrochen: Vor dem Handeln nicht neu gelesen/.test(t0)) && /Von Hand übernommen/.test(t0) && /Freigabe abgelehnt/.test(t0) && /Eingriff von Hand/.test(t0) && /Echter Verlauf, 28 Tage/.test(t0) && /nichts selbst gemacht/.test(t0));
  await bild('autopilot-protokoll');

  /* Fehler wiederholt → dieselbe Unterbrechung. Den dritten Schritt hat vielleicht die Probe auf „nach einem Ja“ gestellt: An der direkten Seite tauscht jede jüngere Lesung die Fälle
     und nimmt das zurück. Dort stellt die Probe ihn noch einmal, und die App antwortet vor dem Handeln mit demselben Stand der Daten. */
  const SA = direktDa ? 'stand' : 'neu', stelle = (k) => T.js((k) => { const a = AUTO.akt()[k]; if (a && !a.nimmt && !a.lohn && ['frist', 'vorschlag'].includes(a.s)) Object.assign(a, { art: 'ja', s: 'wartetJa', bis: null, ja: null }); }, k);
  await T.tu('apT:0'); await T.tu('apStoer'); await stelle(wartet[2]); await T.tu('apJa:' + wartet[2]); await lauf(SA); s = await st();
  T.pruefe('D22 Probe-Störung: Die Ausführung gelingt nicht, er versucht es wieder', s.fehler === 1 && s.z === 1 && s.aktionen[wartet[2]].s === 'fehler');
  await lauf(SA); s = await st(); t0 = await tafel();
  T.pruefe('D23 Zweiter Fehler in Folge: Er unterbricht sich selbst und wartet auf einen Menschen', s.z === 2 && s.selbst === 'fehler' && s.fehler === 2 && /Unterbrochen: Fehler wiederholt/.test(t0) && /Erst klären, dann wieder freigeben/.test(t0));
  await bild('autopilot-unterbrochen-fehler-wiederholt');
  await T.tu('apStoer'); await T.tu('apFrei'); await lauf(SA); s = await st();
  T.pruefe('D24 Nach Klärung und Freigabe läuft er wieder und holt die Aktion nach', s.z === 1 && s.fehler === 0 && s.aktionen[wartet[2]].s === 'getan');

  /* Annahmen ändern sich, während Aktionen warten → überholt, Neurechnung angeboten */
  const wartend = art(s, 'frist').map((q) => q.k);
  await T.js(() => { AN.geaendert(); }); await T.p.waitForTimeout(200); s = await st();
  T.pruefe('D25 Ändern sich die Annahmen, sind wartende Aktionen überholt', wartend.length >= 1 && wartend.every((k) => s.aktionen[k].s === 'ueberholt'), wartend.length + ' überholt');
  const g2 = s.getan; await lauf(); s = await st();
  T.pruefe('D26 Überholte Aktionen werden nicht ausgeführt', s.getan === g2 && wartend.every((k) => s.aktionen[k].s === 'ueberholt'));
  await T.tu('apT:1'); t0 = await tafel();
  T.pruefe('D27 Die Tafel sagt es und bietet „Neu rechnen“ an', /überholt: Die Annahmen haben sich geändert/.test(t0) && /Alle neu rechnen/.test(t0) && /Diese Aktion wurde für den alten Stand gerechnet/.test(t0));
  await bild('autopilot-ueberholt-neu-rechnen');
  await T.tu('apNeu'); s = await st();
  T.pruefe('D28 Neu gerechnet: Die Aktionen warten wieder mit der neuen Fassung', wartend.every((k) => s.aktionen[k].s === 'frist' && s.aktionen[k].bis === null) && s.protokoll.some((e) => /Neu gerechnet mit den jetzigen Annahmen/.test(e.text)));

  /* Die Einspruchsfrist läuft ab: Danach führt er aus. Wie alt die Daten davor waren, spielt keine Rolle: Er liest direkt vor dem Handeln neu. */
  await lauf(); s = await st();
  const fr2 = s.aktionen.filter((q) => q.s === 'frist' && q.bis).map((q) => q.k); { const i = fr2.findIndex((k) => !s.aktionen[k].nimmt); if (i > 0) fr2.unshift(fr2.splice(i, 1)[0]); }   // der Einspruch (fr2[0]) trifft eine Aktion, die kein „Weg übernehmen“ ist
  const bis2 = fr2.length ? s.aktionen[fr2[0]].bis : '', g3 = s.getan;
  T.pruefe('D29 Nach dem Neu-Rechnen kündigt er wieder an: Einspruch 24 Std. lang möglich', fr2.length >= 1 && fr2.every((k) => s.aktionen[k].bis === bis2) && bis2.startsWith(U.tag(1) + ', ') && /, \d\d:\d\d$/.test(bis2) && s.z === 1, `${fr2.length} Aktionen, Einspruch bis ${bis2} Uhr`);
  const nim = fr2.filter((k) => s.aktionen[k].nimmt);
  await T.p.waitForFunction((ids) => ids.every((id) => !GERECHNET(id) || !!R.fall(id)), nim.map((k) => s.aktionen[k].fall), { timeout: 240000 });
  s = await st(); await T.tu('apT:1');
  const KT = await T.js((ks) => ks.map((k) => { const e = document.querySelector(`#tafelR .ap-a[data-k="${k}"]`); return e ? e.innerText.replace(/\n/g, ' ') : ''; }), nim);
  T.pruefe('D29a Ist der Schritt das Übernehmen eines Weges, steht der Weg schon vorher da ; gibt es gerade keinen, steht auch das da', nim.length >= 1 && nim.every((k, i) => (s.aktionen[k].weg >= 0 ? /Danach übernimmt er in der Probe: Vorschlag [A-H] · /.test(KT[i]) : /Im Moment gibt es dafür keinen gerechneten Vorschlag/.test(KT[i]) && /entscheidet ein Mensch/.test(KT[i]))), `${nim.length} Aktionen, davon ${nim.filter((k) => s.aktionen[k].weg < 0).length} ohne Weg`);
  await T.tu('apNein:' + fr2[0]); s = await st();
  T.pruefe('D30 Ein Einspruch von Hand: Diese Aktion führt er nicht aus', fr2.length > 0 && s.aktionen[fr2[0]].s === 'nein' && s.protokoll.some((e) => e.art === 'mensch' && /^Einspruch: /.test(e.text)));
  await T.tu('apTag'); s = await st();
  T.pruefe('D31 Einen Tag später sind die Daten über einen Tag alt: Das hält ihn nicht an', s.z === 1 && !s.selbst && s.alter > 1440 && s.frische === 'alternd' && s.getan === g3 && fr2.slice(1).every((k) => s.aktionen[k].s === 'frist'), `Daten ${s.alter} Min. alt, ${s.wort}`);
  await neuLesen(); s = await st();
  T.pruefe('D31a Neu lesen macht dieselbe Kopie nicht jünger: Sie bleibt über einen Tag alt, er führt weiter aus', s.z === 1 && s.alter > 1440 && s.frische === 'alternd');
  const lesV = vorGelesen(s); await lauf(); s = await st();
  const NI = await T.js((ks) => ks.map((k) => { const a = AUTO.stand().aktionen[k]; return { k, s: a.s, nimmt: a.nimmt, weg: a.weg, wahl: PROT.l.some((e) => e.art === 'vorschlag' && e.wer === 'autopilot' && e.fall === a.fall && /^Gewählt: Vorschlag [A-H] · /.test(e.titel)) }; }), fr2.slice(1));
  T.pruefe('D32 Die Frist ist vorbei: Er liest direkt vor dem Handeln neu (Alter 0 Min.) und führt aus, was nicht widersprochen wurde ; der Einspruch bleibt', s.z === 1 && vorGelesen(s) === lesV + 1 && G(s.alter, 0) && fr2.length > 0 && s.aktionen[fr2[0]].s === 'nein' && NI.length >= 1 && NI.every((a) => a.s === 'getan' || (a.nimmt && a.s === 'vorschlag')) && NI.some((a) => a.s === 'getan') && s.getan > g3, `${s.getan - g3} ausgeführt`);
  const NW = NI.filter((a) => a.nimmt);
  T.pruefe('D33 Ist der Schritt das Übernehmen eines Weges: Mit Weg steht die Wahl des Autopiloten im Protokoll, ohne Weg entscheidet ein Mensch', NW.length >= 1 && NW.every((a) => (a.s === 'getan' && a.wahl) || (a.s === 'vorschlag' && !a.wahl)), NW.map((a) => `Aktion ${a.k}: ${a.s}`).join(', '));
  const k18 = (NW.find((a) => a.s === 'getan') || NI.find((a) => a.s === 'getan') || { k: -1 }).k;
  await T.tu('apT:1'); await T.tu('apF:getan');
  const K18 = await T.js((ks) => ks.map((k) => { const e = document.querySelector(`#tafelR .ap-a[data-k="${k}"]`); return e ? e.innerText.replace(/\n/g, ' ') : ''; }), NW.filter((a) => a.s === 'getan').map((a) => a.k));
  T.pruefe('D33a Die Karte der ausgeführten Aktion nennt den übernommenen Vorschlag', K18.length >= 1 && K18.every((t) => /In der Probe übernommen: Vorschlag [A-H] · /.test(t)), `${K18.length} ${K18.length === 1 ? 'Karte' : 'Karten'}`);
  await bild('autopilot-nach-einspruchsfrist', `#tafelR .ap-a[data-k="${k18}"]`, 'center'); await T.tu('apF:');
  await T.tu('mgelernt:1');
  T.pruefe('D34 Im Gedächtnis steht die Wahl des Autopiloten als Entscheidung dieser Probe', /vom Autopilot/.test(await tafel()));
  await T.tu('mauto:0');

  /* Lohn bleibt geschlossen ; Rechte */
  await T.tu('apJa:' + lohn[0]); await T.tu('apSelbst:' + lohn[0]); s = await st();
  T.pruefe('D35 Lohn bleibt geschlossen: kein Ja, nichts wird gespielt', lohn.every((k) => s.aktionen[k].s === 'block'));
  await T.tu('apZ:0'); s = await st();
  T.pruefe('D36 Dritter Zustand von Hand: schlägt nur vor', s.z === 0 && s.wort === 'schlägt vor');
  await T.tu('apZ:1'); await T.tu('apT:2'); t0 = await tafel();
  T.pruefe('D37 „Rechte“: Stufen, Bereiche, Schalter (Geld ist aus), Grenzen des Motors, Lohn', /Die Stufen/.test(t0) && /Nach Bereich/.test(t0) && /Schalter aus/.test(t0) && /Einspruchsfrist\s*24 Std\./.test(t0.replace(/\n/g, ' ')) && /höchstens 25/.test(t0) && /Lohn bleibt außen/.test(t0));
  await bild('autopilot-rechte');
  await bild('autopilot-schalter-und-grenzen', '#tafelR .teil:nth-child(4)');
  T.pruefe('D38 Nichts wird gespeichert, keine Nachricht geht hinaus: Das steht da', await T.js(() => { act('apT:0'); return /(In diesem Entwurf wird nichts gespeichert|Im (\S+ )?\S+ wird nichts gespeichert|(Das|Der) (\S+ )?\S+ ändert in der App nichts)\. Es geht keine Nachricht hinaus\. Lohn bleibt geschlossen/.test(document.getElementById('tafelR').innerText); }));
  const netz = await T.fremd();
  T.pruefe('D39 Kein Zugriff auf das Netz' + (direktDa ? ' außer den Dateien der Seite' : ''), netz === 0, netz + ' Anfragen');
});
process.exit(gut ? 0 : 1);
