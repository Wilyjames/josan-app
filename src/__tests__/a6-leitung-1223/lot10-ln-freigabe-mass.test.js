// Un LN dont la remarque tient sur le formulaire officiel n'est plus refusé pour « Text läuft über ». Données inventées.
import { describe, it, expect } from "vitest";
import { LNW_FWD, AUSFALL_NACH_STATUS, normKunde } from "../../lib/kunden.js";
import { lnwVorbereiten } from "../../lib/lnw.js";
import { neuesDokument } from "../../lib/dokument/objekt.js";
import { messeDokumentPdf, dokumentPdfDatei } from "../../lib/dokument/pdf.js";
import { gedruckterPlan } from "../../lib/dokument/ueberlaufSatz.js";
import { freigabePdfPruefen } from "../../lib/dokument/vertrauen.js";
await import("jspdf"); await import("jspdf-autotable");
const KUNDE = normKunde({ name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
const probe = async (bemerkung) => {
  const einsaetze = [{ id: "e1", datum: "2026-09-28", name: "P-01 Muster", funktion: "100 SI", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: "s1" }];
  const v = lnwVorbereiten({ kunde: KUNDE, einsaetze, ist: {}, kopf: { auftraggeber: "Muster Bahn Nord GmbH", baustelle: "P-Bahnhof Musterstadt" }, akte: "AKTE-2026-0001" }).vorbereitungen[0];
  const e = structuredClone(v.entwurf); for (const t of Object.values(e.tabellen || {})) if (Array.isArray(t) && t[0]) { t[0].bemerkungen = bemerkung; t[0].frei = (t[0].frei || []).filter((f) => f !== "bemerkungen"); }
  const dok = neuesDokument({ id: "dok-p", jetzt: "2026-09-30T06:00:00.000Z", ...e }), haus = await messeDokumentPdf(v.gabarit, dok), datei = await dokumentPdfDatei(v.gabarit, dok, { plan: haus });
  return { haus, datei, gedruckt: gedruckterPlan(haus, datei), g: v.gabarit };
};
const code = (plan, g) => (freigabePdfPruefen(plan, g) || {}).code;
describe("LN : le débordement se juge sur la feuille imprimée", () => {
  it("« 2 x Rottenwarngerät (Übung), Aufbau und Abbau » : refusé avant, libérable maintenant", async () => {
    const p = await probe("2 x Rottenwarngerät (Übung), Aufbau und Abbau"); expect(p.datei.original).toBe("lnw-fwd");
    expect(code(p.haus, p.g)).toBe("freigabe_pdf_laeuft_ueber"); expect(p.datei.gekuerzt).toEqual([]); expect(code(p.gedruckt, p.g)).not.toBe("freigabe_pdf_laeuft_ueber");
  }, 60000);
  it("une remarque vraiment coupée sur le formulaire reste refusée, avec sa feuille", async () => {
    const p = await probe("Rottenwarngerät und noch ein sehr langer Satz, ".repeat(12)); expect(p.datei.gekuerzt.length).toBeGreaterThan(0);
    expect(code(p.gedruckt, p.g)).toBe("freigabe_pdf_laeuft_ueber"); expect(freigabePdfPruefen(p.gedruckt, p.g).felder[0]).toMatch(/^Seite \d+$/);
  }, 60000);
});
