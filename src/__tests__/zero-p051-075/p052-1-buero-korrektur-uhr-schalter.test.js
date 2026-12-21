// P052-1 (parcours 052) — Lohn › Büro › « Korrigieren » : changer seulement « bis » doit
// recalculer les heures. Correction en prod derrière l'interrupteur lohn:buero_korrektur_uhr
// (AUS). Ce banc joue la charge utile EXACTE de l'écran (Std. préremplie avec l'ancien chiffre)
// interrupteur EIN (la faute disparaît) et AUS (la faute est là : rouge par construction,
// voir src/__tests__/preuves-1111 de m2/v11-1111, p052-1-buero-korrektur-von-bis.rouge).
// Monde inventé.
import { describe, it, expect, beforeEach, vi } from "vitest";

const schalter = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => (k === "lohn:buero_korrektur_uhr" ? schalter.an : echt.schalterAn(k)) };
});
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

import { MEM, setDemo } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { bueroRepository } from "../../modules/lohn/buero.js";

const MA = "p052-1-ma";
const formDesSchirms = (e) => ({ datum: e.datum, von: e.von || "", bis: e.bis || "", stunden: e.stunden, notiz: e.notiz || "" });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); });

async function korrigiereBis(tag, form = {}) {
  const e = await bueroRepository.eintragen({ maId: MA, datum: tag, von: "08:00", bis: "16:30",
    akteur: "Lohnbüro", clientRequestId: "p052-1-" + tag });
  expect(e.stunden).toBe(8);
  return bueroRepository.bearbeiten({ id: e.id, ...formDesSchirms(e), bis: "12:00", ...form,
    grund: "Nur halber Tag", akteur: "Lohnbüro", rolle: "lohn" });
}

describe("P052-1 · interrupteur lohn:buero_korrektur_uhr", () => {
  it("EIN : 08:00–16:30 corrigé en 08:00–12:00 → 4 h payables", async () => {
    schalter.an = true;
    const neu = await korrigiereBis("2026-11-05");
    expect([neu.von, neu.bis, neu.stunden]).toEqual(["08:00", "12:00", 4]);
  });
  it("EIN : une Std. TAPÉE (différente de l'ancienne) reste prioritaire", async () => {
    schalter.an = true;
    const neu = await korrigiereBis("2026-11-06", { stunden: "6" });
    expect(neu.stunden).toBe(6);
  });
  it("AUS (état de prod) : les 8 h recopiées restent — la faute est là tant que l'interrupteur est éteint", async () => {
    schalter.an = false;
    const neu = await korrigiereBis("2026-11-09");
    expect(neu.stunden).toBe(8);
  });
});
