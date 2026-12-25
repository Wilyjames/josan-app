// ============================================================
//  K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — „Die Mitarbeiter-App dreht,
//  die Anmeldung funktioniert nicht.“ Bank für URSACHE und NETZ.
//  ① Ursache: ein 401/JWT auf `profiles` löschte den Veilleur von AuthGate, bevor
//     feststand, dass die Sitzung wirklich endet → „Profil wird geladen …“ ohne Ende.
//  ② Netz: Gründe → deutscher Text ; jeder Lade-Spinner von AuthGate trägt die
//     10-s-Wache mit „Neu laden“ ; der Boot-Schirm von index.html und von App ebenso.
//  ③ Fauler Teil: Chunk-404 → EINMAL mit Cache-Bust nachladen → sonst Fehlertext.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ladeGrund, ladeWacheText, chunkAdresse, mitCacheBust, ladeMitNachladen, mitFrist,
  profilWacheAusgang, LADE_WACHE_MS } from "../lib/ladeWache.js";
import { istSitzungTot } from "../lib/sitzung-tot.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const ohneKommentare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

describe("① Ursache · eine tote Sitzung beim Profil lässt den Veilleur nicht fallen", () => {
  it("der Zweig istSitzungTot in AuthGate löscht den Veilleur NICHT (kein fertig() vor dem Ende der Sitzung)", () => {
    const src = ohneKommentare(lies("src/AuthGate.jsx"));
    const zweig = /if \(istSitzungTot\(error, status\)\) \{([^}]*)\}/.exec(src);
    expect(zweig, "Zweig istSitzungTot(error, status) nicht gefunden").not.toBeNull();
    expect(zweig[1], "fertig() im Zweig = Veilleur aus = Spinner ohne Ende").not.toMatch(/fertig\(\)/);
    expect(zweig[1]).toMatch(/sitzungTotMelden\(\)/);
  });
  it("der Veilleur entscheidet über profilWacheAusgang: tote Sitzung → Fehlerschirm „sitzung“, nie Offline-Tunnel", () => {
    const src = ohneKommentare(lies("src/AuthGate.jsx"));
    expect(src).toMatch(/profilWacheAusgang\(\{ sitzungTot/);
    expect(profilWacheAusgang({ sitzungTot: true, gemerkt: { role: "mitarbeiter" } })).toBe("sitzung");
    expect(profilWacheAusgang({ sitzungTot: false, gemerkt: { role: "mitarbeiter" } })).toBe("offline_weiter");
    expect(profilWacheAusgang({ sitzungTot: false, gemerkt: null })).toBe("netz");
  });
  it("die Antworten, die Prod beim Login liefern kann, sind alle einem Grund zugeordnet", () => {
    expect(istSitzungTot({ code: "PGRST301", message: "JWT expired" }, 401)).toBe(true);
    expect(ladeGrund({ code: "PGRST301", message: "JWT expired" }, 401)).toBe("sitzung");
    expect(ladeGrund({ code: "42501", message: "permission denied for table profiles" }, 403)).toBe("berechtigung");
    expect(ladeGrund({ message: "rate limit" }, 429)).toBe("ratenlimit");
    expect(ladeGrund({ message: "Failed to fetch" })).toBe("server");
    expect(ladeGrund({ message: "x" }, 503)).toBe("server");
    expect(ladeGrund(null, 200)).toBe(null);
  });
});

describe("② Netz · kein Spinner länger als ≈ 10 s", () => {
  it("Frist 10 s, deutsche Texte mit Grund", () => {
    expect(LADE_WACHE_MS).toBe(10_000);
    expect(ladeWacheText("berechtigung")).toBe("Anmeldung nicht möglich: keine Berechtigung");
    expect(ladeWacheText("server")).toBe("Server nicht erreichbar");
    expect(ladeWacheText(null)).toBe("Das Laden dauert zu lange");
  });
  it("ein hängendes Versprechen wird nach der Frist abgelehnt", async () => {
    vi.useFakeTimers();
    try {
      const p = mitFrist(new Promise(() => {}), 10_000);
      const fang = p.catch((e) => e);
      await vi.advanceTimersByTimeAsync(10_001);
      const e = await fang;
      expect(e && e.zeitueberschritten).toBe(true);
    } finally { vi.useRealTimers(); }
  });
  // 25.12.2026 (Ordre du Chef) : pendant le démarrage, le logo et « wird geladen » ; le bouton seulement sans réseau (netz-weg-1225.test.js).
  it("AuthGate: jeder Lade-Schirm steht unter der LadeWache, ohne Schritt-Text", () => {
    const src = ohneKommentare(lies("src/AuthGate.jsx"));
    expect(src).toContain("const loadingScreen = () => (<LadeWache grund={ladeGrundS}><StartBild /></LadeWache>);");
    expect(src).not.toMatch(/Profil wird geladen|loadingScreen\(tt/);
  });
  it("index.html: der statische Boot-Schirm hat seine Wache nach 12 s", () => {
    expect(lies("index.html")).toMatch(/<script async src="\/boot-wache.js"><\/script>/);
    const wache = lies("public/boot-wache.js");
    expect(wache).toMatch(/FRIST = 12000/); expect(wache).toMatch(/"Erneut versuchen"/);
  });
  it("App.jsx: der Boot-Schirm „wird geladen“ trägt die LadeWache", () => {
    expect(lies("src/legacy/App.jsx")).toContain("<LadeWache><StartBild app/></LadeWache>");
  });
  it("faul(): die Suspense-Rückfallebene trägt die LadeWache", () => {
    const src = ohneKommentare(lies("src/components/FaulerBildschirm.jsx"));
    expect(src).toMatch(/<LadeWache kompakt/);
    expect(src).toMatch(/ladeMitNachladen\(/);
  });
});

describe("③ Fauler Teil · Chunk-404 → einmal nachladen → Fehlertext", () => {
  const url = "https://josan.example/assets/MaStellungnahme-Ab12Cd.js";
  const fehler404 = new TypeError("Failed to fetch dynamically imported module: " + url);
  it("die Adresse wird aus der Meldung gelesen (Chrome, Firefox), Safari ohne Adresse → null", () => {
    expect(chunkAdresse(fehler404)).toBe(url);
    expect(chunkAdresse(new TypeError("error loading dynamically imported module: " + url))).toBe(url);
    expect(chunkAdresse(new TypeError("Importing a module script failed."))).toBe(null);
    expect(chunkAdresse(new Error("x is not a function"))).toBe(null);
    expect(mitCacheBust(url, 7)).toBe(url + "?nachladen=7");
  });
  it("erster Versuch 404, Nachladen gelingt → Modul ; genau EIN Nachladen mit Cache-Bust", async () => {
    const importieren = vi.fn(async () => ({ default: "Modul" }));
    const m = await ladeMitNachladen(() => Promise.reject(fehler404), { importieren, jetzt: () => 42 });
    expect(m.default).toBe("Modul");
    expect(importieren).toHaveBeenCalledTimes(1);
    expect(importieren).toHaveBeenCalledWith(url + "?nachladen=42");
  });
  it("auch das Nachladen scheitert → der erste Fehler kommt zurück (Grenze zeigt Text), kein zweites Nachladen", async () => {
    const importieren = vi.fn(async () => { throw new TypeError("404 again"); });
    await expect(ladeMitNachladen(() => Promise.reject(fehler404), { importieren })).rejects.toBe(fehler404);
    expect(importieren).toHaveBeenCalledTimes(1);
  });
  it("iOS Safari (ohne Adresse) : EIN zweiter Versuch mit demselben Import, sonst der erste Fehler", async () => {
    const safari = new TypeError("Importing a module script failed.");
    let n = 0;
    const m = await ladeMitNachladen(() => (++n === 1 ? Promise.reject(safari) : Promise.resolve({ default: "ok" })), { importieren: vi.fn() });
    expect(m.default).toBe("ok"); expect(n).toBe(2);
    let k = 0;
    await expect(ladeMitNachladen(() => { k++; return Promise.reject(safari); }, { importieren: vi.fn() })).rejects.toBe(safari);
    expect(k).toBe(2);
  });
  it("ein Fehler ohne Adresse (Programmfehler) wird nicht nachgeladen", async () => {
    const importieren = vi.fn();
    const e = new Error("boom");
    await expect(ladeMitNachladen(() => Promise.reject(e), { importieren })).rejects.toBe(e);
    expect(importieren).not.toHaveBeenCalled();
  });
});

describe("④ 401-Flut (#43 6522743158) · genau ein Refresh, dann Abmeldung, keine Schleife", () => {
  const warte = () => new Promise((r) => setTimeout(r, 0));
  async function frisch(antworten) {
    vi.resetModules();
    const S = await import("../lib/sitzung-tot.js");
    const aufrufe = [];
    vi.stubGlobal("window", { storage: { sitzungBeenden: () => { aufrufe.push(S.sitzungErzwungen()); return Promise.resolve(antworten.shift()); } } });
    return { S, aufrufe };
  }
  it("Refresh « gelingt », der Server sagt weiter 401 → zweiter Versuch ERZWINGT die Abmeldung ; 200 × 401 = 2 Aufrufe", async () => {
    const { S, aufrufe } = await frisch([false, true]);
    const t0 = Date.now();
    expect(S.sitzungTotMelden(t0)).toBe(true);                       // 1. 401 → ein Refresh
    for (let i = 0; i < 100; i++) S.sitzungTotMelden(t0);            // Welle während des Refresh : nichts
    await warte();
    for (let i = 0; i < 50; i++) expect(S.sitzungTotMelden(Date.now())).toBe(false);   // Schonfrist : alte Anfragen
    expect(S.sitzungTotMelden(Date.now() + S.SITZUNG_SCHONFRIST_MS + 1)).toBe(true);    // wieder 401 → erzwungen
    for (let i = 0; i < 50; i++) S.sitzungTotMelden(Date.now() + S.SITZUNG_SCHONFRIST_MS + 2);
    await warte();
    expect(aufrufe).toEqual([false, true]);   // [kein Zwang = Refresh, Zwang = Abmeldung ohne Refresh]
    expect(S.sitzungTotSchonGemeldet(), "abgemeldet : der Riegel bleibt zu, keine Schleife").toBe(true);
    vi.unstubAllGlobals();
  });
  it("Refresh scheitert vorübergehend (Promise abgelehnt) → nächster 401 erzwingt die Abmeldung", async () => {
    vi.resetModules();
    const S = await import("../lib/sitzung-tot.js");
    const aufrufe = [];
    vi.stubGlobal("window", { storage: { sitzungBeenden: () => { aufrufe.push(S.sitzungErzwungen()); return aufrufe.length === 1 ? Promise.reject(new Error("503")) : Promise.resolve(true); } } });
    S.sitzungTotMelden(Date.now()); await warte();
    S.sitzungTotMelden(Date.now() + 10_000); await warte();
    expect(aufrufe).toEqual([false, true]);
    vi.unstubAllGlobals();
  });
  it("supabase.js : Refresh mit Frist, erzwungen OHNE Refresh ; sitzungBeenden bleibt die eine Porte (Zeilen neutral)", () => {
    const SUPA = lies("src/supabase.js");
    expect(SUPA).toMatch(/sitzungErzwungen\(\) \? \{ data: null, error: \{ status: 401/);
    expect(SUPA).toContain("await mitFrist((async () => await supabase.auth.refreshSession())(), 8000)");
  });
});
