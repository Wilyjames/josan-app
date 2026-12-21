// ============================================================
//  Z1 · CORRECTIF 13.12.2026 — LA PLANÄNDERUNG PART QUAND LE PLAN PART (clé zwilling:ein_zustand_1213 ; concept ch. 13 :
//  « changement de planning → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, Projektmanager »).
//  « Planen ist still — senden ist dein Klick » : un changement de l'Einsatztabelle devient réel pour les autres quand
//  il est ENVOYÉ. Après un envoi réussi (PlanSendenKnopf), un événement « planaenderung » part pour la semaine.
//  Ce qui part : la semaine (lundi) et une référence HACHÉE de l'envoi (semaine + personnes servies) — aucun nom.
//  Le serveur bâtit le titre (« Planänderung · KW nn — … »). Un nouvel envoi = un nouveau fait ; un fait fermé par son
//  destinataire ne se rouvre pas au rechargement.
//  AUS : ereignisEinmal ne part pas (aucun appel), l'envoi d'hier est intact.
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { kurzHash, ereignisEinmal } from "./assistenten.js";
import { schalterAn } from "../../data/backendFlag.js";
const q5t7An = () => { try { return schalterAn("zwilling:q5_t7_1213") === true; } catch { return false; } };

/** L'événement d'un envoi, ou null (rien envoyé, semaine illisible). */
export function planAenderungEreignis(week, empfaenger) {
  const liste = Array.isArray(empfaenger) ? empfaenger.map((x) => String(x || "").trim()).filter(Boolean).sort() : [];
  if (!week || !week.tag || !liste.length) return null;
  const montag = isoDay(dayDate(week.monday, 0));
  return { art: "planaenderung", objektArt: "projekt", objektRef: kurzHash(`${week.tag}|${liste.join("|")}`), titel: "Planänderung", frist: montag || null };
}

/** Après un envoi réussi : l'événement part (une fois par poste). */
export function planGesendetMelden(week, empfaenger, opt = {}) {
  if (q5t7An()) import("../zwillingRegler/q5t7/planLv.js").then((m) => m.planLvMelden(week)).catch(() => {});   // t7 · Q5 341 : heures planifiées ↔ Rest LV au Projektmanager (AUS : rien)
  const e = planAenderungEreignis(week, empfaenger);
  return e ? ereignisEinmal(e, opt) : Promise.resolve(null);
}
