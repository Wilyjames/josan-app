// 11.11.2026 · c-lohn1 — PR-lohn-c-02, moitié app de la garde serveur (s-chantier, migration 20261111420900,
// interrupteur read_from["lohn:freigabe_monat_garde"]). Code fixé : SQLSTATE 42501, message « Lohnfreigabe:
// Monat <YYYY-MM> ist abgeschlossen », hint « lohnfreigabe_monat_zu ». L'écran doit dire « Monat wurde
// inzwischen abgeschlossen » ; un 42501 SANS ce hint/message reste un refus de droits, inchangé. Monde fictif.
import { describe, it, expect, beforeEach, vi } from "vitest";

const serveur = vi.hoisted(() => ({ refus: null }));
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (k, v, t) => {
    if (serveur.refus && k === "state:lohnfreigabe") throw serveur.refus;
    return echt.sSet(k, v, t);
  } };
});
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, sendeAlle: async (l) => l, zurueckziehen: async () => {} } };
});
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { lohnRepository, istLohnfreigabeMonatZu } = await import("../repository.js");
const { lohnSammelRepository } = await import("../sammelfreigabe.js");

const MONAT = "2026-10", MA = "ma-gs";
const garde = () => Object.assign(new Error(`Lohnfreigabe: Monat ${MONAT} ist abgeschlossen`), { code: "42501", hint: "lohnfreigabe_monat_zu" });
const frei = () => lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA, name: "Testa Muster", akteur: "Büro", drole: "lohn" });
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; serveur.refus = null; });

describe("PR-lohn-c-02 · refus de la garde serveur dit en clair", () => {
  it("reconnaissance : hint, ou 42501 + message ; pas un 42501 seul", () => {
    expect(istLohnfreigabeMonatZu(garde())).toBe(true);
    expect(istLohnfreigabeMonatZu({ code: "42501", message: "Lohnfreigabe: Monat 2026-10 ist abgeschlossen" })).toBe(true);
    expect(istLohnfreigabeMonatZu({ code: "42501", message: "new row violates row-level security policy" })).toBe(false);
    expect(istLohnfreigabeMonatZu(Object.assign(new Error("x"), { cause: garde() }))).toBe(true);
  });
  it("Freigabe refusée par le serveur → « Monat wurde inzwischen abgeschlossen »", async () => {
    serveur.refus = garde();
    await expect(frei()).rejects.toThrow(/Monat wurde inzwischen abgeschlossen \(2026-10\)/);
  });
  it("Rücknahme refusée par le serveur → même phrase", async () => {
    await frei();
    serveur.refus = garde();
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA, grund: "Test", akteur: "Büro", drole: "lohn" }))
      .rejects.toThrow(/Monat wurde inzwischen abgeschlossen/);
  });
  it("Sammel-Freigabe refusée par le serveur → même phrase", async () => {
    serveur.refus = garde();
    const r = await lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: [{ name: "Testa Muster", mitarbeiterId: MA }], akteur: "GF", drole: "chefin" })
      .then((x) => ({ ok: x }), (e) => ({ err: e }));
    expect(r.err && r.err.message).toMatch(/Monat wurde inzwischen abgeschlossen/);
  });
  it("un 42501 de droits ordinaire reste tel quel", async () => {
    serveur.refus = Object.assign(new Error("new row violates row-level security policy"), { code: "42501" });
    await expect(frei()).rejects.toThrow(/row-level security/);
  });
  it("témoin : sans refus, la Freigabe s'écrit", async () => {
    expect((await frei()).status).toBe("freigegeben");
  });
});
