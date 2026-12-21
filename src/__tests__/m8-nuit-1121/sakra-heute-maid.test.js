// ============================================================
//  M8 · nuit 22.11.2026 — n°457 · « Heute » et la nav jugent « suis-je le Sakra ? » au maId, comme le Plan.
//  Sous `read_from["ma:sakra_maid_1121"] = "an"` (fiche docs/schalter/ma-sakra-maid-1121.md), le Plan et le compteur
//  LN jugent au maId ; deux lecteurs restaient au NOM :
//   1. maHeute/logic.js `binSakra` (MaHeute « du bist Sakra », aufgabenQuellen « Präsenz deines Teams melden ») ;
//   2. App.jsx, nav MA : `rolle={istSakra(data,name)…}` (« Profil · Sakra »).
//  Sous la clé ET avec un maId de session : `sakraBinIch` (le juge du Plan) et `istSakraRolle` (une de MES cases,
//  `istMeineSchicht`, porte une fonction `traegtLn`). AUS ou sans maId : l'app d'hier (gleicherName / istSakra).
//  Monde INVENTÉ (le même que le harnais de preuve) : deux fiches « Testa Gleich » ma-a (150 SA, seul Sakra du Kasten)
//  et ma-b (100 SI) ; une renommée (case « Testa Altname » maId ma-r, fiche « Testa Neuname » ma-r).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { heuteSchichten } from "../../modules/maHeute/logic.js";
import { istSakra } from "../../modules/ln/logic.js";

const KLE = "ma:sakra_maid_1121";
const GLEICH = "Testa Gleich", ALT = "Testa Altname", NEU = "Testa Neuname", KOLL = "Kollege Erfunden";
const TAG = "23.11-29.11.26", MONTAG = new Date(2026, 10, 23).toISOString();
const JETZT = new Date(2026, 10, 23, 9, 0);   // lundi 23.11, pendant la Schicht 07:00–12:00
const lies = (p) => fs.readFileSync(p, "utf8");
const lade = () => import("../../lib/sakraMaId.js");

function kasten(titel, d, pers) {
  const days = Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i === d ? "07:00-12:00" : "", kunde: i === d ? "Kunde Erfunden" : "" }));
  const titles = Array.from({ length: 7 }, (_, i) => (i === d ? titel : ""));
  return { titles, days, pers: pers.map((pd) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? pd : {})) })) };
}
const welt = (pers, ma) => ({ weeks: [{ tag: TAG, monday: MONTAG, blocks: [kasten("Baustelle Erfunden-Süd", 0, pers)] }], stammdaten: { mitarbeiter: ma } });
const weltHomo = () => welt([
  { gemeldet: GLEICH, maId: "ma-a", funktion: "150 SA" },
  { gemeldet: GLEICH, maId: "ma-b", funktion: "100 SI" },
  { gemeldet: KOLL, maId: "ma-k", funktion: "100 SI" }],
[{ id: "ma-a", name: GLEICH }, { id: "ma-b", name: GLEICH }, { id: "ma-k", name: KOLL }]);
const weltUmben = () => welt([
  { gemeldet: ALT, maId: "ma-r", funktion: "150 SA" },
  { gemeldet: KOLL, maId: "ma-k", funktion: "100 SI" }],
[{ id: "ma-r", name: NEU }, { id: "ma-k", name: KOLL }]);

/** Ce que « Heute » montre : « du bist Sakra » (MaHeute.jsx) et le nombre de tâches Präsenz (aufgabenQuellen.js,
 *  même condition : `s.binSakra && s.team.length`, personne encore annoncé). */
const heute = (w, name, maId) => {
  const l = heuteSchichten(w, name, maId, JETZT);
  return { schichten: l.length, duBistSakra: l.some((s) => s.binSakra), praesenz: l.filter((s) => s.binSakra && s.team.length).length };
};
const rolle = async (w, name, maId) => { const { istSakraRolle } = await lade(); return typeof istSakraRolle === "function" ? istSakraRolle(w, name, maId) : "absent"; };

afterEach(() => _readFromFuerBank(null));

describe("n°457 · AN : Heute juge « du bist Sakra » au maId (le juge du Plan)", () => {
  it("homonyme B (ma-b, 100 SI) : pas Sakra, aucune tâche Präsenz", () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = heute(weltHomo(), GLEICH, "ma-b");
    expect(r.schichten).toBeGreaterThan(0);
    expect(r.duBistSakra).toBe(false);
    expect(r.praesenz).toBe(0);
  });
  it("homonyme A (ma-a, 150 SA) : Sakra, tâche Präsenz", () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = heute(weltHomo(), GLEICH, "ma-a");
    expect(r.duBistSakra).toBe(true);
    expect(r.praesenz).toBeGreaterThan(0);
  });
  // La case de R porte l'ANCIEN nom : Heute ne la liste que sous maheute:homonym_maid_1121 + mae:client (meineSchicht au
  // maId, autre clé, hors de ce lot). Sous ma:sakra_maid_1121 seule, Heute ne montre aucune Schicht à R (constaté, inchangé).
  it("renommée R (case « Testa Altname » ma-r, fiche « Testa Neuname » ma-r) : Sakra", () => {
    _readFromFuerBank({ [KLE]: "an", "mae:client": "an", "maheute:homonym_maid_1121": "an" });
    const r = heute(weltUmben(), NEU, "ma-r");
    expect(r.schichten).toBeGreaterThan(0);
    expect(r.duBistSakra).toBe(true);
    expect(r.praesenz).toBeGreaterThan(0);
  });
  it("sans maId de session : le nom, comme aujourd'hui", () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(heute(weltHomo(), GLEICH, "").duBistSakra).toBe(true);
  });
  it("renommée R, ma:sakra_maid_1121 seule : Heute ne liste pas sa case (ancien nom) — inchangé par ce lot", () => {
    _readFromFuerBank({ [KLE]: "an", "mae:client": "an" });
    expect(heute(weltUmben(), NEU, "ma-r").schichten).toBe(0);
  });
  it("trois clés (avec maheute:homonym) · homonyme B : sa seule case, pas Sakra", () => {
    _readFromFuerBank({ [KLE]: "an", "mae:client": "an", "maheute:homonym_maid_1121": "an" });
    const r = heute(weltHomo(), GLEICH, "ma-b");
    expect(r.schichten).toBe(1);
    expect(r.duBistSakra).toBe(false);
    expect(r.praesenz).toBe(0);
  });
});

describe("n°457 · AUS : Heute à l'identique d'aujourd'hui (le nom)", () => {
  it("deux clés voisines sans la nôtre · homonyme B : Sakra au nom (comportement d'hier)", () => {
    _readFromFuerBank({ "mae:client": "an", "maheute:homonym_maid_1121": "an" });
    expect(heute(weltHomo(), GLEICH, "ma-b").duBistSakra).toBe(true);
  });
  it("homonyme B : Sakra au nom (comportement d'hier), A aussi", () => {
    expect(heute(weltHomo(), GLEICH, "ma-b").duBistSakra).toBe(true);
    expect(heute(weltHomo(), GLEICH, "ma-b").praesenz).toBeGreaterThan(0);
    expect(heute(weltHomo(), GLEICH, "ma-a").duBistSakra).toBe(true);
  });
  it("renommée : pas Sakra au nom (comportement d'hier ; sa Schicht listée par maheute:homonym)", () => {
    _readFromFuerBank({ "mae:client": "an", "maheute:homonym_maid_1121": "an" });
    const r = heute(weltUmben(), NEU, "ma-r");
    expect(r.schichten).toBeGreaterThan(0);
    expect(r.duBistSakra).toBe(false);
  });
  it("la ligne de logic.js passe par sakraBinIch (sous AUS : gleicherName, gardé par sak.name)", () => {
    const src = lies("src/modules/maHeute/logic.js");
    expect(src).toContain("binSakra: !!(sak && sak.name && sakraBinIch(sak, { eins: alle, block: e.block, tag: e.tag }, name, maId))");
    expect(src).not.toContain("binSakra: !!(sak && sak.name && gleicherName(sak.name, name))");
    expect(lies("src/modules/maHeute/aufgabenQuellen.js")).toContain("if (s.binSakra && s.team.length) {");
  });
});

describe("n°457 · la nav MA (« Profil · Sakra ») : istSakraRolle", () => {
  it("AN · homonyme B : pas Sakra ; A : Sakra ; renommée R : Sakra", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await rolle(weltHomo(), GLEICH, "ma-b")).toBe(false);
    expect(await rolle(weltHomo(), GLEICH, "ma-a")).toBe(true);
    expect(await rolle(weltUmben(), NEU, "ma-r")).toBe(true);
    expect(await rolle(weltHomo(), KOLL, "ma-k")).toBe(false);
  });
  it("AN sans maId : istSakra (le nom), même résultat", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    for (const [w, n] of [[weltHomo(), GLEICH], [weltUmben(), NEU], [weltHomo(), KOLL]]) {
      expect(await rolle(w, n, "")).toBe(istSakra(w, n));
      expect(await rolle(w, n, null)).toBe(istSakra(w, n));
    }
  });
  it("AUS : istSakra (le nom) — B Sakra, renommée pas Sakra, comme aujourd'hui", async () => {
    expect(await rolle(weltHomo(), GLEICH, "ma-b")).toBe(true);
    expect(await rolle(weltUmben(), NEU, "ma-r")).toBe(false);
    for (const [w, n, id] of [[weltHomo(), GLEICH, "ma-b"], [weltHomo(), GLEICH, "ma-a"], [weltUmben(), NEU, "ma-r"], [weltHomo(), KOLL, "ma-k"]]) {
      expect(await rolle(w, n, id)).toBe(istSakra(w, n));
    }
    expect(await rolle(null, GLEICH, "ma-b")).toBe(false);
  });
  it("App.jsx : la nav lit istSakraRolle avec le maId de session (me&&me.id), l'ancienne forme a disparu", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app.split('rolle={istSakraRolle(data,name,me&&me.id)?tt("Sakra"):""}').length - 1).toBe(1);
    expect(app).not.toContain('rolle={istSakra(data,name)?tt("Sakra"):""}');
    expect(app.split('import { istSakraRolle } from "../lib/sakraMaId.js";').length - 1).toBe(1);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("le delta nommé _n457-quelle-delta.js est strict : chaque forme neuve 1×, et rend les formes d'avant", async () => {
    const { N457_QUELLE, mitN457Delta } = await import("../_n457-quelle-delta.js");
    const app = lies("src/legacy/App.jsx");
    for (const d of N457_QUELLE) expect(app.split(d.neu).length - 1).toBe(1);
    const alt = mitN457Delta(app);
    for (const d of N457_QUELLE) { expect(alt).toContain(d.alt); expect(alt).not.toContain(d.neu); }
    expect(alt.split("\n").length).toBe(app.split("\n").length);
    expect(() => mitN457Delta("rien")).toThrow(/trouvé 0×/);
  });
});
