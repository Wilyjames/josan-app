// ============================================================
//  05.09.2026 · S70 — LE DÉPART VOULU QUI N'AVAIT PAS DE SORTIE.
//
//  Mesuré à l'écran (S70, voie 4) : « Abmelden » cliqué sur la session du
//  maître, un 403 réel en console sur `/auth/v1/logout?scope=global`, puis
//  une connexion suivante qui n'aboutit pas. La CAUSE avancée par le
//  mesureur (« un résidu du 403 ») est réfutée deux fois — `auth-js`
//  2.110.2 range explicitement 403 parmi les statuts qu'il ignore avant de
//  retirer la session (`GoTrueClient._signOut`), et l'écran de connexion ne
//  se peint QUE lorsque `session` est nulle (`AuthGate` l.515). Mais l'acte
//  a rouvert un trou VOISIN, celui-là bien réel, que la maison avait déjà
//  mesuré sans le refermer :
//
//    `signOut()` ne retire PAS toujours la session locale quand il échoue.
//    Deux formes, toutes deux mesurées au banc `agenten-nachspiel-
//    abmeldung-die-nicht-stattfand.test.js` :
//      · magasin de session refusé (Safari privé, quota) → la porte JETTE,
//        aucun `SIGNED_OUT`, session GARDÉE ;
//      · jeton périmé + tunnel coupé → `{ error }` rendu en 25,3 s SANS
//        `SIGNED_OUT`, session GARDÉE (`_useSession` sort avant
//        `_removeSession`).
//
//  Ce que ça coûtait à l'écran : `signOut` (AuthGate) pose `profile =
//  undefined` et `zustand = "laedt"` AVANT d'appeler la porte, mais laisse
//  `session` telle quelle. La porte échoue sans rien retirer, aucun
//  `SIGNED_OUT` n'arrive, `session` reste — et `authAnzeige({session,
//  zustand:"laedt"})` rend « laedt » : « Profil wird geladen … » POUR
//  TOUJOURS. La personne a demandé à SORTIR et reçoit un sablier sans fin ;
//  le veilleur du S57 ne la sauve pas (il vit dans l'effet de chargement de
//  profil, dont les dépendances `[session, versuch]` n'ont pas bougé). Et
//  pendant ce temps la session de l'homme d'AVANT est toujours en magasin :
//  un rechargement le ramène, sur le téléphone de chantier qui a changé de
//  main.
//
//  Même famille que les n°57, n°165 et S26 : un silence qui prend la forme
//  du chargement, c'est-à-dire un mensonge. Le remède n'invente aucune
//  règle — il fait ce que la porte a refusé de faire : retirer la session
//  du magasin, nous-mêmes, pour que le départ voulu ait vraiment lieu.
//
//  Module-FEUILLE, sans aucun import : `supabase.js` ne peut pas être lu
//  par un banc (il monte `window.storage` au chargement), et le défaut
//  n°98 interdit de faire dépendre qui que ce soit de l'ordre d'évaluation
//  des chunks. La règle vit donc ici, lisible sans DOM et sans Supabase.
// ============================================================

/** La clé sous laquelle `supabase-js` range la session, dérivée EXACTEMENT
 *  comme lui (`SupabaseClient` : `sb-${hostname.split(".")[0]}-auth-token`).
 *  On ne lit pas `client.storageKey` : ce membre est `protected` dans les
 *  typages, donc rien ne promet qu'il survive à une montée de version.
 *  @param {string} url URL du projet Supabase.
 *  @returns {string} la clé de base, ou "" si l'URL n'est pas lisible. */
export function sitzungsSchluessel(url) {
  try {
    const hote = new URL(String(url || "")).hostname;
    const ref = hote.split(".")[0];
    return ref ? `sb-${ref}-auth-token` : "";
  } catch { return ""; }
}

/** Vrai si `k` est une clé de session écrite par `auth-js` sous `basis` :
 *  la clé elle-même, ses tranches (`basis.0`, `basis.1` — le magasin
 *  découpé des grosses sessions) et son `-code-verifier` (PKCE). Rien
 *  d'autre n'est touché : les clés de la maison (`josan_*`, `state:*`) ne
 *  regardent pas cette fonction. */
export function istSitzungsSchluessel(k, basis) {
  if (!k || !basis) return false;
  const s = String(k);
  return s === basis || s.indexOf(basis + ".") === 0 || s === basis + "-code-verifier";
}

/** Retire du magasin la session rangée sous `basis`. C'est le geste que
 *  `signOut()` refuse de faire précisément quand on en a besoin.
 *  @param {{length:number, key:(i:number)=>string|null, removeItem:(k:string)=>void}} magazin
 *  @param {string} basis clé de base (voir `sitzungsSchluessel`)
 *  @returns {string[]} les clés RÉELLEMENT retirées — la preuve du geste,
 *           vide quand il n'y avait rien ou que le magasin est refusé. */
export function sitzungMagazinLeeren(magazin, basis) {
  const entfernt = [];
  if (!magazin || !basis) return entfernt;
  try {
    for (let i = magazin.length - 1; i >= 0; i--) {
      const k = magazin.key(i);
      if (istSitzungsSchluessel(k, basis)) { magazin.removeItem(k); entfernt.push(k); }
    }
  } catch { /* magasin refusé : c'est déjà le cas dénoncé, on ne le double pas d'une exception */ }
  return entfernt;
}

// ============================================================
//  23.10.2026 — URGENCE PRODUCTION : « Der Dienst ist vorübergehend
//  gesperrt » À UN COMPTE DONT LE MOT DE PASSE ÉTAIT JUSTE.
//
//  Capture d'écran de ce matin, josan-cockpit.de (index-B41FnQFB.js), compte
//  de Disposition. Mesuré dans la foulée : les deux projets Supabase
//  répondaient normalement (une sonde reçoit 400 `invalid_credentials`,
//  aucun 402) — le service n'était PAS coupé. Reproduit sur le bundle de
//  production, réseau intercepté, aucun vrai compte touché : localStorage
//  rempli à ras bord → `signInWithPassword` reçoit sa session (200) →
//  `_saveSession` → `setItem` lève `QuotaExceededError` (« … exceeded the
//  quota ») → `auth-js` relance tout ce qui n'est pas une AuthError →
//  `anmeldeFehlerText` lit « quota » et prend la branche du 402. La phrase
//  exacte de la capture, mot pour mot.
//
//  Ce qui remplit le magasin : le miroir hors ligne de storage.js
//  (`spiegel:<clé>`), copie de chaque valeur lue, dont l'écriture avale son
//  propre échec (« quota plein → tant pis »). Le miroir se tait, et c'est la
//  session — la seule écriture qui ne peut pas se perdre — qui paie. Le même
//  `_saveSession` sert au rafraîchissement horaire du jeton : un magasin
//  plein y coûte la session en plein travail.
//
//  LE REMÈDE : le magasin de session d'`auth-js` passe par l'adaptateur
//  ci-dessous. Quand `setItem` lève pour quota, il retire des miroirs — les
//  plus gros d'abord, et seulement jusqu'à ce que la session tienne — puis
//  réécrit. Un miroir est une COPIE de ce que le serveur détient : la
//  prochaine lecture en ligne le reconstruit. Son `spiegelstand:` part avec
//  lui, pour qu'aucune version ne garantisse un miroir disparu. Rien d'autre
//  n'est touché : ni la file hors ligne (`ausstand*`, des saisies pas encore
//  parties), ni les réglages, ni les autres sessions.
// ============================================================

const SPIEGEL = "spiegel:";

/** Vrai si `e` est le refus du NAVIGATEUR (magasin plein), pas celui du
 *  serveur. Chrome/Edge : `QuotaExceededError`, code 22 ; ancien Firefox :
 *  `NS_ERROR_DOM_QUOTA_REACHED`, code 1014 ; Safari : « The quota has been
 *  exceeded. ». Le 402 de Supabase (`exceed_egress_quota`) n'a aucune de
 *  ces formes, et il garde sa phrase. */
export function istSpeicherVoll(e) {
  if (!e || typeof e !== "object") return false;
  if (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED") return true;
  if (e.code === 22 || e.code === 1014) return true;
  return /exceeded the quota|quota has been exceeded/i.test(String(e.message || ""));
}

/** Les miroirs présents dans `magazin`, du plus gros au plus petit. */
function spiegelNachGroesse(magazin) {
  const liste = [];
  for (let i = 0; i < magazin.length; i++) {
    const k = magazin.key(i);
    if (k && k.indexOf(SPIEGEL) === 0) liste.push({ k, n: String(magazin.getItem(k) || "").length });
  }
  return liste.sort((a, b) => b.n - a.n);
}

/** Retire un miroir et sa version. */
function spiegelEntfernen(magazin, spiegelKey) {
  for (const k of [spiegelKey, "spiegelstand:" + spiegelKey.slice(SPIEGEL.length)]) magazin.removeItem(k);
}

/** Le magasin de session donné à `auth-js` (option `auth.storage`).
 *  `undefined` quand le navigateur n'a pas de magasin : `auth-js` garde
 *  alors son propre repli (mémoire), exactement comme avant.
 *  @param {Storage|null} magazin le localStorage, ou null s'il est refusé. */
//  C5 (14.11.2026) — LE VIDE-MIROIRS EST UN COMPORTEMENT NEUF : il passe donc
//  par un interrupteur, AUS. Le lecteur est posé par src/data/backendFlag.js
//  (`schalterAnGemerkt`), car cet interrupteur sert sur L'ECRAN DE CONNEXION :
//  la carte des interrupteurs du serveur n'est pas encore lue, et un appareil
//  hors ligne ne la lira pas du tout. AUS, l'adaptateur ne retire RIEN et
//  laisse remonter l'erreur, exactement comme sans adaptateur. La PHRASE de
//  l'ecran (« Speicher voll ») n'a pas d'interrupteur : nommer la vraie cause
//  est une correction, pas un comportement neuf.
export const SPEICHER_RAEUMEN_SCHALTER = "anmeldung:speicher_voll_raeumen";
let raeumenLesen = () => false;
/** Pose le lecteur de l'interrupteur (backendFlag.js). */
export function speicherRaeumenSchalterSetzen(f) { raeumenLesen = typeof f === "function" ? f : () => false; }
function raeumenAn() { try { return !!raeumenLesen(SPEICHER_RAEUMEN_SCHALTER); } catch { return false; } }
/** Pour les bancs : remet le lecteur a AUS. */
export function _speicherRaeumenFuerBank() { raeumenLesen = () => false; }
export function sitzungsSpeicher(magazin) {
  if (!magazin) return undefined;
  return {
    getItem: (k) => magazin.getItem(k),
    removeItem: (k) => magazin.removeItem(k),
    setItem(k, wert) {
      try { magazin.setItem(k, wert); return; }
      catch (e) { if (!istSpeicherVoll(e) || !raeumenAn()) throw e; }
      let entfernt = 0;
      for (const { k: spiegelKey } of spiegelNachGroesse(magazin)) {
        spiegelEntfernen(magazin, spiegelKey);
        entfernt++;
        try {
          magazin.setItem(k, wert);
          console.warn(`[auth] Speicher voll — ${entfernt} Offline-Spiegel entfernt, Sitzung gespeichert.`);
          return;
        } catch (e) { if (!istSpeicherVoll(e)) throw e; }
      }
      // Plus aucun miroir à rendre : l'erreur réelle remonte, et l'écran la nomme.
      magazin.setItem(k, wert);
    },
  };
}
