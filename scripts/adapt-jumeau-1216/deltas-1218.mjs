// ============================================================
//  ROUGES 1218 (pose l) — LES DELTAS POSÉS APRÈS LES MIGRATIONS GÉNÉRÉES, au lieu de les régénérer.
//  20261216300000 (plan des signaux) et 20261216400000 (catalogue du jumeau) sont EN PROD : elles ne changent plus. Quand
//  le code bouge, une migration DELTA ramène les bases posées au code ; les bancs « fichier = générateur » comparent alors
//  le générateur au fichier posé PLUS ces deltas (nachDeltas*), jamais un fichier réécrit.
//  · 20261218460000 : D2 relu (ef45556584, B) couvre le geste tagesbericht/repository.js:531 (kannNicht) par
//    d2_tagesbericht_vertretung_absagen#1 ; l'Ablauf du scan tagesbericht_vertretungrpc (1 pas) sort du catalogue du code.
//    Le plan des signaux (vertretung_meldet) suit le pas du code ; la ligne du catalogue part si plus rien ne la cite.
//  · 20261220060000 (AJOUT, « dazu ») : D6 (K-ROUGES-CODE, 20.12.2026) lit le geste LernenKarte.jsx:41 « entscheiden » (profil chefin,
//    auch master) : le catalogue du code a UN Ablauf et UN pas de plus que 20261216400000 (en prod). Le champ `dazu` liste les lignes
//    que le code a et que le fichier posé n'a pas ; le générateur de la migration posée les RETIRE du catalogue du code, la migration
//    delta les INSÈRE. Une migration delta n'écrit jamais une clé.
//  · 20261223652000 (AJOUT, « dazu », 23.12.2026) : D2 range « Art des Auftrags und Vertragspriorität setzen » au pas 2 de « Projekt aufsetzen » ; les pas 2 à 6 deviennent 3 à 7.
//    20261223181000 (h97b, posée en préproduction) en faisait un Ablauf à part ; 652000 retire cette ligne : le geste n'est compté qu'une fois.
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
  Object.freeze({
    migration: "20261220060000_jumeau_katalog_lernen_d6",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    // les lignes AJOUTÉES (le code les a, la migration posée non) ; ablaufGanz : l'Ablauf entier est nouveau (compte des Abläufe)
    dazu: Object.freeze([Object.freeze({ ablaufGanz: true,
      zeile: Object.freeze({ ablauf_id: "d6_v2_lernen_lektion_entscheiden", ablauf_name: "Lektion aus dem Dossier übernehmen oder ablehnen", nr: 1, titel: "Lektion übernehmen oder ablehnen", profil: "chefin", auch: Object.freeze(["master"]), frist_werktage: null }) })]),
  }),
  Object.freeze({
    migration: "20261223652000_jumeau_katalog_vertragsdaten_1223",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    // l'Ablauf existe déjà dans le fichier posé : un pas de plus au milieu, aucun Ablauf de plus (ablaufGanz : false) ; les pas suivants avancent d'un numéro (schiebt)
    dazu: Object.freeze([Object.freeze({ ablaufGanz: false, schiebt: true,
      zeile: Object.freeze({ ablauf_id: "projekte_ablauf_projekt_aufsetzen", ablauf_name: "Projekt aufsetzen: anlegen, Baustellen zuordnen, Soll, Preise, Machbarkeit", nr: 2, titel: "Art des Auftrags und Vertragspriorität setzen", profil: "projektmanager", auch: Object.freeze(["master", "chefin"]), frist_werktage: null }) })]),
  }),
]);

/** Le texte de 20261216300000 tel qu'il serait avec les renvois des deltas (comparaison au générateur). */
export function signalePlanNachDeltas(sql) {
  let t = sql;
  for (const d of DELTAS_1218) for (const [alt, neu] of d.renvois) t = t.split(`'${alt}'`).join(`'${neu}'`);
  return t;
}

/** Le catalogue tel que les migrations GÉNÉRÉES l'ont posé (400000, 201400) : le catalogue du code + les lignes qu'un delta
 *  a retirées depuis, à leur place, moins les lignes qu'un delta a AJOUTÉES depuis (dazu). → { zeilen, ablaeufeDazu } */
export function katalogGepostet(code) {
  const out = [...code]; let ablaeufeDazu = 0;
  for (const d of DELTAS_1218) for (const z of d.zeilen || []) {
    const i = out.findIndex((r) => `${r.ablauf_id}#${r.nr}` === z.nach);
    if (i < 0) throw new Error(`deltas-1218 : ancre ${z.nach} absente du catalogue du code`);
    out.splice(i + 1, 0, { ...z.zeile, auch: [...z.zeile.auch] });
    if (z.ablaufGanz) ablaeufeDazu += 1;
  }
  // AJOUTS (« dazu ») : le code a ces lignes, 20261216400000 (posée) ne les a pas — elles ne sont pas dans le fichier posé
  for (const d of DELTAS_1218) for (const z of d.dazu || []) {
    const i = out.findIndex((r) => r.ablauf_id === z.zeile.ablauf_id && r.nr === z.zeile.nr);
    if (i < 0) throw new Error(`deltas-1218 : ajout ${z.zeile.ablauf_id}#${z.zeile.nr} absent du catalogue du code`);
    out.splice(i, 1);
    if (z.schiebt) out.forEach((r, k) => { if (r.ablauf_id === z.zeile.ablauf_id && r.nr > z.zeile.nr) out[k] = { ...r, nr: r.nr - 1 }; });
    if (z.ablaufGanz) ablaeufeDazu -= 1;
  }
  return { zeilen: out, ablaeufeDazu };
}
