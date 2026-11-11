// S-CHANTIER-11 (pd-03, M2.s-chantier) : un Teamleiter (sans montants par
// personne) qui archive une Mitarbeiter-Chronik ne range plus sa pièce sur la
// lignée « avec montants » qu'il ne voit pas (variante "") : elle prend la
// lignée « ohneBetraege », comme `senden`. Sinon : une 2ᵉ « Version 1 » sur la
// même lignée (23505) ou l'id d'une version cachée (42501).
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../lib/export/pdf.js", () => ({
  pdfDatenUrl: async (d) => ({ name: (d && d.dateiname) || "doku.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" }),
  pdfBytes: async () => new Uint8Array([37, 80, 68, 70]),
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { dokumentationRepository } = await import("../repository.js");

const vorbereitet = () => ({
  abteilung: { id: "mitarbeiter", label: "Mitarbeiter-Chronik" },
  spanne: { art: "monat", schluessel: "2026-10", label: "Oktober 2026" },
  dok: { titel: "Mitarbeiter-Chronik (ohne Beträge)", meta: [], dateiname: "chronik.pdf", bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }] },
  varianten: {}, stand: "vorlaeufig",
});

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

const archiviert = async (drole) => {
  await dokumentationRepository.erstellen({ vorbereitet: vorbereitet(), drole, fokus: "Erfundene Person", akteur: drole, jetzt: new Date("2026-11-11T08:00:00Z") }).catch(() => {});
  const a = MEM["state:dokumentationen"] || {};
  return (a.eintraege || []).map((e) => e.variante);
};

describe("S-CHANTIER-11 · la Chronik sans montants a sa propre lignée", () => {
  it("archivée par un Teamleiter : variante « ohneBetraege »", async () => {
    expect(await archiviert("teamleiter")).toEqual(["ohneBetraege"]);
  });
  it("témoin : archivée par la Geschäftsführung (chefin) : variante \"\"", async () => {
    expect(await archiviert("chefin")).toEqual([""]);
  });
});
