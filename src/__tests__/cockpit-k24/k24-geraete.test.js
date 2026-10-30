// ============================================================
//  K4 · Cockpit-Test Kapitel 24 — Geräte, Installation und Bedienung.
//  Quelle : docs/COCKPIT-TEST/beschreibung.txt (Zweig docs/cockpit-test),
//  Zeilen 1145–1180. Basis Prod ad11ace5f. Liest den Quellstand und ruft
//  reine Regeln auf ; startet nichts, schreibt nichts.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const W = (p) => new URL("../../../" + p, import.meta.url);
const lies = (p) => readFileSync(W(p), "utf8");
const da = (p) => existsSync(W(p));
const DL = () => lies("public/download/index.html");
const sha = (p) => createHash("sha256").update(readFileSync(W(p))).digest("hex");
afterEach(() => { vi.unstubAllGlobals(); });

describe("K24 · Zugang auf verschiedenen Geräten", () => {
  it("K24.1 Webanwendung für Handy und Computer", () => {
    expect(lies("index.html")).toMatch(/<meta name="viewport" content="width=device-width, initial-scale=1/);
  });

  it("K24.2 Konto und Fachdaten im System, Darstellungsoptionen am Gerät (je Konto)", async () => {
    const U = await import("../../lib/ui-schrift.js");
    expect(U.UI_LOKALE_FELDER).toEqual(expect.arrayContaining(["theme", "fsProzent", "schrift"]));
    expect(lies("src/lib/ui-schrift.js")).toMatch(/PAR COMPTE, SUR L'APPAREIL/);
  });

  it("K24.3 die Installationshilfe beschreibt iPhone/iPad, Android, Windows und Mac", () => {
    const h = DL();
    for (const t of ["iPhone und iPad", "<h3>Android", "<h3>Windows", "<h3>Mac"]) expect(h, t).toContain(t);
  });

  it("K24.4 Mobil: als Web-App zum Startbildschirm", () => {
    const h = DL();
    expect(h).toMatch(/<b>Zum Home-Bildschirm<\/b> wählen, dann <b>Hinzufügen<\/b>/);
    expect(h).toMatch(/Die App liegt jetzt auf dem Startbildschirm/);
  });

  it("K24.5 Android zusätzlich als APK (Datei da, Prüfsumme stimmt)", () => {
    const v = JSON.parse(lies("public/download/versionen.json"));
    expect(DL()).toMatch(/href="\/download\/JosanCockpit\.apk"/);
    expect(sha("public/download/JosanCockpit.apk")).toBe(v.android.sha256);
  });

  it("K24.6 Windows: eigener Starter/Installer und der Browserweg", () => {
    const v = JSON.parse(lies("public/download/versionen.json"));
    expect(sha("public/download/JosanCockpit-Setup.exe")).toBe(v.windows.sha256);
    const h = DL();
    expect(h).toMatch(/data-t="win_laden">Programm herunterladen/);
    expect(h).toMatch(/data-t="als_webapp">Als Web-App installieren/);
  });

  it("K24.7 Mac: Web-App im Dock", () => {
    expect(DL()).toMatch(/data-t="mac_text">Wird als eigene App angelegt: im Dock/);
  });
});

describe("K24 · Sprachen", () => {
  // FRAGE F24-1 : die Beschreibung nennt sechs Sprachen ; seit dem 26.10.2026
  // (Entscheid des Inhabers, i18n.js:1) spricht die Oberfläche nur Deutsch.
  // Die Download-Seite kennt weiter sechs. Die Bank hält den IST-Stand fest.
  it("K24.8 (FRAGE) Oberfläche: nur Deutsch ; Download-Seite: sechs Sprachen", async () => {
    const I = await import("../../i18n.js");
    expect(I.LANGS).toEqual([["de", "Deutsch"]]);
    expect(lies("public/download/download.js")).toMatch(/var SPRACHEN = \["de", "fr", "en", "tr", "pl", "ro"\]/);
  });

  it("K24.9 (FRAGE) freie Eingaben werden nicht übersetzt", async () => {
    const I = await import("../../i18n.js");
    expect(I.tt("Freier Text einer Person")).toBe("Freier Text einer Person");
  });

  it("K24.10 Lernkapitel je Arbeitsprofil", async () => {
    const K = await import("../../lib/tutorial/kapitel/index.js");
    expect(K.PROFILE.length).toBeGreaterThanOrEqual(10);
    for (const p of K.PROFILE) expect(K.kapitelFuer(p).length, p).toBeGreaterThan(0);
  });
});

describe("K24 · Darstellung und Orientierung", () => {
  it("K24.11 helles und dunkles Thema", () => {
    expect(lies("src/legacy/App.jsx")).toMatch(/theme:ui\.theme==="dunkel"\?"hell":"dunkel"/);
  });

  it("K24.12 Schriftanpassung in Stufen", async () => {
    const U = await import("../../lib/ui-schrift.js");
    expect(U.SCHRIFT_STUFEN[0]).toBeLessThan(100);
    expect(U.SCHRIFT_STUFEN.at(-1)).toBeGreaterThan(100);
    expect(U.stufeVerschieben(100, 1)).toBeGreaterThan(100);
    expect(U.SCHRIFTEN.length).toBeGreaterThan(1);
  });

  it("K24.13 Zähler: Ungelesenes zählt, „nicht gemessen“ ist nie eine Null", async () => {
    const N = await import("../../modules/notifications/logic.js");
    expect(N.zaehleUngelesen([{ gelesen_am: null }, { gelesen_am: "x" }, { gelesen_am: "x", prioritaet: "kritisch" }])).toBe(2);
    const M = await import("../../lib/menue.js");
    expect(M.zaehlerAnzeige({ zahl: 0 })).toBeNull();
    expect(M.zaehlerAnzeige(3)).not.toBeNull();
  });

  it("K24.14 globale Suche: nur Schirme des Profils, Treffer ohne erlaubte Ansicht führen nirgends hin", async () => {
    const G = await import("../../lib/globalSuche.js");
    const schirme = [{ view: "lohn", label: "Lohn", gruppe: "Personal" }, { view: "plan", label: "Plan lohnend", gruppe: "" }];
    const r1 = G.sucheAlles("lohn", { allow: ["plan"], schirme });
    expect(r1.filter((r) => r.view === "lohn")).toHaveLength(0);
    const r2 = G.sucheAlles("4711", { allow: ["plan"], rechnreg: { rows: [{ nr: "4711", kunde: "Muster AG" }] } });
    expect(r2.every((r) => r.view === null)).toBe(true);
    const r3 = G.sucheAlles("4711", { allow: ["finanzen"], rechnreg: { rows: [{ nr: "4711", kunde: "Muster AG" }] } });
    expect(r3[0].view).toBe("finanzen");
  });

  it("K24.15 direkte Kontaktaktionen (Anruf, E-Mail)", () => {
    expect(lies("src/legacy/App.jsx") + lies("src/components/SakraMappe.jsx")).toMatch(/tel:/);
  });
});

describe("K24 · Benachrichtigungen brauchen Voraussetzungen", () => {
  it("K24.16 Push hängt von Browser und Schlüssel ab", async () => {
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const P = await import("../../modules/notifications/push.js");
    vi.stubGlobal("window", {}); vi.stubGlobal("navigator", {});
    expect(P.pushSupport()).toBe("unsupported");
    expect(lies("src/modules/notifications/push.js")).toMatch(/Notification\.permission === "denied"\) return "verweigert"/);
    S.setDemo(true);
  });

  it("K24.17 iPhone/iPad: Start über die installierte Web-App", () => {
    expect(lies("src/modules/notifications/components/PushOptIn.jsx")).toMatch(/Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen\./);
  });

  it("K24.18 die Benachrichtigungsübersicht ist von Push getrennt", () => {
    expect(da("src/modules/notifications/components/NotificationCenter.jsx")).toBe(true);
    expect(lies("src/modules/notifications/components/NotificationCenter.jsx")).not.toMatch(/subscribeToPush/);
  });
});

describe("K24 · Installation und Aktualisierung", () => {
  it("K24.19 Einstieg josan-cockpit.de/download", () => {
    expect(da("public/download/index.html")).toBe(true);
    expect(lies("desktop/windows/JosanCockpit.cs")).toMatch(/SEITE_URL = "https:\/\/josan-cockpit\.de\/download"/);
  });

  it("K24.20 automatische Aktualisierung (Web und Windows-Starter)", () => {
    expect(lies("src/main.jsx")).toMatch(/e\.data\.typ !== "neue-version"/);
    expect(lies("public/sw.js")).toMatch(/neue-version/);
    expect(lies("desktop/windows/JosanCockpit.cs")).toMatch(/versionen\.json/);
  });

  it("K24.21 Kamera, Mikrofon, Standort: nur mit Unterstützung, Fehlschlag wird gesagt", async () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/if\(!navigator\.geolocation\)return toast\(tt\("Kein GPS verfügbar"\),"warn"\)/);
    expect(app).toMatch(/\(\)=>toast\(tt\("Standort nicht verfügbar"\),"warn"\)/);
    expect(lies("src/modules/material/components/MaterialScan.jsx")).toMatch(/kameraFehler/);
    const St = await import("../../modules/assistent/stimme.js");
    expect(St.dikatVerfuegbar({})).toBe(false);
    expect(St.dikatVerfuegbar({ webkitSpeechRecognition: function R() {} })).toBe(true);
  });
});
