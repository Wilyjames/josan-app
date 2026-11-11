// M2.zero-verwaltung · AV-12 — LE REFUS DU MOIS CLOS SUR LE BOARD, DERRIÈRE SON INTERRUPTEUR.
// Le banc .rouge du même nom (av-12-board-monat-geschlossen.rouge.test.js) attend le refus SANS interrupteur :
// le refus étant NEUF, il est AUS par défaut (`verwaltung:av12_board_monat_zu`, fiche
// docs/schalter/verwaltung-av12-board-monat-zu.md). Ce banc joue les deux positions :
//  EIN : rueckmeldungValidieren refuse sur septembre clos (même texte que ablehnungKorrigieren) ;
//  AUS : rien ne change, la validation passe comme avant ;
//  EIN, mois ouvert : la validation passe.
// Joue toujours (pas de VERW_ROUGE). DONNÉES INVENTÉES (monde e2b-welt).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { sKey } from "../../modules/bestaetigung/logic.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import * as befehle from "../../modules/bestaetigung/befehle.js";
import { AV12_SCHALTER } from "../../modules/bestaetigung/boardMonatZu.js";
import { welt, MA_A } from "../../modules/lohn/__tests__/e2b-welt.js";

async function spielen({ geschlossen }) {
  const data = welt(); const w = data.weeks[0];
  const e = weekEinsaetze(w).find((x) => x.name === MA_A.name && x.tag === 1);
  vi.setSystemTime(new Date("2026-09-28T06:00:00.000Z"));
  setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
  await befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name, status: "abgelehnt", grund: "Arzt" });
  vi.setSystemTime(new Date("2026-10-05T09:00:00.000Z"));
  setVerlaufAkteur({ name: "Einsatzleiterin Erfunden", drole: "einsatzleiter" });
  if (geschlossen) MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } };
  const r = neueRueckmeldung({ tag: w.tag, name: e.name, umfang: "schicht", schichtKey: sKey(e), antwort: "bestaetigt", grund: "hat gearbeitet", quelle: "telefon", erfasstVon: "Einsatzleiterin Erfunden" });
  const { ergebnis: erf } = await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r });
  try {
    const v = await befehle.rueckmeldungValidieren({ week: w, drole: "einsatzleiter", id: erf.id, entschiedenVon: "Einsatzleiterin Erfunden" });
    return { fehler: null, angewendet: ((v && v.ergebnis && v.ergebnis.angewendet) || []).length };
  } catch (err) { return { fehler: String(err && err.message), angewendet: 0 }; }
}

describe("AV-12 — le board ✓ et le mois clos, interrupteur verwaltung:av12_board_monat_zu", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { vi.useRealTimers(); setBestaetigungsTor(null); setVerlaufAkteur(null); _readFromFuerBank(null); });

  it("EIN : septembre clos → refus « Monat abgeschlossen », rien n'est appliqué", async () => {
    _readFromFuerBank({ [AV12_SCHALTER]: "ein" });
    const r = await spielen({ geschlossen: true });
    expect(r.fehler).toMatch(/Monat abgeschlossen/);
    expect(r.angewendet).toBe(0);
  });
  it("AUS (défaut) : septembre clos → la validation passe comme avant", async () => {
    _readFromFuerBank({});
    const r = await spielen({ geschlossen: true });
    expect(r.fehler).toBe(null);
    expect(r.angewendet).toBeGreaterThan(0);
  });
  it("une autre valeur que « ein » vaut AUS", async () => {
    _readFromFuerBank({ [AV12_SCHALTER]: "an" });
    const r = await spielen({ geschlossen: true });
    expect(r.fehler).toBe(null);
  });
  it("EIN : mois ouvert → la validation passe", async () => {
    _readFromFuerBank({ [AV12_SCHALTER]: "ein" });
    const r = await spielen({ geschlossen: false });
    expect(r.fehler).toBe(null);
    expect(r.angewendet).toBeGreaterThan(0);
  });
});
