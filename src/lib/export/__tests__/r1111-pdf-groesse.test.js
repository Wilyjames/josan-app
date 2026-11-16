// Revue 11.11 (A.l-pdf) · LENTEUR / POIDS : le PDF sortait SANS compression des
// pages. Mesuré : 1 000 lignes = 1 667 984 octets, 5 000 lignes = 8 101 220
// octets (≈ 42 ko par page). La même pièce part en `data:` (base64, +33 %) dans
// le magasin de fichiers et voyage avec la cloche (`pdfDatenUrl`).
// Borne : 1 000 lignes sous 400 ko (mesuré après : voir RAPPORT).
import { describe, it, expect } from "vitest";
import { pdfBytes } from "../pdf.js";
import { neuesDokument, tabelleBlock } from "../dokument.js";
import { seiten } from "./_pdfLesen.js";

const dok = (n) => neuesDokument({ titel: "Großer Export", querformat: true, bloecke: [tabelleBlock({
  kopf: ["Name", "Baustelle", "Datum", "Std", "Betrag", "Bemerkung"],
  zeilen: Array.from({ length: n }, (_, i) => [`Person ${i}`, `Baustelle Süd ${i % 37}`, "18.07.2026", "7,50", "1.234,56 €", `Bemerkung zur Schicht ${i}`]) })] });

describe("PDF · un gros export reste léger et lisible", () => {
  it("1 000 lignes pèsent moins de 400 ko", async () => {
    const b = await pdfBytes(dok(1000));
    expect(b.length).toBeLessThan(400_000);
  });
  it("la pièce compressée se relit : première et dernière ligne, umlaut et « € » compris", async () => {
    const s = await seiten(dok(300));
    const alles = s.flatMap((p) => p.items.map((i) => i.s));
    for (const t of ["Person 0", "Person 299", "Baustelle Süd 3", "1.234,56 €", "Großer Export"]) expect(alles.includes(t), t).toBe(true);
    expect(alles.filter((t) => /^Seite \d+ von \d+/.test(t)).length).toBe(s.length);
  });
});
