// ROUGE VOULU : PR-dispo-c-12 — « Freigeben » d'une Ist-Zeit renvoie les heures LUES À L'ÉCRAN et les pose sur la case fraîche — à verdir par src/modules/zeitbefund/components/Zeiterfassung.jsx:385-390 (+ repository.js:471-490)
// ============================================================
//  PROFILS 1111 · Einsatzleitung / Dispo · axe C (collisions) — M2.p-dispo-c.
//
//  Geste : Durchführung › Zeiterfassung. Le Disponent A a l'écran ouvert sur
//  une Ist-Zeit 07:00–15:00. Pendant ce temps un second Disponent (ou une
//  correction arrivée d'ailleurs) corrige la même case à 07:00–17:00. A, écran
//  encore périmé, touche « Freigeben ».
//  Obtenu : `istFreigeben` (Zeiterfassung.jsx:385-390) envoie `von: z.ist.von,
//  bis: z.ist.bis` (les heures du RENDU) avec `abgleich: IST_MARKE_OK` ;
//  `istSetzen` relit la case (`vorher`, repository.js:471-472) mais ne la
//  compare pas aux heures que l'écran croyait libérer : il écrit 07:00–15:00
//  « ok ». La correction est effacée en silence, et l'heure effacée est
//  marquée LIBÉRÉE (c'est la marque que la paie lit : istEinsatz).
//  Attendu : la libération porte sur les heures vues ; si la case a changé
//  depuis, refus (« inzwischen geändert — bitte neu ansehen ») ou libération
//  des heures FRAÎCHES seulement après les avoir montrées — jamais l'ancienne
//  heure réécrite (consigne axe C : « même champ : le perdant doit le savoir » ;
//  Wortlaut l.1321-1323, écritures simultanées sans écrasement).
//  MONDE INVENTÉ (aucune personne réelle).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { zeitbefundRepository } = await import("../../modules/zeitbefund/repository.js");
const { IST_MARKE_OK } = await import("../../modules/zeitbefund/abrechnung.js");

const FALL = { sid: "S-DC", tag: "2026-11-10", person: { name: "Testperson Erfunden" },
  ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 }, rolle: "einsatzleiter" };
const istZelle = async () => { const I = (await sGet("state:ist", {})) || {}; const w = Object.values(I).filter(Boolean); return w[0] || null; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung A (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("PR-dispo-c-12 · Freigeben depuis un écran périmé", () => {
  it("la correction arrivée entre-temps n'est pas effacée par la libération de l'ancienne heure", async () => {
    // 1. l'heure que l'écran de A montre
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", akteur: "Einsatzleitung A (erfunden)" });
    const gesehen = await istZelle();
    expect(gesehen && gesehen.bis).toBe("15:00");
    // 2. la correction d'un second Disponent sur la même case
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "17:00", akteur: "Einsatzleitung B (erfunden)" });
    expect((await istZelle()).bis).toBe("17:00");
    // 3. « Freigeben » de A : exactement ce que fait Zeiterfassung.jsx:386-390 avec son rendu périmé
    let refus = null;
    try {
      await zeitbefundRepository.istSetzen({ ...FALL, von: gesehen.von, bis: gesehen.bis, pause: gesehen.pause ?? null,
        abgleich: IST_MARKE_OK, planNetto: null, akteur: "Einsatzleitung A (erfunden)" });
    } catch (e) { refus = e; }
    const danach = await istZelle();
    // attendu : refus dit, OU la correction 17:00 intacte
    expect(refus !== null || danach.bis === "17:00",
      `la case porte ${danach.von}–${danach.bis} st=${danach.st} : la correction 17:00 est effacée, l'ancienne heure est libérée`).toBe(true);
  });

  it("témoin : la libération de l'heure vue, sans changement entre-temps, passe", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", akteur: "Einsatzleitung A (erfunden)" });
    const g = await istZelle();
    await zeitbefundRepository.istSetzen({ ...FALL, von: g.von, bis: g.bis, abgleich: IST_MARKE_OK, akteur: "Einsatzleitung A (erfunden)" });
    const d = await istZelle();
    expect(d.bis).toBe("15:00");
    expect(d.st).toBe(IST_MARKE_OK);
  });
});
