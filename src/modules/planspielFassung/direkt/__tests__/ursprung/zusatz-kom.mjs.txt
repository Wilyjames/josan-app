// F-KOM · baut echt/bau/zusatz-kom.json → im Entwurf ZUSATZ.kom (Vorhersage gegen Ist, Motor 6).
// Aufruf: node echt/bau/zusatz-kom.mjs        (liest nur ; schreibt genau eine Datei neben sich)
// Quellen: die Tabellen der Kopie (final/echt/roh) und drei reine Rechenfunktionen der App (nichts wird ins Netz geschickt).
// In die Datei kommen NUR Zähler, Daten und Uhrzeiten: kein Name, keine Kennung einer Person, kein Titel, kein Text einer Meldung, kein Grund.
// Lohn bleibt außen: Regeln und Arten mit „lohn“, „gehalt“, „vorschuss“ werden nicht gezählt.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), SCRATCH = path.resolve(HIER, '../../..');
const ROH = [path.join(HIER, '../roh'), path.join(SCRATCH, 'final/echt/roh')].find(d => fs.existsSync(path.join(d, 'zwilling_kette_woche.json')));
const APP = process.env.KOM_APP || path.join(SCRATCH, 'wt-echt/src/modules');
if (!ROH) throw new Error('Rohdaten nicht gefunden');
const L = f => JSON.parse(fs.readFileSync(path.join(ROH, f), 'utf8'));
const { prognosenBewerten } = await import(path.join(APP, 'v2/ansicht/prognose134/prognoseEcht.js'));
const { lernenMonat } = await import(path.join(APP, 'zwillingRegler/leitstand/lernen.js'));
const { prognoseGegenIst, summeSatz } = await import(path.join(APP, 'zwillingRegler/q2rest/prognoseIst.js'));

const STAND = '2026-12-22T13:03:00Z', HEUTE = '2026-12-22', MONTAG_HEUTE = '2026-12-21';   // Kopie: 22.12.2026, 14:03 Uhr (Berlin)
const PAIE = /lohn|vorschuss|gehalt/i;
const BER = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const teile = s => Object.fromEntries(BER.formatToParts(new Date(s)).map(p => [p.type, p.value]));
const tagB = s => { const t = teile(s); return `${t.year}-${t.month}-${t.day}`; };                       // Berliner Tag JJJJ-MM-TT
const minB = s => { const t = teile(s); return `${t.year}-${t.month}-${t.day}T${t.hour}:${t.minute}`; };  // Berliner Minute, ohne Zone
const med = l => { const s = [...l].sort((a, b) => a - b); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r1 = v => v == null ? null : Math.round(v * 10) / 10;

/* ---------- 1. Weg der Stunde: gemessene Wochen, wann festgehalten, spätere Berichtigungen ---------- */
const kw = L('zwilling_kette_woche.json').sort((a, b) => a.montag < b.montag ? -1 : a.montag > b.montag ? 1 : a.glied - b.glied);
const kette = kw.map(z => [z.montag, z.glied, z.stunden == null ? null : +z.stunden]);
const erst = {}; for (const z of kw) { const m = minB(z.geschrieben_am); if (!erst[z.montag] || m < erst[z.montag]) erst[z.montag] = m; }
const korr = L('zwilling_kette_woche_verlauf.json').sort((a, b) => a.am < b.am ? -1 : 1).map(z => [z.montag, z.glied, z.vorher == null ? null : +z.vorher, z.nachher == null ? null : +z.nachher, minB(z.am)]);

/* ---------- 2. Die festgehaltene Vorhersage der App (einmal geschrieben, nie überschrieben) ---------- */
const pw = L('zwilling_prognose_woche.json').sort((a, b) => a.montag < b.montag ? -1 : a.montag > b.montag ? 1 : a.glied - b.glied);
const fest = pw.map(z => [z.montag, z.glied, z.stunden == null ? null : +z.stunden, minB(z.geschrieben_am)]);
const lern = lernenMonat({ prognose: pw.map(z => ({ montag: z.montag, glied: z.glied, stunden: z.stunden })), ist: kw.map(z => ({ montag: z.montag, glied: z.glied, stunden: z.stunden })), montag_heute: MONTAG_HEUTE });
const lernen = { wochen: lern.wochen, glieder: lern.glieder.map(g => [g.nr, g.wochen, g.bias, g.fehler, g.faktor]), genug: !!lern.genug };

/* ---------- 3. Tägliche Aufnahmen der Vorausschau (Abwesenheit, Abdeckung) ---------- */
const n3roh = L('n3_prognose_ist.json');
const bew = prognosenBewerten(n3roh, HEUTE);
const gegen = prognoseGegenIst({ zeilen: n3roh, ist: () => null, heute: HEUTE, wochen: 6 });
const gr = new Map(); for (const z of n3roh) { const k = `${z.montag}|${z.art}`; if (!gr.has(k)) gr.set(k, []); gr.get(k).push(z); }
const plus = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const n3 = {
  n: n3roh.length, wochen: new Set(n3roh.map(z => z.montag)).size, faellig: bew.horizonte.reduce((s, h) => s + h.faellig, 0), auswertbar: bew.horizonte.reduce((s, h) => s + h.auswertbar, 0),
  von: n3roh.map(z => z.genommen_am).sort()[0], bis: n3roh.map(z => z.genommen_am).sort().pop(),
  /* je Woche und Art: [montag, kw, art, vergleichAb, [[genommen_am, …Werte]]] ; Abwesenheit: sicher Personen, sicher Tage, möglich Personen, möglich Tage, Schichten ; Abdeckung: Bedarf, Kapazität, Lücke, unsicher */
  reihen: [...gr.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, l]) => { l.sort((a, b) => a.genommen_am < b.genommen_am ? -1 : 1); const z0 = l[0], w = z => { const v = z.werte || {}; return z.art === 'abwesenheit' ? [(v.sicher || {}).personen ?? null, (v.sicher || {}).tage ?? null, (v.moeglich || {}).personen ?? null, (v.moeglich || {}).tage ?? null, v.schichten ?? null] : [v.bedarf ?? null, v.kapazitaet ?? null, v.defizit ?? null, v.unsicher ?? null]; }; return [z0.montag, z0.kw, z0.art, plus(z0.montag, 7), l.map(z => [z.genommen_am, ...w(z)])]; }),
  /* was die App selbst über die letzten sechs abgeschlossenen Wochen sagt */
  app: { abdeckung: summeSatz(gegen.summe && gegen.summe.abdeckung, 'abdeckung'), abwesenheit: summeSatz(gegen.summe && gegen.summe.abwesenheit, 'abwesenheit'), ohne: gegen.wochen.filter(w => Object.values(w.arten).every(a => a.stand === 'keine_prognose')).map(w => w.kw), istFest: !/nicht im Voraus festgelegt/.test(bew.text) },
};

/* ---------- 4. Warnungen des Zwillings: Was wurde daraus? ---------- */
const REGEL = { rechnung_fehlt: 'Rechnung zur Woche fehlt', frist_droht: 'Frist droht', ln_fehlt: 'Leistungsnachweis fehlt', kette_schritt_wartet: 'Ein Schritt wartet', planaenderung: 'Plan geändert', ln_ruecklauf_zu_pruefen: 'Rücklauf zu prüfen',
  fahrzeug_bedarf: 'Fahrzeug fehlt im Wochenplan', pflicht_vor_einsatz: 'Pflicht vor dem Einsatz', traeger_ohne_recht: 'Zuständige Person ohne Recht', schicht_offen: 'Schicht offen', dokument_auffaelligkeit: 'Auffälligkeit in einem Dokument',
  fahrzeug_tuev_laeuft_ab: 'TÜV wird fällig', aufnahme: 'Neue Aufnahme', ma_nicht_planbar: 'Person nicht planbar', stunden_ohne_lv: 'Stunden ohne Position im Leistungsverzeichnis', material_nicht_bereit: 'Material nicht bereit',
  upload_nachweis_eingegangen: 'Nachweis eingegangen', ln_zeitbefund_offen: 'Zeitbefund offen', aufgabe_ueberfaellig: 'Aufgabe überfällig', schicht_unbestaetigt: 'Schicht nicht bestätigt', schicht_ende: 'Schicht zu Ende',
  kraftstoff_offen: 'Kraftstoff offen', beleg_fehlt: 'Beleg fehlt', nachweis_laeuft_ab: 'Nachweis läuft ab', abwesenheit_offen: 'Abwesenheit zu bearbeiten' };
const alleF = L('zwilling_fakten.json'), F = alleF.filter(f => !PAIE.test(f.regel || '') && !PAIE.test(f.herkunft || ''));
const ANLAUF = '2026-12-15';   // die Liste beginnt am 13.12. ; was an den ersten zwei Tagen schon überfällig war, ist kein „zu spät gemeldet“
const zaehle = l => { const x = { n: l.length, zu: 0, erledigt: 0, still: 0, ohneArt: 0, offen: 0, ueber: 0, inFrist: 0, ohneFrist: 0, spaet: 0, anlauf: 0, dauer: [] };
  for (const f of l) { const e = tagB(f.erste_am);
    if (f.offen) { x.offen++; if (!f.frist) x.ohneFrist++; else if (f.frist < HEUTE) x.ueber++; else x.inFrist++; }
    else { x.zu++; if (f.ende === 'geschlossen') x.erledigt++; else if (f.ende === 'nicht_mehr_gemeldet') x.still++; else x.ohneArt++; if (f.geschlossen_am) x.dauer.push((Date.parse(f.geschlossen_am) - Date.parse(f.erste_am)) / 36e5); }
    if (f.frist && e > f.frist) { if (e >= ANLAUF) x.spaet++; else x.anlauf++; } }
  x.medStd = r1(med(x.dauer)); delete x.dauer; return x; };
const jeRegel = new Map(); for (const f of F) { const r = f.regel || '(ohne)'; if (!jeRegel.has(r)) jeRegel.set(r, []); jeRegel.get(r).push(f); }
const fehlt = [...jeRegel.keys()].filter(r => !REGEL[r]); if (fehlt.length) throw new Error('Regel ohne Namen: ' + fehlt.join(', '));
const kl = L('zwilling_fakt_klingel.json'), ids = new Set(F.map(f => f.id)), jeF = new Map(); for (const k of kl) if (ids.has(k.fakt_id)) { if (!jeF.has(k.fakt_id)) jeF.set(k.fakt_id, []); jeF.get(k.fakt_id).push(k.am); }
const vorF = F.filter(f => f.herkunft === 'vorausblick'), vz = zaehle(vorF);
const warn = { seit: F.map(f => tagB(f.erste_am)).sort()[0], bis: tagB(STAND), anlaufBis: plus(ANLAUF, -1), ...zaehle(F), lohnAussen: alleF.length > F.length,
  /* die Warnungen, die vorausschauen (Herkunft „Vorausblick“): vor der Frist, am Tag der Frist */
  voraus: { ...vz, vor: vorF.filter(f => f.frist && tagB(f.erste_am) < f.frist).length, amTag: vorF.filter(f => f.frist && tagB(f.erste_am) === f.frist).length },
  /* je Art: [Name, gemeldet, geschlossen, Stunden bis geschlossen (Mitte), offen, offen nach Frist, erst nach der Frist gemeldet] */
  regeln: [...jeRegel.entries()].map(([r, l]) => { const x = zaehle(l); return [REGEL[r], x.n, x.zu, x.medStd, x.offen, x.ueber, x.spaet]; }).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)),
  klingel: { n: [...jeF.values()].reduce((s, l) => s + l.length, 0), mit: jeF.size, ohne: F.length - jeF.size, medMin: r1(med(F.filter(f => jeF.has(f.id)).map(f => (Date.parse(jeF.get(f.id).sort()[0]) - Date.parse(f.erste_am)) / 6e4))) } };

/* ---------- 5. Mitteilungen (Glocke): gelesen, zurückgezogen, ohne Reaktion ---------- */
const ART = { zuweisung_status: 'Antworten auf den Wochenplan', kraftstoff_freigabe: 'Tankfreigabe erteilt', abwesenheit_konflikt: 'Abwesenheit trifft eine Schicht', bestaetigung_offen: 'Bestätigung noch offen', aufgabe_erinnerung: 'Erinnerung an eine Aufgabe',
  kraftstoff_anfrage: 'Neue Tankanfrage', aufgabe_eskaliert: 'Aufgabe weitergereicht', netz_motor: 'Erinnerung des Zwillings', unterkunft_entscheidung: 'Unterkunft zur Entscheidung', tankbeleg_eingereicht: 'Tankbeleg eingereicht',
  ma_checkin_fehlt: 'Check-in fehlt', schicht_zuweisung: 'Neue Schicht', plan_lv: 'Leistungsverzeichnis im Plan', ln_kw_fehlt: 'Leistungsnachweis der Woche fehlt', unterkunft_pruefung_kandidat: 'Unterkunft zu prüfen',
  signal_sammlung: 'Sammelmeldung', notenvorschlag_offen: 'Bewertung offen', antrag_neu: 'Neuer Antrag', tankbeleg_mahnung: 'Tankbeleg fehlt noch', dokument_ablauf: 'Nachweis läuft ab', schicht_abgelehnt_ohne_ersatz: 'Schicht abgelehnt, ohne Ersatz',
  ma_absage: 'Absage eines Mitarbeiters', push_fehlt: 'Benachrichtigungen nicht eingerichtet', ln_eingereicht: 'Leistungsnachweis eingereicht', startpunkt_geaendert: 'Startpunkt geändert', tagesbericht_erinnerung: 'Tagesbericht offen',
  ist_abweichung: 'Ist weicht vom Plan ab', nachweis_eingereicht: 'Nachweis eingereicht', unterkunft_abgewaehlt: 'Unterkunft abgewählt', ln_mail_fehlt: 'E-Mail zum Leistungsnachweis fehlt', kraftstoff_nachricht: 'Nachricht zum Tankbeleg',
  schicht_ohne_ersatz_eskalation: 'Schicht ohne Ersatz, weitergereicht', dispo_nachricht: 'Nachricht der Disposition', fz_tuev: 'TÜV wird fällig', zwilling_kette_woche_fehlt: 'Wochenmessung fehlt', aufgabe_zugewiesen: 'Aufgabe zugewiesen',
  fz_protokoll: 'Fahrzeugprotokoll eingegangen', tankbeleg_doppelt: 'Möglicher Doppelbeleg', tagesbericht_vertretung: 'Vertretung beim Tagesbericht', geld_autopilot_lexoffice_hinweis: 'Hinweis zur Rechnung', aufgabe_rueckmeldung: 'Rückmeldung zur Aufgabe' };
const AUS = /^chat_nachricht$/;   // Unterhaltungen sind keine Warnung
const M = L('_meldungen.json').filter(m => !PAIE.test(m.typ || '') && !AUS.test(m.typ || ''));
const zm = l => { const x = { n: l.length, gelesen: 0, zurueck: 0, ohne: 0, d: [] }; for (const m of l) { if (m.gelesen_am) { x.gelesen++; x.d.push((Date.parse(m.gelesen_am) - Date.parse(m.created_at)) / 36e5); } if (m.zurueckgezogen_am) x.zurueck++; if (!m.gelesen_am && !m.zurueckgezogen_am && !m.bestaetigt_am && !m.abgelehnt_am) x.ohne++; } x.medStd = r1(med(x.d)); delete x.d; return x; };
const jeArt = new Map(); for (const m of M) { if (!jeArt.has(m.typ)) jeArt.set(m.typ, []); jeArt.get(m.typ).push(m); }
const fehltA = [...jeArt.keys()].filter(t => !ART[t]); if (fehltA.length) throw new Error('Art ohne Namen: ' + fehltA.join(', '));
const prio = l => { const c = {}; for (const m of l) c[m.prioritaet || 'info'] = (c[m.prioritaet || 'info'] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; };
const meld = { von: tagB(M.map(m => m.created_at).sort()[0]), bis: tagB(M.map(m => m.created_at).sort().pop()), ...zm(M), bestaetigt: M.filter(m => m.bestaetigt_am).length, abgelehnt: M.filter(m => m.abgelehnt_am).length, mitFrist: M.filter(m => m.deadline).length,
  prio: Object.fromEntries(['kritisch', 'wichtig', 'info'].map(p => [p, zm(M.filter(m => (m.prioritaet || 'info') === p))])),
  /* je Art: [Name, Dringlichkeit, gesendet, gelesen, zurückgezogen, ohne Reaktion, Stunden bis gelesen (Mitte)] */
  arten: [...jeArt.entries()].map(([t, l]) => { const x = zm(l); return [ART[t], prio(l), x.n, x.gelesen, x.zurueck, x.ohne, x.medStd]; }).sort((a, b) => b[2] - a[2]) };

const aus = { stand: minB(STAND), heute: HEUTE, montagHeute: MONTAG_HEUTE, kette, erst, korr, fest, lernen, n3, warn, meld };
/* Sicherung: in der Datei darf nichts stehen, was wie eine Kennung einer Person oder wie freier Text aussieht */
const text = JSON.stringify(aus), uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
if (uuid.test(text)) throw new Error('Kennung in der Ausgabe');
const erlaubt = new Set([...Object.values(REGEL), ...Object.values(ART), summeSatz(null, 'abdeckung'), 'abwesenheit', 'abdeckung', 'kritisch', 'wichtig', 'info']);
JSON.parse(text, (k, v) => { if (typeof v === 'string' && !erlaubt.has(v) && !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(v) && !/^In \d+ von \d+ Woche/.test(v)) throw new Error('Unerwarteter Text in der Ausgabe: ' + k); return v; });
fs.writeFileSync(path.join(HIER, 'zusatz-kom.json'), JSON.stringify(aus));
console.log('zusatz-kom.json', Math.round(text.length / 102.4) / 10, 'KB ·', kette.length, 'Wochenzeilen ·', korr.length, 'Berichtigungen ·', fest.length, 'festgehaltene Vorhersagen ·', n3.n, 'Aufnahmen ·', warn.n, 'Warnungen in', warn.regeln.length, 'Arten ·', meld.n, 'Mitteilungen in', meld.arten.length, 'Arten');
