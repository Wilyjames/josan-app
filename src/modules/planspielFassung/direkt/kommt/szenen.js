// K1 · joue un événement sans figer l'écran. Un événement rejoue la semaine jusqu'à neuf fois d'un seul bloc : ici, chaque calcul du moteur
// est fait seul, puis l'écran respire, puis l'événement reprend au début avec les résultats déjà faits. Même code, même résultat.
const pause = () => new Promise((r) => setTimeout(r, 0))
class Weiter { constructor(arg) { this.arg = arg } }

/** `spielen` = szenarioRechnen, `rechnen` = le moteur → le résultat de szenarioRechnen. S'il échoue, l'événement le dit et ne cache pas les autres. */
export async function szeneRoh(id, titel, EIN, { spielen, rechnen, signal = null }) {
  const fertig = [], aus = (e) => ({ id, titel, schreibt: false, gelesen: false, grund: 'Nicht gerechnet: ' + String((e && e.message) || e).slice(0, 120), schritte: [] })
  for (;;) {
    await pause(); if (signal && signal.aborted) throw signal.reason || new Error('abgebrochen')
    let n = 0
    const rechner = (...arg) => { if (n < fertig.length) return fertig[n++]; throw new Weiter(arg) }
    try { return spielen(id, EIN, { rechner }) } catch (e) {
      if (!(e instanceof Weiter)) return aus(e)
      try { fertig.push(rechnen(...e.arg)) } catch (f) { return aus(f) }
    }
  }
}
