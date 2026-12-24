// ============================================================
//  V2 · LAGE — R2 R-6 (19.12.2026, audit FAUX-VERTS F2) : « Posten offen: 0 · Teams vollständig: 5 von 5 » et
//  « Bedarfsdeckung 100 % · Basis Plan » alors qu'un poste du PLAN est vide.
//  Cause : kette7 et kennzahlen comptaient `verdikt.fehlend`, c.-à-d. ce que le moteur NE PEUT PAS pourvoir ; le moteur
//  remplit lui-même un poste vide avec un candidat (personal/motor.js), donc `fehlend` est vide et le chiffre ment.
//  Ici : le PLAN. Un poste est tenu par le plan quand le moteur l'a reçu « fest » (personal/motor.js, `posten[].fest`,
//  la personne du plan admissible) ; sinon il est ouvert dans le plan (vide, ou rouvert car la personne n'est plus admissible).
//  Sans détail d'équipes lisible (profil sans détail, verdict d'un autre moteur) : null → « nicht gelesen » / « nicht gemessen ».
//  Actif seulement avec concept:v2_echte_daten_1217 AN (la lecture réelle) ; AUS : modell.js calcule comme avant, à l'octet.
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { berlinTeile } from "../../kern/zeit.js";

export const planPostenAn = () => { try { return schalterAn("concept:v2_echte_daten_1217") === true; } catch { return false; } };

/** Le plan d'un verdict : { offen: postes non tenus par le plan, voll: toutes les équipes tenues } ; null si le détail manque. */
export function planPosten(v) {
  const teams = v && Array.isArray(v.planTeams) ? v.planTeams : v && v.detail && Array.isArray(v.detail.teams) ? v.detail.teams : null;   // planTeams : la forme d'écran (anzeigeEcht)
  // JUMEAU-2 (24.12.2026) : un rôle sans le détail des équipes garde le COMPTE du plan (anschluss/echt.js `planZahl`) : lu, donc dit
  if (!teams && v && v.planZahl && Number.isInteger(v.planZahl.offen) && typeof v.planZahl.voll === "boolean") return { offen: v.planZahl.offen, voll: v.planZahl.voll };
  if (!teams || teams.some((t) => !t || !Array.isArray(t.posten))) return null;
  const posten = teams.flatMap((t) => t.posten);
  return { offen: posten.filter((p) => !(p && p.fest === true)).length, voll: posten.every((p) => p && p.fest === true) };
}

/** Maillon 2 : le texte du plan sur toutes les Schichten, ou « nicht gelesen » si une seule manque. */
export function planZusatz(verdikte) {
  const je = verdikte.map(planPosten);
  if (je.some((x) => x == null)) return "Posten im Plan: nicht gelesen";
  return `Posten offen: ${je.reduce((s, x) => s + x.offen, 0)} · Teams vollständig: ${je.filter((x) => x.voll).length} von ${verdikte.length}`;
}

/** Bedarfsdeckung, Basis Plan : les heures des Schichten dont le plan tient tous les postes ; null si une seule manque. */
export function planZugeteilt(mitZeit, std) {
  const je = mitZeit.map(planPosten);
  if (je.some((x) => x == null)) return null;
  return mitZeit.reduce((s, v, i) => s + (je[i].voll ? std(v) : 0), 0);
}

// R2 R-8 (19.12, COORD) : aucun id technique visible, volet Experte compris. Sous echte AN, « Version » dit l'heure du calcul
// (Berlin) : « angezeigt TT.MM.JJJJ, hh:mm » (SELBST 19.12, jadis « Stand ») ; l'id de la Rechnung reste dans un data-attribut.
// SELBST (19.12) : cette heure est celle de l'AFFICHAGE (Date.now à l'arrivée du calcul), pas une heure lue dans kopf → « angezeigt », pas « Stand ».
export function rechnungStand(minute) {
  if (!Number.isInteger(minute)) return "angezeigt: nicht gelesen";
  const t = berlinTeile(minute); const [j, m, d] = t.tag.split("-");
  return `angezeigt ${d}.${m}.${j}, ${t.uhr}`;
}
