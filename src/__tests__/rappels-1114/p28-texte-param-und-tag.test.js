// Lot j (synthèse M2 …hiyu, docs/AUDIT-1111/) — deux textes d'App.jsx.
// ① Le rappel WhatsApp envoyait à « Stammdaten → ZUGRIFF ». Le numéro de la Chefin se change pourtant dans la section
//    « PARAMETER » (le <Sec t="PARAMETER"> qui porte « Telefon Chefin »). Le texte doit nommer la vraie section.
// ② Le radar des Nachweise disait « läuft in 1 Tagen ab » : on écrit 1 Tag au singulier, N Tagen au pluriel.
// Ce banc LIT et EXÉCUTE les vraies lignes d'App.jsx. Monde inventé.
import { describe, it, expect } from "vitest";
import { APP, zeile, ausfuehren } from "../u-app1-1111/_app.js";

describe("① la section nommée par le rappel WhatsApp existe", () => {
  const sub = zeile("Keine Chefin-Nummer hinterlegt");
  const genannt = [...sub.matchAll(/Stammdaten → ([A-ZÄÖÜ]+)/g)].map((m) => m[1]);
  it("deux renvois, tous vers PARAMETER", () => {
    expect(genannt).toEqual(["PARAMETER", "PARAMETER"]);
  });
  it("la section PARAMETER est celle qui porte « Telefon Chefin »", () => {
    const sec = APP.findIndex((l) => l.includes('<Sec n="€" t="PARAMETER"'));
    const tel = APP.findIndex((l) => l.includes('tt("Telefon Chefin (WhatsApp-Berichte)")'));
    expect(sec).toBeGreaterThan(-1);
    expect(tel).toBeGreaterThan(sec);
    const naechste = APP.findIndex((l, k) => k > sec && /<Sec /.test(l));
    expect(tel).toBeLessThan(naechste);
  });
});

describe("② « in 1 Tag » au singulier", () => {
  const z = zeile("Nachweis läuft in ${dl}");
  const t = /\{t:(dl<0\?`[^`]*`:`.*?`),c:/.exec(z)[1];
  const text = (dl) => ausfuehren(`return ${t};`, { dl, qq: { name: "Sehtest G25" }, nm: "Erfunden Eins" });
  it("1 → Tag", () => expect(text(1)).toBe("Nachweis läuft in 1 Tag ab: Sehtest G25 — Erfunden Eins"));
  it("2 → Tagen (inchangé)", () => expect(text(2)).toBe("Nachweis läuft in 2 Tagen ab: Sehtest G25 — Erfunden Eins"));
  it("0 → Tagen (inchangé)", () => expect(text(0)).toBe("Nachweis läuft in 0 Tagen ab: Sehtest G25 — Erfunden Eins"));
  it("abgelaufen (inchangé)", () => expect(text(-1)).toBe("Nachweis ABGELAUFEN: Sehtest G25 — Erfunden Eins"));
});
