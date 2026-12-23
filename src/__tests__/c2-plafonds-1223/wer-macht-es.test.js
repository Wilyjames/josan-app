// C2-PLAFONDS (23.12.2026) — aucune étape du catalogue sans profil : une nouvelle étape « system » ou « jedes » sans métier nommé rend ce banc rouge.
import fs from "node:fs";
import { it, expect } from "vitest";
import { istProfil } from "../../lib/roles.js";
import { ABLAUF, GESTE, werMacht } from "../../../scripts/plafonds-1223/wer-macht-es.mjs";
const KAT = JSON.parse(fs.readFileSync("docs/ablaeufe-1217/KATALOG.json", "utf8")).ablaeufe;
const SCHRITTE = KAT.flatMap((a) => a.schritte.map((s) => [a.id, s.geste, s.profil]));
it("chaque étape a un profil, et c'est un vrai profil de l'app (ou la personne elle-même)", () => {
  expect(SCHRITTE.filter(([a, g, p]) => !werMacht(a, g, p)).map((x) => x.slice(0, 2).join("|"))).toEqual([]);
  expect([...new Set(SCHRITTE.map((x) => werMacht(...x).profil))].filter((p) => !istProfil(p) && !/^(mitarbeiter|ma|sakra)$/.test(p))).toEqual([]);
});
it("aucune ligne de la table ne vise un Ablauf ou un geste disparu", () => {
  const ids = new Set(KAT.map((a) => a.id)), g = new Set(SCHRITTE.map((x) => `${x[0]}|${x[1]}`));
  expect(Object.keys(ABLAUF).filter((k) => !ids.has(k))).toEqual([]);
  expect(Object.keys(GESTE).filter((k) => !g.has(k))).toEqual([]);
});
