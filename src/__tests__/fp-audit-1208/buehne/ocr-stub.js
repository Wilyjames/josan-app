// Doublure de kraftstoff/ocr.js : window.__ocrFehler = true fait tomber la lecture.
export async function erkenneDateien() {
  if (window.__ocrFehler) throw new Error("OCR nicht verfügbar");
  return { summe: null, tickets: [], nichtGelesen: [] };
}
