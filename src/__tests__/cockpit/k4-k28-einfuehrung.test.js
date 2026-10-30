// ============================================================
//  COCKPIT-TEST K4 · Kapitel 28 « Einführung, Übung und Administration »
//  (Brief K4, Koordinator #43 6524718187). Phase A : lokal, eine Bank je
//  Aussage der Beschreibung (docs/COCKPIT-TEST/beschreibung.txt, Z. 1337–1373).
//  Katalog : docs/COCKPIT-TEST/K4-K28-KATALOG.md. Daten erfunden.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { alleKapitel, kapitelFuer, PROFILE } from "../../lib/tutorial/kapitel/index.js";
import { kapitelPruefen, SCHRITTE_HOECHSTENS, FORTSCHRITT_KEY } from "../../lib/tutorial/lauf.js";
import { auftragSetzen, auftragLesen, auftragBeenden, sichtAnker, DEMO_KEY, AUFTRAG_KEY } from "../../lib/tutorial/welt.js";
import { ROLLEN_DEF, DISPO_ALLOW } from "../../lib/roles.js";

const SRC = path.resolve(process.cwd(), "src");
const lies = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
function speicher() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
function fensterMitServer() {
  const server = { set: vi.fn(async () => ({ ok: true })), get: vi.fn(async () => null), dokSetzen: vi.fn(), entfernen: vi.fn(), setTeil: vi.fn() };
  vi.stubGlobal("window", { storage: server, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, location: { search: "", hostname: "localhost" } });
  return server;
}

describe("K28 · Rollenbezogene Lernkapitel", () => {
  it("K28.1 jedes Profil (14 Büro-Rollen, Administrator, Mitarbeiter) hat eigene Lernkapitel", () => {
    const soll = [...Object.keys(ROLLEN_DEF), "master", "mitarbeiter"].sort();
    expect([...PROFILE].sort()).toEqual(soll);
    for (const p of soll) expect(kapitelFuer(p).filter((k) => k.profil === p).length, p).toBeGreaterThan(0);
  });
  it("K28.2 ein Kapitel öffnet seinen Bildschirm und markiert Bedienelemente (sicht + anker)", () => {
    for (const k of alleKapitel()) {
      expect(String(k.sicht || "").trim(), k.id).not.toBe("");
      expect(sichtAnker(k.profil, k.sicht), k.id).toMatch(/^(ma-tab-|menue-eintrag-)/);
      expect(k.schritte.some((s) => s && s.anker), `${k.id} markiert mindestens ein Element`).toBe(true);
    }
  });
  it("K28.3 kurze Schritte sagen, was zu lesen oder anzuklicken ist (≤ 7, jeder mit Satz und Geste)", () => {
    expect(SCHRITTE_HOECHSTENS).toBe(7);
    for (const k of alleKapitel()) {
      expect(kapitelPruefen(k), k.id).toBeNull();
      for (const s of k.schritte) expect(String(s.satz).trim().length, `${k.id}/${s.id}`).toBeGreaterThan(0);
    }
  });
  it("K28.4 die Einführung ist von Schulungen/Qualifikationsnachweisen getrennt (eigene Speicher, kein Zugriff auf die Akte)", () => {
    for (const k of [AUFTRAG_KEY, FORTSCHRITT_KEY, DEMO_KEY]) expect(k).not.toMatch(/schulung|quali|verwaltung/i);
    const dateien = ["lib/tutorial/welt.js", "lib/tutorial/lauf.js", "modules/tutorial/TutorialHost.jsx", "modules/tutorial/TutorialSpieler.jsx", "modules/tutorial/TutorialStart.jsx", "modules/tutorial/sitzung.js"];
    for (const d of dateien) expect(lies(d), d).not.toMatch(/from\s+["'][^"']*verwaltung\/repository|schulungen?Repository|qualifikation/i);
  });
});

describe("K28 · Lokale Übungswelt", () => {
  beforeEach(() => { vi.resetModules(); });
  afterEach(() => { vi.unstubAllGlobals(); });
  it("K28.5 ein Kapitel startet in der lokalen Demonstration, und dort schreibt nichts an den Server", async () => {
    const sitz = speicher();
    expect(auftragSetzen(sitz, { profil: "material", kapitel: "x", von: "echt" })).toBe(true);
    expect(sitz.getItem(DEMO_KEY)).toBe("1");
    const server = fensterMitServer();
    const S = await import("../../lib/storage.js");
    S.setDemo(true);
    await S.sSet("state:material", { inventar: [{ id: "a1", name: "Übungsschild" }] });
    await S.sSet("state:dokumente", [{ id: "d1" }]);
    expect(await S.sGet("state:material", null)).toEqual({ inventar: [{ id: "a1", name: "Übungsschild" }] });
    expect(server.set).not.toHaveBeenCalled();
    expect(server.dokSetzen).not.toHaveBeenCalled();
    expect(server.setTeil).not.toHaveBeenCalled();
  });
  it("K28.6 ein Kapitel beginnt neu in einer frischen Übungswelt (Neuladen vergisst, was geübt wurde)", async () => {
    fensterMitServer();
    let S = await import("../../lib/storage.js");
    S.setDemo(true);
    await S.sSet("state:uebung", { schritt: 3 });
    expect(await S.sGet("state:uebung", null)).toEqual({ schritt: 3 });
    vi.resetModules();   // = location.reload() des Hosts
    S = await import("../../lib/storage.js");
    S.setDemo(true);
    expect(await S.sGet("state:uebung", null)).toBeNull();
    const sitz = speicher();
    expect(auftragSetzen(sitz, { profil: "lohn", kapitel: "k1", von: "echt" })).toBe(true);
    expect(auftragSetzen(sitz, { profil: "lohn", kapitel: "k1", von: "echt" })).toBe(true);
    expect(auftragLesen(sitz)).toEqual({ profil: "lohn", kapitel: "k1", von: "echt" });
  });
  it("K28.7 beim Beenden kehrt der Nutzer in den vorherigen Modus zurück", () => {
    const echt = speicher();
    auftragSetzen(echt, { profil: "qm", kapitel: "k", von: "echt" });
    expect(auftragBeenden(echt)).toBe("neu_laden");
    expect(echt.getItem(DEMO_KEY)).toBeNull();
    const demo = speicher();
    demo.setItem(DEMO_KEY, "1");
    auftragSetzen(demo, { profil: "qm", kapitel: "k", von: "demo" });
    expect(auftragBeenden(demo)).toBe("bleiben");
    expect(demo.getItem(DEMO_KEY)).toBe("1");
    expect(demo.getItem(AUFTRAG_KEY)).toBeNull();
  });
});

describe("K28 · Gemeinsamer Demonstrationsmodus", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  it("K28.8 die globale Demo ist dem Administrator vorbehalten (Ein- und Ausschalten)", async () => {
    vi.resetModules(); fensterMitServer();
    const D = await import("../../modules/demo/global.js");
    for (const rolle of ["einsatzleiter", "chefin", "lohn", "mitarbeiter", null]) {
      await expect(D.globalDemoAktivieren("Test", rolle), String(rolle)).rejects.toThrow(/Administrator/);
      await expect(D.globalDemoDeaktivieren("Test", rolle), String(rolle)).rejects.toThrow(/Administrator/);
    }
  });
  it("K28.9 die globale Demo (Server-Kopie demo:, für alle) ist von der persönlichen Übung (Sitzung, lokal) getrennt", () => {
    const g = lies("modules/demo/global.js");
    expect(g).toMatch(/GLOBAL_DEMO_KEY = "app:demoglobal"/);
    expect(g).toMatch(/demo:/);
    expect(DEMO_KEY).toBe("josan_demo");
    expect(lies("lib/tutorial/welt.js")).not.toMatch(/demo\/global|globalDemo/);
    expect(lies("legacy/App.jsx")).toMatch(/sessionStorage\.getItem\("josan_demo"\)==="1"/);
    // verbundene Benutzer wechseln gemeinsam : der Boot liest die Flagge, die Echtzeit folgt ihr
    expect(lies("legacy/App.jsx")).toMatch(/flagge:globalDemoStatus/);
    expect(lies("legacy/App.jsx")).toMatch(/keys\.has\("app:demoglobal"\)/);
  });
});

describe("K28 · Systemzustand und Datensicherung", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  it("K28.10 der Administrator hat Konten, Rechte, Systemzustand und Verwaltungsabläufe", () => {
    expect(DISPO_ALLOW.master).toEqual(expect.arrayContaining(["diagnose", "verlauf", "konto"]));
    const d = lies("modules/diagnose/components/DiagnoseView.jsx");
    for (const t of ["Konten", "Backup wiederherstellen?", "Globale Demo", "Werksreset"]) expect(d, t).toContain(t);
    expect(lies("legacy/App.jsx")).toContain("ALLE RECHTE — LESEN, SCHREIBEN, MENÜS, SONDERRECHTE");
  });
  it("K28.11 eine Datensicherung wird als JSON-Datei heruntergeladen", async () => {
    vi.resetModules(); fensterMitServer();
    const S = await import("../../lib/storage.js"); S.setDemo(true);
    const B = await import("../../lib/backup.js");
    expect(B.backupDateiname("2026-10-30T10:00:00.000Z")).toMatch(/\.json$/);
    const bk = await B.backupHerunterladen({ wer: "Test" });
    expect({ app: bk.app, typ: bk.typ, version: bk.version }).toEqual({ app: "josan-cockpit", typ: "backup", version: B.BACKUP_VERSION });
    expect(JSON.parse(JSON.stringify(bk)).keys).toBeTruthy();
  });
  it("K28.12 die Wiederherstellung läuft nur im vorgesehenen Verfahren (Administrator, geprüfte Datei)", async () => {
    vi.resetModules(); fensterMitServer();
    const B = await import("../../lib/backup.js");
    await expect(B.backupWiederherstellen({ app: "josan-cockpit", typ: "backup" }, { rolle: "chefin" })).rejects.toThrow(/Administrator/);
    await expect(B.backupWiederherstellen({ app: "fremd" }, { rolle: "master", schnappschuss: false })).rejects.toThrow(/Keine Josan-Backup-Datei/);
  });
  it("K28.13 eine Demonstrationssicherung darf nicht in den realen Bestand", async () => {
    vi.resetModules(); fensterMitServer();
    const S = await import("../../lib/storage.js");
    const B = await import("../../lib/backup.js");
    const demoFoto = { app: "josan-cockpit", typ: "backup", version: B.BACKUP_VERSION, welt: "demo", keys: { "state:msgs": [{ id: "m1" }] } };
    S.setDemo(false);
    expect(B.backupPruefen(demoFoto)).toMatch(/stammt aus der DEMO/);
    S.setDemo(true);
    expect(B.backupPruefen(demoFoto) || "").not.toMatch(/stammt aus der DEMO/);
    const bk = await B.sammleBackup();
    expect(bk.welt, "eine Sicherung aus der Demo trägt ihre Herkunft").toBe("demo");
  });
  it("K28.14 eine Wiederherstellung hat einen Zeitpunkt: spätere endgültige Löschungen werden genannt", async () => {
    const B = await import("../../lib/backup.js");
    const foto = [{ id: "e1", aktion: "dokument_endgueltig_geloescht", ts: "2026-10-01T08:00:00Z" }];
    const heute = [...foto, { id: "e2", aktion: "dokument_endgueltig_geloescht", ts: "2026-10-20T08:00:00Z", ref: "d9" }, { id: "e3", aktion: "anderes", ts: "2026-10-21T08:00:00Z" }];
    expect(B.loeschungenNachDerPhoto(heute, foto).map((x) => x.id)).toEqual(["e2"]);
  });
});
