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
import { maSchlankEntscheid, maSchlankFuer, vorladenZiel, MA_SCHLANK_AN, letzteRolleMerken, letzteRolleLesen, LETZTE_ROLLE_KEY, UEBERSTEUERUNG_KEY, uebersteuerungLesen } from "../lib/maSchlank.js";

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
    expect([vorladenZiel({ an: true, letzteRolle: null, schmal: true }), vorladenZiel({ an: true, letzteRolle: null, schmal: false })]).toEqual(["ma", "app"]);   // LENTEUR 10 (jeton coordinateur 06.11) : appareil neuf — d'après l'écran, jamais null
    expect(vorladenZiel({ an: true, letzteRolle: "mitarbeiter" })).toBe("ma");
    expect(vorladenZiel({ an: true, letzteRolle: "disposition" })).toBe("app");
    letzteRolleMerken("mitarbeiter");
    if (typeof localStorage !== "undefined") { expect(letzteRolleLesen()).toBe("mitarbeiter"); localStorage.removeItem(LETZTE_ROLLE_KEY); }
    expect(() => letzteRolleMerken(null)).not.toThrow();
  });

  it("④ AuthGate : Weiche am Rendu, Vorladen an Maske, Token, Profil", () => {
    const a = lies("src/AuthGate.jsx");
    // 29.10. (K3-BOOT, ⑨) : die Weiche nimmt App auch, wenn App schon geladen ist (warm)
    // K4 29.10. (Remount-Befund, k4-ma-schlank-kein-remount) : dieselbe Regel (nur MA, nur AN, App bereit → App),
    // aber einmal für ein Konto gewählt bleibt die Schale — sonst sprang ein Neurendern unter der laufenden App auf App.
    expect(a).toMatch(/const Einstieg = schaleNehmen\(\{ role: profile\.role, konto: profile\.id, appBereit \}\) \? MaSchlank : App;/);
    expect(a).toMatch(/return <Einstieg account=\{profile\} onSignOut=\{signOut\} welt=\{sitzungWelt\} onWeltVerweigert=\{weltVerweigern\} \/>;/);
    expect(a).toMatch(/const MaSchlank = faul\(\(\) => import\("\.\/ma\/MaSchlank\.jsx"\), \{ warte \}\);/);
    // Maske und Token rufen appVorladen wie bisher ; bei AN entscheidet darin der Merker
    expect(a).toMatch(/if \(MA_SCHLANK_AN && vorladenZiel\(\) !== "app"\) \{ appVorgeladen = false; if \(vorladenZiel\(\) === "ma"\) maVorladen\(\); return; \}/);
    expect(a).toMatch(/const maSchlankNachProfil = \(role\) => \{ letzteRolleMerken\(role\); weltGewaehlt\(null\); if \(MA_SCHLANK_AN\) \(maSchlankFuer\(role\) \? maVorladen : appVorladen\)\(\); \};/);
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
  // 28.10. (K3-BOOT, Auftrag Koordinator #20 6482436401) : Übersteuerung NUR auf dem
  // Staging-Host, über localStorage["v2:ma_schlank"] (an/aus). Der Build-Wert hat Vorrang ;
  // auf Prod, lokal und ohne Host ist der Merker wirkungslos (Prod bleibt AUS).
  it("⑦ Übersteuerung v2:ma_schlank nur auf Staging, Build-Wert vor allem", () => {
    expect(UEBERSTEUERUNG_KEY).toBe("v2:ma_schlank");
    expect(maSchlankEntscheid({ umgebung: "staging", ueber: "aus" })).toBe(false);
    expect(maSchlankEntscheid({ umgebung: "staging", ueber: " AN " })).toBe(true);
    expect(maSchlankEntscheid({ umgebung: "staging", ueber: "vielleicht" })).toBe(true);
    for (const u of ["produktion", "lokal", undefined]) expect(maSchlankEntscheid({ umgebung: u, ueber: "an" }), String(u)).toBe(false);
    expect(maSchlankEntscheid({ env: "aus", umgebung: "staging", ueber: "an" })).toBe(false);
    expect(maSchlankEntscheid({ env: "an", umgebung: "staging", ueber: "aus" })).toBe(true);
    // der Merker wird nur auf Staging gelesen
    expect(uebersteuerungLesen("produktion", { getItem: () => { throw new Error("gelesen"); } })).toBeNull();
    expect(uebersteuerungLesen("staging", { getItem: (k) => (k === "v2:ma_schlank" ? "aus" : null) })).toBe("aus");
    expect(uebersteuerungLesen("staging", { getItem: () => { throw new Error("gesperrt"); } })).toBeNull();
    expect(lies("src/lib/maSchlank.js")).toMatch(/maSchlankEntscheid\(\{ env: import\.meta\.env\.VITE_MA_SCHLANK, umgebung: UMGEBUNG, ueber: uebersteuerungLesen\(UMGEBUNG\) \}\)/);
  });

  // 28.10. (K3-BOOT, Auftrag Koordinator #20) : ma-boot-bank maß « warm » als freie Leitung
  // (1e8 B/s) im kalten Kontext — das falsche Messobjekt. Warm misst jetzt warm-zeit.mjs
  // (K3-WARM abae207f3 : echter HTTP-Cache, kein route(), immutable Assets). Das Byte-Budget
  // 600 KB br gilt nur kalt mit ma_schlank AN ; mit AUS gilt nur die Boot-Schwelle.
  // Keine Schwelle gelockert : kalt 5000 ms, warm 3000 ms, Budget 600 KB.
  it("⑧ ma-boot-bank : warm über warm-zeit, Budget nur kalt + AN", () => {
    const b = lies("scripts/r355/ma-boot-bank.mjs");
    expect(b).toMatch(/\{ name: "kalt", skript: "scripts\/r355\/boot-zeit\.mjs", schwelle: 5000 \}/);
    expect(b).toMatch(/\{ name: "warm", skript: "scripts\/r355\/warm-zeit\.mjs", schwelle: 3000 \}/);
    expect(b).toMatch(/const BUDGET_KB = Number\(arg\("budget-kb", 600\)\);/);
    expect(b).toMatch(/const budgetGilt = m\.name === "kalt" && MA_SCHLANK === "an";/);
    expect(b).not.toMatch(/"1e8"/);
    const w = lies("scripts/r355/warm-zeit.mjs");
    expect(w).not.toMatch(/\.route\(/);
    expect(w).toMatch(/public, max-age=31536000, immutable/);
  });
  // 29.10. (K3-BOOT, Befund Staging 96462dfc0, #35 6485009356) : warm war AN langsamer als AUS, weil die
  // volle App bei AN erst nach dem Mount der Schale importiert wurde. maVorladen stößt sie mit der Schale an.
  // Messbank : scripts/r355/ma-warm-vergleich.mjs (warm AN ≤ warm AUS, bis die App übernimmt).
  it("⑨ AN : die volle App lädt mit der Schale ; schon geladen (warm) → gleich App", () => {
    const a = lies("src/AuthGate.jsx");
    expect(a).toMatch(/const maVorladen = \(\) => \{ if \(maVorgeladen\) return; maVorgeladen = true; import\("\.\/ma\/MaSchlank\.jsx"\)\.catch\(\(\) => \{\}\); unterwegs\(App\.vorladen\(\)\.then\(\(\) => \{ appBereit = true; \}, \(\) => \{\}\)\); \};/);
    const v = lies("scripts/r355/ma-warm-vergleich.mjs");
    expect(v).toMatch(/"--bis", "app"/);
    expect(v).toMatch(/if \(an\.bedienbar > aus\.bedienbar\) rot\.push/);
  });
});
