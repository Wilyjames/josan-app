// B3 · M25 : jedes Geste der Tank-/Material-Schirme (data-a) trägt einen onClick, der das Richtige auslöst.
// Es gibt hier kein DOM (kein jsdom im Projekt) : die Prüfung liest die Tag-Zeile jedes Gestes im Quelltext. Zu jedem Geste ein MUTANT —
// onClick entfernt bzw. durch eine leere Funktion ersetzt — der ROT sein muss. Die Gesten selbst klickt der Playwright-Lauf (Beleg im RENDU).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const hier = dirname(fileURLToPath(import.meta.url));
const lies = (f) => readFileSync(join(hier, "..", f), "utf8");
const MAT = lies("MaterialMa.jsx"), TANK = lies("TankMa.jsx");

// Geste → [Quelle, was der onClick tun muss]
const GESTEN = {
  chatOpen: [MAT, /onClick=\{\(\) => onTeam && onTeam\("mat"\)\}/],
  mtScan: [MAT, /onClick=\{\(\) => setAlt\(\{ id: null \}\)\}/],
  // FIX-TANK 08.11 : « ◐ Nur teilweise … » (data-v …|teil) ouvre la feuille palette Teil en un clic ; « Alles annehmen » et « Ablehnen » gardent l'ancien écran.
  mtUeb: [MAT, (z) => (/data-v=\{b\.id \+ "\|teil"\}/.test(z) ? /onClick=\{\(\) => setBlatt\(\{ art: "teil", id: b\.id \}\)\}/ : /onClick=\{\(\) => setAlt\(\{ id: null \}\)\}/)],
  mtFoto: [MAT, /onClick=\{\(\) => \{.*setFotoGesehen.*setAlt\(\{ id: null \}\); \}\}>/],
  tkNew: [TANK, /onClick=\{\(\) => setAnsicht\("neu"\)\}/],
  tkKonto: [TANK, /onClick=\{\(\) => setBlatt\(\{ art: "konto" \}\)\}/],
  tkBeleg: [TANK, /onClick=\{\(e\) => \{ e\.stopPropagation\(\); beleg\(a\.id\); \}\}/],
  tkDet: [TANK, /onClick=\{\(\) => setBlatt\(\{ art: "det", id: a\.id \}\)\}/],
  tkWk: [TANK, /onClick=\{\(\) => setAnsicht\("liste"\)\}/],
};
const zeilen = (q, g) => q.split("\n").filter((l) => l.includes(`data-a="${g}"`));
const tut = (zeile, regel) => (typeof regel === "function" ? regel(zeile) : regel).test(zeile);
const ohneKlick = (z) => z.replace(/ onClick=\{.*\}>\s*$/, ">");
const leerKlick = (z) => z.replace(/onClick=\{.*\}>\s*$/, "onClick={() => {}}>");

describe("M25 · Gesten Tank / Material", () => {
  for (const [g, [q, regel]] of Object.entries(GESTEN)) {
    it(`${g} : jede Stelle trägt den richtigen onClick`, () => {
      const z = zeilen(q, g);
      expect(z.length, "Geste nicht gefunden").toBeGreaterThan(0);
      for (const l of z) expect(tut(l, regel), l.trim().slice(0, 120)).toBe(true);
    });
    it(`${g} : MUTANT ohne onClick / mit leerem onClick ist ROT`, () => {
      for (const l of zeilen(q, g)) {
        expect(tut(ohneKlick(l), regel)).toBe(false);
        expect(tut(leerKlick(l), regel)).toBe(false);
      }
    });
  }
});
