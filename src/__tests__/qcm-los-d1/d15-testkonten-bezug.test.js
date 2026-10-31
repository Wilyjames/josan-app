// ============================================================
//  K1E-02 (Bauliste B-08, `K1-ENTSCHEIDE-2026-10-31.md` auf
//  `docs/inhaber-entscheide`) — D15: EIN TESTKONTO IST NUR DANN KANDIDAT,
//  WENN ALLE DREI MERKMALE ZUTREFFEN:
//    1. es passt auf das Testkonto-Muster (Standard aus der Konfiguration
//       `scripts/v10/daten/d15-testkonten-muster.json`, ohne Namen);
//    2. es hat keinen Bezug (Schicht, Lohn, Unterschrift, Geste, Dokument);
//    3. es ist mit keiner echten Personalakte verknüpft.
//  Trifft ein Merkmal nicht zu, BLEIBT das Konto.
//
//  ROT AUF DER BASIS `4e04d8064`: `testKontoKandidaten`,
//  `testMusterAusKonfig` und die Konfiguration gibt es dort nicht, und
//  `bezifferteListe` nimmt jedes Muster-Konto (auch mit Bezug und Akte).
//
//  ALLE DATEN SIND ERFUNDEN. Das Skript läuft nur als Trockenlauf in einen
//  Temp-Ordner; es kennt kein `--apply` und rührt keine Datenbank an.
// ============================================================
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { afterAll, describe, expect, it } from "vitest";
import * as D from "../../lib/d1Bereinigung.js";

const SKRIPT = fileURLToPath(new URL("../../../scripts/v10/daten/d1-bereinigung.mjs", import.meta.url));
const KONFIG = fileURLToPath(new URL("../../../scripts/v10/daten/d15-testkonten-muster.json", import.meta.url));
const T = "@josan-test.invalid";

// Erfundene Akten und Konten. Keine echten Namen.
const MA = [
  { id: "p-d15-akte-1", name: "P-D15 Akte Eins", email: "p-d15-akte-1@beispiel.invalid", personalnummer: "9001" },
  { id: "p-d15-akte-2", name: "P-D15 Akte Zwei", email: `p-d15-akte-2${T}` },
];
const PROFILE = [
  { id: "k-frei", email: `p-d15-frei${T}`, mitarbeiter_id: "", aktiv: true },          // alle drei ✓ → Kandidat
  { id: "k-schicht", email: `p-d15-schicht${T}`, mitarbeiter_id: "", aktiv: true },    // Bezug über die ID
  { id: "k-lohn", email: `p-d15-lohn${T}`, mitarbeiter_id: "", aktiv: true },          // Bezug über die E-Mail
  { id: "k-akte", email: `p-d15-akte${T}`, mitarbeiter_id: "p-d15-akte-1", aktiv: true }, // mit Akte verknüpft
  { id: "k-mail", email: `p-d15-akte-2${T}`, mitarbeiter_id: "", aktiv: true },        // E-Mail einer Akte
  { id: "k-leer", email: `p-d15-leer${T}`, mitarbeiter_id: "gibt-es-nicht", aktiv: true }, // zeigt ins Leere → keine echte Akte
  { id: "k-echt", email: "p-d15-echt@beispiel.invalid", mitarbeiter_id: "", aktiv: true }, // passt nicht aufs Muster
];
const KONTO_BEZUG = ["k-schicht", `P-D15-LOHN${T}`];

describe("K1E-02 · D15 · die drei Merkmale", () => {
  const r = D.testKontoKandidaten({ profile: PROFILE, muster: [T], mitarbeiter: MA, kontoBezug: KONTO_BEZUG });
  const grund = (id) => (r.bleiben.find((x) => x.konto_id === id) || {}).grund || [];

  it("① Kandidat nur, wenn Muster ✓, kein Bezug ✓, keine Akte ✓", () => {
    expect(r.kandidaten.map((x) => x.konto_id)).toEqual(["k-frei", "k-leer"]);
  });

  it("② Bezug hält das Konto — über die ID und über die E-Mail (Groß/klein egal)", () => {
    expect(grund("k-schicht")).toEqual(["hat Bezug (Schicht, Lohn, Unterschrift, Geste oder Dokument)"]);
    expect(grund("k-lohn")).toEqual(["hat Bezug (Schicht, Lohn, Unterschrift, Geste oder Dokument)"]);
  });

  it("③ eine verknüpfte Personalakte hält das Konto — über mitarbeiter_id und über die E-Mail", () => {
    expect(grund("k-akte")).toEqual(["mit einer Personalakte verknüpft"]);
    expect(grund("k-mail")).toEqual(["E-Mail einer Personalakte"]);
  });

  it("④ was nicht aufs Muster passt, ist gar kein Testkonto", () => {
    expect([...r.kandidaten, ...r.bleiben].map((x) => x.konto_id)).not.toContain("k-echt");
    expect(r.kandidaten.length + r.bleiben.length).toBe(6);
  });

  it("⑤ ohne Angabe zum Bezug (null) bleibt JEDES Testkonto", () => {
    const u = D.testKontoKandidaten({ profile: PROFILE, muster: [T], mitarbeiter: MA });
    expect(u.kandidaten).toEqual([]);
    expect(u.bleiben.length).toBe(6);
    for (const b of u.bleiben) expect(b.grund).toContain("Bezug nicht geprüft (kontoBezug fehlt)");
  });

  it("⑥ zeigt ein Konto auf eine Akte und liegen keine Akten vor, gilt es als ungeprüft", () => {
    const u = D.testKontoKandidaten({ profile: PROFILE, muster: [T], mitarbeiter: [], kontoBezug: [] });
    expect(u.bleiben.find((x) => x.konto_id === "k-akte").grund).toEqual(["Akte nicht geprüft (keine Akten im Export)"]);
    expect(u.bleiben.find((x) => x.konto_id === "k-leer").grund).toEqual(["Akte nicht geprüft (keine Akten im Export)"]);
  });

  it("⑦ ohne Muster wird nichts geraten", () => {
    expect(D.testKontoKandidaten({ profile: PROFILE, mitarbeiter: MA, kontoBezug: [] })).toEqual({ kandidaten: [], bleiben: [] });
  });

  it("⑧ die Funktion verändert ihre Eingaben nicht", () => {
    const vorher = JSON.stringify([PROFILE, MA, KONTO_BEZUG]);
    D.testKontoKandidaten({ profile: PROFILE, muster: [T], mitarbeiter: MA, kontoBezug: KONTO_BEZUG });
    expect(JSON.stringify([PROFILE, MA, KONTO_BEZUG])).toBe(vorher);
  });
});

describe("K1E-02 · das Standardmuster kommt aus der Konfiguration, ohne Namen", () => {
  const konfig = JSON.parse(readFileSync(KONFIG, "utf8"));

  it("⑨ die Konfiguration trägt nur bauliche Merkmale (@Domäne oder +Zusatz)", () => {
    const m = D.testMusterAusKonfig(konfig);
    expect(m.verworfen).toEqual([]);
    expect(m.muster.length).toBeGreaterThan(0);
    for (const x of m.muster) expect(x).toMatch(/^[@+][a-z0-9._+-]{3,}$/);
    expect(m.muster).toContain(T);
  });

  it("⑩ ein Name oder ein Wort ohne Bauform wird verworfen, nie als Muster genommen", () => {
    const m = D.testMusterAusKonfig({ muster: ["P-D15 Erfunden", "erfunden", "@x", "", null, "+probe", "@JOSAN-TEST.INVALID"] });
    expect(m.muster).toEqual(["+probe", T]);
    expect(m.verworfen.length).toBe(5);
    expect(D.testMusterAusKonfig(null)).toEqual({ muster: [], verworfen: [] });
  });
});

describe("K1E-02 · die bezifferte Liste zählt nur die Kandidaten", () => {
  const liste = D.bezifferteListe({ mitarbeiter: MA, profile: PROFILE, testMuster: [T], kontoBezug: KONTO_BEZUG });

  it("⑪ testKonten = Kandidaten, testKontenBleiben = die übrigen Muster-Treffer", () => {
    expect(liste.zahlen.testKonten).toBe(2);
    expect(liste.zahlen.testKontenBleiben).toBe(4);
    expect(liste.testKonten.map((x) => x.konto)).toEqual([D.kuerzel("k-frei"), D.kuerzel("k-leer")]);
  });

  it("⑫ auch die Bleiben-Liste trägt keinen Namen, keine E-Mail, keine Klartext-ID", () => {
    const verboten = [...MA.flatMap((m) => [m.name, m.id, m.email]), ...PROFILE.flatMap((p) => [p.id, p.email])];
    expect(D.ohneNamen(liste, verboten).treffer).toEqual([]);
  });

  it("⑬ ein Akten-Bezug (`bezug`) hält ein Konto mit derselben ID ebenfalls (enger, nie weiter)", () => {
    const l = D.bezifferteListe({ mitarbeiter: MA, profile: PROFILE, testMuster: [T], kontoBezug: KONTO_BEZUG, bezug: new Set(["k-frei"]) });
    expect(l.testKonten.map((x) => x.konto)).toEqual([D.kuerzel("k-leer")]);
  });

  it("⑭b direkt aufgerufen OHNE kontoBezug (Standard) — ungeprüft, keine Kandidaten", () => {
    // Auflage R8 (#43 6540291579) : der Standard ist null, nicht « kein Bezug ».
    // k-frei hat weder Bezug noch Akte, wäre aber nur mit GEPRÜFTEM Bezug Kandidat.
    const l = D.bezifferteListe({ mitarbeiter: MA, profile: PROFILE, testMuster: [T] });
    expect(l.zahlen.testKonten).toBe(0);
    expect(l.zahlen.testKontenBleiben).toBe(6);
    expect(l.testKontenBleiben.find((x) => x.konto === D.kuerzel("k-frei")).grund)
      .toEqual(["Bezug nicht geprüft (kontoBezug fehlt)"]);
  });

  it("⑭ `kontoBezug: null` (Export ohne Angabe) — keine Kandidaten", () => {
    const l = D.bezifferteListe({ mitarbeiter: MA, profile: PROFILE, testMuster: [T], kontoBezug: null });
    expect(l.zahlen.testKonten).toBe(0);
    expect(l.zahlen.testKontenBleiben).toBe(6);
  });
});

describe("K1E-02 · das Skript, im Trockenlauf (kein --apply)", () => {
  const ORDNER = mkdtempSync(join(tmpdir(), "k1e02-"));
  afterAll(() => rmSync(ORDNER, { recursive: true, force: true }));
  const lauf = (exp, extra = []) => {
    const ex = join(ORDNER, `export-${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(ex, JSON.stringify(exp));
    const aus = join(ORDNER, `aus-${Math.random().toString(36).slice(2)}`);
    execFileSync(process.execPath, [SKRIPT, "liste", "--export", ex, "--aus", aus, ...extra], { encoding: "utf8" });
    return JSON.parse(readFileSync(join(aus, "liste-inhaber.json"), "utf8"));
  };

  it("⑮ ohne --muster gilt das Muster der Konfiguration, mit Bezug aus dem Export", () => {
    const l = lauf({ mitarbeiter: MA, profile: PROFILE, bezug: [], kontoBezug: KONTO_BEZUG, version: 1 });
    expect(l.zahlen.testKonten).toBe(2);
    expect(l.zahlen.testKontenBleiben).toBe(4);
  });

  it("⑯ fehlt kontoBezug im Export, bleibt jedes Testkonto", () => {
    const l = lauf({ mitarbeiter: MA, profile: PROFILE, bezug: [], version: 1 });
    expect(l.zahlen.testKonten).toBe(0);
    expect(l.zahlen.testKontenBleiben).toBe(6);
  });

  it("⑰ --muster ersetzt das Standardmuster", () => {
    const l = lauf({ mitarbeiter: MA, profile: PROFILE, bezug: [], kontoBezug: [], version: 1 }, ["--muster", "@beispiel.invalid"]);
    // k-echt passt jetzt aufs Muster, hat keinen Bezug und keine Akte.
    expect(l.zahlen.testKonten).toBe(1);
    expect(l.testKonten[0].konto).toBe(D.kuerzel("k-echt"));
  });

  it("⑱ es gibt kein Anwenden: unbekannter Befehl EXIT 2, kein Datenbank-Zugriff im Skript", () => {
    const r = spawnSync(process.execPath, [SKRIPT, "apply"], { encoding: "utf8" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("wendet nichts an");
    const quelle = readFileSync(SKRIPT, "utf8");
    expect(quelle).not.toMatch(/createClient|fetch\(|supabase\.from|process\.env\.[A-Z_]*KEY/);
    expect(quelle).not.toMatch(/argv\.includes\("--apply"\)/);
  });
});
