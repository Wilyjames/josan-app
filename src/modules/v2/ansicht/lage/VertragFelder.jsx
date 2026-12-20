// ============================================================
//  V2 · LAGE · VertragFelder.jsx (C3 n°70, lot 1, 20.12.2026) — concept 16.2 l. 1217 + 16.3 l. 1233 : ce que l'app sait
//  du besoin de chaque engagement (identité stable, volume ferme, période, validité, nature de la source), en une ligne
//  du volet « Experte » de la Lage. Clé concept:v2_vertrag_felder_1220 : AUS → {} et null (l'écran à l'octet).
//  Le résumé vient de `lageVertrag` (anschluss/vertragEcht.js), déjà passé au filtre des droits (lageTor → sicht.js).
//  Aucun nom, aucun identifiant, aucun montant ; jamais Projekte. Classes existantes seulement.
// ============================================================
import { tt } from "../../../../i18n.js";
import { vertragFelderAn } from "../../anschluss/vertragEcht.js";

/** À étaler dans la source réelle de la Lage : le résumé du contrat porté par `l` (AUS : rien). */
export function vertragFelderDazu(l) {
  if (!vertragFelderAn()) return {};
  return { bedarf16: l && l.vertrag && l.vertrag.bedarf ? l.vertrag.bedarf : null };
}

/** La ligne du volet Experte (AUS : null ; copie ou simulation : rien ; résumé absent : « nicht gelesen »). */
export function vertragFelderZeile(q) {
  if (!vertragFelderAn() || !q || q.kopie !== false) return null;
  const b = q.bedarf16;
  return <p className="v2e-leise" data-v2l-bedarf="">{b && b.text ? tt(b.text) : `${tt("Bedarfe 16.3")}: ${tt("nicht gelesen")}`}</p>;
}
