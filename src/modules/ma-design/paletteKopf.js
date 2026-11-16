// ============================================================
//  08.11.2026 · MA-DESIGN (A 05:02Z) — LA CLOCHE ET LES PASTILLES DU MONDE « PALETTE ».
//  DEV seulement et ?dev=ma&welt=palette seulement (paletteAktiv) : en production, `import.meta.env.DEV` vaut
//  false, les deux fonctions rendent l'original et le reste est éliminé du bundle (banc seed-prod-banc).
//   · palettePastille(echt) : les pastilles de la barre suivent les captures (Plan 5, Team 7, Tank 2) ; Material = la vraie ;
//   · nichtStoerenPaletteLeser(lesen, frei) : « 🌙 Nicht stören » allumé les jours sans Schicht (heute-frei.png), éteint sinon ;
//   · glockePalette(who)    : la cloche garde 5 non lues — VRAIE lecture (markGelesen) des plus anciennes, rien d'inventé.
// ============================================================
import { createElement } from "react";
import { paletteAktiv } from "./seedPalette.js";

export function palettePastille(echt) {
  if (!import.meta.env.DEV || !paletteAktiv()) return echt;
  // 09.11 MA-DESIGN-2c (A 00:42Z, décision) : la pastille Material compte le matériel DU MA, comme l'écran (« Noch bei
  // mir ») : la vraie (App.jsx, meinMaterial) — MA-13 en a 4 (material.png), MA-2 aucun → pas de pastille.
  const zahl = { plan: 5, chat: 7, tank: 2 };
  return (id, klasse) => (id === "material" ? echt(id, klasse) : zahl[id] ? createElement("i", { className: klasse || "tab-badge" }, zahl[id]) : null);
}

export async function glockePalette(who, behalten = 5) {
  if (!import.meta.env.DEV || !paletteAktiv() || !who) return 0;
  const { notificationsRepository } = await import("../notifications/repository.js");
  const { zaehleUngelesen } = await import("../notifications/logic.js");
  const liste = await notificationsRepository.list(who);
  const offen = (liste || []).filter((n) => n && !n.gelesen_am && n.prioritaet !== "kritisch")
    .sort((a, b) => String(b.created_at || b.ts || "").localeCompare(String(a.created_at || a.ts || "")));
  const zuViel = zaehleUngelesen(liste) - behalten;
  if (zuViel <= 0) return 0;
  for (const n of offen.slice(Math.max(0, offen.length - zuViel))) await notificationsRepository.markGelesen(who, n.id);
  try { const { queryClient } = await import("../../data/queryClient.js"); queryClient.invalidateQueries({ queryKey: ["notifications"] }); } catch { /* hors React */ }
  return zuViel;
}

// Le monde palette n'a pas de serveur (nichtStoerenLesen rend null en démo) : le réglage y est « an », et l'en-tête
// le dit les jours sans Schicht (heute-frei.png « · KW 45 · 🌙 Nicht stören »), pas un jour de Schicht (heute-vor.png).
export function nichtStoerenPaletteLeser(lesen, frei) {
  if (!import.meta.env.DEV || !paletteAktiv()) return lesen;
  return async () => ({ an: frei === true, moeglich: true });
}

// Le monde palette marque <html data-welt="palette"> (DEV seulement) : la bande Josan de fin de page, qu'aucune image
// ne montre (son Führerschein vient du fragment Josan KW 49, dit par la carte Josan de Heute), s'y tait — sinon elle
// s'ajoute au bas de Plan, Stunden, Team, Tank et Material. En production, l'attribut n'est jamais posé.
export function paletteWeltMarkieren() {
  if (!import.meta.env.DEV || !paletteAktiv() || typeof document === "undefined") return;
  document.documentElement.setAttribute("data-welt", "palette");
}
