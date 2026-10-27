// ============================================================
//  NAVIGATION · LES RACCOURCIS (décision n°60 « Raccourcis », W3f, 27.10.2026).
//
//  Une entrée de menu qui n'était qu'un DOUBLON d'un onglet reste dans le
//  menu, mais elle ouvre l'écran parent sur cet onglet au lieu d'un second
//  écran. Deux écrans pour la même chose finissent toujours par ne plus dire
//  pareil.
//
//  La clé de vue reste valable partout (droits, adresses, favoris, Josan) :
//  c'est le RENDU qui se redirige. Une ancienne adresse `/matverfolgung` ou un
//  QR `?mat=` arrivent donc sur `material`, onglet QR-Verfolgung.
//
//  Sans droit sur l'écran parent, rien n'est redirigé : on ne fait jamais
//  tomber quelqu'un sur un écran que son profil ne voit pas.
// ============================================================

export const KURZWEGE = Object.freeze({
  matverfolgung: Object.freeze({ view: "material", tab: "verfolgung" }),
});

/** La vue réellement rendue pour une vue choisie. */
export function kurzwegAnsicht(v, allow = []) {
  const k = KURZWEGE[v];
  return k && allow.includes(k.view) ? k.view : v;
}

/** L'onglet que l'écran ouvert doit montrer, horodaté (`t`) pour qu'un
 *  second clic y ramène même après un changement d'onglet. Deux sources : un
 *  raccourci du menu (`KURZWEGE`), ou une cible qui nomme son onglet
 *  (`{ tab }`, p. ex. le lien « In Konditionen bearbeiten »). Sans l'une ni
 *  l'autre : `null`, et l'écran ouvre son onglet d'accueil. */
export function tabZielFuer(v, ziel, allow = [], t = Date.now()) {
  const k = KURZWEGE[v];
  if (k && allow.includes(k.view)) return { view: k.view, tab: k.tab, t };
  if (ziel && ziel.tab) return { view: kurzwegAnsicht(v, allow), tab: ziel.tab, t };
  return null;
}

/** La cible d'onglet si elle vise CET écran, sinon `null`. */
export const tabFuer = (ziel, view) => (ziel && ziel.view === view ? ziel : null);
