// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:lesbar_1215, partie AUTO-KOMM : jamais « tout est fait » quand une source résumée n'est
//  pas lue ou est tombée. Écrans Mein Zwilling (bureau et MA), Lage MA, Team MA. DONNÉES INVENTÉES.
//   ① Mein Zwilling Fokus : Katalog en lecture → pas « Alles erledigt » ; Katalog illisible → « Nicht alles gelesen »
//   ② Mein Zwilling Premium et D1 : étapes du Netz en lecture ou tombées → ni « Heute liegt nichts bei dir », ni
//      « keine offenen Schritte », ni « Kein offener Schritt. »
//   ③ Mein Zwilling MA : un domaine en lecture ou illisible → ni « Bei dir ist alles erledigt. », ni « nichts offen »
//   ④ Lage MA : plan lu, Kompass ou Nachweise pas lus → l'horizon n'est pas « Nichts offen » ; la liste non plus
//   ⑤ Team MA : Für dich pas lu (Nur-Ansicht) → pas « Keine offenen Punkte » ; Anträge tombés → Für dich en échec
//  Chaque cas : clé AUS → l'écran d'hier.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import MeinZwillingFokus, { MZF_RUHE_TITEL, MZF_NICHT_GELESEN_TITEL } from "../../modules/tagesbericht/components/MeinZwillingFokus.jsx";
import MeinZwillingPremium, { MZP_RUHE_TITEL } from "../../modules/tagesbericht/components/MeinZwillingPremium.jsx";
import MeinZwillingD1 from "../../modules/zwillingRegler/premium/MeinZwillingD1.jsx";
import MaZwillingPremium from "../../modules/zwillingRegler/premium/MaZwillingPremium.jsx";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { heldMitFuerDich, heldFuss } from "../../modules/maTeamB1/heldImmer.js";
import { maLageGelesen, MZ_OFFEN_TITEL } from "../../lib/lesbarErledigt1215.js";

vi.mock("../../modules/antraege/repository.js", async (orig) => {
  const echt = await orig();
  const { leseFehlerMelden } = await import("../../lib/leseFehler.js");
  return { ...echt, sonstigeAntraegeRepository: { ...echt.sonstigeAntraegeRepository,
    uebersicht: async () => { leseFehlerMelden(echt.SONSTIGE_KEY, new Error("netz")); return { antraege: [] }; } } };
});

const KEY = "hotfix:lesbar_1215";
const an = (extra = {}) => _readFromFuerBank({ [KEY]: "an", ...extra });
const aus = (extra = {}) => _readFromFuerBank({ ...extra });
afterEach(() => aus());
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const DATEN = { heute: "2026-12-15", funktionen: [{ funktion_id: "f1", name: "Disposition Nord" }], schritte: [], auftraege: [], signale: [], schritte_gelesen: true };

describe("① Mein Zwilling Fokus : le Katalog", () => {
  const fokus = (katalogStand) => R(MeinZwillingFokus, { daten: DATEN, heute: "2026-12-15", netzStart: [], katalog: [], ...(katalogStand ? { katalogStand } : {}) });
  it("clé AUS : Katalog en lecture ou illisible → « Alles erledigt » (hier)", () => {
    aus();
    expect(fokus("laedt")).toContain(MZF_RUHE_TITEL);
    expect(fokus("fehler")).toContain(MZF_RUHE_TITEL);
  });
  it("clé AN : en lecture → rien de « Alles erledigt » ; illisible → « Nicht alles gelesen »", () => {
    an();
    expect(fokus("laedt")).not.toContain(MZF_RUHE_TITEL);
    const f = fokus("fehler");
    expect(f).not.toContain(MZF_RUHE_TITEL);
    expect(f).toContain(MZF_NICHT_GELESEN_TITEL);
    expect(fokus("gelesen")).toContain(MZF_RUHE_TITEL);
  });
});

describe("② Mein Zwilling Premium et D1 : les étapes du Netz", () => {
  it("Premium, clé AN : Netz en lecture ou tombé → ni la phrase de repos, ni « keine offenen Schritte »", () => {
    an();
    for (const netzStand of ["laedt", "fehler"]) {
      const h = R(MeinZwillingPremium, { daten: DATEN, heute: "2026-12-15", profilSchritte: true, netzStand });
      expect(h).not.toContain(MZP_RUHE_TITEL);
      expect(h).toContain(MZ_OFFEN_TITEL);
      expect(h).not.toContain('data-ruhe="ja"');
    }
    expect(R(MeinZwillingPremium, { daten: DATEN, heute: "2026-12-15", profilSchritte: true, netzStand: "gelesen" })).toContain(MZP_RUHE_TITEL);
    const mitAuftrag = R(MeinZwillingPremium, { daten: { ...DATEN, auftraege: [{ id: "a1", titel: "Auftrag" }] }, heute: "2026-12-15", netzStand: "laedt" });
    expect(mitAuftrag).not.toContain("keine offenen Schritte");
  });
  it("Premium, clé AUS : la phrase de repos (hier)", () => {
    aus();
    expect(R(MeinZwillingPremium, { daten: DATEN, heute: "2026-12-15", profilSchritte: true, netzStand: "laedt" })).toContain(MZP_RUHE_TITEL);
  });
  it("D1 : clé AN, Netz tombé → pas « Kein offener Schritt. » ; clé AUS → oui", () => {
    an();
    expect(R(MeinZwillingD1, { daten: DATEN, heute: "2026-12-15", netzStand: "fehler" })).not.toContain("Kein offener Schritt.");
    expect(R(MeinZwillingD1, { daten: DATEN, heute: "2026-12-15", netzStand: "gelesen" })).toContain("Kein offener Schritt.");
    aus();
    expect(R(MeinZwillingD1, { daten: DATEN, heute: "2026-12-15", netzStand: "fehler" })).toContain("Kein offener Schritt.");
  });
});

describe("③ Mein Zwilling MA", () => {
  const S = (x) => ({ schicht: [], aufgaben: [], betrifft: [], naechste: null, nichtLesbar: [], laedt: 0, ...x });
  it("clé AN : un domaine en lecture ou illisible → ni « alles erledigt » ni « nichts offen »", () => {
    an();
    for (const s of [S({ laedt: 1 }), S({ nichtLesbar: ["Dokumente"] })]) {
      const h = R(MaZwillingPremium, { s });
      expect(h).not.toContain("Bei dir ist alles erledigt.");
      expect(h).not.toContain("nichts offen");
      expect(h).toContain("noch nicht alles gelesen");
    }
    expect(R(MaZwillingPremium, { s: S({}) })).toContain("Bei dir ist alles erledigt.");
  });
  it("clé AUS : « Bei dir ist alles erledigt. » même en lecture (hier)", () => {
    aus();
    expect(R(MaZwillingPremium, { s: S({ laedt: 1 }) })).toContain("Bei dir ist alles erledigt.");
  });
});

describe("④ Lage MA : horizons", () => {
  const DATA = { weeks: [] };
  const lage = () => lageMitarbeiter({ data: DATA, person: { name: "Testperson A", maId: "" }, jetzt: new Date("2026-12-15T07:00:00"), welt: null, meine: null, dossiers: [], auftraege: [] });
  it("clé AN : plan lu, Kompass et Nachweise pas lus → horizon « nicht_gelesen », pas « leer »", () => {
    an();
    const l = lage();
    expect(l.horizonte.every((h) => h.stand === "nicht_gelesen")).toBe(true);
    expect(l.stand).toBe("nicht_gelesen");
    expect(maLageGelesen(l)).toBe(false);
  });
  it("clé AUS : « leer » (hier)", () => {
    aus();
    const l = lage();
    expect(l.horizonte.every((h) => h.stand === "leer")).toBe(true);
  });
});

describe("⑤ Team MA", () => {
  it("clé AN : Für dich pas lu (Nur-Ansicht) → « Offene Punkte nicht geladen », jamais « Keine offenen Punkte »", () => {
    an();
    const held = { titel: "x", offen: 0 };
    expect(heldFuss(heldMitFuerDich(held, null)).text).toBe("Offene Punkte nicht geladen");
    aus();
    expect(heldFuss(heldMitFuerDich(held, null)).text).toBe("Keine offenen Punkte");
  });
  it("clé AN : Anträge tombés → la lecture de Für dich échoue (au lieu d'une liste vide) ; clé AUS → liste vide", async () => {
    const { teamLeser } = await import("../../modules/maTeamB1/teamLeser.js");
    an();
    await expect(teamLeser(false).antraege()).rejects.toThrow(/nicht gelesen/);
    aus();
    await expect(teamLeser(false).antraege()).resolves.toEqual({ antraege: [] });
  });
});
