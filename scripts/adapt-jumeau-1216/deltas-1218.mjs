// ============================================================
//  ROUGES 1218 (pose l) — LES DELTAS POSÉS APRÈS LES MIGRATIONS GÉNÉRÉES, au lieu de les régénérer.
//  20261216300000 (plan des signaux) et 20261216400000 (catalogue du jumeau) sont EN PROD : elles ne changent plus. Quand
//  le code bouge, une migration DELTA ramène les bases posées au code ; les bancs « fichier = générateur » comparent alors
//  le générateur au fichier posé PLUS ces deltas (nachDeltas*), jamais un fichier réécrit.
//  · 20261218460000 : D2 relu (ef45556584, B) couvre le geste tagesbericht/repository.js:531 (kannNicht) par
//    d2_tagesbericht_vertretung_absagen#1 ; l'Ablauf du scan tagesbericht_vertretungrpc (1 pas) sort du catalogue du code.
//    Le plan des signaux (vertretung_meldet) suit le pas du code ; la ligne du catalogue part si plus rien ne la cite.
// ============================================================
export const DELTAS_1218 = Object.freeze([
  Object.freeze({
    migration: "20261218460000_jumeau_katalog_vertretungrpc",
    renvois: Object.freeze([["tagesbericht_vertretungrpc#1", "d2_tagesbericht_vertretung_absagen#1"]]),
    weg: Object.freeze([["tagesbericht_vertretungrpc", 1]]),
    // la ligne telle que 20261216400000 / 20261217201000 l'ont posée, et sa place dans la liste (après ce pas)
    zeilen: Object.freeze([Object.freeze({ nach: "tagesbericht_steuerungrepository#1", ablaufGanz: true,
      zeile: Object.freeze({ ablauf_id: "tagesbericht_vertretungrpc", ablauf_name: "Vertretung Rpc", nr: 1, titel: "Vertretung Rpc: Kann Nicht", profil: "jedes", auch: Object.freeze([]), frist_werktage: null }) })]),
  }),
]);

/** Le texte de 20261216300000 tel qu'il serait avec les renvois des deltas (comparaison au générateur). */
export function signalePlanNachDeltas(sql) {
  let t = sql;
  for (const d of DELTAS_1218) for (const [alt, neu] of d.renvois) t = t.split(`'${alt}'`).join(`'${neu}'`);
  return t;
}

/** Le catalogue tel que les migrations GÉNÉRÉES l'ont posé (400000, 201400) : le catalogue du code + les lignes qu'un delta
 *  a retirées depuis, à leur place. → { zeilen, ablaeufeDazu } */
export function katalogGepostet(code) {
  const out = [...code]; let ablaeufeDazu = 0;
  for (const d of DELTAS_1218) for (const z of d.zeilen || []) {
    const i = out.findIndex((r) => `${r.ablauf_id}#${r.nr}` === z.nach);
    if (i < 0) throw new Error(`deltas-1218 : ancre ${z.nach} absente du catalogue du code`);
    out.splice(i + 1, 0, { ...z.zeile, auch: [...z.zeile.auch] });
    if (z.ablaufGanz) ablaeufeDazu += 1;
  }
  return { zeilen: out, ablaeufeDazu };
}
