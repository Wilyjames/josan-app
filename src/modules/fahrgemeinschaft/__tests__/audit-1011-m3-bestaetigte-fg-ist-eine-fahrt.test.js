// ============================================================
//  Audit métier 10.11.2026 · tank-fuhrpark M3 — une Fahrgemeinschaft confirmée restait « Nicht optimiert » et
//  n'apparaissait pas dans « Fahrten » : planVorschlaege ne recevait que le magasin des Fahrten. Désormais la FG
//  Bestätigt/Beendet du jour est lue comme une Fahrt (fgAlsFahrten) et passée aux deux écrans.
//  ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planVorschlaege, fgAlsFahrten } from "../logic.js";

const MONTAG = new Date("2026-11-09T00:00:00.000Z").toISOString();
const DATUM = "2026-11-10";
const tagFelder = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const block = (titel, von, personen) => ({ addr: "", rechnr: "", titles: ["", titel, "", "", "", "", ""],
  days: [{ ...tagFelder, uhrzeit: "" }, { ...tagFelder, uhrzeit: `${von}-15:00` }, ...Array(5).fill({ ...tagFelder, uhrzeit: "" })],
  pers: personen.map((n) => ({ perDay: [leer, { funktion: "100 SI", gemeldet: n, abgerechnet: "", auto: "" }, ...Array(5).fill(leer)] })), mat: [] });
const WEEKS = [{ tag: "09.11-15.11.26", monday: MONTAG, blocks: [block("Kaiserslautern Hbf", "07:00", ["Enno Sandmark", "Arvid Brachfeld"])] }];
const MA = [{ id: "enno-sandmark", name: "Enno Sandmark", start: "Hauptstr. 1, 67655 Kaiserslautern" },
  { id: "arvid-brachfeld", name: "Arvid Brachfeld", start: "Ringweg 2, 67655 Kaiserslautern" }];
const SCHEINE = { "enno-sandmark": { nummer: "FS-1", gueltigBis: "2033-12-31", privatAuto: true }, "arvid-brachfeld": { nummer: "FS-2", gueltigBis: "2033-12-31" } };
const FG = { id: "fg1", status: "Bestätigt", datum: DATUM, baustelle: "Kaiserslautern Hbf", uhrzeit: "07:00", abfahrtEmpfohlen: "06:20",
  fahrer: { maId: "enno-sandmark", name: "Enno Sandmark" }, mitfahrer: [{ maId: "arvid-brachfeld", name: "Arvid Brachfeld" }], fahrzeugId: "privat", fahrzeugArt: "privat", plaetze: 4 };
const plan = (fahrten) => planVorschlaege({ weeks: WEEKS, datumIso: DATUM, mitarbeiter: MA, fuehrerscheine: SCHEINE, zuordnungen: [], baustellenAdr: {}, fahrten });

describe("audit 10.11 tank M3 — la FG confirmée est une Fahrt du jour", () => {
  it("sans la FG : Kaiserslautern Hbf est « nicht optimiert »", () => {
    expect(plan([]).map((v) => v.baustellen[0])).toEqual(["Kaiserslautern Hbf"]);
  });
  it("fgAlsFahrten : Bestätigt et Beendet du jour, jamais Abgelehnt ni un autre jour", () => {
    const f = fgAlsFahrten([FG, { ...FG, id: "x", status: "Abgelehnt" }, { ...FG, id: "y", datum: "2026-11-11" }, { ...FG, id: "z", status: "Beendet" }], DATUM);
    expect(f.map((x) => x.id)).toEqual(["fg:fg1", "fg:z"]);
    expect(f[0]).toMatchObject({ datum: DATUM, baustelle: "Kaiserslautern Hbf", fahrerName: "Enno Sandmark", abfahrtZeit: "06:20", privatAuto: true,
      mitfahrer: [{ maId: "arvid-brachfeld", name: "Arvid Brachfeld" }] });
  });
  it("avec la FG confirmée : plus rien à optimiser", () => {
    expect(plan(fgAlsFahrten([FG], DATUM))).toEqual([]);
  });
  it("l'écran passe les FG confirmées à planVorschlaege et les montre dans « Fahrten »", () => {
    const q = readFileSync(new URL("../components/FahrgemeinschaftBereich.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/const fgFahrten = useMemo\(\(\) => fgAlsFahrten\(fahrgemeinschaften, datum\)/);
    expect(q).toMatch(/fahrten: \[\.\.\.alle, \.\.\.fgFahrten\]/);
    expect(q).toMatch(/\{fgFahrten\.map\(\(f\) => \(\s*<div key=\{f\.id\} className="uk-karte" data-fg-fahrt=/);
  });
});
