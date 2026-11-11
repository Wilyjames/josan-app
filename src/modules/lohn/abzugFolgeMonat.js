// ============================================================
//  P053-1, partie écran (11.11.2026) — UNE RETENUE PROPOSÉE AVANT LA CLÔTURE
//  GARDE UNE SORTIE.
//
//  Mesuré au navigateur (parcours 053) : retenue proposée le 30.10 sur
//  2026-10, octobre clôturé le 03.11 → « Abzug bestätigen » finissait sur
//  « Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen ». La
//  ligne restait « Wartet auf Entscheidung » pour toujours ; seule issue :
//  défaire une clôture de paie.
//
//  La maison a déjà tranché deux cas voisins : S52 (la PROPOSITION sur un
//  mois clos nomme le mois suivant) et la décision du 10.11 (tank M4 : sur
//  un mois libéré, la retenue est reportée au mois suivant). Ici, par
//  analogie : sur CE refus, l'écran DEMANDE « Abzug auf <Folgemonat>
//  buchen? » et, sur un oui, rappelle la porte avec `monat: folge`.
//
//  Ce qui ne change pas : le verrou (`monatsTor`, kraftstoff) — rien n'est
//  écrit dans le mois clos ; le montant (celui de la proposition, plafonné à
//  la dette par la porte) ; aucun calcul de paie. Rien ne part sans le
//  second oui. Le mois lu est celui que la PORTE nomme dans son refus (elle
//  peut avoir déjà reporté le mois visé), jamais une supposition de l'écran.
// ============================================================
import { folgeMonat } from "../kraftstoff/repository.js";

/** Le refus « Monat JJJJ-MM ist abgeschlossen … » → `{ zu, folge }` ; tout autre message → null. */
export function auswegAusMonatsRefus(message) {
  const m = /Monat (\d{4}-\d{2}) ist abgeschlossen/.exec(String(message == null ? "" : message));
  if (!m) return null;
  const folge = folgeMonat(m[1]);
  return folge ? { zu: m[1], folge } : null;
}

/** Confirme la retenue `l` ; si le mois est clos, demande (`fragen({ zu, folge })` → booléen) puis la porte
 *  sur le mois suivant. Rend le résultat de la porte (+ `geschlossenVon` quand il y a eu report), ou `null`
 *  si la personne dit non. Tout autre refus — et un second mois clos — remonte tel quel. */
export async function abzugBestaetigenMitAusweg({ l, bestaetigen, fragen }) {
  try { return await bestaetigen({ id: l.id }); }
  catch (e) {
    const a = auswegAusMonatsRefus(e && e.message);
    if (!a) throw e;
    if (!(await fragen(a))) return null;
    const r = await bestaetigen({ id: l.id, monat: a.folge });
    return { ...r, geschlossenVon: a.zu };
  }
}
