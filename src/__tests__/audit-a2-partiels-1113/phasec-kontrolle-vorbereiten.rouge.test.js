// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-06 (phasec).
// QCM C9 (migration 20261031137000, rechteKatalog.js:158) : sonder.kontrolle_vorbereiten
// « legt den Kontrollbogen ab, auch ohne das Schreibrecht „Dateien & Postfach“ » —
// donné à EL, QM, Projektmanager. PhaseCSchirme.jsx:104 offre le geste au QM, mais
// la porte dokumentAblage.nachfuehren est gardée par torWache("dateien") sans exception :
// le QM et le Projektmanager sont refusés. Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell, darfSchreiben } from "../../lib/roles.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { KONTROLLE_VORLAGE_ID } from "../../lib/kontrolle.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setSchreibRechteAktuell(null); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-06 · Kontrollbogen vorbereiten refusé au QM / PM", () => {
  for (const drole of ["qm", "projektmanager"]) {
    it(`${drole} : la porte ne refuse pas pour « keine_berechtigung »`, async () => {
      expect(darfSchreiben("dateien", drole, null), "prémisse : pas de droit dateien").toBe(false);
      setVerlaufAkteur({ name: "Test " + drole, drole });
      const r = await dokumentAblage.nachfuehren({ vorlage: KONTROLLE_VORLAGE_ID, baustellen: ["2026-11-09|0"], felder: {}, von: "Test " + drole });
      expect(r && r.refus && r.refus.code).not.toBe("keine_berechtigung");
    });
  }
});
