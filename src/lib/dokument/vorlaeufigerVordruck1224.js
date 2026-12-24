// 24.12.2026 — UN LN NÉ SUR LE VORDRUCK PAR DÉFAUT (FWD, « LNW-Typ des Kunden bestätigen ») : quand le bon Vordruck est connu (fiche du Kunde ou projet
// « Infrago Büro »), c'est CE LN qui le prend. La chaîne se cherchait par le Vordruck : un deuxième LN naissait à côté, avec un deuxième numéro.
import { LNW_VORLAGEN } from "../lnwVordruck.js";
/** Provisoire : un LNW d'un autre Vordruck, son LNW-Typ encore demandé, ni signé, ni libéré, ni parti. */
export const vorlaeufigerVordruck = (d, vorlage) => !!d && LNW_VORLAGEN.includes(vorlage) && LNW_VORLAGEN.includes(d.vorlage) && d.vorlage !== vorlage
  && (d.zustand === "Entwurf" || d.zustand === "zu ergänzen") && !(d.unterschriften || []).length && !(d.entscheidungen || []).some((e) => e && e.art === "freigabe")
  && (d.zuErgaenzen || []).some((z) => z && z.feld === "lnwTyp");
/** Les documents de la même chaîne : ceux du Vordruck demandé ; aucun : le provisoire. `passt` : le filtre d'aujourd'hui, sans le Vordruck. */
export function ketteMitVordruck(liste, vorlage, passt) {
  const l = liste.filter((d) => (d.vorlage === vorlage || vorlaeufigerVordruck(d, vorlage)) && passt(d)), genau = l.filter((d) => d.vorlage === vorlage);
  return genau.length ? genau : l;
}
