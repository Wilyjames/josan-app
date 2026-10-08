// ============================================================
//  08.10.2026 · WORTLAUT 473 et 517, LOT H4 : LES TROIS CARTES DU ZEITBEFUND
//  DE LA DÉMO VIVENT AUSSI DANS LE MAGASIN.
//
//  CE QUI A ÉTÉ MESURÉ (recette U-ZE-04 de la Seitenabdeckung, démo locale) :
//  une ligne dont les heures réelles étaient déjà saisies PERDAIT ses heures
//  à l'écran dès qu'on reprenait les Planzeiten des autres lignes du Kasten.
//
//  LA CAUSE. Le chargement de la démo (App.jsx, l'effet « Charge la DÉMO en
//  local ») posait `ist`, `anwesen` et `psaq` dans l'état React de l'hôte
//  SEULEMENT, jamais dans le magasin. Or l'écran Zeiterfassung relit lui-même
//  les trois magasins (clause 311) et ne garde la copie de l'hôte que tant
//  que le magasin est vide. La première écriture d'une porte du Zeitbefund
//  (`spiegelEintrag`, une case à la fois sur la vérité fraîche du magasin)
//  créait donc un magasin qui ne portait QUE la case écrite : l'écran passait
//  à cette copie, et la mesure semée disparaissait. La porte elle-même ne
//  pouvait pas voir la mesure (« schon erfasst » se lit au magasin), ni la
//  paie, ni la feuille du client.
//
//  LA RÈGLE. Le magasin porte ce que l'écran montre. Au chargement de la
//  démo, chaque carte semée est versée dans le magasin ; ce qu'une écriture y
//  a déjà posé l'emporte, case par case (une écriture est plus jeune qu'un
//  semis). Hors de la démo, rien n'est écrit : la production charge ces
//  cartes depuis le magasin, elle n'a rien à y verser.
// ============================================================

export const HOST_MAGAZINE = Object.freeze(["ist", "anwesen", "psaq"]);

/** Verse les cartes semées de la démo dans le magasin.
 *  @param {object} S les `demoStates` de `demoData()`
 *  @param {{demo:boolean, sGet:Function, sSet:Function, sSeriell:Function}} portes
 *  @returns {Promise<string[]>} les clés écrites */
export async function demoHostMagazineVersen(S, { demo, sGet, sSet, sSeriell } = {}) {
  if (!demo || !S || typeof S !== "object") return [];
  const geschrieben = [];
  for (const name of HOST_MAGAZINE) {
    const saat = S[name];
    if (!saat || typeof saat !== "object" || !Object.keys(saat).length) continue;
    const key = "state:" + name;
    await sSeriell(key, async () => {
      const frisch = await sGet(key, null);
      const vorhanden = frisch && typeof frisch === "object" ? frisch : {};
      await sSet(key, { ...saat, ...vorhanden });
    });
    geschrieben.push(key);
  }
  return geschrieben;
}
