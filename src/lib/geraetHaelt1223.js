// A1 · 23.12.2026 — ce que l'appareil garde encore, dit sur l'écran de démarrage quand le serveur ne répond pas. Lecture seule, sans dépendance :
// l'écran de démarrage n'attend aucun module. Deux dépôts : la saisie du Wochenplan (lib/planFunkloch.js) et la file hors ligne (lib/storage.js).
const PLAN = "v2:planung:funkloch", FILE = "ausstand:schreiben";
const lesen = (ablage, k) => { try { return JSON.parse((ablage && ablage.getItem(k)) || "null"); } catch { return null; } };

/** La phrase, ou "" quand rien n'est gardé. Aucun nom, aucune valeur : l'écran de démarrage se voit sans être connecté. */
export function geraetHaeltText(ablage = typeof localStorage !== "undefined" ? localStorage : null) {
  const p = lesen(ablage, PLAN), f = lesen(ablage, FILE), was = new Set();   // la même semaine peut être dans les deux dépôts : une seule fois
  for (const e of Object.values(p && typeof p === "object" ? p : {})) if (e && e.tag) was.add("plan:week:" + e.tag);
  for (const [k, e] of Object.entries(f && typeof f === "object" ? f : {})) if (e && !e.geparkt) was.add(k);   // garée = elle attend une décision, elle ne part pas seule : pas de promesse
  const z = was.size;
  if (!z) return "";
  return `${z === 1 ? "Eine Eingabe ist" : `${z} Eingaben sind`} noch nicht gespeichert und ${z === 1 ? "bleibt" : "bleiben"} auf diesem Gerät. ${z === 1 ? "Sie wird" : "Sie werden"} gesendet, sobald der Server wieder antwortet.`;
}
