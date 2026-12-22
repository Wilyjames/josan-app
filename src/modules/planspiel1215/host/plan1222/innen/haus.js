// C2-PLAN-QUELLEN 1222 — le bâtiment dessiné (planspiel:innen_modell_1222) dit les mêmes phrases que l'intérieur d'hier : le motif de chaque
// donnée absente, l'heure d'une valeur gardée, le compte des Tagesberichte. Pur. Sans phrase ou sans bâtiment : le même objet.
import { quelleWort } from "../../../lesen/innen/quelleWort.js";
export function hinweiseImHaus(modell) {
  const M = modell && modell.modell1222, T = modell && Array.isArray(modell.quellenTexte) ? modell.quellenTexte : [];
  if (!M || !T.length) return modell;
  const hinweise = [...(M.hinweise || [])]; for (const t of T) if (!hinweise.includes(t)) hinweise.push(t);
  // une donnée dont le motif est écrit n'est plus répétée dans « Nicht gelesen: … »
  const gesagt = (x) => { const id = typeof x === "string" ? x : x && x.id; return !!id && T.some((t) => t.startsWith(`${quelleWort(id)}: `)); };
  return { ...modell, modell1222: { ...M, hinweise, nichtGelesen: (M.nichtGelesen || []).filter((x) => !gesagt(x)) } };
}
