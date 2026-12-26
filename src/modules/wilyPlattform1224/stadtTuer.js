// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA PORTE VERS LA VILLE. L'onglet « Stadt », « Ganze Stadt », une épingle :
//  aucun contenu ici, on ouvre la pilule « Digitaler Zwilling » de l'app, par les chemins qui existent.
//   · sans but : le geste de la pilule elle-même (lib/zwillingModul1224.js#modulGlieder — le côté « Stadt », puis la porte de l'hôte) ;
//   · avec un but ({ fall } | { haus, raum? } | { ausfall }) : `stadtOeffnen` de Wily (planspielFassung/josan/oeffnen.js), pour qui
//     a ce geste aujourd'hui (`stadtZeigen`, jamais plus large) ; sinon la ville s'ouvre sans but.
//  Aucun droit n'est jugé ici : la porte de l'hôte (`go`) refuse comme pour le menu, et le refus se rend (false).
// ============================================================
import { zwillingModulAn, STADT, UEBERBLICK, teilSetzen } from "../../lib/zwillingModul1224.js";
import { stadtZeigen, stadtOeffnen } from "../planspielFassung/josan/oeffnen.js";
import { stadtFuer } from "../planspielFassung/josan/dossierMitgeben.js";   // mit Dossier : wer die Stadt durch ihren eigenen Eingang sieht

/** Ouvre la ville. `ctx` : le contrat de la plateforme (kontext, tueren). Rend false si rien ne s'est ouvert. */
export function stadtTuer(ctx, ziel = null) {
  const drole = ctx && ctx.kontext ? ctx.kontext.drole : null;
  const gehZu = ctx && ctx.tueren && typeof ctx.tueren.gehZu === "function" ? ctx.tueren.gehZu : null;
  try { if (ziel && (ziel.dossier ? stadtFuer : stadtZeigen)(drole) && stadtOeffnen(ziel)) return true; } catch { /* le but n'a pas pu être déposé : la ville s'ouvre sans lui */ }
  if (!gehZu) return false;
  const modul = zwillingModulAn();
  if (!modul && ziel === null && stadtZeigen(drole) && stadtOeffnen(null)) return true;   // 25.12 : ohne die Zeile mit den drei Reitern öffnete `go` nur « Mein Überblick », nicht die Stadt
  if (modul) teilSetzen(STADT);
  const offen = gehZu({ view: "mein_zwilling" }) !== false;
  if (!offen && modul) teilSetzen(UEBERBLICK);
  return offen;
}
