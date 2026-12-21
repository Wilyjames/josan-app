// M1.ba-03 · AV-06 (terrain, M2.audit-verwaltung 11.11.2026) — le Teamleiter DÉCIDE un Urlaub
// (antraege/logic.js kannBearbeiten, Wortlaut n°96 : « la décision appartient à la GF ou au
// Teamleiter »), mais la cascade qui décompte les jours (urlaubVerbuchen) et son storno lui étaient
// refusés par la carte `je` de verwaltung/repository.js (domaine `urlaubkonto`, sans teamleiter).
// L'Antrag passait genehmigt, le solde restait trop haut. La réservation suit le domaine du
// DÉCIDEUR (`antraege`), comme einsatzFreigabeAnfordern sur la même carte. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { kannBearbeiten } from "../../antraege/logic.js";

const versuch = async (fn) => { try { await fn(); return null; } catch (e) { return String(e && e.message || e); } };

describe("AV-06 — le décideur d'un Urlaub peut le décompter et le stornieren", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  afterEach(() => setVerlaufAkteur(null));

  it("Teamleiter : urlaubVerbuchen puis urlaubStornieren passent", async () => {
    expect(kannBearbeiten("teamleiter", "urlaub")).toBe(true);
    setVerlaufAkteur({ name: "Teamleiterin Erfunden", drole: "teamleiter" });
    const args = { maId: "m-erf", antragId: "a-erf", von: "2026-11-16", bis: "2026-11-18", akteur: "Teamleiterin Erfunden", art: "Urlaub" };
    expect(await versuch(() => verwaltungRepository.urlaubVerbuchen(args))).toBe(null);
    expect(await versuch(() => verwaltungRepository.urlaubStornieren({ maId: "m-erf", antragId: "a-erf", akteur: "Teamleiterin Erfunden", grund: "Antrag zurückgenommen" }))).toBe(null);
  });

  it("le compte de congés lui-même reste fermé au Teamleiter (urlaubSpeichern)", async () => {
    setVerlaufAkteur({ name: "Teamleiterin Erfunden", drole: "teamleiter" });
    const f = await versuch(() => verwaltungRepository.urlaubSpeichern({ maId: "m-erf", jahr: 2026, anspruch: 24 }));
    expect(f).toMatch(/Berechtigung/);
  });

  it("un profil qui ne décide pas (qm) reste refusé", async () => {
    setVerlaufAkteur({ name: "QM Erfunden", drole: "qm" });
    const f = await versuch(() => verwaltungRepository.urlaubVerbuchen({ maId: "m-erf", antragId: "a-q", von: "2026-11-16", bis: "2026-11-16", akteur: "QM", art: "Urlaub" }));
    expect(f).toMatch(/Berechtigung/);
  });
});
