// ============================================================
//  M1.ba-02 · BA07-F6 (12.11.2026) — LA SOURCE MUETTE SE NOMME COMME SON MENU.
//  Le bandeau « Unvollständig gezählt » listait les clés d'écran (`ziel`,
//  p. ex. « dokumente »). Il les nomme désormais par le libellé de leur menu,
//  pris à la seule source des libellés de vue (`ANSICHT_LABEL`), et traduit.
//  Une clé sans libellé garde au moins sa majuscule. Pure, sans réseau.
// ============================================================
import { ANSICHT_LABEL } from "../../lib/rechteKatalog.js";
import { tt } from "../../i18n.js";

export function quelleLabel(k) {
  const s = String(k || "");
  const l = ANSICHT_LABEL[s];
  return tt((l && l[0]) || (s.charAt(0).toUpperCase() + s.slice(1)));
}

/** « Unvollständig gezählt — mindestens eine Quelle schweigt: A, B » ; vide sans source. */
export function quellenSchweigenText(quellen) {
  const l = (quellen || []).map(quelleLabel).filter(Boolean);
  return l.length ? `${tt("Unvollständig gezählt — mindestens eine Quelle schweigt:")} ${l.join(", ")}` : "";
}
