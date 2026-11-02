// ===========================================================================
//  SIM5 O1 · LA SEMAINE VISÉE — PAR SON IDENTITÉ, OU PAR SA PLACE.
//  23.10.2026.
//
//  POURQUOI CETTE RÈGLE SORT D'App.jsx. Elle y vivait dans le corps de
//  l'updater de `setData` (`updateWeek`), donc introuvable depuis un banc :
//  aucun banc de cette maison n'importe App.jsx, et un banc qui recopierait
//  la règle pour la mesurer ne mesurerait que sa copie. Le lot B l'a dit en
//  relisant le correctif du plan (`sim5/integration-batch-b`, cc508dc2d) :
//  « si App.jsx ne s'importe pas, extrais la logique dans une fonction pure
//  et teste-la ». La voici — UNE implémentation, lue par l'écran et par le
//  banc.
//
//  CE QU'ELLE TRANCHE. L'updater de `setData` reçoit l'état LE PLUS RÉCENT,
//  pas celui du rendu. Viser par PLACE, c'est viser un rang dans une liste
//  que l'app recharge : la place peut être vide (la saisie est avalée) ou,
//  bien pire, prise par une AUTRE semaine (la saisie part dans la mauvaise).
//  Viser par TAG supprime le second cas et rend le premier visible.
//
//  LES DEUX FORMES RESTENT, et ce n'est pas une tiédeur : les appelants dont
//  l'indice ne vient PAS du rendu courant (`r.wi`, `e.wi`, `v.wi`, `+wiK`,
//  `nw.wi2`) portent un rang qui a son propre sens, et le tag n'est pas sous
//  leur main. Une chaîne est donc une IDENTITÉ, un nombre une PLACE.
// ===========================================================================

/** L'indice de la semaine visée dans `weeks`.
 *
 *  `ziel` chaîne  → son TAG, cherché dans la liste (identité) ;
 *  `ziel` nombre  → sa PLACE, rendue telle quelle.
 *
 *  Rend `-1` quand un tag ne désigne plus rien, et c'est voulu : l'appelant
 *  voit alors `weeks[-1] === undefined` et doit le DIRE — jamais avaler la
 *  saisie en silence (App.jsx:2422). */
export function wochenIndex(weeks, ziel) {
  const liste = Array.isArray(weeks) ? weeks : [];
  return typeof ziel === "string"
    ? liste.findIndex((w) => w && w.tag === ziel)
    : ziel;
}
