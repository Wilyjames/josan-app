// 76 Schirme der App gegen die Stadt: zeigt beides dieselbe Zahl? Nur lesen. Heraus kommen nur Zahlen, feste Wörter und das Urteil: kein Name, kein Text, kein Betrag.
//   1. import { abgleich76, alsText } from './abgleich-76.mjs' ; in der App angemeldet sein (Geschäftsführung), das Leitwerk (früher „Planspiel“) offen haben, warten bis die Stadt steht.
//   2. const r = await abgleich76(page) ; console.log(alsText(r))      page = die Seite der App ; der Rahmen der Stadt wird selbst gefunden (oder abgleich76(page, { frame })). Dauert 2 bis 4 Minuten.
//   3. « anders » lesen: Spalte App gegen Spalte Stadt. « nicht vergleichbar » nennt den Grund. Danach steht die App auf dem letzten Schirm; neu laden genügt.
// Schreiben ist während des Laufs gesperrt: jede Anfrage an die Datenbank, die nicht als Lesen bekannt ist, bekommt 403 und wird gezählt (r.gesperrt: nur Namen der Funktionen).
// Nie geöffnet: Lohn (4), Medizin, Mitteilungen, Mein Konto. Mitteilungen, weil das Öffnen Nachrichten als gelesen markieren könnte.

const k = (l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** « 11 ⏎ EINSÄTZE HEUTE » */ const davor = (l) => ({ rx: `(?:^|\\n)([\\d.]+)\\n\\s*${k(l)}\\s*(?:\\n|$)` })
/** « OFFEN ⏎ 12 » */ const danach = (l) => ({ rx: `(?:^|\\n)\\s*${k(l)}\\s*\\n([\\d.]+)(?:\\n|$)` })
/** « PROJEKTE & NACHTRÄGE (3) » */ const klammer = (l) => ({ rx: `${k(l)}[^\\n(]{0,12}\\(([\\d.]+)` })
const rx = (q) => ({ rx: q }), reihen = { reihen: 1 }
/** Was ein Haus sagt: die Zahlen vor diesem Wort, in allen Räumen oder nur in diesen. */ const h = (haus, wort, raum = null) => ({ haus, wort, raum })
const w = (weg) => ({ weg })   // eine Zahl der Seite selbst
const EIGEN = 'nur mit dem Konto eines Mitarbeiters', PRIVAT = 'geschützt, wird nie geöffnet', LEER = 'leer'
/** [Schirm, Ansicht, [[was, App, Stadt, Hinweis]…] oder Grund] */
export const SCHIRME = [
  ['Lage', 'lage', [['Schichten der Woche', rx('von ([\\d.]+) Einsätzen bestimmbar'), w('woche')]]],
  ['Entscheidungen', 'entscheidungen', [['offen in der Liste', danach('Alle'), w('liste')]]],
  ['Josan-Assistent', 'assistent', 'der Schirm nennt keine Zahl'],
  ['Zahlen-Cockpit', 'gfcockpit', [['Schichten der Woche', rx('von ([\\d.]+) Einsätzen bestimmbar'), w('woche')]]],
  ['Berichte', 'berichte', 'der Schirm zählt Berichte der Abteilungen, die Stadt Tagesberichte'],
  ['Koordination', 'koord', [['offene Aufgaben', danach('AUFGABEN OFFEN'), h('kommunikation', 'Aufgaben?', [2])]]],
  ['Alle Aufgaben', 'todosall', [['offen', danach('OFFEN'), h('kommunikation', 'Aufgaben?', [2])], ['erledigt', danach('ERLEDIGT'), h('kommunikation', 'Aufgaben?', [3])]]],
  ['Meine Aufgaben', 'todos', 'der Schirm zählt nur die eigenen Aufgaben'],
  ['Ziele', 'ziele', [['Ziele', { summe: [klammer('TAGESZIELE HEUTE'), klammer('WOCHENZIELE')] }, h('chefin', 'Ziele?'), 'die Stadt zeigt auch Ziele von gestern']]],
  ['Überwachung', 'ueberwachung', [['zugewiesene Aufgaben', klammer('ZUGEWIESENE AUFGABEN'), h('kommunikation', 'Aufgaben?'), 'die Stadt lässt Erledigtes von früher weg']]],
  ['System-Health', 'diagnose', 'der Schirm nennt Messwerte, keine Anzahl'],
  ['Cockpit', 'cockpit', [['offene Bestätigungen', davor('UNBESTÄTIGT'), h('kommunikation', 'offene Bestätigung(?:en)?')], ['offene Abwesenheiten', davor('OFFENE ANTRÄGE'), h('antraege', 'Abwesenheit(?:en)?', [0])]]],
  ['Monat & Statistik', 'monat', 'die Stadt zeigt die Woche, nicht den Monat'],
  ['Kosten & Erlöse', 'finanzen', [['Baustellen', davor('BAUSTELLEN IN DER PERIODE'), w('baustellen'), 'der Schirm zählt seinen Zeitraum, die Stadt diese Woche']]],
  ['Kosten', 'kosten', [['Einträge', rx('([\\d.]+) Einträge'), LEER]]],
  ['Kostenmodell', 'statkosten', [['eigene Kosten', klammer('EIGENE KOSTEN'), LEER]]],
  ['Rentabilität je Baustelle', 'rentab', [['Baustellen im Minus', rx('([\\d.]+) Baustellen? laut Prognose im Minus'), h('statistiker', 'Baustellen?', [1])]]],
  ['Kosten-Zuordnung', 'statzuord', [['offene Vorschläge', davor('Vorschläge offen'), h('statistiker', 'Kostenposten', [0]), 'die Stadt hat eine Sammelkarte mehr: Kosten ohne Baustelle']]],
  ['Wirtschaft', 'defizit', [['Baustellen im Minus', davor('im Minus'), h('statistiker', 'Baustellen?', [1])]]],
  ['Wochenplan', 'plan', [['Einsätze der Woche (je Person)', rx('PLAN / IST[\\s\\S]{0,40}?([\\d.]+)\\s*gemessen'), w('einsaetze')]]],
  ['Wochen-Übersicht', 'quartal', 'der Schirm nennt Stunden je Baustelle über viele Wochen'],
  ['Wochenbilanz', 'bilanz', [['Schichten', davor('SCHICHTEN'), w('bilanzSchichten')], ['Personen', davor('MITARBEITER'), w('bilanzPersonen')]]],
  ['Baustellen-Postfach', 'postfach', 'der Schirm zeigt eine einzelne Baustelle'],
  ['Datencenter', 'datencenter', [['Rechnungen', klammer('Rechnungen'), h('finanzen', 'Rechnung(?:en)?'), 'die Stadt lässt Bezahltes von früher weg']]],
  ['Notation & Stellungnahme', 'notation', [['offene Stellungnahmen', rx('STELLUNGNAHMEN \\(([\\d.]+) offen'), h('qm', 'Stellungnahmen?')]]],
  ['Leistungsnachweise', 'ln', [['diese Woche erledigt', klammer('Erledigt'), h('berichte', 'Leistungsnachweise?', [6]), 'die Stadt zählt auch, was keinen Nachweis braucht']]],
  ['Material', 'material', [['unter Mindestbestand', davor('unter Minimum'), h('material', 'Artikel', [1])]]],
  ['Material-QR', 'matverfolgung', [['Artikel draußen', davor('ARTIKELARTEN DRAUSSEN'), h('material', 'Artikel auf (?:einer )?Baustellen?', [4]), 'die Stadt zählt je Baustelle']]],
  ['Kraftstoff', 'fuel', [['offene Anfragen', rx('Freigabe \\(([\\d.]+) offen'), h('kraftstoff', 'Anfragen?', [0])]]],
  ['WhatsApp', 'wa', [['unbestätigt', klammer('Unbestätigte erinnern'), h('kommunikation', 'offene Bestätigung(?:en)?'), 'der Schirm zählt nur, wen er erinnern kann']]],
  ['Bestätigungen', 'unbest', [['nicht bestätigt', klammer('WER HAT NICHT BESTÄTIGT'), h('kommunikation', 'offene Bestätigung(?:en)?'), 'der Schirm zählt auch Personen, die abgelehnt haben']]],
  ['Durchführung', 'durchfuehrung', 'der Schirm zählt je Person, die Stadt je Schicht'],
  ['Mitteilungen', null, 'nicht geöffnet: das Öffnen könnte Nachrichten als gelesen markieren'],
  ['Anträge', 'antr', [['offene Abwesenheiten', klammer('OFFEN'), h('antraege', 'Abwesenheit(?:en)?', [0])], ['genehmigte Abwesenheiten', klammer('GENEHMIGT'), h('antraege', 'Abwesenheit(?:en)?', [4])]]],
  ['Abwesenheiten', 'abwesenheiten', [['genehmigt oder bestätigt', { summe: [klammer('URLAUB (GENEHMIGT)'), klammer('KRANK (BESTÄTIGT)')] }, h('antraege', 'Abwesenheit(?:en)?', [4])]]],
  ['Unterkunft', 'unterkunft', 'der Schirm zeigt Baustellen, die Stadt Personen'],
  ['Fahrgemeinschaft', 'fahrgemeinschaft', [['Vorschläge', rx('([\\d.]+) Vorschl[aä]ge? ·'), h('fahrgemeinschaft', 'Vorschl[aä]ge?', [1])]]],
  ['Fahrzeugliste', 'fzliste', [['Fahrzeuge', klammer('FUHRPARK — FAHRZEUGE'), h('fuhrpark', 'Fahrzeuge?')]]],
  ['Auto ↔ Mitarbeiter', 'fzzuord', [['Fahrzeuge', rx('ZUORDNUNG — AUTO[^\\n(]*\\(([\\d.]+)'), h('fuhrpark', 'Fahrzeuge?')]]],
  ['Übergabe-Protokolle', 'fzprotokoll', [['Fahrzeuge', klammer('RÜCKGABE JE FAHRZEUG'), h('fuhrpark', 'Fahrzeuge?')]]],
  ['Fahrzeugpostfach', 'fzpostfach', [['Fahrzeuge', klammer('FAHRZEUGPOSTFACH — JE FAHRZEUG'), h('fuhrpark', 'Fahrzeuge?')]]],
  ['Führerscheine', 'fzfuehrerschein', [['fahrbereite Personen', rx('([\\d.]+) fahrbereit'), h('fuhrpark', 'Führerscheine?')]]],
  ['ADAC', 'fzadac', [['Fahrzeuge mit ADAC', rx('ADAC-SCHUTZ[^\\n(]*\\(([\\d.]+)/'), LEER]]],
  ['TÜV & Wartung', 'fzwartung', [['TÜV fällig', klammer('TÜV FÄLLIG / DEMNÄCHST'), h('fuhrpark', 'Fahrzeuge?', [3]), 'die Stadt zählt auch die Versicherung und lässt Fahrzeuge in der Werkstatt dort']]],
  ['Ereignisse', 'fzereignis', [['Ereignisse', klammer('EREIGNISSE'), h('fuhrpark', 'Pannen?'), 'die Stadt zeigt nur offene Pannen']]],
  ['Fahrten je Fahrzeug', 'fzfahrten', 'die Stadt nennt die Fahrten auf jeder Fahrzeugkarte, ohne Summe'],
  ['Versicherung', 'fzversicherung', [['Verträge', klammer('FAHRZEUGVERSICHERUNG'), LEER]]],
  ['Kfz-Kosten', 'fzkosten', [['Einträge', klammer('KFZ-KOSTEN'), LEER]]],
  ['Fahrzeuge meines Teams', null, 'nur im Menü des Teamleiters'],
  ['Dokumente & Scheine', 'dokumente', [['abgelaufen oder bald', klammer('ABGELAUFEN ODER BALD ABLAUFEND'), h('verwaltung', 'Dokumente?', [3, 4, 5])]]],
  ['Schulungen', 'schulungen', [['Schulungen', klammer('AUSBILDUNG & SCHULUNGEN'), LEER]]],
  ['Urlaub', 'urlaubverw', [['Personen', reihen, w('personen')]]],
  ['Bestätigungen (Personal)', 'bestaetigungen', 'der Schirm braucht erst eine Person'],
  ['PSA & Kleidung', 'psakleidung', [['Artikel', rx('PSA-BESTAND[^\\n]*\\(([\\d.]+)\\)'), LEER]]],
  ['Medizin. Unterlagen', null, PRIVAT], ['Lohn (automatisch)', null, PRIVAT], ['Lohnabrechnungen', null, PRIVAT], ['Lohn-Monat', null, PRIVAT], ['Stundenlöhne', null, PRIVAT],
  ['Speicher', null, 'technischer Schirm'], ['Mein Konto', null, 'technischer Schirm'],
  ['Stammdaten', 'stamm', [['Mitarbeiter', klammer('Mitarbeiter'), w('personen')]]],
  ['Projekte & Nachträge', 'projekte', [['Projekte', klammer('PROJEKTE & NACHTRÄGE'), h('projekte', 'Projekte?')]]],
  ['QM-Übersicht', 'qmcockpit', [['Raum Abweichungen und Maßnahmen', rx('Abweichungen und Maßnahmen\\n([\\d.]+)\\nAbweichungen, Maßnahmen'), h('qm', 'Abweichung(?:en)?'), 'die Stadt nennt nur Abweichungen, der Schirm auch ihre Fristen']]],
  ['Abweichungen & Maßnahmen', 'abweichungen', [['offen', danach('Offen'), h('qm', 'Abweichung(?:en)?', [0, 1, 2, 3, 4])]]],
  ['Audit-Mappe', 'auditmappe', 'der Schirm nennt keine Anzahl der Mappen'],
  ['Dokumentation', 'dokumentation', 'der Schirm nennt keine Anzahl'],
  ['Verlauf', 'verlauf', 'der Schirm zählt den Tag, die Stadt zeigt die letzten Einträge'],
  ...['Heute', 'Plan', 'Tank', 'Material', 'Anträge', 'Profil', 'Stunden', 'Chat'].map((n) => ['Mitarbeiter-App: ' + n, null, EIGEN]),
]

/** Die Zahlen der offenen Stadt: { haus: { zu, raeume: [{ Wort: Zahl }] } } und ein paar Zahlen der Seite. Es kommen nur Wörter heraus, die in SCHIRME stehen. */
export async function stadtZahlen(frame, { warte = 90000 } = {}) {
  await frame.waitForFunction(() => window.FERTIG === 1 && typeof RE !== 'undefined' && !RE.wird, null, { timeout: warte })
  const suche = SCHIRME.flatMap(([, , m]) => (Array.isArray(m) ? m : [])).map((m) => m[2]).filter((z) => z && z.haus)
  return frame.evaluate((suche) => {
    const satz = (r) => (/Jetzt: [\s\S]*/.exec(String((r && r[2]) || '')) || [''])[0], zahl = (t) => { const m = /\d[\d.]*/.exec(String(t || '')); return m ? Number(m[0].replace(/\./g, '')) : null }
    const aus = suche.map(({ haus, wort, raum }) => {
      const H = HAUS[haus]; if (!H || !Array.isArray(H.r)) return { zu: 'das Haus fehlt für dieses Profil' }
      const teil = H.r.filter((_, i) => !raum || raum.includes(i)); if (teil.every((r) => /nicht gelesen|nicht sichtbar|wird gelesen/i.test(String(r[2]) + String(r[4] || '')) && !satz(r))) return { zu: 'in der Stadt nicht gelesen' }
      return { n: teil.reduce((n, r) => n + [...satz(r).matchAll(new RegExp('(\\d+) (?:' + wort + ')(?=[ ,.]|$)', 'g'))].reduce((a, m) => a + Number(m[1]), 0), 0), teils: (H.ng || []).length > 0 }
    })
    const sh = RE.sh || {}, ich = (((RE.pr || {}).l || {})[S.profil] || {}).z || [], liste = ich.find((q) => /Offen in der Liste/.test(q[0])), bil = OBJ.find((o) => o.n === 'Wochenbilanz' && o.i != null), bt = bil ? JSON.stringify((DATEN.inf || [])[bil.i] || '') : ''
    const vor = (t, wort) => { const m = new RegExp('(\\d+) ' + wort).exec(t); return m ? Number(m[1]) : null }
    return { haeuser: aus, seite: { woche: sh.wo ? sh.wo.schichten : null, einsaetze: sh.wo ? sh.wo.einsaetze : null, liste: liste ? zahl(liste[1]) : null, personen: MA.length, baustellen: BS.length, bilanzSchichten: vor(bt, 'Schicht'), bilanzPersonen: vor(bt, '(?:Mitarbeiter|Person)') }, fassung: window.VERSION || '', profil: S.profil }
  }, suche)
}

/** Lese-Funktionen, deren Name nicht der Hausregel folgt (_lesen, _lesbar, meine_) : jede ist in der Datenbank STABLE oder steht in src/lib/leseAufrufe.js, src/lib/frische.js, direkt/leseFenster.js ; Stand 23.12.2026 */
const LESER = new Set(`alle_kanal_profil_lesen_schlank app_speicher_statistik app_state_datei_meta app_state_praefix_marken app_state_praefix_schluessel app_state_schreibbar arbeitsunfaelle_eigene arbzg_ausnahmen_tage_bs audit_probe_lage
autopilot_planung_heute autopilot_terrain_1214_heute baustelle_loeschen_vorschau baustelle_lohnmonate_gesperrt bautagebuch_liste bestaetigung_erinnerungen_woche betriebsdaten_zaehlen c15_tuer_zu chat_faden_bilanz
chat_ungelesen_tabellen client_fehler_meldungen client_fehler_uebersicht dispo_team_konten dokumente_ketten_der_ids dokumente_koepfe_stand_seit dokumente_ma_koepfe_seit dokumente_offene_pflicht_zaehlen dokumente_wahlkoepfe_seit
eigene_mitarbeiter_id geld_autopilot_heute gespraech_termin_ma_konten gespraech_termine_lesen_2 glocke_meldungen hat_recht_fuer komm_autopilot_1214_heute kv_tabellen_lesen_versioniert ln_mail_dienst_ok lohnkosten_je_baustelle
ma_chat_status_meiner n3_engpass_traeger n3_traeger_ohne_recht netz_automatik_heute netz_cockpit_teil netz_echt_status netz_leitstand netz_messung netz_pause_fragt_status netz_profil_empfang netz_reglage_versionen
netz_schritt_ende_meine netz_schutz_einstufung netz_schutz_liste netz_signal_regler_lage netz_signal_regler_waechter_tage netz_steuerung_versionen netz_zwilling_verlauf notify_ma_teilnehmer planbar_medizinisch
planspiel_fassung_fakten planspiel_gedaechtnis_zahlen planspiel_lese_sicht_1223 planspiel_motoren_lesen_1223 planspiel_regler_zahlen planspiel_signale_zahlen planspiel_zeit_lesen_1223 push_abdeckung push_erreichbarkeit
push_kette_bereit push_nicht_stoeren_lage smart_relais_lage tagesbericht_ablauf_empfaenger tagesbericht_auftrag_auskunft tagesbericht_auskunft tagesbericht_frist_regeln tagesbericht_fristen_woche tagesbericht_hindernis_auszuege
tagesbericht_konten_namen tagesbericht_netz_ereignisse_fuhrpark tagesbericht_netz_ereignisse_projektierung tagesbericht_netz_ereignisse_rechnung tagesbericht_netz_ereignisse_verwaltung tagesbericht_netz_stand tagesbericht_stand
tagesbericht_team tagesbericht_vertretungsplan tagesbericht_vorrat_ruhe tagesbericht_ziele_jauge tagesbericht_zielgespraeche_uebersicht team_alle_geburtstage_heute team_alle_zitate team_gruppe_kandidaten team_gruppe_nachricht_info
team_gruppe_zitate team_gruppen_meine team_gruppen_meine_nachweise team_gruppen_meine_schlank team_unterweisung_offen_buero v2_erinnerungen_zurueckgezogen v2_selbst_faelle v2_sichtbare_baustellen_1220 verlauf_gezielt
verlauf_nutzung verlauf_richtigstellungen verlauf_seite verlauf_seite_brut verlauf_zu_refs waechter_uhr_stand zwilling_ablauf_kontrolle zwilling_autonomie_einheitlich zwilling_darf_schliessen zwilling_entscheidungen_meine
zwilling_ersatz_offene zwilling_ersatz_optionen zwilling_frist_wirkung zwilling_fristen_wirksam zwilling_glocke_ziele zwilling_hebel_rejeu zwilling_katalog_stand zwilling_kette_woche_spanne zwilling_meine_ablaeufe
zwilling_messung_ln_stufen zwilling_q3_netz_wirkung zwilling_regler_ziel zwilling_ueberwachung_stand zwilling_verteilung_stempel zwilling_vorausblick_fakten`.split(/\s+/)), liest = (n) => /(_lesen|_lesbar)$|^meine_/.test(n) || LESER.has(n)
/** Lesen darf durch, alles andere bekommt 403. → { gesperrt: Map, zu } */
async function nurLesen(page) {
  const gesperrt = new Map()
  const weg = async (route) => {
    const r = route.request(), m = r.method(), p = new URL(r.url()).pathname, fn = (/\/rpc\/([a-z0-9_]+)$/.exec(p) || [])[1]
    if (['GET', 'HEAD', 'OPTIONS'].includes(m) || (fn && liest(fn)) || /\/storage\/v1\/object\/(sign|list)\//.test(p) || (/\/functions\/v1\/admin-accounts$/.test(p) && /"action":"list"/.test(r.postData() || ''))) return route.fallback()
    const n = fn || `${m} ${p.split('/').pop()}`; gesperrt.set(n, (gesperrt.get(n) || 0) + 1)
    return route.fulfill({ status: 403, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{"code":"42501","message":"Abgleich: nur lesen"}' })
  }
  await page.route('**/rest/v1/**', weg); await page.route('**/functions/v1/**', weg); await page.route('**/storage/v1/**', weg)
  return { gesperrt, zu: () => page.unroute('**/rest/v1/**', weg).then(() => page.unroute('**/functions/v1/**', weg)).then(() => page.unroute('**/storage/v1/**', weg)) }
}

export async function abgleich76(page, { frame = null, warte = 90000, ruhe = 1500 } = {}) {
  const f = frame || page.frames().find((x) => /\/stadt(\.html)?(\?|$)/.test(x.url())); if (!f) throw new Error('Das Leitwerk ist nicht offen: kein Rahmen mit stadt.html')
  const stadt = await stadtZahlen(f, { warte }), sperre = await nurLesen(page), zeilen = []; let hi = 0
  const holen = async (q) => page.evaluate((q) => {
    const m = document.querySelector('main') || document.body, t = m.innerText.replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n+ */g, '\n'), zahl = (x) => (x == null ? null : Number(String(x).replace(/\./g, '')))
    const eine = (q) => { if (q.reihen) return m.querySelectorAll('tbody tr').length || null; const x = new RegExp(q.rx).exec(t); return x ? zahl(x[1]) : null }
    if (q.summe) { const l = q.summe.map(eine); return l.some((x) => x == null) ? null : l.reduce((a, b) => a + b, 0) } return eine(q)
  }, q)
  try {
    for (const [i, [schirm, sicht, m]] of SCHIRME.entries()) {
      if (!Array.isArray(m)) { zeilen.push({ nr: i + 1, schirm, was: '', app: null, stadt: null, urteil: 'nicht vergleichbar', grund: m }); continue }
      await page.evaluate((o) => { history.pushState({ josanOrt: o }, '', o); dispatchEvent(new PopStateEvent('popstate', { state: { josanOrt: o } })) }, '/' + sicht)
      const da = await page.waitForFunction((o) => location.pathname === o, '/' + sicht, { timeout: 5000 }).then(() => true, () => false)
      const werte = m.map(() => null); if (da) for (let t = 0, gleich = 0; t < 12 && gleich < 2; t++) { await page.waitForTimeout(ruhe); let neu = false; for (const [j, z] of m.entries()) { const x = await holen(z[1]); if (x !== werte[j]) { werte[j] = x; neu = true } } gleich = neu || werte.some((x) => x == null) ? 0 : gleich + 1 }
      for (const [j, [was, , ziel, hinweis]] of m.entries()) {
        const app = werte[j]; let st = null, grund = ''
        if (ziel && ziel.haus) { const q = stadt.haeuser[hi++]; if (q.zu) grund = q.zu; else st = q.n } else if (ziel && ziel.weg) { st = stadt.seite[ziel.weg]; if (st == null) grund = 'die Stadt nennt diese Zahl nicht' }
        let urteil
        if (!da) { urteil = 'nicht vergleichbar'; grund = 'der Schirm ist für dieses Profil nicht offen' } else if (app == null) { urteil = 'nicht vergleichbar'; grund = 'die Zahl steht gerade nicht auf dem Schirm' }
        else if (ziel === LEER) { urteil = app === 0 ? 'leer in der App' : 'nicht vergleichbar'; if (app) grund = 'inzwischen eingetragen: die Stadt nennt dafür keine Summe' }
        else if (st == null) urteil = 'nicht vergleichbar'; else { urteil = st === app ? 'gleich' : 'anders'; if (st !== app) grund = hinweis || '' }
        zeilen.push({ nr: i + 1, schirm, was, app, stadt: st, urteil, grund })
      }
    }
  } finally { await sperre.zu().catch(() => {}) }
  const zahl = {}; for (const z of zeilen) zahl[z.urteil] = (zahl[z.urteil] || 0) + 1
  return { fassung: stadt.fassung, profil: stadt.profil, zeilen, zahl, gesperrt: Object.fromEntries(sperre.gesperrt) }
}
export const alsText = (r) => [`${r.fassung} · Profil ${r.profil} · ${Object.entries(r.zahl).map(([u, n]) => `${u} ${n}`).join(' · ')}`, ...r.zeilen.map((z) => `${String(z.nr).padStart(2)} ${z.schirm}${z.was ? ` · ${z.was}` : ''}: ${z.app == null && z.stadt == null ? '' : `App ${z.app ?? '–'}, Stadt ${z.stadt ?? '–'} · `}${z.urteil}${z.grund ? ` (${z.grund})` : ''}`), `Gesperrte Schreibversuche: ${JSON.stringify(r.gesperrt)}`].join('\n')
