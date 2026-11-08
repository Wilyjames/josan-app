// ============================================================
//  R355 · 28.10.2026 — (6) DER BEARBEITEN-PFAD NIMMT DIESELBE REGEL WIE DAS
//  ANLEGEN (OFFEN BEI MIR 6477901614 ; Koordinator #25 6477917299 « ja ») :
//  `bueroKonditionenSetzen` setzt die Konditionen ab dem ersten offenen
//  Lohnmonat ab `ab` (`bueroKonditionAb`) — beim Bearbeiten war `ab` =
//  max(Eintritt, heute) ; ist dieser Monat geschlossen, lehnte die Tür ab.
//  Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository } from "../../modules/lohn/buero.js";

const ZU = (...m) => Object.fromEntries(m.map((x) => [x, { status: "geschlossen" }]));
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn" && k.mitarbeiterId === "o1");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: "Test", drole: "chefin" }); konditionenAnwenden([]); });
afterEach(() => { setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("(6) Bearbeiten : Konditionen ab dem ersten offenen Lohnmonat", () => {
  it("der laufende Monat ist geschlossen → der neue Stundenlohn gilt ab dem 1. des Folgemonats, kein Fehler", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-10");
    await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "22", stundenTag: "8" }, ab: "2026-10-28", akteur: "Test", drole: "chefin" });
    expect(grundloehne().map((k) => [k.wert, k.gueltigAb])).toEqual([[22, "2026-11-01"]]);
    expect((await bueroRepository.konfigListe()).o1).toMatchObject({ modus: "stunden", stundenTag: 8 });
  });
  it("offener Monat : das Datum bleibt, wie der Schirm es gibt", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-09");
    await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "22" }, ab: "2026-10-28", akteur: "Test", drole: "chefin" });
    expect(grundloehne().map((k) => k.gueltigAb)).toEqual(["2026-10-28"]);
  });
});
