// ============================================================
//  ATTRAPE DE PAIE · setupFile vitest (PLANSPIEL-2, 19.12.2026) — chaque module de paie importé par l'app est remplacé
//  par un bouchon PAR NOM (noms.mjs : noms tirés des importeurs non-paie ; aucune lecture de paie). À combiner avec le
//  surveillant de C : TZ=… node --import scripts/paie-garde.wache.mjs node_modules/.bin/vitest run <fichier> \
//    --config scripts/paie-attrappe/vitest.config.mjs --maxWorkers=1     → « [wache] N lectures, 0 paie ».
//  N'affaiblit aucune garde : la wache reste en place et lève sur toute lecture de paie qui passerait quand même.
// ============================================================
import path from "node:path";
import { vi } from "vitest";
import { paieNamen, bouchonObjekt, WURZEL } from "./noms.mjs";

const TABELLE = globalThis.__paieAttrappeTabelle || (globalThis.__paieAttrappeTabelle = paieNamen());
for (const [rel, eintrag] of TABELLE) {
  const abs = path.join(WURZEL, rel);
  vi.doMock(abs, () => bouchonObjekt(eintrag));
}
