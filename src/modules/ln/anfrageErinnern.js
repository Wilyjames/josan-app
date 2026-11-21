// ============================================================
//  NUIT 1121 (M8.lnw) — « ERNEUT ERINNERN » NE RELANCE QUE CE QUI EST ENCORE OUVERT.
//
//  Le Mitarbeiter ne peut pas écrire `state:lnanfragen` : la demande qu'il a
//  SERVIE par son dépôt y reste « offen ». Le LN-Management lisait ce statut
//  seul : sur une box déjà servie le bouton disait « Erneut erinnern », et le
//  toucher envoyait « Leistungsnachweis — Erinnerung » (kritisch, compteur de
//  Mahnungen) à un homme qui avait livré.
//
//  Sous la clé (AUS par défaut — AUS = aujourd'hui, octet pour octet) :
//   · l'écran ne compte plus comme ouverte une demande servie (règle de
//     anfrageErfuellt.js) : le bouton redit « LN anfordern » ;
//   · la porte `anfordern` solde d'abord la demande servie de cette box
//     (« erledigt », motif « eingereicht », comme un dépôt fait par le bureau),
//     puis ouvre une demande NEUVE : une première demande, pas une Mahnung.
//  Fichier à part : anfrageRepository.js et LnManagementView.jsx gardent leurs lignes.
//  Fiche : docs/schalter/ln-erinnern-nur-offen-1121.md
// ============================================================
import { sGet } from "../../lib/storage.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { lnAnfrageErfuellt } from "./anfrageErfuellt.js";
import { lnAnfrageGlockenAus } from "./anfrageGlocke.js";

export const LN_ERINNERN_NUR_OFFEN_SCHALTER = "ln:erinnern_nur_offen_1121";
export function lnErinnernNurOffenAn() { try { return schalterAn(LN_ERINNERN_NUR_OFFEN_SCHALTER) === true; } catch { return false; } }

/** La demande `a` attend-elle encore un Nachweis ? AUS : le statut du magasin seul. */
export function lnAnfrageNochOffen(a, lnState) {
  if (!a || a.status !== "offen") return false;
  return !(lnErinnernNurOffenAn() && lnAnfrageErfuellt(a, lnState));
}

/** Avant `anfordern` : la liste où la demande SERVIE de cette box est soldée. AUS, ou rien de servi : la liste telle quelle. */
export async function lnAnfragenVorAnfordern(liste, key) {
  if (!lnErinnernNurOffenAn() || !Array.isArray(liste) || !key) return liste;
  if (!liste.some((a) => a && a.key === key && a.status === "offen")) return liste;
  let ln = null;
  try { ln = await sGet("state:ln", {}); } catch { return liste; }
  const jetzt = new Date().toISOString();
  let geaendert = false;
  const neu = liste.map((a) => {
    if (!a || a.key !== key || a.status !== "offen" || !lnAnfrageErfuellt(a, ln)) return a;
    geaendert = true;
    return { ...a, status: "erledigt", erledigtAm: jetzt, erledigtGrund: "eingereicht" };
  });
  if (!geaendert) return liste;
  lnAnfrageGlockenAus(liste.filter((a) => a && a.key === key && a.status === "offen" && lnAnfrageErfuellt(a, ln)), key);   // sous SA clé (anfrageGlocke.js), tâche de fond
  return neu;
}
