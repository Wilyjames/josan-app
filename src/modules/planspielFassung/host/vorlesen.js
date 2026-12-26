// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LA LECTURE GARDÉE NE VIEILLIT PLUS (C2-PLAN-BILD, 23.12.2026). La ville s'ouvrait avec une lecture d'il y a une heure et plus, puis lisait.
//  « Mein Zwilling » est ouvert, l'app est au repos, et la lecture gardée a plus de ALT_MS : le moteur lit maintenant, une fois par visite, dans son Worker. Personne n'ouvre :
//  il s'arrête tout seul après HALTE_MS (halten.js). Quelqu'un ouvre : la ville montre cette lecture-là, ou continue la lecture en route. N'écrit rien.
// ============================================================
import { listeDa, nurEiner } from '../../../lib/einRechner.js'
import { PORTEN } from './porten.js'

export const ALT_MS = 300000
/** @param gelesen l'heure de la lecture gardée (ms) ou null ; rend true si le moteur est parti. */
export async function vorlesen({ profil, gelesen, porten = PORTEN, jetzt = Date.now() }) {
  if (gelesen && jetzt - gelesen < ALT_MS) return false
  const konto = porten.wer(); if (!konto || !porten.halten || porten.wartet() || (nurEiner() && listeDa())) return false   // au téléphone la liste calcule déjà : un seul à la fois
  const M = porten.halten({ schluessel: `${konto}|${profil}`, antrieb: (o) => porten.antrieb(o, profil), horcher: porten.horcher, still: true }), nichts = () => {}
  const A = M.antrieb({ gib: nichts, gibAusfall: nichts, gibDran: nichts, gibWege: nichts, arbeitet: nichts, fortschritt: nichts })
  // d'abord l'écoute, sinon une sonnette d'ici l'ouverture serait perdue ; puis plus personne ne regarde : le passage va jusqu'au bout, son résultat attend
  A.wecken().catch(nichts); try { M.horcher({ tabellen: await A.tabellen(), wecken: (s) => A.wecken(s), zustand: nichts }).stop() } finally { A.stop() }
  return true
}
