// ============================================================
//  12.09.2026 — UNE PAGE QUI NAVIGUE NE DOIT PLUS TUER UNE RECETTE.
//
//  MESURE (rejeu des 28 et 29.09.2026) : « Execution context was destroyed,
//  most likely because of a navigation » a produit SEIZE rouges a elle seule,
//  un FAIL et quinze BLOCKED, sur quatre voies (kraftstoff, fahrgemeinschaft,
//  verwaltung, material). Le mecanisme est toujours le meme : une recette
//  recharge (`page.reload({ waitUntil: "domcontentloaded" })` rend la main des
//  le DOM parse), l'app redemarre et redirige, et l'un des `page.evaluate`
//  lances pendant ce redemarrage meurt avec son contexte. L'exception remonte
//  jusqu'au `catch` de `probe.joue`, la recette entiere s'arrete, et le
//  balayage inscrit BLOCKED tout ce qu'elle n'avait pas encore juge. Un seul
//  instant de navigation coute une journee de voie.
//
//  Ce n'est PAS un defaut de l'app : l'app a navigue, ce qu'on lui demandait.
//  C'est un defaut d'instrument, et il se repare a UN endroit : les recettes
//  portent 4711 `page.evaluate`, les reecrire une par une serait le vrai
//  risque.
//
//  CE QU'IL FAUT SAVOIR AVANT DE S'EN SERVIR : un evaluate rejoue peut rejouer
//  un CLIC. Le risque est reel mais borne. Le contexte n'est detruit que si la
//  page s'en va, et une page qui s'en va emporte le rendu du clic ; les
//  ecritures deja parties sont protegees par le compteur en vol
//  (window.__josanInFlight, 94e6b648). Deux reprises au plus, JAMAIS
//  silencieuses : chaque reprise s'inscrit sur la ligne de la sonde
//  (`kontext_zerstoert`), pour qu'un vert obtenu apres reprise se lise comme
//  tel et puisse etre relu si un doute nait.
// ============================================================

/** Les trois phrases par lesquelles Chrome dit « la page que tu interrogeais
 *  n'existe plus ». « Target closed » et « Session closed » n'en sont PAS :
 *  le navigateur, lui, est mort, et rejouer n'y changerait rien. */
export const kontextTot = (e) =>
  /Execution context was destroyed|Cannot find context with specified id|Execution context is not available/i.test(String((e && e.message) || e));

/** Remplace `page.evaluate` par une version qui survit a une navigation.
 *  `ligne.mesures.kontext_zerstoert` compte les reprises. Rend la page. */
export function kontextUeberleben(page, ligne, { versuche = 2, ruhe_s = 20, pause_ms = 600, schlafen = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const roh = page.evaluate.bind(page);
  // La page est-elle revenue a elle ? On interroge son readyState en encaissant
  // l'echec : tant que le contexte manque, la question elle-meme ne se pose pas.
  const ruheAbwarten = async () => {
    const fin = Date.now() + ruhe_s * 1000;
    while (Date.now() < fin) {
      try { if (await roh(() => document.readyState) === "complete") return true; } catch { /* le contexte n'est pas encore la */ }
      await schlafen(250);
    }
    return false;
  };
  page.evaluate = async (...args) => {
    for (let versuch = 0; ; versuch++) {
      try { return await roh(...args); }
      catch (e) {
        if (!kontextTot(e) || versuch >= versuche) throw e;
        if (ligne && ligne.mesures) ligne.mesures.kontext_zerstoert = (ligne.mesures.kontext_zerstoert || 0) + 1;
        await ruheAbwarten();
        await schlafen(pause_ms);
      }
    }
  };
  return page;
}
