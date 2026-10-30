// 30.10.2026 · K3-REPARATUR (Audit 09-K4) — un montant hors de l'ordinaire
// (> KFZ_BETRAG_RUECKFRAGE) demande confirmation AVANT d'enregistrer ; il ne
// se refuse pas. Posé sur le bouton, pas dans `speichern` (le banc K4-PLUS
// rejoue ce corps-là tel quel).
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { euro } from "../../../lib/format.js";
import { kfzBetragRueckfrage } from "../plausibel.js";

export async function mitBetragRueckfrage(betrag, speichern) {
  if (kfzBetragRueckfrage(betrag)
    && !await frage({ titel: tt("Ungewöhnlich hoher Betrag"), text: euro(betrag), okLabel: tt("Trotzdem speichern") })) return;
  return speichern();
}
