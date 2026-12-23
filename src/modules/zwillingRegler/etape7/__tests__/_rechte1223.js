// RECHTE-1223 (d132fa7c007, clé planspiel:rechte_1223, AUS) : LISTE FERMÉE des deux lignes ajoutées à ReglerSeite.jsx, mot pour mot. Ziele et Autonomie disent
// « nur ansehen » à qui ne règle pas. Retirées avant de compter les lignes : une troisième ligne reste rouge.
export const RECHTE_ZEILEN = Object.freeze([
  "  const darfSoll = tiefDarf(darf), darfSim = simulierenDarf(darf);   // RECHTE-1223",
  "      <NurAnsehen darf={darf} klasse=\"zrg-hinweis\" />",
]);
/** ReglerSeite.jsx sans ces deux lignes ; chacune doit y être exactement une fois. */
export function ohneRechte1223(text) {
  const z = String(text).split("\n");
  for (const l of RECHTE_ZEILEN) { if (z.filter((x) => x === l).length !== 1) throw new Error(`NON PROUVÉ : ReglerSeite.jsx : ligne de RECHTE-1223 absente ou en double : ${l.trim()}`); z.splice(z.indexOf(l), 1); }
  return z.join("\n");
}
