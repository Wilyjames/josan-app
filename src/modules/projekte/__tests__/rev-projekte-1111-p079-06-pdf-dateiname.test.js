// P079-06 (repris par la revue projekte 11.11, VERT depuis rev-projekte 3) — Projekte › Projekt › « 📄 PDF » : un projet sans Projekt-Nr. (cas du monde de démo et de tout
// projet créé par A-Nummer) se télécharge sous « Josan_Projekt_-_2026-11-11.pdf », et ses Nachträge sous
// « Josan_Nachtrag_--N-001_… » : deux projets du jour portent le MÊME nom de fichier — à verdir par la correction dans
// src/modules/projekte/export.js:34 et :73 (le suffixe ne passe pas par `oder()`, qui rend « — » pour l'écran).
// Mesuré au navigateur (parcours 079, compte QM) : download.suggestedFilename() = « Josan_Projekt_-_2026-11-11.pdf ».
import { describe, it, expect } from "vitest";
import { projektDokument, nachtragDokument } from "../export.js";

const OHNE_PNR = { titel: "Bank Baustelle Nord", kunde: "Bank Kunde", anrs: ["A-9001"] };

describe("P079-06 · le nom du PDF dit quel projet il porte", () => {
  it("projet sans Projekt-Nr. : pas de « _-_ », le titre (ou la A-Nummer) est dans le nom", () => {
    const n = projektDokument({ projekt: OHNE_PNR, ist: null, budget: {} }).dateiname;
    expect(n).not.toMatch(/_-_|—/);
    expect(n).toMatch(/Bank.Baustelle.Nord|A-9001/);
  });
  it("Nachtrag d'un projet sans Projekt-Nr. : pas de « --N-001 »", () => {
    const n = nachtragDokument({ projekt: OHNE_PNR, nachtrag: { nr: "N-001", betreff: "Bank Nachtrag" } }).dateiname;
    expect(n).not.toMatch(/--|_-|—/);
    expect(n).toContain("N-001");
  });
  it("témoin (vert avant et après) : avec Projekt-Nr., elle nomme le fichier", () => {
    expect(projektDokument({ projekt: { ...OHNE_PNR, pnr: "P-77" }, ist: null, budget: {} }).dateiname).toContain("P-77");
  });
});
