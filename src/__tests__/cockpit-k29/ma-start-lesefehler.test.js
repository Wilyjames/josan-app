// ============================================================
//  K3-COCKPIT-29 · K29.29 (ROT am Schirm, Staging 30.10.2026 14:36Z und 14:50Z) —
//  Übergabe Plan → Mitarbeiter : liest der Kaltstart `app:stammdaten` nicht (57014
//  « statement timeout » / 503 auf app_state_eigen_lesen), gab `sGet` den Rückfall `null`,
//  `normSd(null)` eine LEERE Mitarbeiterliste, und der Mitarbeiter las « Kein
//  Mitarbeiter-Datensatz … wende dich an die Disposition ». Ein Lesefehler ist keine Antwort.
//  Regel : « keine_akte » nur nach einer gelungenen Lesung ; sonst « lesefehler » mit « Erneut laden ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { maStartUrteil, maStartLeseFehler, MA_START_QUELLE } from "../../lib/maStartLesung.js";
import { maStartZiel } from "../../lib/profil-laden.js";
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { normSd } from "../../lib/lohn.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";

const KONTO = { role: "mitarbeiter", mitarbeiterId: "TEST-COCKPIT-ma", email: "p-rolle-mitarbeiter@josan-test.invalid" };
const leer = () => normSd(null).mitarbeiter;   // was der Kaltstart nach einem gefallenen sGet in der Hand hat
afterEach(() => _leseFehlerVergessen());
const urteil = (a) => maStartUrteil(maStartZiel(a));

describe("K29.29 · MA-Start bei Lesefehler der Stammdaten", () => {
  it("die Quelle ist genau der Schlüssel, aus dem der Kaltstart die Akte liest (stammdatenLesen)", () => {
    expect(MA_START_QUELLE).toBe("app:stammdaten");
    expect(MA_START_QUELLE).toBe(STAMMDATEN_KEY);
  });
  it("ein Ausfall von « app:stammdaten » (wörtlich gemeldet) wird erkannt", () => {
    leseFehlerMelden("app:stammdaten", { status: 500 });
    expect(urteil({ ...KONTO, mitarbeiter: leer() }).ziel).toBe("lesefehler");
  });
  it("gefallene Lesung (57014) : nicht « keine_akte », sondern « lesefehler »", () => {
    leseFehlerMelden(MA_START_QUELLE, { status: 500, message: "canceling statement due to statement timeout" });
    expect(urteil({ ...KONTO, mitarbeiter: leer() }).ziel).toBe("lesefehler");
  });
  it("gefallene Lesung (503 PGRST002) : ebenso", () => {
    leseFehlerMelden(MA_START_QUELLE, { status: 503, message: "Could not query the database for the schema cache" });
    expect(urteil({ ...KONTO, mitarbeiter: leer() }).ziel).toBe("lesefehler");
  });
  it("gelungene Lesung ohne Akte : « keine_akte » bleibt", () => {
    leseFehlerMelden(MA_START_QUELLE, { status: 500 }); leseFehlerFrei(MA_START_QUELLE);
    expect(urteil({ ...KONTO, mitarbeiter: [{ id: "anders", name: "TEST-COCKPIT Andere" }] }).ziel).toBe("keine_akte");
  });
  it("gefundene Akte bleibt gefunden, auch wenn eine Nachlesung fiel", () => {
    leseFehlerMelden(MA_START_QUELLE, { status: 500 });
    const z = urteil({ ...KONTO, mitarbeiter: [{ id: "TEST-COCKPIT-ma", name: "TEST-COCKPIT Muster" }] });
    expect(z).toEqual({ ziel: "ma", name: "TEST-COCKPIT Muster" });
  });
  it("noch nicht geladen : « warten »", () => {
    expect(urteil({ ...KONTO, mitarbeiter: null }).ziel).toBe("warten");
  });
  it("ein anderer gefallener Schlüssel macht aus « keine_akte » keinen Lesefehler", () => {
    leseFehlerMelden("state:msgs", { status: 500 });
    expect(urteil({ ...KONTO, mitarbeiter: [] }).ziel).toBe("keine_akte");
  });
  it("der Text des Ersatzschirms folgt dem Lesefehler-Stand", () => {
    expect(maStartLeseFehler()).toBe(false);
    leseFehlerMelden(MA_START_QUELLE, { status: 500 });
    expect(maStartLeseFehler()).toBe(true);
  });
  it("App.jsx : der Ersatzschirm urteilt über maStartUrteil(maStartZiel(…)) und bietet « Erneut laden » statt « Kein Mitarbeiter-Datensatz »", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const i = app.indexOf("const maOhneAkte=");
    expect(i).toBeGreaterThan(0);
    const block = app.slice(i, app.indexOf("// Auto-connexion en cours", i));
    expect(block).toMatch(/\["keine_akte","lesefehler"\]\.includes\(maStartUrteil\(maStartZiel\(/);
    expect(block).toMatch(/const maLeseFehler=maOhneAkte&&maStartLeseFehler\(\);if\(maOhneAkte\)/);
    expect(block).toMatch(/maLeseFehler\?<LeseFehlerHinweis quelle=\{MA_START_QUELLE\}/);
  });
});
