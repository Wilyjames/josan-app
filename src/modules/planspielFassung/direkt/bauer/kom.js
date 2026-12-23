// Bauer „kom“ → Z_kom : Vorhersage gegen Ist, Warnungen, Mitteilungen (script d'origine : bauer/zusatz-kom.mjs ; ligne 44 du contrat).
// Lit par UNE porte (rpc planspiel_kom_lesen, migration 20261222188000 : cinq de ces tables sont fermées au client) et n3_prognose_ist (RLS).
// Que des compteurs, des dates et des heures : ni nom, ni compte, ni texte d'une Meldung, ni paie.
// Écarts voulus avec l'original : le jour, la semaine et l'heure viennent de K ; la mise en route de la liste (« Anlauf ») est ses deux
// premiers jours lus, plus une date écrite ; une règle ou un type inconnu garde son code au lieu d'arrêter tout ; hors direction,
// « warn » et « meld » valent null et `nichtGelesen` dit pourquoi ; `dat` en plus : les prévisions datées (20261222188100).
import { bekannterName } from '../../../signale1216/signalName.js'
import { ZWEI_STAENDE, sorteName } from '../../../signale1216/signalAblauf.js'
import { regelName } from '../../../signale1216/einName1223.js'
import { prognosenBewerten } from '../../../v2/ansicht/prognose134/prognoseEcht.js'
import { lernenMonat } from '../../../zwillingRegler/leitstand/lernen.js'
import { prognoseGegenIst, summeSatz } from '../../../zwillingRegler/q2rest/prognoseIst.js'
import { fristWerk } from '../fristWerk.js'
import { datiertAn, datiertAuswerten, datiertLesen } from '../../../zwillingRegler/q2rest/prognoseDatiert.js'

const BER = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const minB = (s) => { const t = Object.fromEntries(BER.formatToParts(new Date(s)).map((p) => [p.type, p.value])); return `${t.year}-${t.month}-${t.day}T${t.hour}:${t.minute}` }   // minute de Berlin, sans zone
const tagB = (s) => minB(s).slice(0, 10)
const med = (l) => { const s = [...l].sort((a, b) => a - b); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10), num = (v) => (v == null ? null : +v)
const plus = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const klein = (l, f) => l.reduce((m, x) => { const v = f(x); return m == null || v < m ? v : m }, null)
// Une date vide ou mal formée ne doit ni arrêter tout (« Invalid time value »), ni devenir le 01.01.1970 (new Date(null)) : SA ligne est « nicht gelesen », le reste vit.
const tagOk = (s) => { if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s)) return false; const d = new Date(s + 'T12:00:00Z'); return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === s }
const zeitOk = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\dT/.test(s) && !Number.isNaN(Date.parse(s))
const leerOder = (ok) => (s) => s == null || ok(s)
const ohneDatum = (n) => `${NICHT_GELESEN}: ${n} ${n === 1 ? 'Zeile' : 'Zeilen'} mit leerem oder ungültigem Datum`
export const NICHT_SICHTBAR = 'für dein Profil nicht sichtbar', NICHT_GELESEN = 'nicht gelesen'

const REGEL = { planung_sakra_fehlt: 'Planungsassistent: Sakra fehlt im Team', planung_funktion_offen: 'Planungsassistent: Funktion ohne Person', ln_pruefscore: 'LN-Prüfscore: Nachweis weicht vom Plan ab', kraftstoff_plausibilitaet: 'Tankgeld prüfen', besetzung_abweichung: 'Besetzung weicht vom Sicherungsplan ab',
  fahrgemeinschaft_problem: 'Problem bei einer Fahrgemeinschaft', unterkunft_fehlt: 'Unterkunft fehlt', unterkunft_leerstand: 'Unterkunft steht leer', statistik_massnahme: 'Maßnahme fällig', rechnung_fehlt: 'Rechnung zur Woche fehlt', frist_droht: 'Frist droht', ln_fehlt: 'Leistungsnachweis fehlt', kette_schritt_wartet: 'Ein Schritt wartet', planaenderung: 'Plan geändert', ln_ruecklauf_zu_pruefen: 'Rücklauf zu prüfen',
  fahrzeug_bedarf: 'Fahrzeug fehlt im Wochenplan', pflicht_vor_einsatz: 'Pflicht vor dem Einsatz', traeger_ohne_recht: 'Zuständige Person ohne Recht', schicht_offen: 'Schicht offen', dokument_auffaelligkeit: 'Auffälligkeit in einem Dokument',
  fahrzeug_tuev_laeuft_ab: 'TÜV wird fällig', aufnahme: 'Neue Aufnahme', ma_nicht_planbar: 'Person nicht planbar', stunden_ohne_lv: 'Stunden ohne Position im Leistungsverzeichnis', material_nicht_bereit: 'Material nicht bereit',
  upload_nachweis_eingegangen: 'Nachweis eingegangen', ln_zeitbefund_offen: 'Zeitbefund offen', aufgabe_ueberfaellig: 'Aufgabe überfällig', schicht_unbestaetigt: 'Schicht nicht bestätigt', schicht_ende: 'Schicht zu Ende',
  kraftstoff_offen: 'Kraftstoff offen', beleg_fehlt: 'Beleg fehlt', nachweis_laeuft_ab: 'Nachweis läuft ab', abwesenheit_offen: 'Abwesenheit zu bearbeiten' };
const ART = { zuweisung_status: 'Antworten auf den Wochenplan', kraftstoff_freigabe: 'Tankfreigabe erteilt', abwesenheit_konflikt: 'Abwesenheit trifft eine Schicht', bestaetigung_offen: 'Bestätigung noch offen', aufgabe_erinnerung: 'Erinnerung an eine Aufgabe',
  kraftstoff_anfrage: 'Neue Tankanfrage', aufgabe_eskaliert: 'Aufgabe weitergereicht', netz_motor: 'Erinnerung des Zwillings', unterkunft_entscheidung: 'Unterkunft zur Entscheidung', tankbeleg_eingereicht: 'Tankbeleg eingereicht',
  ma_checkin_fehlt: 'Check-in fehlt', schicht_zuweisung: 'Neue Schicht', plan_lv: 'Leistungsverzeichnis im Plan', ln_kw_fehlt: 'Leistungsnachweis der Woche fehlt', unterkunft_pruefung_kandidat: 'Unterkunft zu prüfen',
  signal_sammlung: 'Sammelmeldung', notenvorschlag_offen: 'Bewertung offen', antrag_neu: 'Neuer Antrag', tankbeleg_mahnung: 'Tankbeleg fehlt noch', dokument_ablauf: 'Nachweis läuft ab', schicht_abgelehnt_ohne_ersatz: 'Schicht abgelehnt, ohne Ersatz',
  ma_absage: 'Absage eines Mitarbeiters', push_fehlt: 'Benachrichtigungen nicht eingerichtet', ln_eingereicht: 'Leistungsnachweis eingereicht', startpunkt_geaendert: 'Startpunkt geändert', tagesbericht_erinnerung: 'Tagesbericht offen',
  ist_abweichung: 'Ist weicht vom Plan ab', nachweis_eingereicht: 'Nachweis eingereicht', unterkunft_abgewaehlt: 'Unterkunft abgewählt', ln_mail_fehlt: 'E-Mail zum Leistungsnachweis fehlt', kraftstoff_nachricht: 'Nachricht zum Tankbeleg',
  schicht_ohne_ersatz_eskalation: 'Schicht ohne Ersatz, weitergereicht', dispo_nachricht: 'Nachricht der Disposition', fz_tuev: 'TÜV wird fällig', zwilling_kette_woche_fehlt: 'Wochenmessung fehlt', aufgabe_zugewiesen: 'Aufgabe zugewiesen',
  fz_protokoll: 'Fahrzeugprotokoll eingegangen', tankbeleg_doppelt: 'Möglicher Doppelbeleg', tagesbericht_vertretung: 'Vertretung beim Tagesbericht', geld_autopilot_lexoffice_hinweis: 'Hinweis zur Rechnung', aufgabe_rueckmeldung: 'Rückmeldung zur Aufgabe' };
/** Le nom du signal (signalName.js, la seule source), sinon celui d'ici : les règles des trois assistants et les faits qui ne sont pas des signaux. */
const name = (woerter, code) => (woerter === ART && ZWEI_STAENDE[code] ? sorteName(code) : woerter === REGEL && /^(planung_|ln_pruefscore)/.test(code || '') ? null : woerter === REGEL ? regelName(code) : bekannterName(code)) || woerter[code] || (code ? 'Weitere Art: ' + code.replace(/_/g, ' ') : 'Ohne Angabe der Art')

/** ① ② La chaîne de l'heure, ses corrections, la prévision d'une semaine gardée par l'app. */
function ketteBauen(r, montag) {
  const erst = {}
  for (const [m, , , am] of r.kette) { const t = minB(am); if (!erst[m] || t < erst[m]) erst[m] = t }
  const je = (l) => l.map(([m, glied, stunden]) => ({ montag: m, glied, stunden }))
  const lern = lernenMonat({ prognose: je(r.fest), ist: je(r.kette), montag_heute: montag })
  return {
    kette: r.kette.map(([m, g, h]) => [m, g, num(h)]), erst, korr: r.korr.map(([m, g, v, n, am]) => [m, g, num(v), num(n), minB(am)]),
    fest: r.fest.map(([m, g, h, am]) => [m, g, num(h), minB(am)]),
    lernen: { wochen: lern.wochen, glieder: lern.glieder.map((g) => [g.nr, g.wochen, g.bias, g.fehler, g.faktor]), genug: !!lern.genug },
  }
}

/** ③ Les photographies du jour de la Vorausschau (absences, Deckung). */
const werte = (z) => { const v = z.werte || {}, s = v.sicher || {}, m = v.moeglich || {}; return (z.art === 'abwesenheit' ? [s.personen, s.tage, m.personen, m.tage, v.schichten] : [v.bedarf, v.kapazitaet, v.defizit, v.unsicher]).map((x) => x ?? null) }
function aufnahmenBauen(roh, heute) {
  const bew = prognosenBewerten(roh, heute), gegen = prognoseGegenIst({ zeilen: roh, ist: () => null, heute, wochen: 6 }), gr = new Map(), summe = (k) => bew.horizonte.reduce((s, h) => s + h[k], 0)
  for (const z of roh) { const k = z.montag + '|' + z.art; if (!gr.has(k)) gr.set(k, []); gr.get(k).push(z) }
  const tage = roh.map((z) => z.genommen_am).sort()
  return {
    n: roh.length, wochen: new Set(roh.map((z) => z.montag)).size, faellig: summe('faellig'), auswertbar: summe('auswertbar'), von: tage[0] || null, bis: tage[tage.length - 1] || null,
    reihen: [...gr.values()].map((l) => [l[0].montag, l[0].kw, l[0].art, plus(l[0].montag, 7), l.map((z) => [z.genommen_am, ...werte(z)])]),
    app: { abdeckung: summeSatz(gegen.summe && gegen.summe.abdeckung, 'abdeckung'), abwesenheit: summeSatz(gegen.summe && gegen.summe.abwesenheit, 'abwesenheit'),
      ohne: gegen.wochen.filter((w) => Object.values(w.arten).every((a) => a.stand === 'keine_prognose')).map((w) => w.kw), istFest: !!roh.length && !/nicht im Voraus festgelegt/.test(bew.text) },
  }
}

/** ④ Les avertissements du Zwilling : qu'en est-il advenu ? */
function warnBauen(r, heute) {
  const F = r.fakten.map(([regel, herkunft, offen, ende, frist, erste, zu, klingeln, klingel]) => ({ regel: regel || '', herkunft, offen, ende, frist, erste, zu, klingeln: klingeln || 0, klingel, tag: tagB(erste) }))
  const seit = klein(F, (f) => f.tag), anlauf = seit && plus(seit, 2)   // les deux premiers jours : ce qui était déjà en retard n'est pas « signalé trop tard »
  const zaehle = (l) => {
    const x = { n: l.length, zu: 0, erledigt: 0, still: 0, ohneArt: 0, offen: 0, ueber: 0, inFrist: 0, ohneFrist: 0, spaet: 0, anlauf: 0 }, dauer = []
    for (const f of l) {
      if (f.offen) { x.offen++; if (!f.frist) x.ohneFrist++; else if (f.frist < heute) x.ueber++; else x.inFrist++ }
      else { x.zu++; if (f.ende === 'geschlossen') x.erledigt++; else if (f.ende === 'nicht_mehr_gemeldet') x.still++; else x.ohneArt++; if (f.zu) dauer.push((Date.parse(f.zu) - Date.parse(f.erste)) / 36e5) }
      if (f.frist && f.tag > f.frist) { if (f.tag >= anlauf) x.spaet++; else x.anlauf++ }
    }
    return { ...x, medStd: r1(med(dauer)) }
  }
  const je = new Map(); for (const f of F) { if (!je.has(f.regel)) je.set(f.regel, []); je.get(f.regel).push(f) }
  const vor = F.filter((f) => f.herkunft === 'vorausblick'), mit = F.filter((f) => f.klingeln)
  return {
    seit, bis: heute, anlaufBis: anlauf && plus(anlauf, -1), ...zaehle(F), lohnAussen: !!r.lohn_aussen,
    voraus: { ...zaehle(vor), vor: vor.filter((f) => f.frist && f.tag < f.frist).length, amTag: vor.filter((f) => f.frist && f.tag === f.frist).length },
    regeln: [...je].map(([k, l]) => { const x = zaehle(l); return [name(REGEL, k), x.n, x.zu, x.medStd, x.offen, x.ueber, x.spaet] }).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)),
    klingel: { n: mit.reduce((s, f) => s + f.klingeln, 0), mit: mit.length, ohne: F.length - mit.length, medMin: r1(med(mit.map((f) => (Date.parse(f.klingel) - Date.parse(f.erste)) / 6e4))) },
  }
}

/** ⑤ Les Mitteilungen (cloche) : déjà comptées par le serveur, aucune ligne ne vient au navigateur. */
function meldBauen({ alle, prio, arten }) {
  return {
    von: alle.von && tagB(alle.von), bis: alle.bis && tagB(alle.bis), n: alle.n, gelesen: alle.gelesen, zurueck: alle.zurueck, ohne: alle.ohne, medStd: r1(alle.med), bestaetigt: alle.bestaetigt, abgelehnt: alle.abgelehnt, mitFrist: alle.mit_frist,
    prio: Object.fromEntries(['kritisch', 'wichtig', 'info'].map((p) => { const [n, gelesen, zurueck, ohne, m] = prio[p] || [0, 0, 0, 0, null]; return [p, { n, gelesen, zurueck, ohne, medStd: r1(m) }] })),
    arten: arten.map(([t, p, n, gelesen, zurueck, ohne, m]) => [name(ART, t), p, n, gelesen, zurueck, ohne, r1(m)]),
  }
}

export const teil = {
  name: 'kom', braucht: [], liefert: ['Z_kom', 'FRISTWERK'],
  tabellen: ['zwilling_kette_woche', 'zwilling_kette_woche_verlauf', 'zwilling_prognose_woche', 'n3_prognose_ist', 'zwilling_fakten', 'zwilling_fakt_klingel', 'notifications', 'planspiel_prognose_datiert'],
  async rechne(K) {
    const nichtGelesen = {}, still = (was, p) => p.catch((e) => { nichtGelesen[was] = NICHT_GELESEN + ': ' + String((e && e.message) || e).slice(0, 120); return null })
    const lesen = async () => { const { data, error } = await K.sb.rpc('planspiel_kom_lesen'); if (error || !data) throw new Error('planspiel_kom_lesen: ' + ((error && (error.message || error.code)) || NICHT_GELESEN)); return data }
    const gute = (was, l, ok) => { const g = l.filter(ok); if (g.length < l.length) nichtGelesen[was] = ohneDatum(l.length - g.length); return g }
    const [roh, n3roh, dat] = await Promise.all([lesen(),
      still('n3', K.alle(   /* `ordnung` : cette table n'a pas de colonne « id », la règle par défaut des pages */ 'n3_prognose_ist', 'iso_jahr,kw,art,genommen_am,montag,werte', (q) => q.order('montag').order('art').order('genommen_am'), { ordnung: 'genommen_am' })),
      datiertAn() ? still('dat', datiertLesen(K.sb).then(datiertAuswerten)) : null])
    const r = { ...roh, kette: gute('kette', roh.kette, ([m, , , am]) => tagOk(m) && zeitOk(am)), korr: gute('korr', roh.korr, ([m, , , , am]) => tagOk(m) && zeitOk(am)), fest: gute('fest', roh.fest, ([m, , , am]) => tagOk(m) && zeitOk(am)),
      fakten: roh.fakten && gute('warn', roh.fakten, ([, , , , frist, erste, zu, n, klingel]) => zeitOk(erste) && leerOder(tagOk)(frist) && leerOder(zeitOk)(zu) && (n ? zeitOk(klingel) : true)) }
    const n3 = n3roh && gute('n3', n3roh, (z) => tagOk(z.montag) && tagOk(z.genommen_am)), M = roh.meldungen && roh.meldungen.alle
    if (M && M.n && !(zeitOk(M.von) && zeitOk(M.bis))) { nichtGelesen.meld = NICHT_GELESEN + ': Zeitraum der Mitteilungen'; r.meldungen = { ...roh.meldungen, alle: { ...M, von: zeitOk(M.von) ? M.von : null, bis: zeitOk(M.bis) ? M.bis : null } } }
    if (!r.leitung) nichtGelesen.warn = nichtGelesen.meld = NICHT_SICHTBAR
    return { Z_kom: {
      stand: K.heute + 'T' + K.uhr, heute: K.heute, montagHeute: K.montag, ...ketteBauen(r, K.montag), n3: n3 && aufnahmenBauen(n3, K.heute),
      warn: r.fakten && warnBauen(r, K.heute), meld: r.meldungen && meldBauen(r.meldungen), dat, nichtGelesen },
      FRISTWERK: r.fakten ? fristWerk(r.fakten, (k) => name(REGEL, k)) : null }
  },
}
