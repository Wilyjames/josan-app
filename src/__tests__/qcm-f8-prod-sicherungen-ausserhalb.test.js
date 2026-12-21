// ============================================================
//  QCM F8 — « Sauvegardes de production dans le dépôt de code →
//  a) Les retirer des fichiers actuels, avec une copie hors du dépôt. »
//  Inhaber-Entscheid 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md.
//
//  DER BEFUND. Die fünf Schreibstellen der Dispo-Datenläufe legten ihre
//  Sicherung und ihren Bericht mit `resolve(process.cwd(), "docs/AUTOPILOT/
//  …-prod-….json")` MITTEN IN DEN QUELLBAUM. Auf `ad11ace5f` liegen so 32
//  Dateien mit Produktionsdaten im Depot — Wochenpläne, Materiallisten,
//  Fichen, und in `EMAIL-ENTFERNEN-*` die Spalten, aus denen Adressen
//  entfernt werden sollten. Wer das Depot klont, hat sie alle.
//
//  WAS HIER GEMESSEN WIRD:
//   ① der Ordner: außerhalb des Depots, aus `JOSAN_SICHERUNG_DIR` oder als
//      Nachbar — und `sicherungZiel` WIRFT, wenn das Ziel im Depot läge;
//   ② das Erkennen: die 32 echten Namen werden erkannt, und was keine
//      Produktions-Sicherung ist, wird nicht mitgenommen;
//   ③ die Verkabelung: keine der fünf Stellen schreibt mehr nach
//      `docs/AUTOPILOT`, alle gehen über `sicherungZiel`;
//   ④ die Wache: `--pruefen` nennt, was noch im Depot liegt, und es kommt
//      keine NEUE hinzu. Diese Wache bleibt auch dann grün, wenn der Deploy
//      die 32 herausgenommen hat (Teilmenge, nicht Gleichheit) — rot wird
//      sie nur, wenn wieder eine neue im Baum landet.
//
//  WAS HIER NICHT GEMESSEN WIRD, und warum: das Entfernen der 32 Dateien
//  selbst. Die Bedingung des Entscheids ist die Kopie AUSSERHALB, und die
//  kann nur eine Sitzung mit einem bleibenden Ort anlegen — die
//  Deploy-Sitzung. Ein Bauzweig, der sie hier löscht, nimmt die einzige
//  Kopie mit. Die Anleitung dafür steht in scripts/f8-prod-sicherungen.mjs.
//
//  ROT AUF ad11ace5f: scripts/lib/sicherungAblage.mjs gibt es dort nicht.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { secoursName } from "../../scripts/lib/verlaufSecours.mjs";
import {
  sicherungZiel, sicherungsOrdner, istProdSicherung, prodSicherungenIn,
  imDepot, ORDNER_ENV, ORDNER_STANDARD, PROD_SICHERUNG,
} from "../../scripts/lib/sicherungAblage.mjs";

const WURZEL = process.cwd();

/** Die fünf Schreibstellen, die der Entscheid betrifft. */
const SCHREIBER = [
  "scripts/dispo/kw41-42-sauvegarde.mjs",
  "scripts/dispo/kw41-42-ersetzen.mjs",
  "scripts/dispo/woche-ersetzen.mjs",
  "scripts/dispo/kw43-material-artikel.mjs",
  "scripts/dispo/woche-ersetzen-tabellen.mjs",   // T44.15 (16.11.2026) : la sauvegarde et le rapport KW44 écrivaient dans docs/AUTOPILOT/
];

/** Die 32 Dateien, die am 30.10.2026 im Depot lagen. Als Teilmenge-Prüfung:
 *  der Deploy darf sie herausnehmen, niemand darf eine NEUE hinzufügen. */
const BEKANNT_AM_30_10 = 32;

describe("① Der Ordner liegt außerhalb des Depots", () => {
  it("ohne Umgebung: der Nachbar des Depots, nicht das Depot", () => {
    const o = sicherungsOrdner({ env: {}, wurzel: "/heim/josan-app" });
    expect(o).toBe(path.resolve("/heim", ORDNER_STANDARD));
    expect(imDepot(o, "/heim/josan-app")).toBe(false);
  });

  it("mit JOSAN_SICHERUNG_DIR: genau dieser Ordner", () => {
    const o = sicherungsOrdner({ env: { [ORDNER_ENV]: "/sicher/josan" }, wurzel: "/heim/josan-app" });
    expect(o).toBe(path.resolve("/sicher/josan"));
  });

  it("eine leere Umgebungsangabe gilt als nicht gesetzt", () => {
    const o = sicherungsOrdner({ env: { [ORDNER_ENV]: "   " }, wurzel: "/heim/josan-app" });
    expect(o).toBe(path.resolve("/heim", ORDNER_STANDARD));
  });

  it("sicherungZiel gibt den Pfad außerhalb, mit dem Namen der Datei", () => {
    const z = sicherungZiel("CLAUSE-377-SAUVEGARDE-prod-2026.json",
      { env: { [ORDNER_ENV]: "/sicher/josan" }, wurzel: "/heim/josan-app" });
    expect(z).toBe(path.resolve("/sicher/josan/CLAUSE-377-SAUVEGARDE-prod-2026.json"));
    expect(imDepot(z, "/heim/josan-app")).toBe(false);
  });

  it("WIRFT, wenn das Ziel im Depot läge — und sagt, was zu tun ist", () => {
    expect(() => sicherungZiel("x-prod-1.json",
      { env: { [ORDNER_ENV]: "/heim/josan-app/docs/AUTOPILOT" }, wurzel: "/heim/josan-app" }))
      .toThrow(/IM Depot/);
    try {
      sicherungZiel("x-prod-1.json",
        { env: { [ORDNER_ENV]: "/heim/josan-app/docs" }, wurzel: "/heim/josan-app" });
      throw new Error("hätte werfen müssen");
    } catch (e) {
      expect(e.message).toContain(ORDNER_ENV);
      expect(e.message).toContain("F8");
      expect(e.message).toMatch(/nichts geschrieben/);
    }
  });

  it("auch das Depot SELBST ist im Depot, und ein Umweg über .. hilft nicht", () => {
    expect(() => sicherungZiel("a-prod.json",
      { env: { [ORDNER_ENV]: "/heim/josan-app" }, wurzel: "/heim/josan-app" })).toThrow(/IM Depot/);
    expect(() => sicherungZiel("a-prod.json",
      { env: { [ORDNER_ENV]: "/heim/josan-app/../josan-app/docs" }, wurzel: "/heim/josan-app" })).toThrow(/IM Depot/);
    // Der Nachbar mit ähnlichem Namen ist NICHT im Depot.
    expect(imDepot("/heim/josan-app-sicherungen/x.json", "/heim/josan-app")).toBe(false);
  });

  it("ein Name, der aus dem Ordner führt, wird auf seinen Dateinamen gekürzt", () => {
    const z = sicherungZiel("../../heim/josan-app/docs/weg-prod.json",
      { env: { [ORDNER_ENV]: "/sicher/josan" }, wurzel: "/heim/josan-app" });
    expect(z).toBe(path.resolve("/sicher/josan/weg-prod.json"));
  });

  it("ohne Namen wird nichts geschrieben", () => {
    for (const n of ["", null, undefined, ".", ".."]) {
      expect(() => sicherungZiel(n, { env: { [ORDNER_ENV]: "/sicher" }, wurzel: "/heim/a" })).toThrow(/ohne Namen/);
    }
  });
});

describe("② Erkannt wird, was eine Produktions-Sicherung ist", () => {
  it("die Formen der fünf Läufe", () => {
    for (const n of [
      "CLAUSE-377-SAUVEGARDE-prod-2026-10-07T21-29-53-262Z.json",
      "CLAUSE-377-ERSETZT-prod-2026-10-07T19-48-04-566Z.json",
      "KW42-ERGAENZT-SAUVEGARDE-prod-2026-10-16T17-21-19-593Z.json",
      "KW43-MATERIAL-SAUVEGARDE-prod-2026-10-16T12-09-47-851Z.json",
      "KW43-SPUR-SAUVEGARDE-prod-2026-10-16T12-47-15-236Z.json",
      "EMAIL-ENTFERNEN-app_stammdaten-prod-2026-10-16T14-35-32-174Z.json",
      "EINHEITEN-SAUVEGARDE-state_material-prod-2026-10-16T15-50-42-735Z.json",
      "WORTLAUT-527-SAUVEGARDE-prod-2026-10-16T11-55-48-332Z.json",
      "docs/AUTOPILOT/WORTLAUT-527-ERSETZT-prod-2026-10-09T12-00-43-746Z.json",
    ]) expect(istProdSicherung(n), n).toBe(true);
  });

  it("und nicht, was keine ist", () => {
    for (const n of [
      "docs/AUTOPILOT/WELT-D0-DUMP.json",                       // Demo-Welt, keine Produktion
      "CLAUSE-377-SAUVEGARDE-staging-2026-10-07.json",          // Staging
      "CLAUSE-377-SAUVEGARDE-vt2609-2026.json",                 // Testwelt
      "docs/AUTOPILOT/LIENS-LAUF-4.json",                       // Register
      "supabase/baseline/manifest-produktion.json",             // Manifest, kein Datenabzug
      "CLAUSE-377-SAUVEGARDE-prod-2026.txt",                    // kein json
      "",
    ]) expect(istProdSicherung(n), n).toBe(false);
  });

  it("die Liste ist einmalig und sortiert", () => {
    const l = prodSicherungenIn([
      "b-SAUVEGARDE-prod-2.json", "a-SAUVEGARDE-prod-1.json",
      "a-SAUVEGARDE-prod-1.json", "docs/LIENS.json",
    ]);
    expect(l).toEqual(["a-SAUVEGARDE-prod-1.json", "b-SAUVEGARDE-prod-2.json"]);
  });

  //  tour 4 (n-2, X6/X7) : le fichier de secours du Verlauf (scripts/lib/verlaufSecours.mjs).
  it("X6 · der Notfall-Datei des Verlaufs (VERLAUF-SECOURS-prod-…) ist eine Produktions-Sicherung", () => {
    const n = secoursName("prod", "2026-11-06T18-00-00-000Z");
    expect(n).toBe("VERLAUF-SECOURS-prod-2026-11-06T18-00-00-000Z.json");
    expect(istProdSicherung(n)).toBe(true);
    expect(istProdSicherung(`scripts/${n}`)).toBe(true);
  });

  it("X7 · .gitignore deckt die Notfall-Datei in ALLEN Welten, an der Wurzel und in Unterordnern", () => {
    for (const welt of ["prod", "staging"]) for (const ort of ["", "scripts/", "docs/AUTOPILOT/"]) {
      const n = `${ort}${secoursName(welt, "2026-11-06T18-00-00-000Z")}`;
      let ignoriert = true;
      try { execFileSync("git", ["check-ignore", "-q", "--no-index", n], { cwd: process.cwd(), stdio: "ignore" }); } catch { ignoriert = false; }
      expect(ignoriert, n).toBe(true);
    }
  });

  it("das Muster verlangt die Welt prod UND ein Wort vom Sichern", () => {
    expect(PROD_SICHERUNG.test("NUR-prod-2026.json")).toBe(false);
    expect(PROD_SICHERUNG.test("SAUVEGARDE-ohne-welt.json")).toBe(false);
  });
});

describe("③ Keine der fünf Stellen schreibt mehr in den Quellbaum", () => {
  for (const f of SCHREIBER) {
    it(`${f} geht über sicherungZiel`, () => {
      const q = readFileSync(f, "utf8");
      expect(q).toContain("sicherungAblage.mjs");
      expect(q).toContain("sicherungZiel(");
      // Das ist der Kern: kein hartes Ziel im Quellbaum mehr.
      expect(q).not.toMatch(/resolve\(process\.cwd\(\),\s*`docs\/AUTOPILOT\/[A-Z0-9-]*(SAUVEGARDE|ERSETZT|ENTFERNEN|ERGAENZT|SPUR)/);
    });
  }

  it("im ganzen Depot schreibt kein Skript mehr eine Produktions-Sicherung in den Baum", () => {
    // `git grep` endet mit 1, wenn es nichts findet — und genau das ist hier
    // das gute Ergebnis. Darum der Umweg über try/catch statt eines Codes.
    let treffer;
    try {
      treffer = execFileSync("git", ["-C", WURZEL, "grep", "-nE",
        "resolve\\(process\\.cwd\\(\\), *`docs/AUTOPILOT/[A-Z0-9-]*(SAUVEGARDE|ERSETZT|ENTFERNEN|ERGAENZT|SPUR)",
        "--", "scripts", "supabase"], { encoding: "utf8" })
        .trim().split("\n").filter(Boolean);
    } catch (e) {
      // Status 1 = kein Treffer. Alles andere ist ein echter Fehler.
      if (e.status !== 1) throw e;
      treffer = [];
    }
    expect(treffer).toEqual([]);
  });
});

describe("④ Die Wache nennt, was noch im Depot liegt", () => {
  const dateien = () => execFileSync("git", ["-C", WURZEL, "ls-files"],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n").filter(Boolean);

  it("keine NEUE Produktions-Sicherung ist dazugekommen", () => {
    const treffer = prodSicherungenIn(dateien());
    // Teilmenge, nicht Gleichheit: der Deploy DARF sie herausnehmen.
    expect(treffer.length).toBeLessThanOrEqual(BEKANNT_AM_30_10);
    for (const t of treffer) {
      expect(t.startsWith("docs/AUTOPILOT/"), t).toBe(true);
      expect(istProdSicherung(t), t).toBe(true);
    }
  });

  it("das Werkzeug gibt es, es löscht nichts und es sagt die Reihenfolge", () => {
    const q = readFileSync("scripts/f8-prod-sicherungen.mjs", "utf8");
    expect(q).toContain("--pruefen");
    expect(q).toContain("--nur-namen");
    // Kein Löschen in diesem Werkzeug — nur die Anleitung als Text.
    expect(q).not.toMatch(/\brmSync\(|\bunlinkSync\(|execFileSync\("git", \["rm"/);
    // Die Kopie kommt VOR dem Entfernen, und die Sonde wird genannt.
    expect(q.indexOf("Kopie anlegen")).toBeLessThan(q.indexOf("git rm --cached"));
    expect(q).toContain("wortlaut-511-baustelle-wahl-sonde.mjs");
  });
});
