// ============================================================
//  PUPITRE 1217 · LOT 4 STOPP JE BEREICH (clé planspiel:pupitre_stopp_1217) — le plan, sans accès serveur ici.
//  Décision de la Chefin (maquette V2 « Selbstständigkeit », tranchée le 17.12) : le Stopp par domaine = Geschäftsführung seule.
//  « Ein Stopp hält neue Starts an ; was schon gesendet ist, bleibt nachprüfbar. » Lohn : kein Stopp nötig (jamais réglé).
//  Par les portes EXISTANTES, aucune migration :
//   · chaque Ablauf du Bereich (hors paie) → Stufe 0 « Aus » (zwilling_ablauf_stufe_setzen, ligne propre) ;
//   · la Selbstständigkeit du Bereich → 1 « Ich informiere » (zwilling_selbststaendigkeit_setzen ; 0 n'existe pas au serveur) ;
//     Geld : jamais la Selbstständigkeit (décision Lexoffice), ses Abläufe oui.
//  État lu (aucune donnée de plus) : « gestoppt » = chaque Ablauf réglable du Bereich a sa ligne propre à 0.
//  « Wieder starten » : dans la même session, les valeurs d'avant le Stopp (exactes) ; sinon (page rechargée, valeurs d'avant
//  non gardées par le serveur pour nous) chaque Ablauf à son plafond et le Bereich à 4 — l'aperçu le dit en toutes lettres.
//  PUR : ni React, ni réseau, ni horloge.
// ============================================================
import { reglerDeckel } from "../../lesen/pupitre.js";
import { BEREICH_VON, BEREICH_MAX } from "./regeln.js";

export const STOPP_BEREICH_STUFE = 1;
const regelbar = (g) => ((g && g.ablaeufe) || []).filter((a) => a && !a.paie && reglerDeckel(a) != null);
const istAus = (a) => !!a.eigen && a.eigen.quelle === "eigen" && a.eigen.stufe === 0;

/** L'état du Bereich : { zustand: "laeuft" | "gestoppt" | "teilweise" | "leer", aus, gesamt }. */
export function stoppZustand(gruppe) {
  const r = regelbar(gruppe);
  const aus = r.filter(istAus).length;
  return { zustand: !r.length ? "leer" : aus === r.length ? "gestoppt" : aus ? "teilweise" : "laeuft", aus, gesamt: r.length };
}

/** Le plan du Stopp d'un Bereich (forme de regeln.js : { bereiche, ablaeufe }) ; Lohn ou Bereich vide → plan vide. */
export function stoppPlan(gruppe) {
  const plan = { bereiche: [], ablaeufe: [] };
  if (!gruppe || gruppe.id === "lohn") return plan;
  if (BEREICH_VON[gruppe.id] && Number.isInteger(gruppe.autopilot) && gruppe.autopilot !== STOPP_BEREICH_STUFE)
    plan.bereiche.push({ domaene: gruppe.id, bereich: BEREICH_VON[gruppe.id], von: gruppe.autopilot, nach: STOPP_BEREICH_STUFE });
  for (const a of regelbar(gruppe)) if (!istAus(a)) plan.ablaeufe.push({ id: a.id, titel: a.titel, domaene: gruppe.id, von: a.stufe, nach: 0 });
  return plan;
}

/**
 * Le plan de « Wieder starten ». `gemacht` : ce que le Stopp de cette session a fait (planAnwenden) — alors les valeurs
 * d'avant, exactes ; sans lui : chaque Ablauf arrêté à son plafond, le Bereich à 4 (jamais baisser). → { plan, genau }
 */
export function startPlan(gruppe, gemacht = null) {
  if (Array.isArray(gemacht) && gemacht.length) {
    const r = [...gemacht].reverse();
    return { genau: true, plan: {
      bereiche: r.filter((x) => x.art === "bereich" && Number.isInteger(x.vorher)).map((x) => ({ domaene: x.domaene, bereich: x.bereich, von: x.nach, nach: x.vorher })),
      ablaeufe: r.filter((x) => x.art === "ablauf" && Number.isInteger(x.vorher)).map((x) => ({ id: x.id, titel: x.titel, von: x.nach, nach: x.vorher })),
    } };
  }
  const plan = { bereiche: [], ablaeufe: [] };
  if (!gruppe || gruppe.id === "lohn") return { genau: false, plan };
  if (BEREICH_VON[gruppe.id] && Number.isInteger(gruppe.autopilot) && gruppe.autopilot < BEREICH_MAX)
    plan.bereiche.push({ domaene: gruppe.id, bereich: BEREICH_VON[gruppe.id], von: gruppe.autopilot, nach: BEREICH_MAX });
  for (const a of regelbar(gruppe)) if (istAus(a) && reglerDeckel(a) > 0) plan.ablaeufe.push({ id: a.id, titel: a.titel, domaene: gruppe.id, von: 0, nach: reglerDeckel(a) });
  return { genau: false, plan };
}

/** Le Grund envoyé au serveur (3–300 signes) : « Stopp <Bereich>: <Grund> » / « Wieder gestartet <Bereich>: <Grund> ». */
export const stoppGrund = (art, name, grund) => `${art === "start" ? "Wieder gestartet" : "Stopp"} ${name}: ${String(grund == null ? "" : grund).trim()}`.trim().slice(0, 300);
