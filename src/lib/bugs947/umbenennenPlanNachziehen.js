// ============================================================
//  18.11.2026 · R9 P90 (staging aca7, M6.DIAG) — LE RENOMMAGE NE TOUCHAIT PLUS LE PLAN.
//
//  Constat R9 : « R9 Testperson » placée en KW48, plan envoyé, renommée en Verwaltung. Après rechargement,
//  plan:week:23.11-29.11.26 porte l'ANCIEN nom deux fois, le nouveau zéro fois. Aucun toast. Le défaut est déjà en
//  prod : la fonction a le même md5 au staging et en prod.
//
//  CAUSE (lue dans le code) :
//   · la RPC mitarbeiter_umbenennen (r33, 20261029110100, l.40) le dit : « le plan (plan:*) reste au client » ;
//   · P019-F1b (lot C, 11.11, App.jsx:3050) : quand le serveur répond, la cascade du CLIENT (imClient : plan, conf, …)
//     ne part plus. C'était pour éviter les « 25 refus Einsatztabelle » d'un profil Verwaltung sans droit sur le plan.
//  ⇒ en équipe, le serveur renomme les cartes state:*, et personne ne renomme le plan.
//
//  CE QUE CE FICHIER POSE, derrière `read_from["stammdaten:umbenennen_plan_nachziehen"] = "an"` (clé NEUVE, AUS).
//  APRÈS la réponse du serveur, jamais avant (P019-F1b tenu) :
//   · si la session a le droit d'écrire le plan : les semaines chargées que le plan d'umbenennenPlan désigne
//     sont renommées par la porte ordinaire (updateWeek + wocheUmbenennen, comme le repli imClient) ;
//   · sinon : RIEN n'est écrit (pas de 25 refus) et un toast DIT que le plan garde l'ancien nom, et qui peut le
//     rattraper. Le silence d'avant devient un message.
//  AUS : comme avant, octet pour octet (rien après la réponse du serveur).
//  Limite connue, la même qu'imClient : seules les semaines CHARGÉES dans l'onglet sont renommées.
//  Fiche : docs/schalter/stammdaten-umbenennen-plan-nachziehen.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { darfSchreiben, schreibRechteAktuell } from "../roles.js";
import { verlaufAkteur } from "../verlauf.js";

export const UMBENENNEN_PLAN_SCHALTER = "stammdaten:umbenennen_plan_nachziehen";
export const PLAN_BLEIBT_TEXT = "Der Wochenplan trägt noch den alten Namen. Bitte von der Disposition (Recht auf den Plan) nachziehen lassen.";

export function umbenennenPlanNachziehenAn() {
  try { return schalterAn(UMBENENNEN_PLAN_SCHALTER) === true; } catch { return false; }
}

/** Le droit d'écrire le plan, pour la session (même juge que la cascade Baustelle). */
export function darfPlanSchreiben(akteur = verlaufAkteur()) {
  try { const d = akteur && akteur.drole; return !!d && darfSchreiben("plan", d, schreibRechteAktuell()); } catch { return false; }
}

/** Après la réponse du SERVEUR : rend { art, wochen } — art ∈ aus | nichts | nachgezogen | ohne_recht. */
export function planNachServer({ antwort, plan, alt, neu, mid, updateWeek, wocheUmbenennen, toast = null, tt = (x) => x,
  an = umbenennenPlanNachziehenAn(), darf = darfPlanSchreiben } = {}) {
  if (!an) return { art: "aus", wochen: [] };
  const wochen = ((plan && plan.wochen) || []).map((x) => x && x.tag).filter(Boolean);
  if ((antwort && antwort.nichts) || !wochen.length) return { art: "nichts", wochen: [] };
  if (!darf()) { if (toast) toast(tt(PLAN_BLEIBT_TEXT), "warn"); return { art: "ohne_recht", wochen }; }
  for (const tag of wochen) updateWeek(tag, (w) => { wocheUmbenennen(w, alt, neu, mid); });
  return { art: "nachgezogen", wochen };
}
