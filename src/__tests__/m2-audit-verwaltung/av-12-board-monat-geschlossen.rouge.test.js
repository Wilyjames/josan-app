// M2.audit-verwaltung · AV-12 — BANC .ROUGE. Faute : src/modules/bestaetigung/befehle.js:282 et
// repository.js:789 (rueckmeldungErfassen + rueckmeldungValidieren / validieren) : aucun contrôle du mois clos.
// ablehnungKorrigieren refuse « Monat abgeschlossen » (befehle.js:416-419), mais le chemin du board ✓/✕
// change la confirmation d'une Schicht d'un mois CLOS.
// ATTENDU APRÈS CORRECTION : rueckmeldungValidieren refuse sur un mois clos.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES (monde e2b-welt).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { sKey } from "../../modules/bestaetigung/logic.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import * as befehle from "../../modules/bestaetigung/befehle.js";
import { welt, MA_A } from "../../modules/lohn/__tests__/e2b-welt.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-12 .rouge — le board valide une Schicht d'un mois clos", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { vi.useRealTimers(); setBestaetigungsTor(null); setVerlaufAkteur(null); });
  it("rueckmeldungValidieren refuse sur septembre clos", async () => {
    const data = welt(); const w = data.weeks[0];
    const e = weekEinsaetze(w).find((x) => x.name === MA_A.name && x.tag === 1);
    vi.setSystemTime(new Date("2026-09-28T06:00:00.000Z"));
    setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
    await befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name, status: "abgelehnt", grund: "Arzt" });
    vi.setSystemTime(new Date("2026-10-05T09:00:00.000Z"));
    setVerlaufAkteur({ name: "Einsatzleiterin Erfunden", drole: "einsatzleiter" });
    MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } };
    // témoin : la porte voisine refuse bien
    await expect(befehle.ablehnungKorrigieren({ week: w, einsatz: e, drole: "einsatzleiter", grund: "x", quelle: "telefon", erfasstVon: "Einsatzleiterin Erfunden" })).rejects.toThrow(/Monat abgeschlossen/);
    const r = neueRueckmeldung({ tag: w.tag, name: e.name, umfang: "schicht", schichtKey: sKey(e), antwort: "bestaetigt", grund: "hat gearbeitet", quelle: "telefon", erfasstVon: "Einsatzleiterin Erfunden" });
    let abgelehnt = false;
    try {
      const { ergebnis: erf } = await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r });
      await befehle.rueckmeldungValidieren({ week: w, drole: "einsatzleiter", id: erf.id, entschiedenVon: "Einsatzleiterin Erfunden" });
    } catch (err) { abgelehnt = /Monat|abgeschlossen/i.test(String(err && err.message)); }
    expect(abgelehnt).toBe(true);   // ROUGE aujourd'hui : appliqué (angewendet), statut « bestaetigt »
  });
});
