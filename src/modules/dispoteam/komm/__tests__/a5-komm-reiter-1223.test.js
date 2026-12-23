// A5 (23.12.2026) — les onglets de Kommunikation en plein écran : éteint par défaut, au bureau seulement, à la borne du plein écran.
import { it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { KOMM_REITER_SCHALTER, kommReiterAn } from "../kommReiter1223.js";
import { BUREAU } from "../vollbildWunsch.js";
const lies = (f) => readFileSync("src/modules/dispoteam/komm/" + f, "utf8");
afterEach(() => schalterLeserSetzen(null));
it("clé absente : éteinte ; « an » seulement l'allume", () => { schalterLeserSetzen(() => ({})); expect(kommReiterAn()).toBe(false); schalterLeserSetzen(() => ({ [KOMM_REITER_SCHALTER]: "an" })); expect(kommReiterAn()).toBe(true); });
it("la feuille n'agit que sous les deux marques, à la même borne que le plein écran, et après la règle qui cache la bande", () => {
  const css = lies("kommReiter1223.css"); expect(css.replace(/\s/g, "")).toContain("@media" + BUREAU.replace(/\s/g, "")); expect(css.match(/html\[/g)).toHaveLength(2); expect(css.match(/html\[data-komm-voll\]\[data-komm-reiter\]/g)).toHaveLength(2);
  expect(lies("KommVollbild.jsx")).toContain("const an = voll; useKommReiter(an);");
});
