// AUDIT PLAN 11.11 — F-PLAN-03 (rouge sur la prod 32i @c15b37dde7).
// original/checkliste.js:199 — un article coché qui ne trouve plus de ligne
// imprimée part à l'annexe `material_ohne_zeile` avec { material, soll, ist }
// seulement : son visa (case OK cochée, nom du contrôleur) disparaît du PDF
// alors que l'écran le montre coché. Trois articles « Weiteres » en A suffisent.
import { describe, it, expect } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { checklisteFuellen } from "../../lib/dokument/original/checkliste.js";

describe("F-PLAN-03 visa d'un point coché perdu quand l'article part en annexe", () => {
  it("3 articles cochés → 3 visas au PDF (ligne ou annexe)", async () => {
    const mk = async () => { const p = await PDFDocument.create(); p.addPage(); p.addPage(); return p; };
    const pdf = await mk();
    const fonts = { normal: await pdf.embedFont(StandardFonts.Helvetica), fett: await pdf.embedFont(StandardFonts.HelveticaBold) };
    const protokoll = { geschrieben: [], gekuerzt: [] };
    const a4 = [
      { nr: "A.4.1", schluessel: "n:bauzaun", material: "Bauzaun", soll: "10 Stk", ist: null },
      { nr: "A.4.2", schluessel: "n:leitbake", material: "Leitbake", soll: "4 Stk", ist: null },
      { nr: "A.4.3", schluessel: "n:warnlampe", material: "Warnlampe", soll: "6 Stk", ist: null },
    ];
    const leer = { a1: [], a2: [], a3: [], b1: [], b2: [], b3: [], b4: [], personal: [], einsatzdetails: [] };
    const ok = (wer) => ({ geprueft: true, geprueftVon: wer, geprueftAm: "2026-11-10T09:00:00Z" });
    const pruefungen = { "n:bauzaun": ok("Prüfer Eins"), "n:leitbake": ok("Prüfer Eins"), "n:warnlampe": ok("Prüfer Zwei") };
    const r = await checklisteFuellen({ pdf, leer: mk, fonts, G: { abschnitte: [] },
      D: { felder: {}, tabellen: { ...leer, a4 } }, protokoll, pruefungen });
    const aufZeile = protokoll.geschrieben.filter((g) => /ok\.name/.test(g.ort)).map((g) => g.text);
    const anhang = (r.tabellen.material_ohne_zeile || []).filter((z) => JSON.stringify(z).includes("Prüfer Zwei"));
    expect(aufZeile.includes("Prüfer Zwei") || anhang.length > 0).toBe(true);   // prod : le visa de Prüfer Zwei n'est nulle part
  });
});
