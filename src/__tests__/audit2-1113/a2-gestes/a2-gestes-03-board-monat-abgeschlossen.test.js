// AUDIT2-1113 · A2-gestes-03 (MAJEUR) — banc ROUGE sur ee18deeb2c.
// Geste : Einsatzleitung, UnbestaetigtBoard (« Wer hat nicht bestätigt »),
// semaine d'un mois CLÔTURÉ : « Rückmeldung erfassen » ✓ (Telefon) → « Validieren ».
// Attendu : refus « Monat abgeschlossen », comme `ablehnungKorrigieren`
// (befehle.js:418). Obtenu : la Schicht refusée passe « bestaetigt » dans
// state:conf2, que la paie relit (torBestaetigt) : un mois payé bouge.
// Vert quand le board refuse et que le statut reste « abgelehnt ».
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { sKey, wochenStatus } from "../../../modules/bestaetigung/logic.js";
import { neueRueckmeldung } from "../../../modules/bestaetigung/rueck.js";
import * as befehle from "../../../modules/bestaetigung/befehle.js";
import { welt, MA_A } from "../../../modules/lohn/__tests__/e2b-welt.js";

const dienstag = (w) => weekEinsaetze(w).find((e) => e.name === MA_A.name && e.tag === 1);
const statusVon = async (w, e) => { const d = await bestaetigungRepository.list(w.tag); return wochenStatus(w, d.conf, d.conf2).get(e.id); };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); setBestaetigungsTor(null); setDurchfuehrung({}); setVerlaufAkteur(null); });

it("A2-gestes-03 · le board ne change pas une confirmation d'un mois clôturé", async () => {
  const data = welt(); const w = data.weeks[0];
  vi.setSystemTime(new Date("2026-09-28T06:00:00.000Z"));
  setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
  const e = dienstag(w);
  await befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name, status: "abgelehnt", grund: "Arzt" });
  vi.setSystemTime(new Date("2026-10-05T09:00:00.000Z"));
  setVerlaufAkteur({ name: "EL", drole: "einsatzleiter" });
  MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } };
  expect((await statusVon(w, e)).st).toBe("abgelehnt");
  // témoin : la porte sœur refuse déjà
  await expect(befehle.ablehnungKorrigieren({ week: w, einsatz: e, drole: "einsatzleiter",
    grund: "hat gearbeitet", quelle: "telefon", erfasstVon: "EL" })).rejects.toThrow(/Monat abgeschlossen/);
  const r = neueRueckmeldung({ tag: w.tag, name: e.name, umfang: "schicht", schichtKey: sKey(e),
    antwort: "bestaetigt", grund: "hat gearbeitet", quelle: "telefon", erfasstVon: "EL" });
  let fehler = null;
  try {
    const { ergebnis } = await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r });
    await befehle.rueckmeldungValidieren({ week: w, drole: "einsatzleiter", id: ergebnis.id, entschiedenVon: "EL" });
  } catch (x) { fehler = x.message; }
  expect(String(fehler)).toMatch(/Monat abgeschlossen/);
  expect((await statusVon(w, e)).st).toBe("abgelehnt");
});
