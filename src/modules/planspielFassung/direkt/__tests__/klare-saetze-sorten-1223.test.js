import { describe, it, expect } from 'vitest'
import { verlaufForm } from '../teile/verlauf.js'
import { istKlartext, NUR_TECHNIK, sachenAus } from '../verlaufWorte.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { AKTION_LABEL } from '../../../verlauf/aktionen.js'
import { ketteName } from '../../../tagesbericht/zwillingKetteFusion.js'
import { SCHRITT_WORT } from '../../../ketten/wortlaut.js'
import { kwVon } from '../kontext.js'
import sorten from './_verlaufSorten1223.json'
/* Banc de l'ordre du Chef (23.12., 18:42, point 3) : toutes les sortes que l'app écrit (relevées dans le code : sorte → domaine et champs), avec leurs champs et sans rien. Monde inventé. */
const W = '21.12-27.12.26', welt = { wochen: [{ tag: W, blocks: [{ titles: ['Musterstadt Gbf'] }] }], mitarbeiter: [{ id: 'ada', name: 'Ada Alt' }], montag: '2026-12-21', heute: '2026-12-22', ketteWort: ketteName, schrittWort: (c) => SCHRITT_WORT['kette.schritt.' + c] || '' }, mod = { aktionWort, berlinZeit, kwVon }
const WERT = { baustelle: 'Musterstadt Gbf', datum: '2026-12-23', von: '2026-12-23', bis: '2026-12-24', mitarbeiterId: 'ada', maId: 'ada', mitarbeiter: 'ada', person: 'Ada Alt', name: 'Handlampe', titel: 'Reifen prüfen', artikel: 'Handlampe', artikelName: 'Handlampe', bezeichnung: 'Handlampe', kennzeichen: 'XX-UE 101', fahrzeug: 'XX-UE 101', woche: W, weekTag: W, block: 0, tag: 2, monat: '2026-12', periode: '2026-12', funktion: '100 SI', anzahl: 3, feld: 'telefon', felder: ['telefon'], kasten: 'Musterstadt Gbf', kette: 'abwesenheit_ersatz', schritt: 'plan_ersetzen' }
const OFFEN = new Set(['haus', 'unterkunft', 'vermieter', 'vorlage', 'thema', 'label', 'dokument', 'lieferant', 'partner', 'firma', 'kunde', 'auftraggeber', 'abteilung', 'bereich', 'zone', 'kanal', 'kategorie', 'typ', 'art', 'werkzeug', 'projekt', 'projektName', 'wort', 'massnahme'])
const alle = [...new Set([...Object.keys(AKTION_LABEL), ...Object.keys(sorten)])].filter((k) => /^[a-z0-9_-]+$/i.test(k))
const zeile = (akt, voll) => { const [dom, felder] = sorten[akt] || ['einstellungen', '']; return { ts: '2026-12-22T09:00:00Z', domaene: dom, aktion: akt, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: voll ? 'nr-7f3' : null, ...(/^(aus_)?schicht_(entfernt|zugewiesen|empfaenger_geaendert)$/.test(akt) ? { vorher: 'Ada Alt', nachher: 'Bela Neu' } : /^(baustelle_|projekt_|nachtrag_|nichtkonformitaet_erf|fahrzeug_gel|bestaetigungen_umb|auditmappe_ang|anschlag_geae|(doppel)?funktion_|baustellen_adr)/.test(akt) ? { vorher: 'Altdorf', nachher: 'Neustadt' } : { vorher: 'Geheim-vorher', nachher: 'Geheim-nachher' }), grund: 'Geheim-grund', details: voll ? Object.fromEntries(felder.split(' ').filter(Boolean).map((f) => [f, WERT[f] ?? (OFFEN.has(f) ? 'Offenes Wort' : 'Geheim-' + f)])) : {} } }
const text = (z, x = {}) => (verlaufForm([z], { ...welt, ...x }, mod).ereignisse[0] || {}).text
describe('Klare Sätze: jede Sorte des Verlaufs', () => {
  it('kein Satz ohne Sache, kein Code, keine Zahl von Einträgen, nichts Geschlossenes', async () => {
    expect(alle.length).toBeGreaterThan(800); const rot = []
    for (const a of alle) for (const voll of [true, false]) {
      const t = text(zeile(a, voll)); if (t === undefined) { if (!NUR_TECHNIK.test(a)) rot.push(a + ' fehlt'); continue }
      if (!/: \S|, der Inhalt bleibt geschlossen| plant jetzt /.test(t)) rot.push(`${a}: ohne Sache: ${t}`)
      if (/\b\d{3} [A-ZÄÖÜ]{2,}|_|undefined|null|NaN|\[object|\bnr-7f3|Kasten|EL-Marke|Saat|Zeiger auf|KV\b|\d+ Eintr(ag|äge)|Empfänger der/.test(t)) rot.push(`${a}: Maschinenwort: ${t}`)
      if (/Geheim/.test(t)) rot.push(`${a}: Geschlossenes: ${t}`)
    }
    if (process.env.KS_LISTE) (await import('node:fs')).writeFileSync(process.env.KS_LISTE, alle.map((a) => a + ' | ' + text(zeile(a, true))).join('\n'))
    expect(rot).toEqual([])
  })
  it('Arbeit des Servers steht nicht da; was eine Person am Register tut, bleibt; jede Sorte hat ein deutsches Wort (Liste S5)', () => {
    for (const a of ['dokumentregister_saat', 'dokumentregister_vorschlaege', 'projektierung_index_neu_aufgebaut', 'chatindex_repariert', 'legacy_migriert', 'zf06_spiegel_luecke', 'client_fehler', 'verlauf_archiv_grenze_ueberschritten', 'kaskade_foto_unlesbar', 'vorschlaege_berechnet', 'aufbewahrung_purge', 'notifications_gelesen_purge', 'v2_lesejournal_purge', 'antraege_umbenannt', 'sonstige_antraege_umbenannt']) { expect(text(zeile(a, true)), a).toBeUndefined(); expect(AKTION_LABEL[a], a).toBeTruthy() }
    for (const a of ['dokumentregister_zeiger_bestaetigt', 'dokumentregister_zeiger_geschlossen', 'abwesenheit_erfasst', 'konto_verknuepft', 'ln_mail_versendet', 'profile_ausgetreten', 'sicherheitsrisiko_gemeldet', 'zwilling_autonomie']) { expect(AKTION_LABEL[a], a).toBeTruthy(); expect(text(zeile(a, false)), a).toMatch(/^[A-ZÄÖÜ][^_]+: \S/) }
  })
  it('drei Handgriffe einer Person an den Registern bleiben, mit ihrem Satz; nur der Vorschlag der App fehlt (ABNAHME-2)', () => {
    const E = (domaene, aktion, x = {}) => text({ ts: '2026-12-22T09:00:00Z', domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: null, details: {}, ...x }), Z = 'dokumentregister_zeiger_gesetzt', z = (herkunft, art) => E('datencenter', Z, { ref: 'md:77', details: { herkunft, rolle: 'beleg', bestaetigt: true, ziel: { art, id: 'ada', name: 'Ada Alt' } } })
    expect(E('projekte', 'akten_register_gesetzt', { ref: 'AKTE-2026-0007', vorher: '3', nachher: '4' })).toBe('Akte angelegt: AKTE-2026-0007'); expect(E('projekte', 'akten_register_gesetzt', { ref: 'AKTE-2026-0007', vorher: '4', nachher: '4' })).toBe('Akte ergänzt: AKTE-2026-0007')
    expect(E('projekte', 'akten_register_gesetzt', { vorher: '4', nachher: '4', grund: 'Akte AKTE-2026-0003 gewählt (mehrere Akten berührt)' })).toBe('Akte gewählt: AKTE-2026-0003'); expect(E('projekte', 'akten_register_gesetzt', { grund: 'Ada Alt ist krank' })).toBe('Liste der Akten geändert: welche Akte, steht nicht im Verlauf')
    expect(z('hand', 'akte')).toBe('Dokument zugeordnet: zu einer Akte'); expect(z('hand', 'person')).toBe('Dokument zugeordnet: zu einer Person'); expect(z('hand', 'antrag')).toBe('Dokument zugeordnet: der Inhalt bleibt geschlossen'); expect(z('vorschlag', 'akte')).toBeUndefined()
    expect(E('datencenter', 'dokumentregister_angelegt', { ref: 'dr:q:projektierung:AB-1234-26:lf', details: { modul: 'projektierung' } })).toBe('Dokument abgelegt: Blatt der Projektierung AB-1234-26, Lf-Signalisierung'); expect(E('datencenter', 'dokumentregister_ergaenzt', { ref: 'x', details: { modul: 'projektierung' } })).toBe('Ablage des Dokuments ergänzt: Blatt einer Projektierung')
  })
  it('die Sorten aus der Liste des Chefs', () => {
    const E = (domaene, aktion, x = {}) => ({ ts: '2026-12-22T09:00:00Z', domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: null, details: {}, ...x })
    const sachen = sachenAus({ kraftstoff: { anfragen: [{ id: 'a1', maId: 'ada', name: 'Ada Alt', schichtInfo: { baustelle: 'Musterstadt Gbf', datum: '23.12.26' } }, { id: 'a2', maId: 'ada', name: 'Ada Alt', schichtInfo: null }], transaktionen: [{ id: 't1', anfrageId: 'a1' }], belege: [{ id: 'b1', transaktionId: 't1' }] }, material: { inventar: [{ id: 'm1', name: 'Handlampe' }] }, koordination: { todos: [{ id: 'k1', titel: 'Krankmeldung von Ada Alt prüfen' }] }, ketten: [{ id: 'c1', kette: 'abwesenheit_ersatz', kontext: { weekTag: W } }] })
    const T = (...a) => text(E(...a), { sachen })
    expect(T('kraftstoff', 'anfrage_angenommen', { ref: 'a1', details: { maId: 'ada' } })).toBe('Tankanfrage angenommen: Ada Alt, Fahrt nach Musterstadt Gbf, Mi 23.12.')
    expect(T('kraftstoff', 'anfrage_angenommen', { ref: 'a2' })).toBe('Tankanfrage angenommen: Ada Alt, Sonderfahrt')
    expect(T('kraftstoff', 'tankbeleg_erinnert', { ref: 'b1', details: { mitarbeiter: 'ada', betrag: 40 } })).toBe('An den Tankbeleg erinnert: Ada Alt, Fahrt nach Musterstadt Gbf, Mi 23.12.')
    expect(T('kraftstoff', 'tankbeleg_geprueft', { ref: 'b1', details: { korrektur: 3 } })).toMatch(/Ada Alt, Fahrt nach Musterstadt Gbf, Mi 23\.12\., der Betrag wurde berichtigt$/)
    expect(T('stammdaten', 'mitarbeiter_geaendert', { ref: 'ada', vorher: '0151 1', nachher: '0151 2', details: { feld: 'telefon', name: 'Ada Alt' } })).toBe('Daten einer Person geändert: Telefonnummer'); expect(T('stammdaten', 'mitarbeiter_geaendert', { ref: 'ada', details: { feld: 'stundenlohn' } })).toBe('Daten einer Person geändert: der Inhalt bleibt geschlossen')
    expect(T('koordination', 'aufgabe_angelegt', { ref: 'x', details: { titel: 'Reifen prüfen' } })).toBe('Neue Aufgabe: „Reifen prüfen“'); expect(T('koordination', 'aufgabe_erledigt', { ref: 'k1' })).not.toMatch(/Ada|Krank/)
    expect(T('ketten', 'kette_schritt_erledigt', { ref: 'c1', details: { kette: 'abwesenheit_ersatz', schritt: 'plan_ersetzen' } })).toBe(`Schritt erledigt: ${ketteName('abwesenheit_ersatz')}, Schritt „Ersatz in der Schicht einsetzen“, KW 52`)
    expect(T('notation', 'notenvorschlag_erstellt', { details: { mitarbeiterId: 'ada', quelle: 'puenktlichkeit' } })).toBe('Vorschlag für die Bewertung: für wen und warum, ist für dein Profil nicht sichtbar'); expect(T('material', 'artikel_geloescht', { ref: 'm1' })).toMatch(/: Handlampe$/)
    expect(T('plan', 'plan_kasten_uebernommen', { ref: W, details: { tag: W, kasten: 'Musterstadt Gbf' } })).toBe('Max Muster plant jetzt Musterstadt Gbf, KW 52')
    const kf = verlaufForm([E('plan', 'plan_kasten_uebernommen', { ref: W, details: { tag: W, kasten: 'Musterstadt Gbf' } }), E('plan', 'plan_kasten_freigegeben', { ref: W, details: { tag: W, kasten: 'Musterstadt Gbf' } })], welt, mod).ereignisse; expect(kf[1].text).toBe('Musterstadt Gbf, KW 52: Planung abgegeben'); expect(T('plan', 'plan_kasten_freigegeben', { ref: W, details: { tag: W } })).toBe('Planung abgegeben: Baustelle steht nicht im Verlauf, KW 52')
    expect(T('ln', 'ln_eingereicht', { ref: `${W}|0|2` })).toBe('Leistungsnachweis eingereicht: Musterstadt Gbf, Mi 23.12.'); expect(T('notifications', 'notification_gesendet', { ref: 'x', details: { titel: 'Vorschuss abgelehnt', empfaenger: 'ma:ada' } })).toBe('Mitteilung gesendet: eine Meldung')
    const zug = sachenAus({ zugaenge: [{ id: 'u1', name: 'Ada Alt' }, { id: 'u2', name: 'a@b.test' }] }); expect(['u1', 'u2'].map((userId) => text(E('zugaenge', 'passwort_zurueckgesetzt', { ref: { userId } }), { sachen: zug }))).toEqual(['Passwort zurückgesetzt: Ada Alt', 'Passwort zurückgesetzt: wessen Zugang, steht nicht im Verlauf'])
    expect(verlaufForm([E('dateien', 'dokumentregister_saat'), E('system', 'client_fehler')], welt, mod).anzahl).toBe(0)
    expect(T('bestaetigung', 'schicht_abgelehnt', { ref: { weekTag: W, schichtKey: 'b0:t2:p1' }, details: { maId: 'ada' } })).toBe('Ada Alt hat abgesagt: Musterstadt Gbf, Mi 23.12.')
  })
  it('ein Magasin fehlt: Baustelle und Person kommen nie von der Nachbarzeile, die Zeile sagt es', () => {
    const l = verlaufForm([{ ts: '2026-12-22T08:00:00Z', domaene: 'kraftstoff', aktion: 'anfrage_eingereicht', akteur: 'Ada Alt', rolle: 'mitarbeiter', ref: 'a9', details: { mitarbeiter: 'ada', baustelle: 'Musterstadt Gbf' } }, { ts: '2026-12-22T09:00:00Z', domaene: 'kraftstoff', aktion: 'anfrage_angenommen', akteur: 'Max Muster', rolle: 'kraftstoff', ref: 'a9', details: {} }], welt, mod).ereignisse
    expect(l[1].text).toBe('Tankanfrage angenommen: Genaueres steht nicht im Verlauf'); expect(text({ ts: '2026-12-22T08:00:00Z', domaene: 'fuhrpark', aktion: 'fahrzeug_geaendert', akteur: 'Max Muster', ref: 'weg', details: {} })).toMatch(/: Genaueres steht nicht im Verlauf$/)
  })
  it('was ein Mensch liest und was nicht', () => { expect(['Handlampe', 'XX-UE 101', 'Bus 5'].every(istKlartext)).toBe(true); expect(['100 SI', 'code_x', 'krank', 'a@b.de', 'Krankmeldung Alt.pdf', '7f3e2a10-aaaa', '', null].some(istKlartext)).toBe(false) })
})
