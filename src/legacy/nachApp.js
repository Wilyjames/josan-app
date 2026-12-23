// ============================================================
//  Z4 · 23.12.2026 — « APRÈS L'APP » (interrupteur de BUILD `perf:ma_leicht_1223`, scripts/lib/ma-leicht.mjs ; sous AUS personne ne l'importe).
//  Le moteur des Abläufe (pontHoerer) et les écrans préchargés de « Heute » (maStartVorladen) demandaient leur code en même temps que l'app :
//  sur le téléphone ils partageaient avec elle un réseau étroit. Ils partent maintenant dès que l'app est arrivée, pendant qu'elle se
//  dessine — donc avant le premier geste possible. N'IMPORTE RIEN (il vit dans le morceau de démarrage).
// ============================================================
export const SPAETESTENS_MS = 20000;   // l'app n'arrive pas (réseau coupé) : on n'attend pas sans fin
let los; let da = new Promise((r) => { los = r; });
/** L'app est là (ou son chargement a échoué : même suite). */
export const appDa = () => los();
/** `lade` dès que l'app est là ; tout de suite si elle l'est déjà. Rend la promesse de `lade`. */
export function nachApp(lade, ms = SPAETESTENS_MS) {
  let uhr; const frist = new Promise((r) => { uhr = setTimeout(r, ms); });
  return Promise.race([da, frist]).then(() => { clearTimeout(uhr); return lade(); });
}
/** Pour les bancs. */
export function _nachAppVergessen() { da = new Promise((r) => { los = r; }); }
