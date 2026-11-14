// R2 wagon 16 · AV-12 ABANDON DÉCLARÉ (verdict M1.ba-24 …kppo, option A) — PREUVE DE COUVERTURE.
// AV-12 (board ✓ refusé sur un mois clos, sous interrupteur) ne part pas : A2-gestes-03
// (bestaetigung/monatSperre.js, au 38) refuse déjà SANS interrupteur. Ce banc rejoue TOUS les cas
// d'AV-12, même rôle (einsatzleiter), même mois clos (2026-09), aucun interrupteur posé :
//  ① Rückmeldung « schicht » sur septembre clos → refus « Monat abgeschlossen », statut inchangé ;
//  ② Rückmeldung « woche » (toute la semaine) sur septembre clos → refus, statut inchangé ;
//  ③ mois ouvert → la validation passe (rien n'est refusé à tort).
// Cas ① : aussi a2-gestes-03-board-monat-abgeschlossen.test.js. DONNÉES INVENTÉES (monde e2b-welt).
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../lib/woche.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { sKey, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import * as befehle from "../../modules/bestaetigung/befehle.js";
import { welt, MA_A } from "../../modules/lohn/__tests__/e2b-welt.js";

const statusVon = async (w, e) => { const d = await bestaetigungRepository.list(w.tag); return wochenStatus(w, d.conf, d.conf2).get(e.id); };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); setBestaetigungsTor(null); setDurchfuehrung({}); setVerlaufAkteur(null); });

async function spielen({ umfang, geschlossen }) {
  const data = welt(); const w = data.weeks[0];
  const e = weekEinsaetze(w).find((x) => x.name === MA_A.name && x.tag === 1);
  vi.setSystemTime(new Date("2026-09-28T06:00:00.000Z"));
  setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
  await befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name, status: "abgelehnt", grund: "Arzt" });
  vi.setSystemTime(new Date("2026-10-05T09:00:00.000Z"));
  setVerlaufAkteur({ name: "Einsatzleiterin Erfunden", drole: "einsatzleiter" });
  if (geschlossen) MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } };
  const r = neueRueckmeldung({ tag: w.tag, name: e.name, umfang, schichtKey: umfang === "schicht" ? sKey(e) : null,
    antwort: "bestaetigt", grund: "hat gearbeitet", quelle: "telefon", erfasstVon: "Einsatzleiterin Erfunden" });
  let fehler = null;
  try {
    const { ergebnis } = await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r });
    await befehle.rueckmeldungValidieren({ week: w, drole: "einsatzleiter", id: ergebnis.id, entschiedenVon: "Einsatzleiterin Erfunden" });
  } catch (x) { fehler = String(x && x.message); }
  return { fehler, st: (await statusVon(w, e)).st };
}

it("① AV-12 couvert : Rückmeldung « schicht », septembre clos, aucun interrupteur → refus", async () => {
  const r = await spielen({ umfang: "schicht", geschlossen: true });
  expect(r.fehler).toMatch(/Monat abgeschlossen/);
  expect(r.st).toBe("abgelehnt");
});
it("② AV-12 couvert : Rückmeldung « woche », septembre clos, aucun interrupteur → refus", async () => {
  const r = await spielen({ umfang: "woche", geschlossen: true });
  expect(r.fehler).toMatch(/Monat abgeschlossen/);
  expect(r.st).toBe("abgelehnt");
});
it("③ mois ouvert : la validation passe", async () => {
  const r = await spielen({ umfang: "schicht", geschlossen: false });
  expect(r.fehler).toBe(null);
  expect(r.st).not.toBe("abgelehnt");
});
