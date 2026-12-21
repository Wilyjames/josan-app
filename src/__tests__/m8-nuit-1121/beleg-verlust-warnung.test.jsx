// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°190 — DÉCIDÉ propriétaire, TEXTE FIGÉ M3 rh4a) — TANK · « Beleg verloren » :
//  AVANT DE DÉCLARER UN BELEG PERDU, LE MITARBEITER EST AVERTI DE LA RETENUE SUR SALAIRE.
//
//  Aujourd'hui le bouton « Beleg verloren » (TankMaAktionen) ouvre tout de suite la boîte « Was ist passiert? » et
//  rien ne dit que la règle mène à un Lohnabzug. Sous la clé neuve kraftstoff:beleg_verlust_warnung_1121 (AUS =
//  l'écran d'aujourd'hui) : un avertissement d'abord — titre, texte, case obligatoire, « Beleg als verloren melden »
//  actif seulement case cochée, « Abbrechen » — puis la boîte d'hier. Aucune écriture lohn nouvelle, aucun montant.
//  Moteur de hooks du dépôt (miniHooks.js : ni jsdom ni testing-library). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../modules/anforderungen/__tests__/miniHooks.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const fragen = [];
vi.mock("../../lib/frage.js", () => ({ frage: (o) => { fragen.push(o); return Promise.resolve({ ok: true, text: "im Auto liegen lassen" }); } }));
const R = await import("react");
const N = await import("../../modules/maB3/TankNachtraeglich.jsx");

const CLE = "kraftstoff:beleg_verlust_warnung_1121";
const T = { titel: "Achtung: Abzug vom Lohn", text: "Wenn du den Beleg als verloren meldest, wird der Betrag von deinem Lohn abgezogen. Das ist die Regel.",
  haken: "Ich habe verstanden, dass der Betrag von meinem Lohn abgezogen wird.", knopf: "Beleg als verloren melden", abbrechen: "Abbrechen" };
const OFFEN = { id: "a1", maId: "M1", status: "angenommen", transaktion: { id: "tx1" }, beleg: { id: "b1", status: "fehlt" } };
let gemeldet;
const repo = () => ({ belegVerlustMelden: async (x) => { gemeldet.push(x); return {}; }, anfrageKorrigieren: async () => ({}), anfrageZurueckziehen: async () => ({}) });
const el = (a = OFFEN) => R.createElement(N.TankMaAktionen, { anfrage: a, me: { id: "M1" }, toast: () => {}, repo: repo() });
const knopf = (b, a) => finden(b, "data-a", a)[0];

beforeEach(() => { zuruecksetzen(); fragen.length = 0; gemeldet = []; _readFromFuerBank({ [CLE]: "an" }); });

describe("NUIT 21.11 · Tank n°190 — l'avertissement « Achtung: Abzug vom Lohn » avant « Beleg verloren »", () => {
  it("le cas est bien celui de l'écran : « Beleg verloren » est proposé pour ce Beleg", async () => {
    expect(knopf(await rendern(el(), R), "tkBelegVerloren")).toBeTruthy();
  });
  it("la clé : son nom, lue « an » seulement (témoin des cartes)", () => {
    expect(N.BELEG_VERLUST_WARNUNG_SCHALTER).toBe(CLE); expect(N.belegVerlustWarnungAn()).toBe(true);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(N.belegVerlustWarnungAn(), JSON.stringify(k)).toBe(false); }
  });
  it("clé ALLUMÉE : le tap ouvre l'avertissement, mot pour mot ; la boîte d'hier n'est pas encore ouverte", async () => {
    let b = await rendern(el(), R);
    knopf(b, "tkBelegVerloren").props.onClick({}); b = await rendern(el(), R);
    const w = finden(b, "data-t04", "verlust-warnung")[0];
    expect(w, "l'avertissement est là").toBeTruthy();
    const t = text(w);
    for (const s of [T.titel, T.text, T.haken, T.knopf, T.abbrechen]) expect(t).toContain(s);
    expect(t).not.toMatch(/€|\d+,\d\d/);
    expect(fragen).toEqual([]); expect(gemeldet).toEqual([]);
  });
  it("le bouton « Beleg als verloren melden » reste inactif tant que la case n'est pas cochée ; cochée → la boîte d'hier, puis la déclaration", async () => {
    let b = await rendern(el(), R);
    knopf(b, "tkBelegVerloren").props.onClick({}); b = await rendern(el(), R);
    expect(knopf(b, "tkVerlustMelden").props.disabled).toBe(true);
    knopf(b, "tkVerlustVerstanden").props.onChange({ target: { checked: true } }); b = await rendern(el(), R);
    expect(knopf(b, "tkVerlustMelden").props.disabled).toBe(false);
    knopf(b, "tkVerlustMelden").props.onClick({}); b = await rendern(el(), R);
    expect(fragen).toHaveLength(1); expect(fragen[0].eingabe.label).toBe("Was ist passiert? (Pflicht)");
    expect(gemeldet).toEqual([{ anfrageId: "a1", maId: "M1", grund: "im Auto liegen lassen" }]);
    expect(finden(b, "data-t04", "verlust-warnung")).toHaveLength(0);
  });
  it("« Abbrechen » ferme l'avertissement : rien n'est demandé, rien n'est déclaré ; rouvert, la case est de nouveau vide", async () => {
    let b = await rendern(el(), R);
    knopf(b, "tkBelegVerloren").props.onClick({}); b = await rendern(el(), R);
    knopf(b, "tkVerlustVerstanden").props.onChange({ target: { checked: true } }); b = await rendern(el(), R);
    knopf(b, "tkVerlustAbbrechen").props.onClick({}); b = await rendern(el(), R);
    expect(finden(b, "data-t04", "verlust-warnung")).toHaveLength(0);
    expect(fragen).toEqual([]); expect(gemeldet).toEqual([]);
    knopf(b, "tkBelegVerloren").props.onClick({}); b = await rendern(el(), R);
    expect(knopf(b, "tkVerlustMelden").props.disabled).toBe(true);
  });
  it("cibles : la case est dans un libellé d'au moins 44 px de haut, par une classe nommée (pas de px dans le JSX)", async () => {
    let b = await rendern(el(), R);
    knopf(b, "tkBelegVerloren").props.onClick({}); b = await rendern(el(), R);
    const lab = finden(b, "data-t04", "verlust-haken")[0];
    expect(lab.type).toBe("label"); expect(lab.props.className).toBe("mx-tk-verlust-haken"); expect(lab.props.style).toBeUndefined();
    const css = readFileSync(new URL("../../modules/maB3/ma-b3.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.mx-tk-verlust-haken\{[^}]*min-height:var\(--mx-ziel\)/);
    expect(readFileSync(new URL("../../modules/maB3/TankMa.jsx", import.meta.url), "utf8")).toContain('import "./ma-b3.css"');
  });
  for (const [nom, karte] of [["carte absente", null], ["clé absente", {}], ['"ein"', { [CLE]: "ein" }], ['"AN"', { [CLE]: "AN" }]])
    it(`témoin — clé éteinte (${nom}) : l'écran d'aujourd'hui, le tap ouvre tout de suite « Beleg verloren? »`, async () => {
      _readFromFuerBank(karte);
      let b = await rendern(el(), R);
      knopf(b, "tkBelegVerloren").props.onClick({}); b = await rendern(el(), R);
      expect(finden(b, "data-t04", "verlust-warnung")).toHaveLength(0);
      expect(fragen).toHaveLength(1); expect(fragen[0].titel).toBe("Beleg verloren?");
      expect(gemeldet).toHaveLength(1);
    });
});
