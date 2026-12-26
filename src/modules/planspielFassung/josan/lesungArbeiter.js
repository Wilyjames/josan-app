// JOSAN UND ZWILLING, EIN KOPF · DIE LESUNG IM WORKER (Z2, 26.12.2026). motor.worker.js lädt diese Datei bei `nur: 'josan'` : dieselbe geliehene Sitzung, derselbe Leser, der nie schreibt,
//  dieselben Schlüssel und Rechte wie die Liste des Zwillings (zwillingNeu/kern/rechner.js#einrichten). Ein Auftrag, ein Durchgang, eine Antwort.
import { stadtLesen } from './lesung.js'
import { stillZeugnisNehmen } from '../../../lib/frische.js'

/** Was Wily hier rechnen lässt : `was` → (E, profil, mit) => Ergebnis. `zeitraum` : Umsatz, Kosten und Gewinn von Wochen oder Monaten, dieselbe Funktion wie auf der Seite. */
const ARBEIT = {
  stadt: (E, profil) => stadtLesen(E.kontext(null, true), profil),
  zeitraum: async (_E, _profil, mit) => (await import('../../statistik/zeitraumLesen1224.js')).zeitraeumeLesen(mit),
}

export async function motorStarten(o, { richten = null, arbeit = ARBEIT } = {}) {
  const E = (richten || (await import('../../zwillingNeu/kern/rechner.js')).einrichten)(o)
  return {
    async nachricht(d) {
      if (d.art === 'karte') return E.karte(d.karte); if (d.art === 'still') return stillZeugnisNehmen(d.zeugnis); if (d.art === 'geliehen') return E.leihe(d.geliehen)
      if (d.art !== 'lies') return undefined
      try { await E.da(); E.schicken({ art: 'gruppe_josan', nr: d.nr, da: true, b: await arbeit[d.was](E, o.profil, d.mit) }) } catch (e) { E.schicken({ art: 'gruppe_josan', nr: d.nr, fehler: String((e && e.message) || e).slice(0, 300) }) }
    },
  }
}
