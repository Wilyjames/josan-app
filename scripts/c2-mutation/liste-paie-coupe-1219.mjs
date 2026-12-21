// C2-BANCS-PAIE-COUPE (I63) · mutations des bancs coupés de la paie (outil : muter.mjs --bancs-locaux). Attendu : ROUGE.
// Le seul banc « autre » (paie chargée par ricochet) : parcours-concept-4-1-4-2. Il n'avait aucune mutation dans
// liste-1219.mjs : trois sur la règle + une contre la garde (FAUX lohnFaux1219.js, aucune paie réelle).
const BANC = "src/modules/v2/modell/__tests__/parcours-concept-4-1-4-2.test.js";
const REGEL = "src/modules/ln/zeitbefundLnRegel1214.js";
const AVANT = "if (!an || !zl || profil !== ZEITBEFUND_LN_ZIEL.profil || zl.id !== ZEITBEFUND_LN_ZIEL.ziel || zl.regeln.includes(ZEITBEFUND_LN_REGEL)) return zl;";
const R = (id, apres) => ({ id, banc: BANC, fichier: REGEL, avant: AVANT, apres });

export default [
  R("zb-ln-idempotence", "if (!an || !zl || profil !== ZEITBEFUND_LN_ZIEL.profil || zl.id !== ZEITBEFUND_LN_ZIEL.ziel) return zl;"),
  R("zb-ln-profil", "if (!an || !zl || zl.id !== ZEITBEFUND_LN_ZIEL.ziel || zl.regeln.includes(ZEITBEFUND_LN_REGEL)) return zl;"),
  R("zb-ln-aus", "if (!zl || profil !== ZEITBEFUND_LN_ZIEL.profil || zl.id !== ZEITBEFUND_LN_ZIEL.ziel || zl.regeln.includes(ZEITBEFUND_LN_REGEL)) return zl;"),
  { id: "zb-ln-garde-lohn", banc: BANC, nouveau: { fichier: "src/lib/lohnFaux1219.js", contenu: "export const faux = 1;\n" },
    plus: [{ fichier: REGEL, avant: `import { schalterAn } from "../../data/backendFlag.js";`, apres: `import { schalterAn } from "../../data/backendFlag.js";\nimport { faux } from "../../lib/lohnFaux1219.js"; void faux;` }] },
];
