// PR-ma-c-04 (M2.p-ma-c) — banc du profil, VERT depuis m2/zero-pr-ma-c-04-1111 (M2.ouv-profils) : planGesten.js kannNicht et standortSenden : le verdict de setMsgs est attendu, false → pas de cloche (empilé sur m2/zero-pr-ma-c-03-1111). Rouge sur la prod 32b @59df7dbdb8. Assertions inchangées.
// Texte d'origine :
// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-04 (MAJEUR) — banc ROUGE voulu.
// Vu dans le navigateur : Plan › Schicht › « Kann nicht » › Absagen pendant que state:msgs a changé ailleurs (la Dispo a lu
// un message, cf. PR-ma-c-01) → écriture 409 + 409 (rangée), le message d'absage n'est PAS en base, mais 3 cloches
// « ✋ ABSAGE … » partent (ziel view msgs) et l'écran dit « NICHT gespeichert » : l'Einsatzleitung est sonnée vers un
// message qui n'existe pas. Même code pour le Notfall-Standort.
// Cause : src/modules/maDesign2/plan/planGesten.js `kannNicht` et `standortSenden` : `setMsgs(...)` (qui rend le verdict,
// App.jsx:1965) n'est pas attendu ; `maMeldungSenden` part quoi qu'il arrive.
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const g = fs.readFileSync(new URL("../../modules/maDesign2/plan/planGesten.js", import.meta.url), "utf8");
const teil = (a, b) => g.slice(g.indexOf(a), g.indexOf(b, g.indexOf(a) + 1));
const kann = teil("export async function kannNicht", "export function standortSenden");
const standort = teil("export function standortSenden", "export async function ablehnen");

describe("PR-ma-c-04 · pas de cloche pour un message refusé", () => {
  it("garde-fou", () => { expect(kann).toContain("maMeldungSenden("); expect(standort).toContain("maMeldungSenden("); });
  for (const [name, code] of [["Kann nicht", kann], ["Notfall-Standort", standort]]) {
    it(`ROUGE : ${name} — le verdict de setMsgs est attendu et conditionne la cloche`, () => {
      expect(/(await\s+setMsgs\(|=\s*await\s+setMsgs\(|setMsgs\([\s\S]*?\)\.then\()/.test(code), "setMsgs(...) sans verdict, puis cloche").toBe(true);
    });
  }
});
