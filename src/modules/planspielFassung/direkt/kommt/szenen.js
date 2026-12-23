// K1 · joue les événements sans figer l'écran. Un événement rejoue la semaine jusqu'à neuf fois d'un seul bloc : ici, chaque calcul du moteur
// est fait seul, puis l'écran respire, puis l'événement reprend au début avec les résultats déjà faits. Même code, même résultat.
import { szeneVon } from './szene.js'
const pause = () => new Promise((r) => setTimeout(r, 0))
class Weiter { constructor(arg) { this.arg = arg } }

/** `spielen` = szenarioRechnen, `rechnen` = le moteur. S'il échoue, l'événement le dit et ne cache pas les autres. */
export async function eineSzene(id, titel, EIN, { spielen, rechnen, signal = null }) {
  const fertig = []
  for (;;) {
    if (signal && signal.aborted) throw signal.reason || new Error('abgebrochen')
    let n = 0
    const rechner = (...arg) => { if (n < fertig.length) return fertig[n++]; throw new Weiter(arg) }
    try { return szeneVon(spielen(id, EIN, { rechner })) } catch (e) {
      const aus = () => szeneVon({ id, titel, gelesen: false, grund: 'Nicht gelesen: Der Rechner kam hier nicht zu Ende.', schritte: [] })
      if (!(e instanceof Weiter)) return aus()
      try { fertig.push(rechnen(...e.arg)) } catch { return aus() }
    }
    await pause()
  }
}
/** liste : [id, titel][] → les événements, dans l'ordre. */
export async function szenenSpielen(liste, EIN, mittel) {
  const aus = []; for (const [id, titel] of liste) { aus.push(await eineSzene(id, titel, EIN, mittel)); await pause() } return aus
}
