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

// 02.10.2026 · ordre de Proprietaire : la mise à jour se fait seule, la saisie
// la fait seulement ATTENDRE.
import { nachDerEingabe } from "./updateOhneKlick.js";
import { eingabeGehtVerloren, zuletztNeuGeladen, neuladenBeginnt } from "./neuLadenNachDeploy.js";   // HOTFIX NEU-LADEN 11.11.
import { istVeralteterChunk } from "./chunkFehler.js";
import { hartNeuLaden } from "./hartNeuLaden.js";   // 03.11. (Inhaber, Safari) : nach einem Deploy sicher vom Netz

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

// 22.12.2026 (K3, AU-5.7) : Vite enveloppe `import("x").then((m) => m.lire())` EN ENTIER. Une lecture refusée
// (« Nicht freigegeben. ») ou tombée arrive donc ici sous le même nom qu'un fichier disparu, et l'app
// rechargeait la page : un clic sur une maison de la ville renvoyait au Cockpit. On regarde l'erreur.
const FICHIER_MANQUANT = /unable to preload css|provide an export named|importing binding name/i;

/** Pur : cette erreur dit-elle qu'un fichier de l'app manque ou a changé ? Sans erreur jointe : oui, comme avant. */
export function istDateiFehler(fehler) {
  if (fehler === undefined || fehler === null) return true;
  return istVeralteterChunk(fehler) || FICHIER_MANQUANT.test(String(fehler.message || fehler));
}

/** Le brancheur — appelé une fois par `main.jsx`. `sessionStorage` (et non
 *  localStorage) : la marque suit l'ONGLET — un autre onglet a le droit à
 *  son propre essai, et fermer l'onglet efface l'histoire. */
export function installiereChunkNeuladung({ fenster = window, speicher = null, laeuftEingabe = null } = {}) {
  const MARKE = "josan-chunk-neuladung";
  const lager = speicher || ((() => { try { return fenster.sessionStorage; } catch { return null; } })());
  // S88 (04.09.2026) — CE RECHARGEMENT ÉTAIT AVEUGLE. Il partait au premier
  // `vite:preloadError`, y compris pendant qu'Andrei tapait son
  // Leistungsnachweis : « la saisie effacée par le rechargement (3 champs
  // perdus) » est la première signature d'échec que S88 nomme. Un chunk
  // préchargé qui manque n'est pas une urgence : il le redeviendra au
  // prochain écran. La saisie, elle, ne se rejoue pas.
  // HOTFIX NEU-LADEN 11.11. : par défaut, seul le texte non enregistré retient (eingabeGehtVerloren) ;
  // le clic qui ouvrait l'écran (handWarGeradeDa, 45 s) retenait presque chaque rechargement.
  const eingabe = typeof laeuftEingabe === "function" ? laeuftEingabe : eingabeGehtVerloren;
  let wartet = null;
  const neuLaden = () => {
    try { lager && lager.setItem(MARKE, String(Date.now())); } catch { /* stockage bloqué */ }
    neuladenBeginnt();   // HOTFIX NEU-LADEN : la barrière montre l'attente, pas le bouton
    hartNeuLaden({ fenster });   // 03.11. : ohne den alten Worker-Cache (Safari bekam sonst die alte Seite zurück)
  };
  // LENTEUR 06.11 · RELECTURE T3 B-1bis — HORS LIGNE, ON NE RECHARGE PAS.
  // Un import tombé faute de réseau n'est pas un build périmé ; recharger
  // hors ligne passait par hartNeuLaden, qui EFFACE les caches josan-cockpit-*
  // (coquille KERN comprise) : l'onglet tombait sur la page d'erreur du
  // navigateur et l'app ne s'ouvrait plus hors ligne. On laisse l'erreur se
  // voir (la barrière de faul() la montre) et on attend `online`, comme
  // planeNachholen (FaulerBildschirm.jsx) ; au retour du réseau, la règle
  // ordinaire décide (fenêtre d'une minute, saisie en cours).
  let wartetNetz = null;
  const offline = () => {
    try { const nav = fenster.navigator || (typeof navigator !== "undefined" ? navigator : null); return !!nav && nav.onLine === false; } catch { return false; }
  };
  const beimFehler = (e) => {
    if (offline()) {
      if (!wartetNetz) {
        wartetNetz = () => { wartetNetz = null; beimFehler({}); };
        fenster.addEventListener("online", wartetNetz, { once: true });
      }
      return;
    }
    let letzte = 0;
    try { letzte = Math.max(+(lager && lager.getItem(MARKE)) || 0, zuletztNeuGeladen(lager)); } catch { /* stockage bloqué */ }   // HOTFIX NEU-LADEN : les deux marques
    if (!sollNeuLaden(letzte, Date.now())) return; // déjà tenté : on laisse l'erreur se voir
    let besetzt = false;
    try { besetzt = !!eingabe(); } catch { /* pas de DOM : rien à protéger */ }
    // R3.4 · 27.10.2026 (U6, Staging après la bascule) — `preventDefault` ne
    // PROTÈGE PAS l'écran : Vite (preload helper, 8.1.4) avale alors l'erreur
    // et l'import se résout à `undefined` ; React.lazy lisait `.default` et
    // l'écran tombait (« Cannot read properties of undefined (reading
    // 'default') »), méconnu comme chunk périmé, donc sans rechargement. On
    // n'empêche l'erreur QUE quand la page recharge tout de suite ; pendant
    // une saisie l'erreur vraie passe (« Failed to fetch dynamically imported
    // module »), la barrière la reconnaît et le rechargement attend la saisie.
    // La saisie passe avant le build, mais plus pour toujours : le
    // rechargement attend qu elle finisse, puis part seul (02.10.2026).
    if (besetzt) {
      if (!wartet) wartet = nachDerEingabe(eingabe, () => { wartet = null; neuLaden(); }, {
        // Une fenêtre sans horloge (doublure, cadre restreint) prend celle du
        // moteur : l attente ne doit jamais dépendre de l hôte.
        takt: (fn, ms) => (typeof fenster.setInterval === "function" ? fenster.setInterval(fn, ms) : setInterval(fn, ms)),
        stopp: (id) => (typeof fenster.clearInterval === "function" ? fenster.clearInterval(id) : clearInterval(id)) });
      return;
    }
    // Une attente ouverte par une saisie précédente se ferme : un seul
    // rechargement, jamais deux.
    if (wartet) { wartet(); wartet = null; }
    if (typeof e.preventDefault === "function") e.preventDefault();
    neuLaden();
  };
  // Une autre erreur : ni rechargement ni preventDefault, Vite la rend à celui qui a demandé.
  fenster.addEventListener("vite:preloadError", (e) => { if (istDateiFehler(e && e.payload)) beimFehler(e || {}); });
}
