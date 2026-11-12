// ============================================================
//  30.10.2026 · W1-a Datenschutz (Audit 19-H1, 19-M1)
//
//  19-H1 · Prod-Sicherungen mit Personen-Stammdaten lagen im Repository.
//    ① `.gitignore` hält jede neue Sicherung draußen ;
//    ② der Baum hat keine Sicherung außerhalb des eingefrorenen Altbestands ;
//    ③ die Wache weist ein `git add -f` und eine Sicherung unter fremdem
//      Namen ab, und der pre-commit-Hook ruft sie auf ;
//    ④ ein Bericht mit Zählern ist keine Sicherung (kein Fehlalarm).
//  19-M1 · Der Knopf „App-Datei mit Daten (für Mitarbeiter)“ ist weg.
//
//  Alle Testdaten hier sind erfunden.
// ============================================================
import { describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const WACHE = join(ROOT, "scripts/datenschutz/prod-sicherungen.mjs");
const HOOK = join(ROOT, "scripts/githooks/pre-commit");
const APP = quelle();
const lade = () => import("../../../scripts/datenschutz/prod-sicherungen.mjs");

const FAKE_SICHERUNG = JSON.stringify({ am: "2026-11-01T10:00:00.000Z", welt: "prod", key: "app:stammdaten", version: 1,
  value: { mitarbeiter: [{ id: "t1", name: "Testperson Eins", tel: "000", start: "Teststraße 1" }] } });

function tempRepo() {
  const dir = mkdtempSync(join(tmpdir(), "w1a-"));
  const g = (...a) => execFileSync("git", a, { cwd: dir, encoding: "utf8" });
  g("init", "-q");
  g("config", "user.email", "bank@example.invalid");
  g("config", "user.name", "Bank");
  g("config", "core.hooksPath", "/dev/null");
  copyFileSync(join(ROOT, ".gitignore"), join(dir, ".gitignore"));
  mkdirSync(join(dir, "scripts/datenschutz"), { recursive: true });
  copyFileSync(WACHE, join(dir, "scripts/datenschutz/prod-sicherungen.mjs"));
  mkdirSync(join(dir, "docs/AUTOPILOT"), { recursive: true });
  g("add", "-A");
  g("commit", "-q", "-m", "basis");
  return { dir, g, fertig: () => rmSync(dir, { recursive: true, force: true }) };
}

describe("19-H1 · Prod-Sicherungen bleiben lokal", () => {
  it("① `.gitignore` hält neue Sicherungen aller Schreib-Skripte draußen", async () => {
    const { wirdIgnoriert } = await lade();
    for (const p of [
      "docs/AUTOPILOT/CLAUSE-377-SAUVEGARDE-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/CLAUSE-377-ERSETZT-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/KW43-MATERIAL-SAUVEGARDE-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/WORTLAUT-527-SAUVEGARDE-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/WORTLAUT-527-ERSETZT-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/EMAIL-ENTFERNEN-app_stammdaten-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/divergenz-vor-aufhebung-prod-2026-11-01T10-00-00-000Z.json",
      "docs/AUTOPILOT/NEU-SAUVEGARDE-prod-kw45.json",
      "scripts/irgendwo/x-prod-2026-11-01T10-00-00-000Z.json",
    ]) expect(wirdIgnoriert(p, ROOT), p).toBe(true);
    // Was kein Prod-Abzug ist, bleibt verfolgbar.
    for (const p of [
      "docs/AUTOPILOT/f310-bericht-production-angewendet.json",
      "docs/AUTOPILOT/LN-511/apres-prod-mesure.json",
      "docs/AUTOPILOT/CLAUSE-377-SAUVEGARDE-staging-2026-11-01T10-00-00-000Z.json",
    ]) expect(wirdIgnoriert(p, ROOT), p).toBe(false);
  });

  it("② der Baum trägt keine Sicherung ; der Altbestand ist aus dem Baum genommen (Entscheid des Inhabers, 12.11.2026)", async () => {
    const { pruefeBaum, ALTBESTAND, SICHERUNG_NAME } = await lade();
    expect(pruefeBaum(ROOT)).toEqual([]);
    expect(ALTBESTAND.length).toBe(0);
    const verfolgt = new Set(execFileSync("git", ["ls-files", "docs/AUTOPILOT"], { cwd: ROOT, encoding: "utf8" }).split("\n"));
    for (const p of ALTBESTAND) expect(verfolgt.has(p), p).toBe(true);
    // 12.11.2026 : kein verfolgter Pfad trägt den Namen einer Prod-Sicherung — im GANZEN Baum.
    const alle = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
    expect(alle.filter((p) => SICHERUNG_NAME.test(p)), "Prod-Sicherung im Baum").toEqual([]);
    expect(alle.filter((p) => /^docs\/AUTOPILOT\/[^/]*-prod-[^/]*\.json$/.test(p)), "docs/AUTOPILOT/*-prod-*.json verfolgt").toEqual([]);
  // 04.11.2026 (train 5) : `git grep` sur le dépôt entier (≈ 8 s seul) dépasse
  // les 20 s sous la suite — relevé : aucune sauvegarde hors Altbestand. Délai.
  }, 120000);

  it("③ `git add -f` und fremder Name werden abgewiesen, auch über den pre-commit-Hook", async () => {
    const { pruefeIndex } = await lade();
    const r = tempRepo();
    try {
      const sicherung = "docs/AUTOPILOT/NEU-SAUVEGARDE-prod-2026-11-01T10-00-00-000Z.json";
      writeFileSync(join(r.dir, sicherung), FAKE_SICHERUNG);
      r.g("add", "-A");
      expect(r.g("diff", "--cached", "--name-only")).toBe("");   // .gitignore greift
      r.g("add", "-f", sicherung);
      expect(pruefeIndex(r.dir).map((v) => v.pfad)).toEqual([sicherung]);
      // Der Hook (so wie scripts/githooks-arm.mjs ihn scharf schaltet) bricht den Commit ab.
      const hook = spawnSync("sh", [HOOK], { cwd: r.dir, encoding: "utf8" });
      expect(hook.status).toBe(1);
      expect(hook.stderr).toContain(sicherung);
      expect(hook.stderr).not.toContain("Testperson");             // nur Pfade, kein Inhalt
      r.g("rm", "-q", "--cached", sicherung);

      const getarnt = "docs/notizen.json";
      writeFileSync(join(r.dir, getarnt), FAKE_SICHERUNG);
      r.g("add", getarnt);
      expect(pruefeIndex(r.dir).map((v) => v.grund)).toEqual(["Inhalt einer Prod-Sicherung"]);
    } finally { r.fertig(); }
  });

  it("④ kein Fehlalarm: Zähler-Bericht, Staging-Sicherung und gewöhnliche Dateien gehen durch", async () => {
    const { pruefeIndex } = await lade();
    const r = tempRepo();
    try {
      writeFileSync(join(r.dir, "docs/AUTOPILOT/bericht.json"),
        JSON.stringify({ welt: "production", anwenden: true, kv: { "app:stammdaten": { laenge_vorher: 1 } } }));
      writeFileSync(join(r.dir, "docs/AUTOPILOT/X-SAUVEGARDE-staging-2026-11-01T10-00-00-000Z.json"),
        JSON.stringify({ welt: "staging", value: {} }));
      writeFileSync(join(r.dir, "docs/notiz.md"), '"welt":"prod" "value":');
      r.g("add", "-A");
      expect(pruefeIndex(r.dir)).toEqual([]);
      expect(spawnSync("sh", [HOOK], { cwd: r.dir, encoding: "utf8" }).status).toBe(0);
    } finally { r.fertig(); }
  });
});

describe("19-M1 · kein App-Datei-Knopf mehr", () => {
  it("Knopf, Funktion und Hinweistext sind entfernt", () => {
    expect(APP).not.toContain("App-Datei mit Daten (für Mitarbeiter)");
    expect(APP).not.toContain("function exportSeedApp(");
    expect(APP).not.toContain("exportSeedApp(data,hinweise,toast)");
    expect(APP).not.toContain("„App-Datei mit Daten“: erzeugt eine HTML-Datei");
    expect(APP).not.toContain('Josan_App_mit_Daten_');
  });

  it("der übrige Export-Hinweis bleibt", () => {
    expect(APP).toContain("Export enthält Stammdaten, alle Wochen (Marker-Struktur inkl. Treffpunkt & Ansprechpartner — re-importierbar) und eine flache Einsatzliste.");
  });
});
