// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-M4) — LA MASQUE DU PERMIS SUIT LE
//  DROIT QUE LE SERVEUR JUGE. Le serveur pose le permis sous
//  `sonder.fuehrerschein_pflegen` (20261028010000) ; l'écran ne regardait que
//  `schreiben.fuhrpark`, que la GF porte — elle remplissait un formulaire
//  ouvert pour lire au bout « Keine Berechtigung ». Sans le droit, la base des
//  permis se LIT. Sans rôle nommé, rien ne change (le doute ne refuse jamais).
// ============================================================
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

/** Le standard du catalogue (rechteKatalog.js) — le banc W4 compare les deux. */
export const FUEHRERSCHEIN_PFLEGEN_STANDARD = ["master", "fuhrpark"];

export const darfFuehrerscheinPflegen = (drole) =>
  rechtOderStandard("sonder.fuehrerschein_pflegen", drole, FUEHRERSCHEIN_PFLEGEN_STANDARD);

/** Le refus du magasin pour un rôle NOMMÉ sans le droit, ou null. */
export function fuehrerscheinRechtFehler(rolle) {
  const r = rolle == null ? "" : String(rolle).trim();
  if (!r || darfFuehrerscheinPflegen(r)) return null;
  return "Kein Recht „Führerscheine pflegen“ — die Führerscheine sind nur lesbar";
}
