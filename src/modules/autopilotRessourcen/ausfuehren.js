// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — L'EXÉCUTEUR DU PILOTE DES RESSOURCES (côté navigateur d'un profil du module).
//  Sans journal propre (décision DOK 14.12 : le journal 20261214170000 était un deuxième moteur — retiré).
//  Pour chaque geste planifié (planer.js) :
//    1. seulement un geste immédiat (stunden 0) : un délai d'opposition n'a pas de file ici → jamais exécuté ;
//    2. la main du module l'exécute (handler injecté : la même porte que le bouton d'aujourd'hui, jamais une écriture
//       à part) ; l'idempotence est celle de la PORTE (clientRequestId = schluessel ; l'analyse FG ne repart pas si
//       des propositions existent) ;
//    3. trace au Verlauf existant : aktion « autopilot_ressourcen », akteur « automatisch », grund = le texte allemand.
//  Une erreur sur un geste n'arrête pas les autres ; aucune exception ne remonte à l'écran (rendu par geste).
//  Clé AUS : rien appelé, rien écrit (rend { lauf: "aus" }).
//  Plafond : au plus MAX_GESTEN_PRO_LAUF gestes par passage (comme les plafonds du Netz : jamais de rafale).
// ============================================================
import { autopilotRessourcenAn } from "./schalter.js";

export const MAX_GESTEN_PRO_LAUF = 25;
export const VERLAUF_AKTION = "autopilot_ressourcen";

/**
 * @param {Array} gesten — sortie de ressourcenPlanen
 * @param {{ haende: Record<string, (geste: object) => Promise<"ok"|"hinfaellig">>,
 *           verlauf?: (e: object) => any, an?: boolean, max?: number, erledigt?: Set<string> }} deps
 *   erledigt : les clés déjà menées dans cet onglet (jamais deux traces pour le même geste).
 */
export async function ressourcenAusfuehren(gesten, deps) {
  const an = deps.an ?? autopilotRessourcenAn();
  if (!an) return { lauf: "aus", ergebnisse: [] };
  const max = Math.max(0, Math.min(deps.max ?? MAX_GESTEN_PRO_LAUF, MAX_GESTEN_PRO_LAUF));
  const ergebnisse = [];
  for (const g of (gesten || []).slice(0, max)) {
    ergebnisse.push(await einGeste(g, deps));
  }
  return { lauf: "an", ergebnisse, ausgefuehrt: ergebnisse.filter((e) => e.stand === "ausgefuehrt").length };
}

async function einGeste(g, { haende, verlauf, erledigt }) {
  const hand = haende && haende[g.geste && g.geste.art];
  if (!hand) return { schluessel: g.schluessel, stand: "ohne_hand" };
  if ((g.stunden || 0) > 0) return { schluessel: g.schluessel, stand: "nicht_sofort" };
  if (erledigt && erledigt.has(g.schluessel)) return { schluessel: g.schluessel, stand: "schon_erledigt" };
  try {
    const aus = await hand({ ...g.geste, schluessel: g.schluessel });
    if (erledigt) erledigt.add(g.schluessel);
    if (aus === "hinfaellig") return { schluessel: g.schluessel, stand: "hinfaellig" };
    if (verlauf) {
      try {
        verlauf({ aktion: VERLAUF_AKTION, akteur: "automatisch", rolle: g.profil, domaene: g.modul,
          ref: g.bezug ?? g.schluessel, grund: g.grund, details: { automatisch: true, katalog: g.katalog, schluessel: g.schluessel } });
      } catch { /* la trace ne défait jamais le geste */ }
    }
    return { schluessel: g.schluessel, stand: "ausgefuehrt" };
  } catch {
    return { schluessel: g.schluessel, stand: "fehler" };
  }
}
