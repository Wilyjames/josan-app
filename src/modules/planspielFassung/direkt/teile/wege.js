// K5, ligne 35 : was sich seit der letzten GUTEN Lesung wirklich geändert hat, als Weg durch die Stadt (../wege.js). Keine eigene Lesung: alles steht in RESS.
// Ist eine der Lesungen dahinter gefallen, gibt die App den letzten Stand oder eine leere Liste zurück. Dann: kein Weg, und der gute Stand bleibt der Vergleich.
import { abdruck, wege } from '../wege.js'
import { RESSOURCEN_TABELLEN } from '../ressourcen.js'
export const SCHLUESSEL = Object.freeze([...RESSOURCEN_TABELLEN.map((t) => t.replace(/^app_state#/, '')), 'app:stammdaten', 'plan:*'])
export const teil = {
  name: 'wege', eilig: true, braucht: ['RESS'], liefert: ['WEGE'], tabellen: [],
  // eine Lesung ist gefallen: er wird von selbst noch einmal gefragt (dauerlauf.js). RESS kann danach gleich sein ; ohne das bliebe „nicht gelesen“ stehen
  nochmal: (r) => r.WEGE.gefallen === true,
  async rechne(K) {
    const { leseFehlerFuer } = await import('../../../../lib/leseFehler.js'), davor = K.werte.get('WEGE') || (K.letzte && (K.letzte.get('WEGE') || {}).wert) || null
    const jetzt = abdruck(K.RESS, { heute: K.heute, montag: K.montag }), gefallen = !!leseFehlerFuer(SCHLUESSEL), fehlt = !jetzt.schichten || Object.values(jetzt.dinge).some((d) => !d) || gefallen, um = new Date(K.jetzt).toISOString()
    if (fehlt) return { WEGE: { um, l: [], basis: davor && davor.basis ? davor.basis : null, nichtGelesen: true, ...(gefallen ? { gefallen } : {}) } }
    return { WEGE: { um, l: wege(davor && davor.basis, jetzt), basis: jetzt, nichtGelesen: false } }
  },
}
/** Für die Seite: `WEG.nimm(…)` in seite/weg.js. null: nichts zu zeigen, nichts schicken. */
export const wegeSeite = (WEGE) => (WEGE && !WEGE.nichtGelesen && WEGE.l.length ? { um: WEGE.um, l: WEGE.l } : null)
