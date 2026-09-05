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
