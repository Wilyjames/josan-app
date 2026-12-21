// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) · C37 — le Fahrer du Wochenplan au permis expiré : un
//  AVERTISSEMENT à la planification (einsatzsteuerung/logic.js#befund, couche B), sous
//  read_from["planung:fahrer_fuehrerschein_warnung_1130"] (AUS). Aucun blocage (couche A et
//  `erlaubt` intacts), rien sur Plansperre ni sur l'envoi. DONNÉES INVENTÉES.
//   ① AUS (aujourd'hui) : le Fahrer au permis expiré ne dit rien (rouge du besoin)
//   ② AN : la case « auto » d'un homme au permis échu au jour de la Schicht → couche B
//      fahrer_fuehrerschein, avec la date ; `erlaubt` reste vrai, la couche A ne bouge pas
//   ③ AN : pas Fahrer, permis valide ce jour-là (même échu plus tard), permis absent, date illisible → rien
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { befund, planungsKontext, HINWEIS, REPARATUR, EBENE, FAHRER_FS_WARNUNG_SCHALTER } from "../../modules/einsatzsteuerung/logic.js";

afterEach(() => { _readFromFuerBank({}); });
const SD = { mitarbeiter: [
  { id: "l6-ma-alt", name: "Fahrer Alt", funktionen: ["Helfer"] },
  { id: "l6-ma-gut", name: "Fahrer Gut", funktionen: ["Helfer"] },
  { id: "l6-ma-ohne", name: "Fahrer Ohne", funktionen: ["Helfer"] },
] };
const FS = (ma, ablaufAm) => ({ id: "dok-fs-" + ma, mitarbeiterId: ma, typId: "typ-fuehrerschein", ablaufAm, deletedAt: null });
const K = planungsKontext({ stammdaten: SD, maDokumente: [FS("l6-ma-alt", "2026-11-20"), FS("l6-ma-gut", "2026-12-05")], dokumentTypen: [] });
const Z = (name, id, auto) => ({ gemeldet: name, maId: id, abgerechnet: "", abMaId: "", funktion: "Helfer", auto });
const ENT = (posten, datum = "2026-12-01") => ({ datum, tag: 1, baustelle: "L6-Baustelle", posten: posten.map((z) => ({ zelle: z, funktion: "Helfer" })) });
const fsWarn = (r) => r.b.filter((x) => x.code === HINWEIS.FUEHRERSCHEIN);

describe("L6 v2 · C37 — Fahrer au permis expiré dans le Wochenplan", () => {
  it("① AUS : aucun mot (le plan d'aujourd'hui)", () => {
    _readFromFuerBank({});
    expect(fsWarn(befund(K, ENT([Z("Fahrer Alt", "l6-ma-alt", "x")])))).toEqual([]);
  });
  it("② AN : avertissement en couche B, avec la date ; rien ne bloque", () => {
    _readFromFuerBank({ [FAHRER_FS_WARNUNG_SCHALTER]: "an" });
    const aus = (() => { _readFromFuerBank({}); return befund(K, ENT([Z("Fahrer Alt", "l6-ma-alt", "x")])); })();
    _readFromFuerBank({ [FAHRER_FS_WARNUNG_SCHALTER]: "an" });
    const r = befund(K, ENT([Z("Fahrer Alt", "l6-ma-alt", "x")]));
    expect(fsWarn(r).map((x) => [x.ebene, x.wer, x.text, x.fix, x.ablaufAm])).toEqual([[EBENE.B, "Fahrer Alt",
      "Fahrer mit abgelaufenem Führerschein (seit 20.11.2026)", REPARATUR[HINWEIS.FUEHRERSCHEIN], "2026-11-20"]]);
    expect(r.erlaubt).toBe(true);
    expect(r.a).toEqual(aus.a);
    expect(r.erlaubt).toBe(aus.erlaubt);
    expect(r.b.filter((x) => x.code !== HINWEIS.FUEHRERSCHEIN)).toEqual(aus.b);
  });
  it("③ AN : pas Fahrer, permis valide ce jour, permis absent, date illisible → rien", () => {
    _readFromFuerBank({ [FAHRER_FS_WARNUNG_SCHALTER]: "an" });
    expect(fsWarn(befund(K, ENT([Z("Fahrer Alt", "l6-ma-alt", "")])))).toEqual([]);                       // pas Fahrer
    expect(fsWarn(befund(K, ENT([Z("Fahrer Alt", "l6-ma-alt", "x")], "2026-11-20")))).toEqual([]);        // dernier jour valide
    expect(fsWarn(befund(K, ENT([Z("Fahrer Gut", "l6-ma-gut", "x")])))).toEqual([]);                      // valide ce jour-là
    expect(fsWarn(befund(K, ENT([Z("Fahrer Gut", "l6-ma-gut", "x")], "2026-12-06")))).toHaveLength(1);    // échu ensuite
    expect(fsWarn(befund(K, ENT([Z("Fahrer Ohne", "l6-ma-ohne", "x")])))).toEqual([]);                    // aucun permis : le doute n'avertit pas
    const K2 = planungsKontext({ stammdaten: SD, maDokumente: [FS("l6-ma-alt", "bald")], dokumentTypen: [] });
    expect(fsWarn(befund(K2, ENT([Z("Fahrer Alt", "l6-ma-alt", "x")])))).toEqual([]);
  });
  it("aucune porte d'envoi ni Plansperre touchée : seul logic.js lit la clé", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app.includes(FAHRER_FS_WARNUNG_SCHALTER)).toBe(false);
  });
});
