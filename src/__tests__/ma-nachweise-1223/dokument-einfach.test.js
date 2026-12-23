// MA-2 · 23.12.2026 — vor dem Unterschreiben las der Mitarbeiter sechs Büroblöcke (Lage, Umlauf, Zusammenfassung…). Sie sind jetzt zu, nicht weg.
import { it, expect } from "vitest"; import fs from "node:fs";
const lies = (f) => fs.readFileSync(f, "utf8"); const DKA = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
it("der Mitarbeiter bekommt die einfache Ansicht, das Büro nicht", () => {
  expect(lies("src/components/MaDokument.jsx")).toMatch(/<DokumentAnsicht einfach\n/);
  expect(lies("src/modules/phasec/PhaseCSchirme.jsx")).not.toMatch(/\beinfach\b/); });
it("ein Knopf öffnet die Büroblöcke wieder, Formular und Unterschriften bleiben immer offen", () => {
  expect(DKA).toMatch(/<MehrZumDokument einfach=\{einfach\}/); const NEU = lies("src/modules/dateien/einfacheAnsicht.jsx"), zu = NEU.match(/const EINFACH_ZU = \[([^\]]*)\]/)[1];
  for (const k of ["dimensionen", "synthese", "umlauf", "offen", "versionen", "verlauf"]) { expect(zu).toContain(`"${k}"`); expect(DKA).toContain(`data-anker="dokument.${k}"`); }
  for (const k of ["vorschau", "unterschriften", "pdf-ansicht", "refus", "korrekturanfragen", "rueckgabe"]) expect(zu).not.toContain(`"${k}"`); });
it("Mitarbeiter : der Knopf « Bauüberwacher… » steht nicht vorn ohne Platz für dessen Unterschrift ; wer schon unterschrieben hat, liest es vorher", () => {
  expect(lies("src/modules/dateien/einfacheAnsicht.jsx")).toMatch(/data-stand="keine-zone"/); expect(DKA).toMatch(/meinVorab = einfach && typeof onUnterschreiben === "function" \? meineZone\(\) : null/); });
it("ohne Vorlage : der Satz sagt, was zu tun ist ; « ALLES » wird nicht getrennt", () => {
  expect(lies("src/components/MaDokument.jsx")).toContain("Bitte schreib der Disposition im Team."); expect(lies("src/modules/maB3/MaterialBlattUebergabe.jsx")).toMatch(/hyphens: "none"/); });
it("wer als SA die Checkliste unterschrieben hat, liest « Deine Unterschrift ist gesetzt », nicht « nur die Person, die sie betrifft »", () => {
  expect(DKA).toMatch(/meineZeilen\.length \|\| stand\.zonen\.some\(\(z\) => z\.unterschrift && gleicherName\(z\.unterschrift\.name, akteur\)\)/); });
