// ============================================================
//  K4 · 29.10.2026 — K4-LESEN-DOKU (ma_schlank warm) : DIE WEICHE SPRINGT NICHT.
//  Befund Staging (eb0bc4953, warm AN 7,2 / 6,5 / 6,9 s gegen AUS 6,3 / 6,1 / 5,9 s)
//  lokal nicht als Zeit nachweisbar (abwechselnde Paare, c845f8548 : AN 4041 gegen
//  AUS 3996 ms Median, gleiche Requests 48/48). GEMESSEN statt dessen ein REMOUNT
//  (scripts/r355/ma-warm-remount.mjs, Browser) : kommt beim Warmstart das Profil vor
//  dem App-Chunk, rendert AuthGate die Schale (MaSchlank), die die volle App in sich
//  lädt ; rendert AuthGate danach neu (TOKEN_REFRESHED, stündlich oder aus einem
//  zweiten Tab), wählt `AuthGate.jsx` « Einstieg » neu (`!appBereit`), springt von
//  MaSchlank auf App und baut die App ab und wieder auf : Menü 1,2 s weg, 15
//  Daten-Requests neu (AUS : 2, nur das Profil), Eingaben verloren.
//  Die Bank wertet DEN AUSDRUCK AUS AuthGate.jsx selbst aus (Zeile `const Einstieg =
//  … ? MaSchlank : App;`), Rendu für Rendu, mit dem Schalter AN bzw. AUS :
//   ① AN, Profil vor dem App-Chunk : 1. Rendu Schale ; App wird bereit ; 2. Rendu
//     (gleiches Konto, neues Profil-Objekt) bleibt Schale — kein Typwechsel, kein
//     Remount ; die Schale übergibt selbst an die App (ROT ohne Fix : App) ;
//   ② AN, App beim ersten Rendu schon bereit (warm, K3-BOOT 52ca19c96) : App, bleibt App ;
//   ③ AUS (Prod) : immer App, ob die App bereit ist oder nicht — unverändert ;
//   ④ AN, andere Rolle : App ;
//   ⑤ AN, anderes Konto nach Abmelden : neue Entscheidung (App bereit → App) ;
//   ⑥ MaSchlank.jsx übergibt weiter selbst an die App (ladeApp → setVoll).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as M from "../lib/maSchlank.js";

const ROOT = path.resolve(import.meta.dirname, "../..");
const lies = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const AUTH = lies("src/AuthGate.jsx");
const AUSDRUCK = (/const Einstieg = (.+?) \? MaSchlank : App;/.exec(AUTH) || [])[1];

/** Ein Rendu der Weiche aus AuthGate.jsx, mit dem Schalter `an`. */
function rendu({ an, profile, appBereit }) {
  const maSchlankFuer = (role) => M.maSchlankFuer(role, an);
  const schaleNehmen = M.schaleNehmen ? (o) => M.schaleNehmen({ ...o, an }) : undefined;
  return new Function("maSchlankFuer", "schaleNehmen", "profile", "appBereit", `return (${AUSDRUCK}) ? "MaSchlank" : "App";`)(maSchlankFuer, schaleNehmen, profile, appBereit);
}
const ma = (id = "konto-ma-1") => ({ id, role: "mitarbeiter", drole: "mitarbeiter", name: "Bank Person" });

beforeEach(() => { if (M._schaleVergessen) M._schaleVergessen(); });

describe("K4 · ma_schlank : AuthGate wechselt den Einstieg nicht unter einer laufenden App", () => {
  it("der Ausdruck ist in AuthGate.jsx zu finden", () => { expect(AUSDRUCK, "const Einstieg = … ? MaSchlank : App;").toBeTruthy(); });

  it("① AN, Profil vor dem App-Chunk : Schale, und nach dem Neurendern weiter Schale (kein Remount)", () => {
    expect(rendu({ an: true, profile: ma(), appBereit: false })).toBe("MaSchlank");
    expect(rendu({ an: true, profile: ma(), appBereit: true }), "TOKEN_REFRESHED → Neurendern : der Typ darf nicht wechseln").toBe("MaSchlank");
    expect(rendu({ an: true, profile: ma(), appBereit: true })).toBe("MaSchlank");
  });

  it("② AN, App beim ersten Rendu schon bereit (warm) : App, bleibt App", () => {
    expect(rendu({ an: true, profile: ma(), appBereit: true })).toBe("App");
    expect(rendu({ an: true, profile: ma(), appBereit: true })).toBe("App");
  });

  it("③ AUS (Prod) : immer App, unverändert", () => {
    for (const appBereit of [false, true, false]) expect(rendu({ an: false, profile: ma(), appBereit })).toBe("App");
    expect(rendu({ an: false, profile: { ...ma(), role: "disposition" }, appBereit: false })).toBe("App");
  });

  it("④ AN, andere Rolle : App", () => {
    for (const role of ["disposition", "master", ""]) expect(rendu({ an: true, profile: { ...ma(), role }, appBereit: false })).toBe("App");
  });

  it("⑤ AN, anderes Konto : neue Entscheidung", () => {
    expect(rendu({ an: true, profile: ma("konto-a"), appBereit: false })).toBe("MaSchlank");
    expect(rendu({ an: true, profile: ma("konto-b"), appBereit: true })).toBe("App");
  });

  it("⑥ die Schale übergibt selbst an die App", () => {
    const m = lies("src/ma/MaSchlank.jsx");
    expect(m).toMatch(/: null\}\{los \? <App \{\.\.\.props\} \/> : null\}<\/>;/);   // 25.12.2026 : dieselbe Stelle vom ersten Bild an, nie neu montiert ; MA-TELEFON : `los` wird einmal wahr und nie wieder falsch
  });
});
