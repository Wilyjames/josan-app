// ============================================================
//  13.11.2026 · D1 lohn-mineurs (train 39) — SOUS AUS, LA PAIE EST IDENTIQUE
//  AU CARACTÈRE PRÈS. Toutes les clés lohn:… du lot forcées sur AUS ; les cas
//  des bancs du lot passent par les portes de la paie (_d1-aus-empreinte.js) ;
//  l'empreinte doit être CELLE DE LA BASE (a/train38-1113 @729e94851f + paie 3
//  @5617f5c754, sans le lot), calculée par le même fichier sur la base.
//  Un écart nomme son bloc (chantier, buero, absences, geld).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { lohnMineureAlleSetzen, lohnMineurAn, LOHN_MINEURS } from "../../../../lib/lohnMineurs.js";
import { d1AusEmpreinte } from "./_d1-aus-empreinte.js";

// Les empreintes de référence de la base ont été prises en heure de Berlin (horloge figée au 26.10.2026, lendemain du changement d'heure). Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin ; aucun calcul de paie touché).
process.env.TZ = "Europe/Berlin";

// Empreintes de la BASE (même fichier _d1-aus-empreinte.js, même horloge).
const BASE = {
  teile: { chantier: "6750ce91056e6527cd8f18bb3325c26970b1b747170cd7d0d37821983b529e96", buero: "80a695eaf953025c1070098b72ceea373ec9099db5605f39832507ada86f10f6", absences: "09bce7bc136295220205e760dc12969bf968705d4bb8978fcb1e6c41d181361f", geld: "1a4d8f0fc855eb105fe6feb947cfeb57dc0ae42ba3c71090eaa2b2c6c5389cb9" },
};

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z")); lohnMineureAlleSetzen(false); });
afterAll(() => { lohnMineureAlleSetzen(null); vi.useRealTimers(); });

describe("D1 · sous AUS, la paie d'aujourd'hui, au caractère près", () => {
  it("les sept clés lohn:… sont AUS", () => {
    expect(Object.keys(LOHN_MINEURS)).toHaveLength(7);
    for (const k of Object.values(LOHN_MINEURS)) expect(lohnMineurAn(k), k).toBe(false);
  });
  it("sans valeur posée (carte vide), chaque clé est AUS", () => {
    lohnMineureAlleSetzen(null);
    try { for (const k of Object.values(LOHN_MINEURS)) expect(lohnMineurAn(k), k).toBe(false); } finally { lohnMineureAlleSetzen(false); }
  });
  it("chaque bloc a l'empreinte de la base", () => {
    const e = d1AusEmpreinte();
    for (const k of Object.keys(BASE.teile)) expect(e.teile[k], k).toBe(BASE.teile[k]);
  });
  it("témoin : sous AN, l'empreinte change (le banc mesure quelque chose)", () => {
    lohnMineureAlleSetzen(true);
    try { const e = d1AusEmpreinte(); expect(e.teile.chantier).not.toBe(BASE.teile.chantier); expect(e.teile.buero).not.toBe(BASE.teile.buero); expect(e.teile.absences).not.toBe(BASE.teile.absences); expect(e.teile.geld).not.toBe(BASE.teile.geld); }
    finally { lohnMineureAlleSetzen(false); }
  });
});
