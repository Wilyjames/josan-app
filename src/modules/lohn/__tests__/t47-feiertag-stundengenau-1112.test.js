// ============================================================
//  12.11.2026 · T47 — FZ « heure par heure », coupé à minuit (décision du propriétaire ; M1.ba-11).
//  Interrupteur app_config read_from["lohn:feiertag_stundengenau"] ("an") — AUS = la règle ⑤ d'aujourd'hui.
//  Le banc passe par le VRAI chemin : schalterAn (data/backendFlag.js) est remplacé ici par une carte
//  que le banc règle. Décision DÉFINITIVE du propriétaire (12.11 10:44Z) : la pause n'est PAS retirée du FZ —
//  4 h / 8 h / 6 h avec OU sans pause dans la Schicht.
//  Monde inventé : aucun nom, Grundlohn 15 €.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
const KARTE = vi.hoisted(() => ({ werte: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" }));
import { normSd, zuschlaegeFuer, netMinutes } from "../../../lib/lohn.js";

const brutMin = (von, bis) => { const [a, b] = [von, bis].map((x) => +x.slice(0, 2) * 60 + +x.slice(3)); return ((b - a) + 1440) % 1440 || 1440; };
const fz = (iso, von, bis, { pause = false } = {}) => {
  const d = new Date(iso + "T00:00:00");
  const net = pause ? netMinutes(von, bis, d) : brutMin(von, bis);
  const z = zuschlaegeFuer(normSd({ mitarbeiter: [], loehne: {} }), { von, bis, net }, d, 15);
  return Math.round(z.list.filter((x) => /Feiertag/.test(String(x.name))).reduce((s, x) => s + x.h, 0) * 100) / 100;
};
const an = () => { KARTE.werte["lohn:feiertag_stundengenau"] = "an"; };
afterEach(() => { KARTE.werte = {}; });

describe("T47 · AN (lohn:feiertag_stundengenau = an)", () => {
  it("24.12 20:00 → 25.12 04:00, 25.12 férié : 4 h", () => { an(); expect(fz("2026-12-24", "20:00", "04:00")).toBe(4); });
  it("25.12 20:00 → 26.12 04:00, 25 et 26 fériés : 8 h", () => { an(); expect(fz("2026-12-25", "20:00", "04:00")).toBe(8); });
  it("31.12 22:00 → 01.01 06:00, 01.01 férié : 6 h", () => { an(); expect(fz("2026-12-31", "22:00", "06:00")).toBe(6); });
  it("jour normal (16.12 20:00 → 17.12 04:00) : 0 h", () => { an(); expect(fz("2026-12-16", "20:00", "04:00")).toBe(0); });
  it("26.12 20:00 → 27.12 04:00 (fin non fériée) : 4 h, plus la Schicht entière", () => { an(); expect(fz("2026-12-26", "20:00", "04:00")).toBe(4); });
  it("avec la pause légale dans la Schicht : la pause n'est pas retirée du FZ — 4 / 8 / 6 h", () => {
    an();
    expect(fz("2026-12-24", "20:00", "04:00", { pause: true })).toBe(4);
    expect(fz("2026-12-25", "20:00", "04:00", { pause: true })).toBe(8);
    expect(fz("2026-12-31", "22:00", "06:00", { pause: true })).toBe(6);
  });
  it("Schicht entière dans un férié (25.12 08:00 → 16:30, pause 30 min) : 8,5 h vécues = 8,5 h FZ", () => {
    an(); expect(fz("2026-12-25", "08:00", "16:30", { pause: true })).toBe(8.5);
  });
});

describe("T47 · AUS (défaut) = la règle ⑤ d'aujourd'hui", () => {
  it("24.12 → 25.12 : 0 h ; 26.12 → 27.12 : la Schicht entière (8 h) ; jour normal : 0 h", () => {
    expect(fz("2026-12-24", "20:00", "04:00")).toBe(0);
    expect(fz("2026-12-26", "20:00", "04:00")).toBe(8);
    expect(fz("2026-12-16", "20:00", "04:00")).toBe(0);
  });
  it("autre valeur que « an » : AUS", () => {
    KARTE.werte["lohn:feiertag_stundengenau"] = "ein";
    expect(fz("2026-12-24", "20:00", "04:00")).toBe(0);
  });
  it("avant le Stichtag ⑤ (02.10 20:00 → 03.10 04:00, 03.10 férié) : 4 h dans les deux positions", () => {
    expect(fz("2026-10-02", "20:00", "04:00")).toBe(4);
    an(); expect(fz("2026-10-02", "20:00", "04:00")).toBe(4);
  });
});
