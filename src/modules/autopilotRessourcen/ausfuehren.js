// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — L'EXÉCUTEUR DU PILOTE DES RESSOURCES (côté navigateur d'un profil du module).
//  Pour chaque geste planifié (planer.js) :
//    1. le journal serveur le RÉSERVE (ressourcen_autopilot_1214_beanspruchen) — une seule fois pour tout le monde ;
//    2. s'il est dû (Einspruch écoulé, ou stunden 0) et toujours « wartet », la main du module l'exécute
//       (handler injecté : la même porte que le bouton d'aujourd'hui, jamais une écriture à part) ;
//    3. le journal le ferme : ausgefuehrt, ou hinfaellig si la main dit que le fait n'est plus là ;
//    4. trace au Verlauf : aktion « autopilot_ressourcen », akteur « automatisch », grund = le texte allemand.
//  Une erreur sur un geste n'arrête pas les autres ; aucune exception ne remonte à l'écran (rendu par geste).
//  Clé AUS : rien appelé, rien écrit (rend { lauf: "aus" }).
//  Plafond : au plus MAX_GESTEN_PRO_LAUF gestes par passage (comme les plafonds du Netz : jamais de rafale).
// ============================================================
import { autopilotRessourcenAn } from "./schalter.js";

export const MAX_GESTEN_PRO_LAUF = 25;
export const VERLAUF_AKTION = "autopilot_ressourcen";

/**
 * @param {Array} gesten — sortie de ressourcenPlanen
 * @param {{ rpc: (name: string, args: object) => Promise<{data?: any, error?: any}>,
 *           haende: Record<string, (geste: object) => Promise<"ok"|"hinfaellig">>,
 *           verlauf?: (e: object) => any, an?: boolean, max?: number }} deps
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

async function einGeste(g, { rpc, haende, verlauf }) {
  const hand = haende && haende[g.geste && g.geste.art];
  if (!hand) return { schluessel: g.schluessel, stand: "ohne_hand" };
  try {
    const { data: r, error } = await rpc("ressourcen_autopilot_1214_beanspruchen", {
      p_schluessel: g.schluessel, p_modul: g.modul, p_katalog_id: g.katalog, p_stunden: g.stunden || 0,
      p_profil: g.profil, p_grund: g.grund, p_bezug: g.bezug ?? null,
    });
    if (error || !r) return { schluessel: g.schluessel, stand: "abgelehnt" };
    if (r.zustand !== "wartet") return { schluessel: g.schluessel, stand: r.zustand };
    if (!r.faellig) return { schluessel: g.schluessel, stand: "einspruch_laeuft", faellig_ab: r.faellig_ab };
    const aus = await hand({ ...g.geste, schluessel: g.schluessel });
    const zu = aus === "hinfaellig"
      ? await rpc("ressourcen_autopilot_1214_hinfaellig", { p_id: r.id, p_grund: "Fakt nicht mehr da" })
      : await rpc("ressourcen_autopilot_1214_ausgefuehrt", { p_id: r.id });
    if (zu.error) return { schluessel: g.schluessel, stand: "fehler" };
    const stand = aus === "hinfaellig" ? "hinfaellig" : "ausgefuehrt";
    if (stand === "ausgefuehrt" && verlauf) {
      try {
        verlauf({ aktion: VERLAUF_AKTION, akteur: "automatisch", rolle: g.profil, domaene: g.modul,
          ref: g.bezug ?? g.schluessel, grund: g.grund, details: { automatisch: true, katalog: g.katalog, schluessel: g.schluessel } });
      } catch { /* la trace ne défait jamais le geste */ }
    }
    return { schluessel: g.schluessel, stand };
  } catch {
    return { schluessel: g.schluessel, stand: "fehler" };
  }
}
