// Script d'origine : ausfuhr/f/m4.js. Les buts à l'envers (ZIELERG), les points fragiles de la semaine (SCHWACH) et la crise réelle (KRISEECHT).
// Le script choisissait à la main une personne qui avait refusé deux Schichten et un véhicule sans TÜV. Ici une règle les trouve (../echteStoerungen.js) :
// tout ce qui est refusé ou sans TÜV sur une Schicht encore à venir de la semaine. Rien de tel : KRISEECHT = null, et c'est une réponse.
import { echteStoerungen } from '../echteStoerungen.js'
import { kernMerk } from '../kern/merk.js'
const FRIST = 15000, SCHEIBE = 12
const pause = () => new Promise((ok) => setTimeout(ok, 0))

export const teil = {
  name: 'wochenpruefung', braucht: ['EIN', 'OZ', 'ZIELE', 'KRI'], liefert: ['ZIELERG', 'SCHWACH', 'KRISEECHT'],
  tabellen: ['app_state#state:conf', 'app_state#state:conf2'],   // les réponses des personnes ; le plan et le Fuhrpark passent par EIN
  async rechne(K) {
    const { EIN, OZ, KRI } = K, merk = await kernMerk(K)
    const { W1_LESEN } = await import('../../../planspiel1215/host/innenW1Lesen1222.js')
    const antworten = await W1_LESEN.bestaetigungen({ weeks: EIN.stand && EIN.stand.weeks })   // null = nicht gelesen
    const ZIELERG = []; for (const ziel of (K.ZIELE && K.ZIELE.ziele) || []) { ZIELERG.push({ ziel, u: OZ.umkehrenFuer(EIN, ziel, { merk }) }); await pause() }
    const sl = OZ.schwachLauf(EIN, { merk }), t0 = Date.now(); let r = null, schritte = 0
    if (sl.lauf) { let t = Date.now(); r = sl.lauf.next(); while (!r.done && Date.now() - t0 < FRIST) { schritte++; if (Date.now() - t >= SCHEIBE) { await pause(); t = Date.now() } r = sl.lauf.next() } }
    const fertig = !!(r && r.done)
    // coupé au bout du temps : la valeur en route n'est pas un résultat
    const SCHWACH = { fertig, wert: fertig ? r.value : null, welt: sl.welt, grund: sl.grund || (r && !fertig ? 'Nicht zu Ende gerechnet.' : null), schritte }
    await pause()
    const { ereignisse, nichtGelesen } = echteStoerungen({ stand: EIN.stand, woche: OZ.wocheHolen(EIN, merk), antworten, heute: K.heute })
    let KRISEECHT = null
    if (ereignisse.length) { const k = KRI.kriseRechnen(EIN, ereignisse); KRISEECHT = nichtGelesen.length ? { ...k, nichtGelesen: [...new Set([...(k.nichtGelesen || []), ...nichtGelesen])] } : k }
    else if (nichtGelesen.length) { const satz = 'Störungen nicht gelesen: ' + nichtGelesen.join(', ') + '.'; KRISEECHT = { gelesen: false, grund: satz, schreibt: false, satz, alarm: null, lage: null, fristen: [], naechste: null, plaene: [], empfohlen: null, ohneHandeln: null, nichtGelesen, ergebnis: null } }
    return { ZIELERG, SCHWACH, KRISEECHT }
  },
}
