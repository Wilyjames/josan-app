// ============================================================
//  Z4 · 23.12.2026 — « APRÈS L'APP » (interrupteur de BUILD `perf:ma_leicht_1223`, scripts/lib/ma-leicht.mjs ; sous AUS personne ne l'importe).
//  Le moteur des Abläufe (pontHoerer) et les écrans préchargés de « Heute » (maStartVorladen) demandaient leur code en même temps que l'app :
//  sur le téléphone ils partageaient avec elle un réseau étroit. Au bureau aussi depuis le 25.12. (stehtBuero). Chez le Mitarbeiter
//  ils attendent que son écran soit ÉCRIT (`.macontent` a son texte, plus d'écran d'attente) : 630 Ko retardaient ses premières lectures.
//  Jamais plus de SCHIRM_MS après l'app. N'IMPORTE RIEN (il vit dans le morceau de démarrage).
// ============================================================
export const SPAETESTENS_MS = 20000;   // l'app n'arrive pas (réseau coupé) : on n'attend pas sans fin
export const SCHIRM_MS = 6000, SCHIRM_TEXT = 150;   // l'écran ne se remplit pas (réseau coupé, liste vide) : le moteur part quand même
let los; let da = new Promise((r) => { los = r; });
/** L'app est là (ou son chargement a échoué : même suite). */
export const appDa = () => los();
const steht = (d) => { const m = d.querySelector(".macontent"); return !!m && (m.textContent || "").length > SCHIRM_TEXT && !d.querySelector(".boot,#boot0"); };
/** K7 25.12.2026 : l'écran du bureau est écrit : son texte est là et plus une ligne grise d'attente. Son travail de fond (1,5 Mo) partait avec l'app et partageait un réseau étroit avec l'écran qu'on attend. */
export const stehtBuero = (d) => { const m = d.querySelector("main.main"); return !!m && (m.textContent || "").length > SCHIRM_TEXT && !m.querySelector(".skel") && !d.querySelector(".boot,#boot0"); };
/** L'écran du Mitarbeiter est écrit et peint ; au plus tard après `ms`. textContent : aucune mise en page forcée. */
export const schirmDa = (d = typeof document === "undefined" ? null : document, ms = SCHIRM_MS, takt = 100, da = steht) => new Promise((r) => {
  if (!d) return r();
  const bis = Date.now() + ms, schau = () => (da(d) || Date.now() >= bis ? setTimeout(r, 50) : setTimeout(schau, takt)); schau();
});
/** `lade` dès que l'app est là ; tout de suite si elle l'est déjà. Rend la promesse de `lade`. */
export function nachApp(lade, ms = SPAETESTENS_MS) {
  let uhr; const frist = new Promise((r) => { uhr = setTimeout(r, ms); });
  return Promise.race([da, frist]).then(() => { clearTimeout(uhr); return lade(); });
}
/** Pour les bancs. */
export function _nachAppVergessen() { da = new Promise((r) => { los = r; }); }
