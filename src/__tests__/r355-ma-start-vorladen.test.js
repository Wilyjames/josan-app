// ============================================================
//  R3.5.5 · EXT-27 · H6 (28.10.2026) — DIE MA-STARTANSICHT LÄDT IHRE CHUNKS MIT DEM PROFIL.
//  Gemessen (scripts/r355/boot-zeit.mjs, mitarbeiter/390, 8b5fefa15) : Menü
//  bei 5084 ms, ERST DANN SakraMappe, MaAbweichungMelden, AssistentFrage
//  (61 KB gz) — die Lazy-Bildschirme der « Heute »-Ansicht —, danach drei
//  Lese-Wellen bis bedienbar (6371 ms). Das Profil (role) ist bei ≈ 2264 ms da.
//   ① `maStartVorladen("mitarbeiter")` stößt die drei import() an, einmal ;
//   ② jede andere Rolle : nichts (Dispo braucht sie nicht beim Start) ;
//   ③ ein Fehler schweigt (der Rendu holt nach, unter seiner Barriere) ;
//   ④ dieselben Module wie App.jsx (faul) — sonst wäre es ein anderer Chunk ;
//   ⑤ AuthGate ruft es, sobald das Profil gelesen ist.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { maStartVorladen, MA_START_MODULE, _maStartVergessen } from "../lib/maStartVorladen.js";

describe("R3.5.5 · H6 : MA-Start-Chunks mit dem Profil", () => {
  it("① mitarbeiter : drei import(), einmal", async () => {
    _maStartVergessen();
    const lade = vi.fn(async () => ({}));
    expect(maStartVorladen("mitarbeiter", lade)).toBe(true);
    expect(maStartVorladen("mitarbeiter", lade)).toBe(false);
    await new Promise((r) => setTimeout(r, 0));
    expect(lade).toHaveBeenCalledTimes(3);
  });
  it("② andere Rollen : nichts", async () => {
    _maStartVergessen();
    const lade = vi.fn(async () => ({}));
    for (const r of ["disposition", "", null, undefined]) expect(maStartVorladen(r, lade)).toBe(false);
    await new Promise((r) => setTimeout(r, 0));
    expect(lade).not.toHaveBeenCalled();
  });
  it("③ ein Fehler schweigt", async () => {
    _maStartVergessen();
    expect(() => maStartVorladen("mitarbeiter", () => Promise.reject(new Error("chunk")))).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
  });
  it("④ dieselben Module wie App.jsx", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(MA_START_MODULE).toHaveLength(3);
    for (const m of ["components/SakraMappe.jsx", "modules/audit/components/MaAbweichungMelden.jsx", "modules/assistent/components/AssistentFrage.jsx"]) {
      expect(APP).toContain(`faul(()=>import("../${m}"))`);
      expect(MA_START_MODULE).toContain(m);
    }
    const SRC = fs.readFileSync(path.join(process.cwd(), "src/lib/maStartVorladen.js"), "utf8");
    for (const m of MA_START_MODULE) expect(SRC).toContain(`import("../${m}")`);
  });
  it("⑤ AuthGate ruft es mit dem gelesenen Profil", () => {
    const AUTH = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
    expect(AUTH).toMatch(/import \{ maStartVorladen \} from "\.\/lib\/maStartVorladen\.js"/);
    expect(AUTH).toMatch(/const erg = profilLadeErgebnis\(\{ error, data \}\);\s*if \(erg\.zustand === "ok"\) maStartVorladen\(data && data\.role\);/);
  });
});
