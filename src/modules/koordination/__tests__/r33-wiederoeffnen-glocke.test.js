// 27.10.2026 R3.3 (Entscheid des Koordinators) — wird eine Aufgabe aus
// storniert oder verworfen wieder geöffnet, bekommen Trägerabteilung,
// zugewiesenVon und Ersteller (gesetztVon) eine Glocke mit dem Grund.
// Feste ID je Wiederöffnen-Vorgang: Doppelklick → keine zweite Glocke,
// späteres zweites Wiederöffnen → neue Glocke.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(null);
});
afterEach(() => { setVerlaufAkteur(null); });

const glocken = async (drole) => (await notificationsRepository.list({ art: "dispo", drole }))
  .filter((n) => n && n.typ === "aufgabe_wiedergeoeffnet");

describe("R3.3 — Glocke beim Wiederöffnen aus storniert/verworfen", () => {
  it("Träger, Auftraggeber und Ersteller erhalten je eine Glocke mit Grund; Doppelklick nicht doppelt; zweiter Vorgang neu", async () => {
    // 30.10.2026 · QCM K23.9 — Termin Pflicht pour une tâche confiée ailleurs.
    const t = await koordinationRepository.todoSpeichern({ titel: "Zaun prüfen", quelle: "zugewiesen",
      besitzerRolle: "lnb", zugewiesenVon: "teamleiter", gesetztVon: "einsatzleiter",
      deadline: "2026-11-20T00:00:00.000Z" });
    await koordinationRepository.todoStatus({ id: t.id, status: "storniert", rolle: "teamleiter" });
    const auf = { id: t.id, status: "offen", rolle: "chefin", wer: "GF (erfunden)", grund: "Kunde will doch" };
    // Doppelklick: zwei Aufrufe in Folge.
    await Promise.all([koordinationRepository.todoStatus(auf), koordinationRepository.todoStatus(auf)]);
    for (const r of ["lnb", "teamleiter", "einsatzleiter"]) {
      const g = await glocken(r);
      expect(g.length, `Glocke bei ${r}`).toBe(1);
      expect(g[0].text).toContain("Kunde will doch");
      expect(g[0].text).toContain("storniert");
    }
    // Später: erneut storniert, erneut geöffnet → je eine NEUE Glocke.
    await koordinationRepository.todoStatus({ id: t.id, status: "verworfen", rolle: "teamleiter" });
    await koordinationRepository.todoStatus({ ...auf, grund: "zweiter Anlauf" });
    for (const r of ["lnb", "teamleiter", "einsatzleiter"]) {
      const g = await glocken(r);
      expect(g.length, `zweite Glocke bei ${r}`).toBe(2);
      expect(g.some((n) => n.text.includes("zweiter Anlauf") && n.text.includes("verworfen"))).toBe(true);
    }
  });
});
