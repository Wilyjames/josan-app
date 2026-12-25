// WILY LÖST (josan:loesung_knopf_1224, 24.12.2026) — « Ja, Schicht öffnen » : l'écran s'ouvre par la porte de l'app (elle juge le droit), puis la ligne nommée vient sous les yeux.
// Le geste qui cherche la ligne est celui de la Lage (zwillingNeu/kern/zeigen.js) ; il s'arrête dès que la personne touche la page. Rien n'est écrit.
import { zeigen } from "../zwillingNeu/kern/zeigen.js";
import { adresseBauen } from "../../lib/navigation/adresse.js";

/** @returns false : l'écran ne s'ouvre pas d'ici (l'appelant le dit) */
export function genauOeffnen({ ziel, worte = [] } = {}, gehZu, fenster = globalThis.window) {
  if (!ziel || typeof gehZu !== "function") return false;
  let schonDa = false; const von = fenster && fenster.location ? fenster.location.pathname : null;
  try { schonDa = !!von && von.split("/").slice(0, 2).join("/") === adresseBauen({ view: ziel.view }).split("/").slice(0, 2).join("/"); } catch { /* sans adresse : comme un autre écran */ }
  if (gehZu(ziel) === false) return false;
  // un Kasten, un Projekt, un nom de la table des Lohnsätze : la porte de l'app s'y pose elle-même
  if (worte.length && ziel.bi == null && !ziel.lnKey && !ziel.projektId && !ziel.name) zeigen(worte, { fenster, von: schonDa ? "-" : von });
  return true;
}
