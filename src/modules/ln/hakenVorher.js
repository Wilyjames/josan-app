// ============================================================
//  REV-LN 1111 · P062 (TRANCHÉ selon la recommandation, délégation de
//  le propriétaire du 10.11) — UNE REPRISE N'ENLÈVE QUE CE QUE L'ACCEPTATION A POSÉ.
//
//  Mesuré (parcours 062) : un jour « Mo ✓ » (croix du plan posée AVANT tout
//  dépôt : Excel, WhatsApp, classeur) reçoit un dépôt, l'LN-Management
//  l'accepte puis « Entscheidung zurücknehmen » : le jour passait à
//  « Mo LN? » — la reprise effaçait une croix qu'elle n'avait pas posée.
//
//  L'acceptation note les jours qui portaient DÉJÀ la croix (`hakenVorher`,
//  dans le rec, rien d'autre n'est écrit) ; la reprise et le refus d'après
//  les laissent. Un rec sans `hakenVorher` (accepté avant ce jour) garde le
//  comportement d'avant. Aucune donnée supprimée ; rien n'est caché.
// ============================================================
import { isX } from "../../lib/format.js";   // la même lecture de la croix que le reste de la maison

/** Les jours (0..6) du Kasten `bi` dont la case LN du plan porte la croix. */
export function planHakenTage(week, bi) {
  const b = week && week.blocks && week.blocks[bi];
  if (!b) return [];
  const out = [];
  for (let d = 0; d < 7; d++) if (isX(((b.days && b.days[d]) || {}).ln)) out.push(d);
  return out;
}

/** Les jours à décocher, moins ceux que l'acceptation avait trouvés cochés. */
export function ohneHakenVorher(tage, rec) {
  const vorher = rec && Array.isArray(rec.hakenVorher) ? rec.hakenVorher : null;
  if (!vorher) return tage;
  return (tage || []).filter((d) => !vorher.includes(d));
}
