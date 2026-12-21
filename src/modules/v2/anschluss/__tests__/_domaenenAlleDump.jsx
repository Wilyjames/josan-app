// K-EMPREINTES-2 — NE TOURNE PAS ICI : avantRendern (src/__tests__/_avantLot1219.js) le copie sous zz-avant-dump.test.jsx dans le worktree
// de l'AVANT (HEAD moins les blocs du lot), où il rend les 4 scènes, clé du lot absente, et écrit { scène: { json, html } } dans AVANT_OUT.
import fs from "node:fs";
import { it, vi } from "vitest";
// la paie n'est jamais chargée (mêmes doublures que le banc)
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { szenen } from "./_domaenenAlleSzenen.js";

it("rend les scènes avec le code d'avant", () => {
  schalterLeserSetzen(null);
  fs.writeFileSync(process.env.AVANT_OUT, JSON.stringify(szenen()));
});
