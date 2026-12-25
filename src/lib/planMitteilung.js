// ============================================================
//  LENTEUR 06.11 · POINT 5a — « Plan senden » REMPLACE au lieu d'empiler.
//  Mesure prod (06.11, lecture seule) : `state:msgs` 504 messages, 475 662 o ;
//  55 groupes « même MA, même jour, de la Dispo » portent 298 messages en trop
//  (254 483 o dans ces groupes). Chaque « Plan senden » ajoutait un message
//  complet par salarié (`planSenden.js`, `[...p, ...add]`), sans jamais retirer
//  l'envoi précédent de la même semaine.
//  Règle (pure, sans import) :
//   · un message de plan porte `planTag` (le tag de la semaine envoyée) ;
//   · à l'insertion, un message de plan PLUS ANCIEN du même MA (`maId`), de la
//     même semaine (`planTag`), venu de la Dispo et PAS ENCORE LU par le MA
//     (`rm !== true`) est retiré de la liste ;
//   · ce qui est retiré est RENDU (`ersetzt`) : l'appelant l'archive, il ne
//     l'efface jamais (règle du dépôt : on archive, on ne supprime pas) ;
//   · un message lu par le MA, un message sans `planTag` (tous ceux d'avant),
//     tout autre sujet : intouchés.
//  Branché le 25.12.2026 par lib/planErsetzt1225.js (clé planung:plan_ersetzt_ungelesen_1225 ; le remplacé reste dans le nouveau). Idée du 06.11. :
//  `planTag: week.tag` dans l'objet poussé, et `setMsgs((p) => planMitteilungenEinfuegen(p, add).liste)`.
//  Banc : src/__tests__/lenteur-0611/l5a-plan-ersetzt.test.js
// ============================================================

/** Le message est-il un envoi de plan remplaçable par `neu` ? */
export function ersetzbar(alt, neu) {
  return !!(alt && neu && alt.from === "dispo" && alt.planTag && neu.planTag
    && String(alt.planTag) === String(neu.planTag)
    && alt.maId != null && String(alt.maId) === String(neu.maId)
    && alt.rm !== true && alt.id !== neu.id);
}

/** Insère `add` dans `alt` ; rend { liste, ersetzt } (ersetzt = les anciens retirés, à archiver). */
export function planMitteilungenEinfuegen(alt, add) {
  const vorher = Array.isArray(alt) ? alt : [];
  const neu = (Array.isArray(add) ? add : []).filter(Boolean);
  const ersetzt = [];
  const liste = vorher.filter((m) => {
    if (neu.some((n) => ersetzbar(m, n))) { ersetzt.push(m); return false; }
    return true;
  });
  return { liste: [...liste, ...neu], ersetzt };
}
