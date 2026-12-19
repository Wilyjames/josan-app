// C2-EINMAL-PUR (I56) · mutations rejouées sur einmal-1219 après la coupe de la paie (outil : muter.mjs --bancs-locaux).
// Attendu : ROUGE pour chacune. Les quatre de MUTATION-BANCS (einmal-*) + trois contre la garde « aucun module lohn
// chargé » : un FAUX fichier lohnFaux1219.js (créé le temps de la mutation, aucune paie réelle) tiré par la copie, par
// le graphe de l'original (statique) et par l'original à l'exécution (dynamique).
import liste from "./liste-1219.mjs";

const V = "src/modules/v2";
const BANC = `${V}/kanal/__tests__/einmal-1219.test.js`;
const FAUX = { fichier: "src/lib/lohnFaux1219.js", contenu: "export const faux = 1;\n" };

export default [
  ...liste.filter((m) => m.banc === BANC),
  { id: "garde-copie-statique", banc: BANC, nouveau: FAUX, plus: [{ fichier: `${V}/kanal/einmal.js`, avant: `import { schalterAn } from "../../../lib/schalterKarte.js";`, apres: `import { schalterAn } from "../../../lib/schalterKarte.js";\nimport { faux } from "../../../lib/lohnFaux1219.js"; void faux;` }] },
  { id: "garde-original-statique", banc: BANC, nouveau: FAUX, plus: [{ fichier: "src/modules/zwillingZustand/kurzHash.js", avant: "export function kurzHash", apres: "export { faux as _faux } from \"../../lib/lohnFaux1219.js\";\nexport function kurzHash" }] },
  { id: "garde-original-dynamique", banc: BANC, nouveau: FAUX, plus: [{ fichier: "src/modules/zwillingZustand/laden.js", avant: `    zustandNeuLesen();\n    return r;\n  } catch (e) { return fehler(e); }\n}\n\n/** Correctif 13.12`, apres: `    zustandNeuLesen(); await import("../../lib/lohnFaux1219.js");\n    return r;\n  } catch (e) { return fehler(e); }\n}\n\n/** Correctif 13.12` }] },
];
