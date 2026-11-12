// 08.11.2026 · KOMM-2 (a) — le rail de Team (maquette team-app) : Chats, puis les panneaux
// branchés sur des portes serveur qui existent déjà. Anträge n'y est PAS (sa propre carte,
// le propriétaire 00:42Z) ; Mitteilungen est l'onglet de la bande. Fichier à part (fast refresh).
export const TEAM_RAIL = Object.freeze([
  Object.freeze({ k: "chats", label: "Chats" }),
  Object.freeze({ k: "aufgaben", label: "Aufgaben" }),
  Object.freeze({ k: "anforderungen", label: "Anforderungen" }),
]);
