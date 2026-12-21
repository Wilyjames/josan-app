// ============================================================
//  V2 · C2-EQUIPE (lot 3, compte 2) — LA PORTE de la preuve d'équipe (concept 7.6). Clé `concept:v2_equipe_1219`
//  (AUS) : éteinte, l'entrée rend `null` et rien n'est calculé. Fichier voisin : `index.js` (personal, aktiviert)
//  n'est pas touché ; personne n'importe ce fichier dans l'app : clé AUS = l'app identique, à l'octet.
// ============================================================
import { v2EquipeAn, V2_EQUIPE_SCHALTER } from "./equipeSchalter.js";
import { teamNachweis } from "./teamNachweis.js";
import { vertragPrioritaetAn } from "../modell/schalter.js"; import { postenNachPrioritaet } from "../modell/auftrag.js";   // LOT 21 (concept:v2_vertrag_prioritaet_1220 ; AUS : rien)
import { repliAn } from "../repli/schalter.js"; import { teamOhneQuelle } from "../repli/texte.js";

export { V2_EQUIPE_SCHALTER };
const teamPruefen0 = (...a) => (v2EquipeAn() ? (repliAn() ? teamOhneQuelle(teamNachweis(...a), a[0]) : teamNachweis(...a)) : null);   // I164 §7.7 (fix:v2_constats_repli_1219 ; AUS : la sortie d'hier)

// LOT 21 (compte 3, 20.12.2026) · concept 7.6 — la priorité contractuelle par poste (concept:v2_vertrag_prioritaet_1220, AUS).
// AUS : la sortie d'hier, le même objet. AN : + `prioritaet` (modell/auftrag.js postenNachPrioritaet) sur les seuls chantiers
// que le lecteur a le droit de voir (`erlaubteBaustellen`) ; `eingabe.auftraege` absent → chaque poste « nicht hinterlegt ».
export const teamPruefen = (...a) => {
  const r = teamPruefen0(...a);
  if (!r || !vertragPrioritaetAn()) return r;
  const e = a[0] || {}, erlaubt = a[1] && Array.isArray(a[1].erlaubteBaustellen) ? new Set(a[1].erlaubteBaustellen) : null;
  const bedarfe = (Array.isArray(e.bedarfe) ? e.bedarfe : []).filter((b) => !erlaubt || (b && erlaubt.has(b.baustelle)));
  return { ...r, prioritaet: postenNachPrioritaet(bedarfe, e.auftraege) };
};
