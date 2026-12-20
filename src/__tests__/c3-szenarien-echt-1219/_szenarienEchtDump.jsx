// K-EMPREINTES-2 — NE TOURNE PAS ICI : avantRendern (src/__tests__/_avantLot1219.js) le copie sous zz-avant-dump.test.jsx dans le worktree
// de l'AVANT (HEAD moins les 2 blocs du lot dans V2Zwilling.jsx), où il rend V2Szenarien pour les 4 cartes de base, clé du lot absente,
// et écrit { "<carte JSON>": HTML } dans AVANT_OUT.
import fs from "node:fs";
import { it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { V2Szenarien } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const R3 = "concept:v2_ecran_szenarien_1218";
export const BASEN = [{}, { [R3]: "an" }, { [ECHT]: "an" }, { [R3]: "an", [ECHT]: "an" }];

it("rend V2Szenarien avec le code d'avant", () => {
  const out = {};
  for (const basis of BASEN) { _readFromFuerBank(basis); out[JSON.stringify(basis)] = renderToStaticMarkup(createElement(V2Szenarien, {})); }
  _readFromFuerBank(null);
  fs.writeFileSync(process.env.AVANT_OUT, JSON.stringify(out));
});
