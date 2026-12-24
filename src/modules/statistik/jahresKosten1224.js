// 24.12.2026 (Gegenprobe C2 ; Vorschlag Z2 an COORD, 19:43) — EIN JAHRESBEITRAG GEHÖRT IN ZWÖLF MONATE. 12.000 € im Jahr standen ganz im Monat der Fälligkeit
//  (März 12.000 €, Mai 0 €) ; die Marge eines Monats sagte dann nichts. Jetzt : ein Zwölftel in jeden Monat des Kalenderjahres, ein Drittel in jeden Monat des
//  Quartals der Fälligkeit. Jahr und Quartal ändern sich um keinen Cent. Nur für Rentabilität, Inventar und Buch ; DATEV und die Listen behalten das Datum der
//  Rechnung. Schlüssel `statistik:kosten_voll_1224` (geprüft in logic.js#expandRecurring).
const ISO = /^\d{4}-\d{2}-\d{2}$/, p2 = (n) => String(n).padStart(2, "0");
/** Ein Satz (€/Einsatztag) oder ein eigener Leistungszeitraum hat schon seine Regel. */
export const proMonatPasst = (kp) => kp.satzModus !== "satz" && !(ISO.test(String(kp.von || "")) && ISO.test(String(kp.bis || ""))) && Number.isFinite(+kp.betrag);
/** Die Monatsteile bis `horizont` ; derselbe id wie die Quelle, die Entscheidung gilt für jeden Teil. */
export function proMonat(kp, step, horizont) {
  const [jahr, monat, tag] = kp.datum.slice(0, 10).split("-").map(Number), ende = String(kp.guelltigBis || "").slice(0, 10), out = [], cent = Math.round(+kp.betrag * 100), teil = Math.trunc(cent / step);
  for (let i = 0; i < 1200; i++) {
    const n = jahr * 12 + (monat - 1) + i * step, j = Math.floor(n / 12), m = n % 12, faellig = `${j}-${p2(m + 1)}-${p2(Math.min(tag, new Date(j, m + 1, 0, 12).getDate()))}`, erster = step === 12 ? 0 : m - (m % 3);
    if (`${j}-${p2(erster + 1)}-01` > horizont || (ende && faellig > ende)) break;
    for (let x = 0; x < step; x++) {
      const datum = `${j}-${p2(erster + x + 1)}-01`; if (datum > horizont) break;
      out.push({ ...kp, datum, betrag: (x === step - 1 ? cent - teil * (step - 1) : teil) / 100, monatsposten: true, anteilVon: step, faellig, _wiederkehrend: i > 0 || x > 0 });
    }
  }
  return out;
}
