// ============================================================
//  n°361 — LA PAGE QUI SURVIT À LA BASCULE D'UN DÉPLOIEMENT (file v6 l.254).
//
//  MESURÉ le 22.08 : au premier rechargement suivant un deploy, 45 erreurs
//  console de la même forme — le shell encore ouvert demandait les chunks
//  de l'ANCIEN build (`index-CvHcwxID.js`…), le serveur répond `index.html`
//  (text/html), le navigateur refuse le module. UN SEUL rechargement de
//  plus efface tout. L'utilisateur, lui, n'a aucun moyen de savoir qu'il
//  doit recharger : écran mort jusqu'à son F5.
//
//  CE QUE LA MAISON PRÉVOYAIT DÉJÀ (instruit avant d'écrire, règle l.254) :
//  le Service Worker refuse de METTRE EN CACHE la réponse fourvoyée
//  (garde `fehlgeleitet`, audit 08.08) mais la SERT quand même ; aucune
//  bannière « nouvelle version » ; aucun repli écrit. Vite émet
//  `vite:preloadError` sur l'échec d'un import dynamique : c'est le
//  déclencheur exact du fait mesuré.
//
//  LA RÈGLE : recharger UNE fois, automatiquement — le nouveau shell
//  charge les nouveaux chunks. Le garde-fou vit ici, PUR et testable :
//  jamais deux rechargements dans la même minute, sinon une panne
//  serveur réelle (le chunk manque encore après rechargement) ferait
//  tourner la page en boucle.
// ============================================================

/** Fenêtre pendant laquelle on ne retente PAS un rechargement automatique. */
export const NEULADUNG_SPERRE_MS = 60000;

/** Décision pure : faut-il recharger maintenant ?
 *  `letzterVersuchTs` = horodatage du dernier rechargement automatique
 *  (0/NaN/absent = jamais). Un seul essai par fenêtre : si le rechargement
 *  n'a pas réparé, le problème n'est pas la bascule d'un déploiement. */
export function sollNeuLaden(letzterVersuchTs, jetztTs) {
  const letzte = +letzterVersuchTs || 0;
  const jetzt = +jetztTs || 0;
  return jetzt - letzte >= NEULADUNG_SPERRE_MS;
}

/** Le brancheur — appelé une fois par `main.jsx`. `sessionStorage` (et non
 *  localStorage) : la marque suit l'ONGLET — un autre onglet a le droit à
 *  son propre essai, et fermer l'onglet efface l'histoire. */
export function installiereChunkNeuladung({ fenster = window, speicher = null } = {}) {
  const MARKE = "josan-chunk-neuladung";
  const lager = speicher || ((() => { try { return fenster.sessionStorage; } catch { return null; } })());
  fenster.addEventListener("vite:preloadError", (e) => {
    let letzte = 0;
    try { letzte = +(lager && lager.getItem(MARKE)) || 0; } catch { /* stockage bloqué */ }
    if (!sollNeuLaden(letzte, Date.now())) return; // déjà tenté : on laisse l'erreur se voir
    try { lager && lager.setItem(MARKE, String(Date.now())); } catch { /* stockage bloqué */ }
    // On empêche l'erreur de casser le rendu en cours : le rechargement EST la réponse.
    if (typeof e.preventDefault === "function") e.preventDefault();
    fenster.location.reload();
  });
}
