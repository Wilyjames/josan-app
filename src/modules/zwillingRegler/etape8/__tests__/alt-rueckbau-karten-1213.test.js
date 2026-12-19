// ============================================================
//  Z1 · ÉTAPE 8 COMPLÈTE (13.12.2026, clé zwilling:alt_rueckbau_1213) — BANC « L'ANCIEN SE TAIT ».
//   ① la carte « Verteilung übernehmen » (zwilling:verteilung_1204), qui double le catalogue, se cache quand le
//      catalogue seul distribue (rueckbau AN + catalogue AN) ; AUS : comme hier ; R214 (13.12) : la carte elle-même est retirée du dépôt
//   ② « Meine Schritte » lit zwilling_meine_ablaeufe SEUL : une étape d'hier (moteur, Netz) n'entre que si le catalogue
//      me la donne (elle garde alors son geste) ; les Aufträge restent ; nurKatalog faux : la liste d'hier, à l'identique
//  Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { verteilungHier, katalogErsetzt } from "../../../tagesbericht/zwillingVerteilung.js";
import { fokusEintraege } from "../../../tagesbericht/meinZwillingFokus.js";
import { RUECKBAU_SCHALTER } from "../schalter.js";
import { VERTEILUNG_SCHALTER as KATALOG } from "../../stand.js";

const ALT = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:verteilung_1204": "an" };
beforeEach(() => { KARTE.an = new Set(); schalterLeserSetzen(() => ({ ...ALT, ...Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) })); });   // DOSSIER (19.12, A61) : + la carte du mock (zwillingRegler lit le lecteur pur)
afterEach(() => { schalterLeserSetzen(null); });

describe("① la carte qui double le catalogue", () => {
  it("AUS (ou catalogue éteint) : montée comme hier ; AN avec le catalogue : cachée", () => {
    expect(verteilungHier({ steuerung: true }, "chefin")).toBe(true);
    KARTE.an.add(RUECKBAU_SCHALTER);
    expect(verteilungHier({ steuerung: true }, "chefin")).toBe(true);   // catalogue éteint : rien n'est retiré
    KARTE.an.delete(RUECKBAU_SCHALTER); KARTE.an.add(KATALOG);
    expect(verteilungHier({ steuerung: true }, "chefin")).toBe(true);   // étape 1 seule : la carte reste
    KARTE.an.add(RUECKBAU_SCHALTER);
    expect(katalogErsetzt()).toBe(true);
    expect(verteilungHier({ steuerung: true }, "chefin")).toBe(false);
  });
  it("R214 (13.12.2026) : la carte est retirée du dépôt et du Cockpit ; sa logique et son style (repris par Profil-Verteilung) restent", () => {
    expect(fs.existsSync("src/modules/tagesbericht/components/VerteilungKarte.jsx")).toBe(false);
    const cockpit = fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8");
    expect(cockpit).not.toMatch(/(?<!Profil)VerteilungKarte|verteilungHier/);
    expect(cockpit).toContain("<ProfilVerteilungKarte />");
    expect(fs.readFileSync("src/modules/tagesbericht/components/ProfilVerteilungKarte.jsx", "utf8")).toContain('from "../verteilungStil.jsx"');
    expect(fs.existsSync("src/modules/tagesbericht/zwillingVerteilung.js")).toBe(true);
    expect(fs.readFileSync("src/modules/tagesbericht/verteilungStil.jsx", "utf8")).toContain("export { S as VERTEILUNG_STIL, Chevron as VerteilungChevron };");
  });
});

describe("② « Meine Schritte » : le catalogue seul", () => {
  const S = (id, name, nr, titel) => ({ aufgabe_id: id, name, nr, titel, frist: "2026-12-15", funktion: "Einsatzleitung" });
  const schritte = [S("a1", "Ablauf Eins", 1, "Schritt eins"), S("a2", "Ablauf Zwei", 2, "Schritt zwei")];
  const netz = [{ vorgang: "v1", name: "Ablauf Netz", nr: 1, titel: "Netz eins" }, { vorgang: "v2", name: "Ablauf Drei", nr: 3, titel: "Drei" }];
  const auftraege = [{ id: "t1", titel: "Auftrag erfunden", frist: "2026-12-16" }];
  const katalog = [{ aufgabe_id: "a1", name: "Ablauf Eins", nr: 1, titel: "Schritt eins", kette_id: "k1" },
    { aufgabe_id: "x9", name: "Ablauf Drei", nr: 3, titel: "Drei", kette_id: "k3" }];
  it("nurKatalog : une étape d'hier n'entre que si le catalogue la donne ; elle garde son geste ; les Aufträge restent", () => {
    const e = fokusEintraege({ schritte, netz, auftraege, katalog, nurKatalog: true }, "2026-12-14");
    expect(e.map((x) => `${x.art}:${x.titel}`).sort()).toEqual(["auftrag:Auftrag erfunden", "netz:Drei", "schritt:Schritt eins"]);
  });
  it("nurKatalog faux ou absent : la liste d'hier, à l'identique", () => {
    const hier = fokusEintraege({ schritte, netz, auftraege, katalog }, "2026-12-14");
    expect(fokusEintraege({ schritte, netz, auftraege, katalog, nurKatalog: false }, "2026-12-14")).toEqual(hier);
    expect(hier.map((x) => x.titel)).toContain("Schritt zwei");
  });
  it("l'écran et Josan passent nurKatalog sous l'étape 8 (rueckbau + catalogue)", () => {
    expect(fs.readFileSync("src/modules/tagesbericht/components/MeinZwillingFokus.jsx", "utf8")).toContain("{ katalog, nurKatalog: katalogAllein() }");
    expect(fs.readFileSync("src/lib/assistent/wissen/gruppe-zwilling.js", "utf8")).toContain("nurKatalog: katOk && rueckbauAn() && katalogVerteilungAn()");
  });
});
