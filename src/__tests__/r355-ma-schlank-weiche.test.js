// ============================================================
//  R3.5.5 · EXT-27 (28.10.2026, Entscheid Koordinator #20 6480818663) — DIE
//  WEICHE `ma_schlank` : Prod AUS, Staging AN ; Schalter AUS = wie bisher.
//   ① der Schalter : VITE_MA_SCHLANK an/aus vor allem ; sonst AN genau auf
//     Staging ; Prod, lokal, unbekannt : AUS ; in den Bänken (kein Host) AUS ;
//   ② nur `mitarbeiter` nimmt den Einstieg, und nur bei AN ;
//   ③ Vorladen : AUS → immer App (wie bisher) ; AN → nach dem Merker : App,
//     MA-Einstieg, ohne Merker nichts ;
//   ④ AuthGate : die Weiche am Rendu, das Vorladen an Maske, Token, Profil ;
//   ⑤ MaSchlank.jsx (EXT-52) : default export, kein statischer App-Import ;
//   ⑥ boot-zeit : Standard `--ma-schlank aus`, der Wert geht in den Build.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { maSchlankEntscheid, maSchlankFuer, vorladenZiel, MA_SCHLANK_AN, letzteRolleMerken, letzteRolleLesen, LETZTE_ROLLE_KEY } from "../lib/maSchlank.js";

const ROOT = path.resolve(import.meta.dirname, "../..");
const lies = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("R3.5.5 · Weiche ma_schlank", () => {
  it("① der Schalter", () => {
    expect(maSchlankEntscheid({ umgebung: "staging" })).toBe(true);
    expect(maSchlankEntscheid({ umgebung: "produktion" })).toBe(false);
    expect(maSchlankEntscheid({ umgebung: "lokal" })).toBe(false);
    expect(maSchlankEntscheid({})).toBe(false);
    expect(maSchlankEntscheid({ env: "aus", umgebung: "staging" })).toBe(false);
    expect(maSchlankEntscheid({ env: "an", umgebung: "produktion" })).toBe(true);
    expect(maSchlankEntscheid({ env: " AN ", umgebung: "produktion" })).toBe(true);
    expect(maSchlankEntscheid({ env: "vielleicht", umgebung: "produktion" })).toBe(false);
    expect(MA_SCHLANK_AN, "in der Bank (kein Staging-Host) : AUS").toBe(false);
  });

  it("② nur mitarbeiter, nur bei AN", () => {
    expect(maSchlankFuer("mitarbeiter", true)).toBe(true);
    for (const r of ["disposition", "master", "", null, undefined]) expect(maSchlankFuer(r, true)).toBe(false);
    expect(maSchlankFuer("mitarbeiter", false)).toBe(false);
    expect(maSchlankFuer("mitarbeiter")).toBe(false);
  });

  it("③ Vorladen", () => {
    for (const l of [null, "mitarbeiter", "disposition"]) expect(vorladenZiel({ an: false, letzteRolle: l })).toBe("app");
    expect(vorladenZiel({ an: true, letzteRolle: null })).toBeNull();
    expect(vorladenZiel({ an: true, letzteRolle: "mitarbeiter" })).toBe("ma");
    expect(vorladenZiel({ an: true, letzteRolle: "disposition" })).toBe("app");
    letzteRolleMerken("mitarbeiter");
    if (typeof localStorage !== "undefined") { expect(letzteRolleLesen()).toBe("mitarbeiter"); localStorage.removeItem(LETZTE_ROLLE_KEY); }
    expect(() => letzteRolleMerken(null)).not.toThrow();
  });

  it("④ AuthGate : Weiche am Rendu, Vorladen an Maske, Token, Profil", () => {
    const a = lies("src/AuthGate.jsx");
    expect(a).toMatch(/const Einstieg = maSchlankFuer\(profile\.role\) \? MaSchlank : App;/);
    expect(a).toMatch(/return <Einstieg account=\{profile\} onSignOut=\{signOut\} welt=\{sitzungWelt\} onWeltVerweigert=\{weltVerweigern\} \/>;/);
    expect(a).toMatch(/const MaSchlank = faul\(\(\) => import\("\.\/ma\/MaSchlank\.jsx"\)\);/);
    // Maske und Token rufen appVorladen wie bisher ; bei AN entscheidet darin der Merker
    expect(a).toMatch(/if \(MA_SCHLANK_AN && vorladenZiel\(\) !== "app"\) \{ appVorgeladen = false; if \(vorladenZiel\(\) === "ma"\) maVorladen\(\); return; \}/);
    expect(a).toMatch(/const maSchlankNachProfil = \(role\) => \{ letzteRolleMerken\(role\); if \(MA_SCHLANK_AN\) \(maSchlankFuer\(role\) \? maVorladen : appVorladen\)\(\); \};/);
    expect(a).toMatch(/if \(erg\.zustand === "ok"\) maSchlankNachProfil\(data && data\.role\);/);
  });

  it("⑤ MaSchlank.jsx : default export, kein statischer App-Import", () => {
    const m = lies("src/ma/MaSchlank.jsx");
    expect(m).toMatch(/export default function MaSchlank\(/);
    expect(m).not.toMatch(/^import[^\n]*legacy\/App\.jsx/m);
  });

  it("⑥ boot-zeit : Standard aus, der Wert geht in den Build", () => {
    const b = lies("scripts/r355/boot-zeit.mjs");
    expect(b).toMatch(/const MA_SCHLANK = arg\("ma-schlank", "aus"\) === "an" \? "an" : "aus";/);
    expect(b).toMatch(/VITE_MA_SCHLANK: MA_SCHLANK \}/);
  });
});
