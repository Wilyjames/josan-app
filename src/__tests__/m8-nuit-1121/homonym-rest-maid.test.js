// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — n°139 · HOMONYMES RESTANTS : Smart « Deine Lage — Heute »
//  et la Sakra-Mappe « Heute » lisent la personne PAR LE NOM.
//
//  Deux fiches au même nom, deux personnes. Le Plan du Mitarbeiter les sépare déjà par le maId
//  de la case (`istMeineSchicht`, meineSchicht.js, sous mae:client). Mais :
//   · lib/smart/lageMitarbeiter.js `lageMitarbeiter` : `nextShifts(data, name)` → chacun compte
//     les Schichten de l'autre dans « Deine Lage — Heute » (et 7 / 30 jours) ;
//   · lib/sakra-mappe.js `sakraMappe` : `schichtenHeute(data, name)` et `istSakra(data, name)` →
//     chacun voit la Mappe du chantier de l'autre, et se croit Sakra si l'autre l'est.
//  Les deux hôtes (App.jsx `maPerson`, l'Assistent) passent déjà `person.maId`.
//
//  DÉCIDÉ (M3 yh6f, OUI CODER n°139) : lecture par maId, même règle que le Plan (maId de la case et
//  de la fiche → ils décident ; sinon le nom), sous la clé NEUVE `ma:homonym_rest_maid_1121`, AUS.
//  Clé AUS : la lecture par le nom d'aujourd'hui, à l'identique. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { sakraMappe } from "../../lib/sakra-mappe.js";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KLE = "ma:homonym_rest_maid_1121";
const NAME = "Max Probe";
const HEUTE = new Date("2026-09-30T05:00:00.000Z");   // mercredi, jour 2 de la semaine
const lies = (p) => { try { return fs.readFileSync(path.resolve(process.cwd(), p), "utf8"); } catch { return ""; } };
const leer = () => Array.from({ length: 7 }, () => ({}));
/** Kasten 0 : « Baustelle Nord », m1 en Sicherungsposten (100 SI). Kasten 1 : « Baustelle Süd », m2 en Sakra (150 SA). Kasten 2 : « Baustelle Ost »,
 *  une case au maId de m1 mais sous un AUTRE nom (fiche renommée) — elle est à m1. */
function welt() {
  const kasten = (titel, pd) => { const t = leer(); t[2] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden" };
    const ti = ["", "", titel, "", "", "", ""]; return { titles: ti, days: t, pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? pd : {})) }] }; };
  return { weeks: [{ tag: "28.09-04.10.26", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
    blocks: [kasten("Baustelle Nord", { gemeldet: NAME, maId: "m1", funktion: "100 SI" }),
      kasten("Baustelle Süd", { gemeldet: NAME, maId: "m2", funktion: "150 SA" }),
      kasten("Baustelle Ost", { gemeldet: "Max Probe-Neu", maId: "m1", funktion: "100 SI" })] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }, { id: "m2", name: NAME }] } };
}
const P1 = { name: NAME, maId: "m1", drole: "mitarbeiter" };
const P2 = { name: NAME, maId: "m2", drole: "mitarbeiter" };
const baustellen = (m) => (m.schichten || []).map((s) => s.einsatz.baustelle).sort();
const heute = (person) => lageMitarbeiter({ data: welt(), person, jetzt: HEUTE, dossiers: [] }).horizonte.find((h) => h.id === "heute");

afterEach(() => _readFromFuerBank(null));

describe("NUIT 21.11 · n°139 — deux homonymes = deux personnes (clé an)", () => {
  it("Sakra-Mappe « Heute » de m1 : SES chantiers (Nord, et Ost à son maId), pas celui de m2 ; il n'est pas Sakra", () => {
    _readFromFuerBank({ [KLE]: "an" });
    const m = sakraMappe(welt(), NAME, { jetzt: HEUTE, person: P1 });
    expect(baustellen(m)).toEqual(["Baustelle Nord", "Baustelle Ost"]);
    expect(m.istSakra).toBe(false);
  });
  it("Sakra-Mappe « Heute » de m2 : Süd seulement ; il est Sakra", () => {
    _readFromFuerBank({ [KLE]: "an" });
    const m = sakraMappe(welt(), NAME, { jetzt: HEUTE, person: P2 });
    expect(baustellen(m)).toEqual(["Baustelle Süd"]);
    expect(m.istSakra).toBe(true);
  });
  it("Smart « Deine Lage — Heute » : m1 compte 2 Schichten, m2 en compte 1", () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(heute(P1).schichten).toBe(2);
    expect(heute(P2).schichten).toBe(1);
  });
  it("sans maId de session : la lecture par le nom, comme aujourd'hui (repli)", () => {
    _readFromFuerBank({ [KLE]: "an" });
    const m = sakraMappe(welt(), NAME, { jetzt: HEUTE, person: { name: NAME } });
    expect(baustellen(m)).toEqual(["Baustelle Nord", "Baustelle Süd"]);
    expect(heute({ name: NAME }).schichten).toBe(2);
  });
});

describe("NUIT 21.11 · n°139 — clé AUS : la lecture par le nom d'aujourd'hui (témoin des cartes)", () => {
  it.each([["absente", undefined], ["vide", ""], ["« aus »", "aus"], ["« ein »", "ein"], ["true", true], ["« AN »", "AN"]])(
    "carte %s : m1 voit Nord et Süd (par le nom), se croit Sakra ; la Lage compte 2", (_n, wert) => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const m = sakraMappe(welt(), NAME, { jetzt: HEUTE, person: P1 });
      expect(baustellen(m)).toEqual(["Baustelle Nord", "Baustelle Süd"]);
      expect(m.istSakra).toBe(true);
      expect(heute(P1).schichten).toBe(2);
    });

  it("la clé se lit `schalterAn(CLÉ) === true` dans un try/catch, et elle a sa fiche", () => {
    const src = lies("src/lib/homonymRestMaId.js");
    expect(src).toMatch(/try \{ return schalterAn\(HOMONYM_REST_MAID\) === true; \} catch \{ return false; \}/);
    expect(src).toContain(`"${KLE}"`);
    expect(lies("docs/schalter/ma-homonym-rest-maid-1121.md")).toContain(KLE);
  });
});
