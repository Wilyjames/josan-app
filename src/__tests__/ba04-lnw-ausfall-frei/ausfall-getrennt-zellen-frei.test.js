// BA-04 (12.11, M1, Karlsruhe) : une Ausfallschicht TRANCHÉE (« Ausfallschicht bezahlt », zeiten: leer)
// n'a pas d'heures. Ses cases von/bis/Pause doivent être blanches (`frei`), jamais « zu ergänzen » :
// le mot déborde de la colonne et « Jetzt freigeben » était refusé (freigabe_pdf_laeuft_ueber).
// Témoin : une Schicht normale SANS heures garde « zu ergänzen » (c'est un vrai manque).
import { describe, it, expect } from "vitest";
import { lnwVorbereiten } from "../../lib/lnw.js";
import { normKunde, LNW_INFRAGO, LNW_FWD, AUSFALL_NACH_STATUS } from "../../lib/kunden.js";

const KOPF = { auftraggeber: "Alpha Schiene AG", baustelle: "P-Bau", massnahme: "P-Massnahme", anr: "A-1", pnr: "P-1", sap: "1", ort: "Musterstadt" };
const HEUTE = "2026-11-12";
const s = (id, datum, status, von, bis) => ({ id, datum, name: "P-Muster", funktion: "100 SI", zweitfunktion: "", von, bis, status, sid: `sid-${id}` });

function zeilen(lnwTyp, einsaetze) {
  const kunde = normKunde({ name: "Alpha Schiene AG", lnwTyp, vorlageVersion: "X (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS });
  const r = lnwVorbereiten({ kunde, einsaetze, kopf: KOPF, heute: HEUTE });
  expect(r.refus || null).toBeNull();
  const out = [];
  for (const v of r.vorbereitungen) {
    const t = (v.entwurf && v.entwurf.tabellen) || {};
    for (const k of Object.keys(t)) out.push(...t[k]);
  }
  return out;
}

for (const typ of [LNW_INFRAGO, LNW_FWD]) {
  describe(`BA-04 · ${typ}`, () => {
    it("Ausfall tranchée : von, bis, pause dans `frei`", () => {
      const rows = zeilen(typ, [s("a1", "2026-11-05", "Ausfallschicht bezahlt", "07:00", "15:30")]);
      const r = rows.find((x) => x && Array.isArray(x.frei) && !x.von && !x.bis);
      expect(r, JSON.stringify(rows).slice(0, 400)).toBeTruthy();
      expect(r.frei).toEqual(expect.arrayContaining(["von", "bis", "pause"]));
    });
    it("témoin : Schicht normale sans heures — von/bis restent hors de `frei`", () => {
      const rows = zeilen(typ, [s("n1", "2026-11-05", "", "", "")]);
      const r = rows.find((x) => x && Array.isArray(x.frei));
      expect(r).toBeTruthy();
      expect(r.frei).not.toContain("von");
      expect(r.frei).not.toContain("bis");
    });
  });
}
