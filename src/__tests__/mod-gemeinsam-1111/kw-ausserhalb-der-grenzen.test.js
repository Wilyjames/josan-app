// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G11 — UNE KW HORS BORNES NE SE LIT PAS.
//  `kwAus` refusait l'objet { jahr: 2026, kw: 60 } (→ null) mais acceptait la CHAÎNE « 2026-W99 » ou
//  « 2026-W00 » : la navigation gardée sur l'appareil (app:modulnav:<modul>) ou une clé `kws` abîmée
//  donnait alors une semaine qui n'existe pas — en-tête « KW 99 · – », liste vide, ◀ ▶ partant de
//  2027-W47. Voulu : la chaîne suit la même borne que l'objet (1 à 53) ; hors bornes = pas de KW
//  choisie (toute la liste, l'en-tête de la semaine en cours).
// ============================================================
import { describe, it, expect } from "vitest";
import { kwAus, kwSchluessel, kwLabel, inKw, zustandLesen, navReduzieren, navStart, kwVon } from "../../modules/gemeinsam/modulNavigation.js";
import { eintragInKw } from "../../modules/gemeinsam/ordnung.js";

describe("kwAus · la chaîne suit la borne de l'objet", () => {
  it("« 2026-W99 », « 2026-W00 », « 2026-W54 » : null, comme { kw: 60 }", () => {
    for (const s of ["2026-W99", "2026-W00", "2026-W54", "2026-W0"]) expect(kwAus(s), s).toBe(null);
    expect(kwAus({ jahr: 2026, kw: 60 })).toBe(null);
    expect(kwLabel("2026-W99")).toBe("");
    expect(kwSchluessel("2026-W99")).toBe("");
  });
  it("l'état gardé abîmé retombe sur « pas de KW choisie », et ◀ ▶ repart de la semaine en cours", () => {
    const speicher = { getItem: () => JSON.stringify({ v: 1, filter: {}, gruppe: null, kw: "2026-W99" }) };
    const z = zustandLesen("probe", { kw: "heute" }, speicher);
    expect(z.kw).toBe(null);
    expect(navReduzieren(z, { typ: "kwSchritt", n: 0 }).kw).toEqual(kwVon(new Date()));
    expect(inKw("2026-11-10", "2026-W99")).toBe(true);            // pas de KW choisie : rien n'est caché
    expect(eintragInKw({ datum: "2026-11-10" }, "2026-W99")).toBe(true);
  });
  it("témoins : les semaines vraies se lisent comme avant, 1 à 53, avec ou sans zéro", () => {
    expect(kwAus("2026-W44")).toEqual({ jahr: 2026, kw: 44 });
    expect(kwAus("2026-W7")).toEqual({ jahr: 2026, kw: 7 });
    expect(kwAus("2026-W01")).toEqual({ jahr: 2026, kw: 1 });
    expect(kwAus("2026-W53")).toEqual({ jahr: 2026, kw: 53 });
    expect(kwAus({ jahr: 2026, kw: 53 })).toEqual({ jahr: 2026, kw: 53 });
    expect(kwLabel("2026-W53")).toBe("KW 53 · 28.12.2026–03.01.2027");
    expect(navStart({ kw: "2026-W44" }).kw).toEqual({ jahr: 2026, kw: 44 });
    for (const s of ["", null, undefined, "abc", "2026-44"]) expect(kwAus(s)).toBe(null);
  });
});
