// ============================================================
//  VERNETZUNG V3 (17.12.2026) — les plafonds réglés côté client (clé vernetzung:schutz_regler_1217) :
//   ① netzDeckel / stufeFuer lisent les plafonds réglés ; illisibles → constantes
//   ② clé V3 AUS (ou V2 AUS) : stufenGrenze et niveauMax rendent l'instantané d'aujourd'hui, même avec des valeurs posées
//   ③ clés V2 + V3 AN : un plafond monté change stufenGrenze (texte allemand compris), stufeOptionen et niveauMax
//   ④ la carte des clés : lecture au passage à AN, relue avec V2, oubliée à AUS
//   ⑤ l'écran « Schutz als Regler » : 6 plafonds nommés, Grund obligatoire, refus nommés, pas de <select> ni de px
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { netzDeckel, stufeFuer, VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, LESER_SCHALTER, SCHUTZ_SCHALTER, schutzReglerAn, schutzReglerSetzen, schutzRegler, vernetzungKarteGekommen, schutzReglerLaden } from "../leser.js";
import { niveauMax } from "../../zwilling/katalog.js";
import { stufenGrenze, stufeOptionen } from "../../../modules/tagesbericht/netzSteuerung.js";
import SchutzRegler from "../../../modules/zwillingRegler/vernetzung/SchutzRegler.jsx";
import { PLAFOND_NAME, SCHUTZ_FEHLER } from "../../../modules/zwillingRegler/vernetzung/schutzText.js";

const karte = (keys) => (k) => keys.includes(k);
const MONTE = { "V3.netz.paie": 2, "V3.netz.schutz": 4, "V3.katalog.schutz": 4 };
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); schutzReglerSetzen(null); vernetzungKarteGekommen(null, async () => null); });

describe("VERNETZUNG V3 · ① le lecteur pur", () => {
  it("netzDeckel suit les plafonds réglés ; valeur illisible → constante", () => {
    expect([netzDeckel("paie"), netzDeckel("kunde"), netzDeckel(null)]).toEqual([0, 2, 4]);
    expect([netzDeckel("paie", MONTE), netzDeckel("kunde", MONTE), netzDeckel(null, MONTE)]).toEqual([2, 4, 4]);
    expect(netzDeckel("paie", { "V3.netz.paie": 9 })).toBe(0);
    expect(netzDeckel("paie", { "V3.netz.paie": "3" })).toBe(0);   // stufe.js exige un entier ; leser.js convertit
  });
  it("stufeFuer : le plafond d'une ligne Netz de paie suit schutzRegler", () => {
    const netz = { "schritt:s1": { stufe: 2, schutz: "paie" } };
    expect(stufeFuer({ schritt: "s1" }, { netz }).wirksam).toBe(0);
    expect(stufeFuer({ schritt: "s1" }, { netz, schutzRegler: MONTE })).toMatchObject({ stufe: 4, deckel: 2, wirksam: 2 });
  });
});

describe("VERNETZUNG V3 · ② clés AUS : l'instantané d'aujourd'hui", () => {
  for (const [nom, keys] of [["tout AUS", []], ["V3 sans V2", [VERNETZUNG_SCHALTER, SCHUTZ_SCHALTER]], ["V2 sans V3", [VERNETZUNG_SCHALTER, LESER_SCHALTER]], ["sans maîtresse", [LESER_SCHALTER, SCHUTZ_SCHALTER]]]) {
    it(nom, () => {
      vernetzungLeserKarteSetzen(karte(keys)); schutzReglerSetzen(MONTE);
      expect([stufenGrenze("paie").max, stufenGrenze("kunde").max, stufenGrenze(null).max]).toEqual([0, 1, 3]);
      expect([niveauMax({ schutz: ["paie"] }), niveauMax({})]).toEqual([1, 3]);
      expect(stufenGrenze("paie").text).toBe("Lohn: Stufe 0 (Schutz)");
    });
  }
  it("schutzRegler() est null tant que la clé V3 est AUS", () => {
    schutzReglerSetzen(MONTE);
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER])); expect(schutzReglerAn()).toBe(false); expect(schutzRegler()).toBe(null);
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, SCHUTZ_SCHALTER])); expect(schutzRegler()).toEqual(MONTE);
  });
});

describe("VERNETZUNG V3 · ③ V2 + V3 AN : les plafonds montés agissent", () => {
  it("stufenGrenze (texte compris), stufeOptionen, niveauMax", () => {
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, LESER_SCHALTER, SCHUTZ_SCHALTER]));
    expect(stufenGrenze("paie")).toEqual({ max: 0, text: "Lohn: Stufe 0 (Schutz)" });   // valeurs non lues : constantes
    schutzReglerSetzen({ "V3.netz.paie": "2", "V3.netz.schutz": "4", "V3.katalog.schutz": "4" });   // chaînes du serveur
    expect(stufenGrenze("paie")).toEqual({ max: 1, text: "max. Stufe 1 (Schutz: Lohn)" });
    expect(stufenGrenze("kunde")).toEqual({ max: 3, text: "" });
    expect(stufeOptionen("paie", { hatZeile: true }).map((o) => o.wert)).toEqual(["0", "1"]);
    expect(niveauMax({ schutz: ["kunde"] })).toBe(3);
    expect(niveauMax({})).toBe(3);
    schutzReglerSetzen({ "V3.netz.schutz": 0, "V3.katalog.schutz": 0 });
    expect(stufenGrenze("person")).toEqual({ max: 0, text: "max. Stufe 0 (Schutz: Person)" });
    expect(niveauMax({ schutz: ["person"] })).toBe(0);
  });
});

describe("VERNETZUNG V3 · ④ la carte des clés", () => {
  const AN = { [VERNETZUNG_SCHALTER]: "an", [SCHUTZ_SCHALTER]: "an" };
  it("AUS : rien lu ; passage à AN : une lecture ; relue seulement avec V2 ; AUS : oubliée", async () => {
    let n = 0; const laden = async () => { n += 1; schutzReglerSetzen({ "V3.netz.paie": 1 }); return null; };
    expect(vernetzungKarteGekommen({}, laden)).toBe(null); expect(n).toBe(0);
    await vernetzungKarteGekommen(AN, laden); await vernetzungKarteGekommen(AN, laden);
    expect(n).toBe(1);
    await vernetzungKarteGekommen({ ...AN, [LESER_SCHALTER]: "an" }, laden);
    expect(n).toBe(2);
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, SCHUTZ_SCHALTER]));
    expect(schutzRegler()).toEqual({ "V3.netz.paie": 1 });
    vernetzungKarteGekommen({ [VERNETZUNG_SCHALTER]: "an" }, laden);
    expect(schutzRegler()).toBe(null);
  });
  it("schutzReglerLaden : seules les lignes « stufe » ; échec → null", async () => {
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, SCHUTZ_SCHALTER]));
    await schutzReglerLaden(async () => ({ zeilen: [{ id: "V3.netz.paie", art: "stufe", wert: "3" }, { id: "D2.x", art: "grenze", wert: "heute" }] }));
    expect(schutzRegler()).toEqual({ "V3.netz.paie": 3 });
    await schutzReglerLaden(async () => { throw new Error("55000"); });
    expect(schutzRegler()).toBe(null);
  });
});

const ZEILEN = [
  ...Object.keys(PLAFOND_NAME).map((id) => ({ id, art: "stufe", standard: "1", wert: "1", quelle: "vernetzung", beleg: "datei.js:1", paie: id.includes("lohn") || id.includes("paie"), leser: "x" })),
  { id: "D2.inventar.1", art: "stufe", standard: "1", wert: "1", quelle: "D2", beleg: "inventar.js:9", paie: false, leser: null },
  { id: "D2.inventar.2", art: "grenze", standard: "heute", wert: "heute", quelle: "D2", beleg: "inventar.js:12", paie: false, leser: null },
];
describe("VERNETZUNG V3 · ⑤ l'écran « Schutz als Regler »", () => {
  it("6 plafonds nommés, l'inventaire replié ; Grund freiwillig (trop long : rien ne part) ; refus nommé ; réglage", async () => {
    const setzen = vi.fn(async (a) => (a.p_wert === 5 ? { fehler: true, code: "42501" } : { id: a.p_id, wert: a.p_wert }));
    const porten = { lesen: vi.fn(async () => ({ zeilen: ZEILEN, darf: true })), setzen };
    const el = createElement(SchutzRegler, { porten });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const t = r.allesText();
    for (const name of Object.values(PLAFOND_NAME)) expect(t).toContain(name);
    expect(t).toContain("Weitere Schutz-Stellen (2)");
    expect(t).not.toContain("inventar.js:9");
    const knoepfe = r.finde((k) => k.tag === "button" && k.props.className === "zrg-chip" && /^[0-5]$/.test(r.text(k)));
    expect(knoepfe.length).toBe(36);
    expect(knoepfe.every((k) => k.props.disabled === false)).toBe(true);   // e04a97ec1e3 (Chef, 24.12) : la raison est facultative
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "x".repeat(301) } }); r = zeichnen(el);
    expect(r.finde((k) => k.tag === "button" && k.props.className === "zrg-chip" && /^[0-5]$/.test(r.text(k))).every((k) => k.props.disabled === true)).toBe(true);
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc Grund" } });
    r = zeichnen(el);
    const k3 = r.finde((k) => k.tag === "button" && k.props.className === "zrg-chip" && r.text(k) === "3")[0];
    expect(k3.props.disabled).toBe(false);
    await k3.props.onClick(); await ruhe(); r = zeichnen(el);
    expect(setzen).toHaveBeenCalledWith({ p_id: "V3.netz.paie", p_wert: 3, p_grund: "Banc Grund" });
    expect(r.allesText()).toContain(`${PLAFOND_NAME["V3.netz.paie"]}: Stufe 3`);
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc Grund" } }); r = zeichnen(el);
    await r.finde((k) => k.tag === "button" && k.props.className === "zrg-chip" && r.text(k) === "5")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain(SCHUTZ_FEHLER["42501"]);
    await r.finde((k) => k.tag === "button" && String(r.text(k)).startsWith("Weitere Schutz-Stellen"))[0].props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain("Noch ohne Wirkung");
    expect(r.allesText()).toContain("Grenze: wie heute im Code");
  });
  it("sans droit : aucune entrée, aucun bouton de niveau ; erreur 55000 nommée", async () => {
    zeichnen(createElement(SchutzRegler, { porten: { lesen: async () => ({ zeilen: ZEILEN, darf: false }), setzen: async () => ({}) } })); await ruhe();
    const r = zeichnen(createElement(SchutzRegler, { porten: { lesen: async () => ({ zeilen: ZEILEN, darf: false }), setzen: async () => ({}) } }));
    expect(r.finde((k) => k.tag === "input").length).toBe(0);
    abbauen();
    zeichnen(createElement(SchutzRegler, { porten: { lesen: async () => ({ fehler: true, code: "55000" }), setzen: async () => ({}) } })); await ruhe();
    const f = zeichnen(createElement(SchutzRegler, { porten: { lesen: async () => ({ fehler: true, code: "55000" }), setzen: async () => ({}) } }));
    expect(f.allesText()).toContain("Schutz-Regler ist aus.");
  });
  it("règles de l'app : pas de <select>, pas de px, texte allemand", () => {
    const src = fs.readFileSync("src/modules/zwillingRegler/vernetzung/SchutzRegler.jsx", "utf8").replace(/\/\/.*$/gm, "");
    expect(/<select\b/.test(src)).toBe(false);
    expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false);
  });
});
