// ============================================================
//  HOTFIX 10.11.2026 (le propriétaire, Prod a75f260c66, Telefon, ~13:12) — auf
//  « Profil wählen » stand das Band « Quelle fehlt — Anträge, Baustellen-
//  Hinweise, WhatsApp-Versand, Nachrichten, Wochen-Bestätigung, Bestätigungen,
//  Lohn, Finanzen, Kraftstoff-Woche, Lohn-Freigabe, Monatsabschluss, Nachweise
//  & Qualifikationen ».
//
//  ① DIE SIGNATUR (Ursache, grün vorher wie nachher) : genau die ersten zwölf
//    Schlüssel der Startwelle (ladeplan.js#BOOT_ZUSTAND), in GENAU der Reihen-
//    folge der Aufnahme (conf/conf2 nach wa/msgs : ihr `sGet` wartet einen Takt
//    auf `gleicheVersion`). Das ist der Weg sGetViele → Bündel gefallen →
//    Einzel-File zu 6 (EINZELN_PARALLEL) → zwei Durchgänge gefallen, danach
//    las das Netz wieder. Die Startwelle läuft VOR der Profilwahl.
//  ② ohne gewähltes Profil kein Band ; mit dem Profil werden genau diese
//    Schlüssel neu gelesen — gelungen : nichts ; ROT vorher.
//  ③ die Panne dauert : mit dem Profil sagt das Band sie (immer).
//  ④ mit Profil : ein Ausfall geht sofort ans Band (wie vorher).
//  ⑤ eine GEBÜNDELTE Lesung, die gelingt (Aktualisierung über leseBuendel),
//    löscht den Lesefehler — vorher nur `sGet` ; ROT vorher.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const netz = { getFaellt: 0, vieleFaellt: false };
const zeile = () => ({ value: "{}", version: 1, da: true });
globalThis.window = Object.assign(globalThis.window || {}, {
  storage: {
    VIELE_MAX: 60,
    async get() { if (netz.getFaellt > 0) { netz.getFaellt--; throw new TypeError("Load failed"); } return zeile(); },
    async getViele(ks) { if (netz.vieleFaellt) throw new TypeError("Load failed"); return Object.fromEntries(ks.map((k) => [k, zeile()])); },
    async set() { return { version: 2 }; },
  },
  addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
});

const storage = await import("../lib/storage.js"); storage.setDemo(false);
const { BOOT_ZUSTAND } = await import("../lib/ladeplan.js");
const { leseFehlerListe, leseFehlerRelesenSetzen, _leseFehlerVergessen } = await import("../lib/leseFehler.js");
const { quelleFehltListe } = await import("../lib/kvEigen.js");
const { setVerlaufAkteur, akteurErwarten } = await import("../lib/verlauf.js");
const { schluesselText } = await import("../lib/kollisionsText.js");

const AUFNAHME = "Anträge, Baustellen-Hinweise, WhatsApp-Versand, Nachrichten, Wochen-Bestätigung, Bestätigungen, Lohn, Finanzen, Kraftstoff-Woche, Lohn-Freigabe, Monatsabschluss, Nachweise & Qualifikationen";
const BOOT = BOOT_ZUSTAND.map(([k]) => k);
const ZWOELF = BOOT.slice(0, 12);
const startwelle = () => storage.sGetViele(BOOT, null);
const leise = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
const sortiert = (l) => [...l].sort();
// Die Verdrahtung des Hotfix (vorher fehlt das Modul : die Bank misst dann das alte Verhalten).
const verdrahten = async () => { try { await import("../lib/leseFehlerProfil.js"); } catch { /* vorher : das Modul fehlt, das Verhalten entscheidet */ } };
const band = async () => { const OfflineLeiste = (await import("../components/OfflineLeiste.jsx")).default; return renderToStaticMarkup(createElement(OfflineLeiste)); };

beforeEach(() => {
  netz.getFaellt = 0; netz.vieleFaellt = false;
  akteurErwarten(false); setVerlaufAkteur(null); leseFehlerRelesenSetzen(null);
  _leseFehlerVergessen();
});

describe("① die Ursache : die Startwelle fällt, zwei Durchgänge der Einzel-File", () => {
  it("genau die zwölf Schlüssel der Aufnahme, in ihrer Reihenfolge", async () => {
    netz.vieleFaellt = true; netz.getFaellt = 12;   // Bündel gefallen, dann 2 × 6 Einzel-Lesungen, danach liest das Netz wieder
    await startwelle();
    expect(sortiert(leseFehlerListe().map((f) => f.key))).toEqual(sortiert(ZWOELF));
    expect(quelleFehltListe().map((k) => schluesselText(k).text).join(", ")).toBe(AUFNAHME);
  });
});

describe("② vor dem Profil : kein Band ; mit dem Profil neu gelesen", () => {
  it("Profilwahl : die Schirme kennen den Ausfall, das Band schweigt ; Profil gewählt, Netz zurück : nichts bleibt", async () => {
    await verdrahten();
    akteurErwarten(true);                        // App.jsx beim Start
    netz.vieleFaellt = true; netz.getFaellt = 12;
    await startwelle();
    const gefallen = leseFehlerListe().map((f) => f.key);
    expect(gefallen.length).toBe(12);            // nichts verschwiegen : die Schirme sehen ihn
    expect(quelleFehltListe()).toEqual([]);
    expect(await band()).not.toContain("Quelle fehlt");
    netz.vieleFaellt = false;
    const relesen = vi.fn(async () => {});
    leseFehlerRelesenSetzen(relesen);
    setVerlaufAkteur({ name: "le propriétaire", rolle: "master", drole: "master", droles: ["master", "chefin"] });
    await leise();
    expect(relesen).toHaveBeenCalledTimes(1);
    expect(sortiert(relesen.mock.calls[0][0])).toEqual(sortiert(gefallen));   // die App-Daten werden mit nachgeladen
    expect(leseFehlerListe()).toEqual([]);
    expect(quelleFehltListe()).toEqual([]);
    expect(await band()).not.toContain("Quelle fehlt");
  });
});

describe("③ die Panne dauert : mit dem Profil sagt das Band sie", () => {
  it("Profil gewählt, Netz weiter weg : « Quelle fehlt » für die zwölf", async () => {
    await verdrahten();
    akteurErwarten(true);
    netz.vieleFaellt = true; netz.getFaellt = 12;
    await startwelle();
    const gefallen = leseFehlerListe().map((f) => f.key);   // (conf/conf2 können hier aus der Versionskopie kommen : Modulzustand der Bank)
    expect(gefallen.length).toBe(12);
    expect(quelleFehltListe()).toEqual([]);
    netz.getFaellt = 1000;                        // die Neulesung fällt auch
    setVerlaufAkteur({ name: "le propriétaire", rolle: "master", drole: "master" });
    await leise();
    expect(sortiert(quelleFehltListe())).toEqual(sortiert(gefallen));
    expect(await band()).toContain("Quelle fehlt");
  });
});

describe("④ mit Profil : ein Ausfall geht sofort ans Band", () => {
  it("Netzpanne nach der Profilwahl", async () => {
    await verdrahten();
    akteurErwarten(true);
    setVerlaufAkteur({ name: "le propriétaire", rolle: "master", drole: "master" });
    netz.getFaellt = 1;
    await storage.sGet("state:lohn", []);
    expect(quelleFehltListe()).toContain("state:lohn");
    expect(await band()).toContain("Quelle fehlt");
  });
});

describe("⑤ eine gelungene gebündelte Lesung löscht den Lesefehler", () => {
  it("Aktualisierung über sGetViele : das Band geht", async () => {
    netz.getFaellt = 1;
    await storage.sGet("state:lohn", []);
    expect(quelleFehltListe()).toContain("state:lohn");
    await storage.sGetViele(["state:lohn", "state:finanzen"], null);
    expect(leseFehlerListe()).toEqual([]);
    expect(quelleFehltListe()).not.toContain("state:lohn");
  });
});
