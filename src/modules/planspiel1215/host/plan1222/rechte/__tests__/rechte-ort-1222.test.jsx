// C2-KONZEPT-RECHTE P1 (22.12.2026) — les droits par chantier depuis le bâtiment « Administrator ». Données INVENTÉES, aucun réseau.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../../../../supabase.js", () => ({ supabase: null }));
import { akteurLeserSetzen } from "../../../../../../lib/akteurKarte.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { PIEDS, piedFuer } from "../../../innenPied1221.js";
import * as PIED from "../../../pied1221/baustellenRechte.js";
import { RechteOrt } from "../RechteOrt.jsx";
import { ORT_CSS } from "../ortCss.js";
const KEY = "concept:v2_baustelle_rechte_1222";
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const START = { konten: [{ id: "k1", email: "a@bank.test", drole: "einsatzleiter" }], rechte: { jeKonto: new Map([["k1", ["Nord"]]]), immerOffen: new Set() }, namen: { namen: ["Nord", "Süd"], planGelesen: true }, wahl: "k1", ich: "x" };

describe("droits par chantier dans la ville", () => {
  it("AUS : aucun pied ; AN : seulement « Administrator »", async () => {
    expect(PIEDS).toContain(PIED);
    for (const w of ["aus", null, "ein"]) { schalterLeserSetzen(() => ({ [KEY]: w })); expect(piedFuer("prof.master")).toBe(null); }
    schalterLeserSetzen(() => ({ [KEY]: "an" })); expect(piedFuer("prof.master").pied).toBe(PIED); expect(piedFuer("prof.sakra")).toBe(null);
    expect(piedFuer("prof.master", { an: (k) => k === KEY }).pied).toBe(PIED); expect(await PIED.laden()).toBe(RechteOrt);
  });
  it("l'écran de Stammdaten, avec la restriction posée ; aucun <select>", () => {
    const h = renderToStaticMarkup(<RechteOrt supabase={null} darf start={START} />);
    expect(h).toContain("Wer sieht welche Baustelle"); expect(h).toContain("Sieht nur 1 Baustelle."); expect(h).toContain("Wieder alle Baustellen zeigen"); expect(h).toContain("a@bank.\u2060test"); expect(h).not.toMatch(/<select/);
  });
  it("sans le droit de régler les droits : une phrase, aucun compte", () => {
    akteurLeserSetzen(() => ({ name: "Bank", drole: "einsatzleiter" })); const h = renderToStaticMarkup(<RechteOrt supabase={null} start={START} />); expect(h).toContain("Rechte ändern darf"); expect(h).not.toContain("bank.test");
    akteurLeserSetzen(() => ({ name: "Bank", drole: "master" })); expect(renderToStaticMarkup(<RechteOrt supabase={null} start={START} />)).toContain("Sieht nur 1 Baustelle.");
  });
  it("feuille : aucun px sauf 1px", () => { expect(ORT_CSS.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/); });
});
