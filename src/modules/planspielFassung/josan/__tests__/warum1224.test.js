// P1 · 24.12.2026 — « Warum steht das hier? » : la vraie raison de chaque sorte, et le geste qui la règle. Noms inventés.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
const KARTE = { 'josan:zwilling_eins_1223': 'an' }
vi.mock('../../../../data/backendFlag.js', async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === 'an' }))
schalterLeserSetzen(() => KARTE)
const { warumFrage } = await import('../warumFrage1224.js')
const { warumVon, grundVon, wegWenn, HOECHSTENS } = await import('../warum1224.js')
const { zwillingFragt } = await import('../kopf.js')
const { karte, ohneMedizin } = await import('../liegt.js')
const { WORTE } = await import('../../../zwillingNeu/kern/worte.js')
const { ZWILLING_GESCHUETZT } = await import('../../../../lib/entscheidungen.js')
const { istLohn } = await import('../../direkt/profile/zaehlen.js')
const { BUERO_PROFILE } = await import('../../../../lib/assistent/wissen/szenario.js')
beforeEach(() => schalterLeserSetzen(() => KARTE))

/** Le compte annoncé à COORD : avec « Ja », une date ou un texte à finir, la question à un autre métier ; le reste ouvre l'écran où une personne décide. */
const ZAHL = { alle: 85, ja: 48, ergaenzen: 19, fragt: 18 }, OEFFNET = [], OEFFNET_P1 = ['tausch_offen', 'abwesenheit_offen', 'ln_freigabe_ohne_empfaenger', 'ln_unterschrift_fehlt', 'ln_ruecklauf_zu_pruefen', 'ln_zuordnung_abweichung', 'ln_korrektur_angefordert', 'kontrolle_offen', 'dokument_auffaelligkeit', 'bg_anzeige_frist', 'nk_wirksamkeit_offen', 'kette_schritt_wartet', 'traeger_ohne_recht', 'ln_pruefscore', 'statistik_massnahme', 'unterkunft_leerstand', 'lohn_ist_abweichung', 'lohn_abrechnung_ungesehen', 'lohn_pruefung', 'arbeitsunfall', 'auftrag_offen', 'anforderung_ueberfaellig_verfuegbarkeit', 'anforderung_ueberfaellig_anschlaege', 'anforderung_ueberfaellig_checkliste', 'ablauf']
const JETZT = Date.parse('2026-12-24T08:00:00Z')
/** Les sortes que le Planspiel calcule sans ligne dans WORTE. */
const NUR_PLANSPIEL = ['posten', 'niemand', 'abgesagt', 'absage_gemeldet', 'abwesend', 'fahrzeug'], SORTEN = [...Object.keys(WORTE), ...NUR_PLANSPIEL, 'aufgabe', 'ablauf']
const e = (regel, mehr = {}) => ({ id: `${regel}:1`, regel, was: (WORTE[regel] || {}).was || `Sache ${regel}`, wo: 'Hanau', wann: 'Mo. 28.12.', person: 'Max Muster', tag: '2026-12-28', bis: null, folge: (WORTE[regel] || {}).folge, warum: `Grund-${regel}`, quelle: 'Lage', anzahl: 1, meins: true, dran: null, ziel: { view: 'plan', pfad: 'plan' }, geste: 'Öffnen', lage: null, fall: null, ...mehr })
const liste = (...l) => ({ eintraege: l, karten: l, vorn: l.slice(0, 6), danach: [], nichtGelesen: [], laedt: [], gruppen: [], vertagt: [], andere: [], zahlen: { offen: l.length } })
const antwort = (l, satz = 'Warum steht das hier?', profil = 'einsatzleiter', zuletzt = null) => warumVon(warumFrage(satz, zuletzt), profil, { jetzt: () => JETZT })(l)
const text = (f) => JSON.stringify(f)

describe('la question', () => {
  it('se reconnaît, et une autre question reste chez Josan', () => {
    for (const q of ['Warum steht das hier?', 'Wieso steht das noch hier?', 'Warum sehe ich das?', 'Warum steht das in meiner Liste?', 'Warum ist das noch da?', 'Warum stehen diese Sachen hier?', 'Wie bekomme ich das weg?']) expect(warumFrage(q), q).toEqual({ wovon: null, karten: [] })
    expect(warumFrage('Warum steht die Rechnung für Hanau hier?').wovon).toEqual(['rechnung', 'hanau'])
    for (const q of ['Warum?', 'Warum ist Max Muster nicht da?', 'Warum ist die Rechnung überfällig?', 'Warum so viele?', 'Was liegt bei mir?', 'Wer ist hier?', 'Warum steht Max nicht hier?']) expect(warumFrage(q), q).toBeNull()
  })
  it('« Warum? » tout seul : seulement juste après la liste', () => {
    const f = { saetze: [{ text: 'x', kopf: true }, { text: '', block: 'zwilling_liegt', karte: karte(e('beleg_fehlt')) }] }
    expect(warumFrage('Warum?', f).karten).toHaveLength(1); expect(warumFrage('Warum?', { saetze: [{ text: 'x' }] })).toBeNull()
  })
  it('la porte : chaque profil du bureau ; un Mitarbeiter et la clé éteinte : la réponse d’hier', () => {
    for (const drole of BUERO_PROFILE) expect(zwillingFragt('Warum steht das hier?', { drole }).q.art, drole).toBe('warum')
    expect(zwillingFragt('Warum steht das hier?', { drole: 'mitarbeiter' })).toBeNull()
    KARTE['josan:zwilling_eins_1223'] = 'aus'; expect(zwillingFragt('Warum steht das hier?', { drole: 'einsatzleiter' })).toBeNull(); KARTE['josan:zwilling_eins_1223'] = 'an'
  })
})

describe('la raison', () => {
  it('chaque sorte : la raison du fait, et quand elle part ; la paie et l’absence se taisent', () => {
    for (const r of SORTEN) {
      const g = grundVon(e(r), 'chefin', JETZT).join(' ')
      if (ZWILLING_GESCHUETZT.includes(r) || istLohn(r)) { expect(g, r).toContain('geschützter Bereich'); expect(g, r).not.toContain('Grund-'); continue }
      expect(g, r).toContain(`Grund-${r}`); expect(wegWenn(r), r).toMatch(/^Weg, wenn /); expect(wegWenn(r), r).not.toMatch(/Speicher|Durchlauf|Sakra|Quelle|Zeitbefund/)
    }
  })
  it('sans raison au fait : celle de la règle ; sans règle : dit, jamais inventée', () => {
    expect(grundVon(e('rechnung_fehlt', { warum: null }), 'lnb', JETZT)[0]).toContain('weder Rechnungs-Nr.'); expect(grundVon(e('panne', { warum: null }), 'fuhrpark', JETZT)[0]).toBe('Der genaue Grund ist nicht eingetragen.')
  })
  it('« das » = ce que Josan vient de montrer ; une sorte une seule fois ; au plus trois', () => {
    const a = e('beleg_fehlt'), b = e('rechnung_fehlt', { wo: 'Fulda' }), l = liste(e('schicht_problem'), a, b, e('beleg_fehlt', { id: 'x2', wo: 'Kassel' }), e('ausfall'), e('lv_alarm'))
    const eben = antwort(l, 'Warum steht das hier?', 'chefin', { saetze: [{ text: '', block: 'zwilling_thema', karte: karte(b) }] }); expect(text(eben)).toContain('Grund-rechnung_fehlt'); expect(text(eben)).not.toContain('Grund-beleg_fehlt')
    const alle = antwort(l, 'Warum steht das hier?', 'chefin'); expect(alle.saetze.filter((x) => x.karte)).toHaveLength(HOECHSTENS); expect(text(alle)).toContain('Davon stehen noch 1 in deiner Lage'); expect(alle.saetze[0].text).toContain('die ersten')
    const eine = antwort(l, 'Warum steht die Rechnung für Fulda hier?', 'chefin'); expect(eine.saetze.filter((x) => x.karte)).toHaveLength(1); expect(text(eine)).toContain('Grund-rechnung_fehlt')
    expect(antwort(l, 'Warum steht der Hubschrauber hier?').leer).toBe(true); expect(antwort(liste()).leer).toBe(true)
  })
  it('un nom médical ne sort pas par la raison', () => {
    const N = 'Bahnarzt-Untersuchung', l = liste(e('nachweis_laeuft_ab', { was: `Abgelaufen: ${N}`, warum: `${N} fehlt`, dokument: N, kurz: N, lage: { warum: N } }))
    for (const p of BUERO_PROFILE) expect([p, text(warumVon(warumFrage('Warum steht das hier?'), p, { jetzt: () => JETZT })(ohneMedizin(l, p))).includes(N)]).toEqual([p, ['master', 'chefin', 'verwaltung'].includes(p)])
  })
})

describe('le geste', () => {
  it('l’ordre est une touche ; ce que seule la personne sait attend dans le champ', () => {
    const f = antwort(liste(e('schicht_unbestaetigt'))); expect(f.vorschlaege).toEqual([{ art: 'auftrag', text: 'Erinnern', frage: 'Erinnere Max Muster an die Bestätigung der Schicht am 28.12.2026.' }])
    const p = antwort(liste(e('panne', { was: 'Panne XX-A 12' })), 'Warum steht das hier?', 'fuhrpark'); expect(p.vorschlaege[0]).toMatchObject({ ergaenzen: 'Lege einen Werkstatt-Termin für XX-A 12 an am ' }); expect(p.vorschlaege[0].frage).toBeUndefined()
    expect(antwort(liste(e('lohn_pruefung')), 'Warum steht das hier?', 'chefin').vorschlaege[0]).toMatchObject({ text: 'Abschluss simulieren' }); expect(antwort(liste(e('lohn_pruefung')), 'Warum steht das hier?', 'fuhrpark').vorschlaege).toBeUndefined()   // S2 24.12 : qui a le droit du Lohn calcule ; les autres n'ont rien
  })
  it('le compte des sortes : une sorte ne perd pas son geste en silence', () => {
    const spalte = { ja: [], ergaenzen: [], fragt: [], oeffnet: [] }
    for (const r of SORTEN) {
      const x = ['aufgabe_ueberfaellig', 'aufgabe_blockiert', 'aufgabe'].includes(r) ? { was: 'Vertrag prüfen', wo: 'Vertrag prüfen', woArt: 'objekt', person: null } : ['panne', 'fahrzeug_tuev_laeuft_ab'].includes(r) ? { wo: 'XX-A 12', person: null } : r === 'frist_droht' ? { vor: 'beleg_fehlt:1' } : r === 'tausch_offen' ? { person: null, wo: null } : { dokument: 'Personalausweis' }
      const las = BUERO_PROFILE.flatMap((p) => antwort(liste(e(r, x)), 'Warum steht das hier?', p).vorschlaege || []), tut = las.filter((a) => !/^Frag /.test(a.frage || ''))
      spalte[tut.some((a) => a.frage) ? 'ja' : tut.length ? 'ergaenzen' : las.length ? 'fragt' : 'oeffnet'].push(r)
    }
    expect(SORTEN).toHaveLength(ZAHL.alle); expect([spalte.ja.length, spalte.ergaenzen.length, spalte.fragt.length]).toEqual([ZAHL.ja, ZAHL.ergaenzen, ZAHL.fragt])
    expect(spalte.oeffnet).toEqual(OEFFNET); expect(OEFFNET_P1).toHaveLength(25)   // S2 24.12 : les 25 sortes de P1 qui n'ouvraient que l'écran ont maintenant un geste ou une question
  })
})
