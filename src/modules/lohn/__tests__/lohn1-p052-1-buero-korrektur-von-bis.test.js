// ROUGE VOULU : Lohn › Büro › « ✎ Korrigieren » — changer « bis » 16:30 → 12:00 garde 8 h payables — à verdir par la correction dans src/modules/lohn/buero.js (bearbeiten, l.422-428)
// ============================================================
//  PARCOURS 052 (Lohnbuchhaltung · heures), 11.11.2026 — mesuré au
//  navigateur (build de prod, monde de banc local) : une saisie Büro
//  08:00–16:30 (8 h) ; « Korrigieren » ; le formulaire s'ouvre PRÉREMPLI
//  avec von, bis ET « oder Std. » = 8 (BueroTab.jsx l.783-784) ; on change
//  « bis » en 12:00, motif « Nur halber Tag », « Korrektur speichern ».
//  Résultat stocké : von 08:00, bis 12:00, stunden 8 ; le Mitarbeiter reçoit
//  « 2026-11-05 · 8 h → 2026-11-05 · 8 h — Nur halber Tag ». La paie verse 8 h
//  pour une matinée de 4 h.
//
//  Ce banc rejoue EXACTEMENT la charge utile de l'écran : `korrForm`
//  initialisé comme l.783-784 (`stunden: e.stunden`), puis la frappe sur
//  « bis », puis `bueroRepository.bearbeiten({ id, ...korrForm, grund … })`.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { netMinutes } from "../../../lib/lohn.js";
import { bueroRepository, BUERO_KORREKTUR_UHR_SCHALTER } from "../buero.js";

const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  schalterAn: (d) => schalter.an[d] === true,
}));
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const MA = "p052-buero-ma";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  schalter.an = { [BUERO_KORREKTUR_UHR_SCHALTER]: true };
});

/** Ce que l'écran met dans le formulaire de correction (BueroTab.jsx l.783-784). */
const korrFormDesSchirms = (e) => ({ datum: e.datum, von: e.von || "", bis: e.bis || "",
  stunden: e.stunden, notiz: e.notiz || "" });

describe("P052-1 · corriger l'horaire d'une saisie Büro corrige ses heures", () => {
  it("08:00–16:30 corrigé en 08:00–12:00 : les heures suivent l'horaire", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-11-05",
      von: "08:00", bis: "16:30", notiz: "Angebote", akteur: "Lohnbüro", clientRequestId: "p052-1" });
    expect(e.stunden, "la saisie d'origine : 8 h nettes").toBe(8);

    const form = { ...korrFormDesSchirms(e), bis: "12:00" };   // le seul champ que l'utilisateur touche
    const neu = await bueroRepository.bearbeiten({ id: e.id, ...form,
      grund: "Nur halber Tag", akteur: "Lohnbüro", rolle: "lohn" });

    const soll = Math.round((netMinutes("08:00", "12:00") / 60) * 100) / 100;
    expect(neu.von).toBe("08:00");
    expect(neu.bis).toBe("12:00");
    expect(neu.stunden, "l'horaire stocké dit 08:00–12:00 : les heures payables doivent le suivre").toBe(soll);
  });

  it("garde-fou : une Std. TAPÉE (différente de l'ancienne) reste prioritaire", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-11-06",
      von: "08:00", bis: "16:30", akteur: "Lohnbüro", clientRequestId: "p052-1b" });
    const neu = await bueroRepository.bearbeiten({ id: e.id, ...korrFormDesSchirms(e), stunden: "6",
      grund: "Zwei Stunden Baustelle", akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.stunden).toBe(6);
  });

  it("interrupteur AUS : rien ne change (la Std. recopiée prime, comme avant)", async () => {
    schalter.an = {};
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-11-09",
      von: "08:00", bis: "16:30", akteur: "Lohnbüro", clientRequestId: "p052-1c" });
    const neu = await bueroRepository.bearbeiten({ id: e.id, ...korrFormDesSchirms(e), bis: "12:00",
      grund: "Nur halber Tag", akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.stunden).toBe(8);
  });

  it("garde-fou : une saisie en Std. seules (sans horaire), corrigée sur la Notiz, garde ses heures", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-11-10",
      stunden: 5, akteur: "Lohnbüro", clientRequestId: "p052-1d" });
    const neu = await bueroRepository.bearbeiten({ id: e.id, ...korrFormDesSchirms(e), notiz: "Angebote",
      grund: "Notiz", akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.stunden).toBe(5);
  });
});
