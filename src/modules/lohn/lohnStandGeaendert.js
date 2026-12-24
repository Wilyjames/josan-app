// ============================================================
//  24.12.2026 · A5 — ZWEI PERSONEN AM SELBEN MONAT : WAS SICH WÄHREND DER RÜCKFRAGE GEÄNDERT HAT.
//
//  Gemessen : die Frage « Lohn freigeben? · 640,00 € » stand offen, jemand änderte die Abwesenheit (256,00 €), das Ja schrieb
//  640,00 €, sagte « Lohn freigegeben », und die Zeile stand wieder auf « Lohn freigeben ». Beim DATEV ging eine Zeile mit,
//  deren Freigabe während der Frage zurückgenommen wurde. Rein : hier wird nur verglichen, nichts gerechnet.
// ============================================================
const cent = (x) => Math.round(Number(((+x || 0) * 100).toPrecision(15)));

/** Die Zeilen, deren Brutto oder Auszahlung heute anders ist (oder die es nicht mehr gibt) : [{ name, alt, neu }]. */
export function betraegeGeaendert(vorher = [], jetzt = [], idVon) {
  const heute = new Map((jetzt || []).map((A) => [idVon(A), A]));
  return (vorher || []).flatMap((A) => {
    const n = heute.get(idVon(A));
    if (n && cent(n.brutto) === cent(A.brutto) && cent(n.auszahlung) === cent(A.auszahlung)) return [];
    // gleiche Auszahlung, anderes Brutto : sonst stünde « 640,00 € → 640,00 € » da
    if (n && cent(n.auszahlung) === cent(A.auszahlung)) return [{ name: A.name, id: idVon(A), alt: A.brutto, neu: n.brutto, wort: "Brutto" }];
    return [{ name: A.name, id: idVon(A), alt: A.auszahlung, neu: n ? n.auszahlung : null }];
  });
}
/** Die Namen, deren Freigabe heute anders steht als beim Klick. */
export const freigabenGeaendert = (zeilen = [], vorher, jetzt) => (zeilen || []).filter((A) => vorher(A) !== jetzt(A)).map((A) => A.name);

/** « Piet : 640,00 € → 256,00 € » ; höchstens drei, dann die Zahl. */
export function geaendertText(liste = [], eur, tt = (s) => s) {
  const teile = liste.slice(0, 3).map((x) => `${x.name}: ${x.wort ? `${tt(x.wort)} ` : ""}${eur(x.alt)} → ${x.neu == null ? tt("keine Zeile mehr") : eur(x.neu)}`);
  if (liste.length > 3) teile.push(`+${liste.length - 3}`);
  return teile.join(" · ");
}
