// LOHN : der Lohn-Monat als Kette für das Haus Lohn (Auftrag des Chefs, 23.12.2026, 22:38). Gelesen und gerechnet wird in modules/lohn/kette1223 (Z4), derselben Rechnung wie der Bildschirm Lohn-Monat.
// Recht: genau das des Bildschirms (darfLohnKette) ; Beträge je Person nur, wer sie dort schon liest (jePerson, lesen.js). Ohne Recht oder mit ausgeschaltetem Schalter: null, und nichts wird gelesen.
// Der ganze Plan und zwei Monate Rechnung: Das zeigt der erste Bildschirm nicht, also läuft es daneben (`danach`, lauf.js). Nichts davon wird abgelegt (host/letzte.js#ohneLohn).
import { magasin } from '../schluessel.js'
import { lohnKetteAn } from '../../../zwillingNeu/ablaeufe/lohnSchalter.js'
import { darfLohnKette } from '../../../../lib/lohnRecht1223.js'
const KEYS = ['app:stammdaten', 'plan:index', 'plan:week:*', ...['lohnsaetze', 'lohnkonfig', 'ist', 'antraege', 'conf', 'conf2', 'anwesen', 'durchfuehrung', 'zeitbefunde', 'azkeinstellungen', 'nachweis', 'azkkorrektur', 'monatsabschluss', 'lohnsonderfall', 'verwaltung', 'sonstige_antraege', 'fuelreq', 'fuhrpark', 'lohnabzug_fuhrpark', 'lohnexporte', 'lohnfreigabe', 'lohnklaerung', 'ln', 'lohn', 'lohnkonditionen'].map((k) => 'state:' + k)]
const wer = (K) => K.wer ?? K.profil
export const darf = (K) => lohnKetteAn() && darfLohnKette(wer(K))
let laeuft = null   // höchstens eine Lesung zur selben Zeit, je Person und je Durchgang
function lesen(K) {
  if (laeuft && laeuft.K === K) return laeuft.p
  const p = (async () => {
    const [{ lohnKetteLesen }, { lohnKette }] = await Promise.all([import('../../../lohn/kette1223/lesen.js'), import('../../../lohn/kette1223/kette.js')])
    const D = await lohnKetteLesen({ profil: wer(K), heute: K.heute, jetztMs: K.jetzt }); if (!D.darf) return null
    return { kette: lohnKette(D, { monat: D.monat, heute: K.heute, profil: wer(K) }), am: K.jetzt }
  })().catch((e) => { console.warn('[planspiel-fassung] Lohn-Monat:', String((e && e.message) || e).slice(0, 160)); return { ng: 'nicht gelesen' } })
  laeuft = { K, p }; return p
}
export const teil = {
  name: 'lohn', braucht: [], liefert: ['LOHN'], tabellen: [...magasin(KEYS), 'uhr'], kopieSelbst: KEYS,   // eine gefallene Quelle heißt im Schritt „nicht gelesen“ (kette.js), nie fertig
  danach: (K) => (darf(K) ? lesen(K) : null),
  async rechne(K) { return { LOHN: darf(K) ? await lesen(K) : null } },
}
