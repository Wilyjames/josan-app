// ============================================================
//  10.09.2026 · UN SEUL BUILD, DEUX MONDES — l'aiguillage par nom d'hôte.
//
//  Module-feuille SANS AUCUN import (n°98) : `supabase.js` le lit avant tout
//  le reste, à l'instant où il crée son client.
//
//  Jusqu'ici le monde était CUIT dans le bundle (VITE_UMGEBUNG, adresse,
//  clé) : le build staging et le build production différaient, et rien ne
//  prouvait qu'un test joué sur staging parlait du code de production. Ici
//  le monde se décide À L'EXÉCUTION, d'après l'hôte qui sert la page :
//    · josan-cockpit.de (et www.)            → produktion
//    · *.workers.dev, ou « staging » dans l'hôte → staging
//    · serveur de dev Vite (import.meta.env.DEV) → VITE_UMGEBUNG du .env
//      chargé (.env → produktion, `--mode staging` → staging), comme avant
//    · tout autre hôte → produktion : le paquet Android (TWA sur
//      josan-cockpit.de), un Capacitor sur `localhost`, `vite preview` sur
//      4173 (le build de production servi en local pour l'Œil) — tous
//      servaient déjà le build de production, rien ne change pour eux.
//  Un hôte inconnu ne tombe donc jamais sur le bac à sable par surprise ;
//  et un hôte staging sans adresse staging refuse de démarrer (supabase.js).
// ============================================================
export const HOSTS_PRODUKTION = Object.freeze(["josan-cockpit.de", "www.josan-cockpit.de"]);

export function umgebungVonHost(hostname, { dev = false, lokal = "" } = {}) {
  const h = String(hostname || "").trim().toLowerCase();
  if (HOSTS_PRODUKTION.includes(h)) return "produktion";
  if (h.endsWith(".workers.dev") || h.includes("staging")) return "staging";
  if (dev) return String(lokal || "").trim().toLowerCase() === "staging" ? "staging" : "produktion";
  return "produktion";
}
