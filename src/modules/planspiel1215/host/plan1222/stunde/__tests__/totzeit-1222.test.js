// PLAN 1222 · STUNDE — le temps mort : envoi du plan → réponse (maillon 3) ; ailleurs, la donnée qui manque est nommée. Noms inventés.
import { describe, it, expect } from "vitest";
import { totzeitBestaetigung, totzeitGrund } from "../totzeit.js";
import { wKey } from "../../../../../bestaetigung/logic.js";
const E = (name, tag = 0, extra = {}) => ({ weekTag: "KW52", block: 0, tag, pi: 0, name, maId: null, geplant: true, ...extra });
const k = (n) => wKey("KW52", n), ja = (ts) => ({ st: "bestaetigt", ts });
const jetzt = new Date("2026-12-22T12:00:00.000Z"), T = (d, h) => `2026-12-${d}T${h}:00:00.000Z`;

describe("temps mort des Bestätigungen", () => {
  it("la médiane des réponses, le plus vieux qui attend ; une personne comptée une fois", () => {
    const wa = { [k("Muster A")]: T(20, "08"), [k("Muster B")]: T(20, "08"), [k("Muster C")]: T(21, "12") };
    const conf2 = { [k("Muster A")]: { schichten: { "b0:t0:p0": ja(T(20, "10")), "b0:t1:p0": ja(T(20, "12")) } }, [k("Muster B")]: { schichten: { "b0:t0:p0": ja(T(20, "18")) } } };
    const t = totzeitBestaetigung([E("Muster A"), E("Muster A", 1), E("Muster B"), E("Muster C")], { conf2, wa, jetzt });
    expect(t).toMatchObject({ glied: 3, gemessen: true, n: 2, medianH: 7, wartend: 1, aeltesteWartendH: 24, beobachter: false });
    expect(JSON.stringify(t)).not.toContain("Muster");
  });
  it("une semaine à moitié confirmée attend encore ; un refus est une réponse, pas une attente", () => {
    const wa = { [k("Muster A")]: T(21, "00"), [k("Muster B")]: T(21, "00") };
    const conf2 = { [k("Muster A")]: { schichten: { "b0:t0:p0": ja(T(21, "02")) } }, [k("Muster B")]: { schichten: { "b0:t0:p0": { st: "abgelehnt", ts: T(21, "03") } } } };
    expect(totzeitBestaetigung([E("Muster A"), E("Muster A", 1), E("Muster B")], { conf2, wa, jetzt })).toMatchObject({ n: 0, medianH: null, wartend: 1, aeltesteWartendH: 36, beobachter: true });
  });
  it("jamais envoyé, réponse plus vieille que le dernier envoi, heure illisible : pas de valeur inventée", () => {
    const wa = { [k("Muster B")]: T(21, "00"), [k("Muster C")]: "kaputt" };
    const conf2 = { [k("Muster B")]: { schichten: { "b0:t0:p0": ja(T(20, "02")) } } };
    expect(totzeitBestaetigung([E("Muster A"), E("Muster B"), E("Muster C")], { conf2, wa, jetzt })).toMatchObject({ gemessen: false, n: 0, medianH: null, wartend: 0 });
    expect(totzeitBestaetigung([E("Muster A")], { conf2: null, wa: {}, jetzt })).toBe(null);
  });
  it("l'envoi par maId se lit aussi", () => {
    const t = totzeitBestaetigung([E("Muster A", 0, { maId: "m1" })], { wa: { "KW52#m1": { am: T(21, "12"), s: ["x"] } }, conf2: {}, jetzt }); expect(t.wartend).toBe(1); expect(t.aeltesteWartendH).toBe(24);
  });
  it("les maillons sans horodatage nomment la donnée qui manque", () => {
    expect([2, 6, 7].map((n) => totzeitGrund(n, null))).toEqual([expect.stringContaining("geplant"), expect.stringContaining("freigegeben"), expect.stringContaining("eingetragen")]);
    expect(totzeitGrund(3, null, { gelesen: false })).toBe("nicht gelesen"); expect(totzeitGrund(4, null)).toBe("Noch kein Fall gemessen."); expect(totzeitGrund(4, {})).toBe(null);
  });
});
