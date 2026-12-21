// ============================================================
//  Nuit 21.11.2026 · M8.personal (demande M6 n°71) — LE MONDE PALETTE EST-IL DEMANDÉ ? Une question SYNCHRONE.
//
//  `paletteLaden()` importait `paletteTeam.js` sous DEV à CHAQUE appel, monde palette ou non. Chaque lecture du
//  chat (`chatRepository.nachrichten` → `mitPaletteFaden`), chaque `gruppen.meine()` attendait donc cet import ;
//  à froid il dépasse 400 ms, et le banc be-2309 (« les lectures ne passent pas par la file ») rougissait depuis
//  233dc702bc — alors que la file n'y est pour rien.
//  Ici : la règle de `paletteAktiv` (ma-design/seedPalette.js : DEV, et `?dev=ma&welt=palette` ou
//  `?demo=ma&welt=palette`), sans aucun import — seedPalette.js tire le Planning et attend ses fragments en haut
//  de module. Le banc paletteGefragt tient les deux fonctions d'accord, cas par cas.
//  Production : `dev` est faux à la compilation, rien ne change.
// ============================================================
export function paletteGefragt(suche = typeof location !== "undefined" ? location.search : "", dev = !!(import.meta.env && import.meta.env.DEV)) {
  if (!dev) return false;
  try { const p = new URLSearchParams(suche || ""); return (p.get("dev") === "ma" || p.get("demo") === "ma") && p.get("welt") === "palette"; } catch { return false; }
}
