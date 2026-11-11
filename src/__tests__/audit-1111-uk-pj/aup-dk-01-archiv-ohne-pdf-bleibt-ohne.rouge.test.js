// AUDIT 1111 · aup-dk-01 — Une pièce archivée SANS son PDF (dessin ou dépôt tombé :
// dateiId null, dateiFehler) ne le reçoit jamais. Au nouvel essai,
// archivEintragBauen reconnaît la même empreinte → neu:false, et
// dokumentation/repository.js archivieren sort AVANT tout dépôt.
// L'écran (DokumentationBereich.jsx « Speichern fehlgeschlagen ») promet
// pourtant qu'on répare en relançant.
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
let pdfFaellt = true;
vi.mock("../../lib/export/pdf.js", () => ({
  pdfDatenUrl: async (d) => { if (pdfFaellt) throw new Error("Netz weg"); return { name: (d && d.dateiname) || "doku.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" }; },
  pdfBytes: async () => new Uint8Array([37, 80, 68, 70]),
}));
const { MEM, setDemo } = await import("../../lib/storage.js");
const { dokumentationRepository } = await import("../../modules/dokumentation/repository.js");

const SPANNE = { art: "monat", schluessel: "2026-11", label: "November 2026" };
const dok = () => ({ titel: "Personalbuch November 2026", meta: [["Nummer", "vorläufig"]], dateiname: "Personalbuch.pdf",
  bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }, { typ: "tabelle", zeilen: [["Person A", "40"]] }] });

beforeEach(() => { setDemo(true); delete MEM["state:dokumentationen"]; pdfFaellt = true; });

describe("aup-dk-01 · relancer l'archive dépose enfin le PDF", () => {
  it("1er essai sans PDF, 2e essai avec : l'entrée porte un dateiId", async () => {
    const a = await dokumentationRepository.archivieren({ abteilungId: "verwaltung", spanne: SPANNE, dok: dok(), jetzt: new Date("2026-12-01T08:00:00Z") });
    expect(a.eintrag.dateiId ?? null).toBe(null);           // la panne est bien jouée
    pdfFaellt = false;
    await dokumentationRepository.archivieren({ abteilungId: "verwaltung", spanne: SPANNE, dok: dok(), jetzt: new Date("2026-12-01T08:05:00Z") });
    const reg = MEM["state:dokumentationen"];
    const e = (reg.eintraege || []).filter(Boolean);
    expect(e.length).toBe(1);
    expect(e[0].dateiId, "l'entrée reste « Datei nicht abgelegt » pour toujours").toBeTruthy();
  });
});
