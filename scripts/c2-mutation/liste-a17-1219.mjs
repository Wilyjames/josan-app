// A17 (compte 2, 19.12.2026) · mutations du banc a17-auftrag-ein-fakt-1219 (outil : muter.mjs --bancs-locaux). Attendu : ROUGE.
// « a17-hier » = le code d'avant A17 (id forcé quelle que soit la clé) : la preuve rouge → vert du double compte.
const BANC = "src/modules/v2/propagation/__tests__/a17-auftrag-ein-fakt-1219.test.js";
const F = "src/modules/v2/propagation/geldAuftrag.js";
const AVANT = "...(einFakt ? {} : { id: `ereignis:auftrag_geaendert:projekt:${pid}` })";
export default [
  { id: "a17-hier", banc: BANC, fichier: F, avant: AVANT, apres: "id: `ereignis:auftrag_geaendert:projekt:${pid}`" },
  { id: "a17-toujours-normalise", banc: BANC, fichier: F, avant: AVANT, apres: "...({})" },
  { id: "a17-cle-ignoree", banc: BANC, fichier: F, avant: "einFakt = auftragEinFaktAn() }", apres: "einFakt = false }" },
  { id: "a17-cle-inversee", banc: BANC, fichier: F, avant: "...(einFakt ? {} :", apres: "...(!einFakt ? {} :" },
];
