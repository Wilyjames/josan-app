// ============================================================
//  30.10.2026 · W2-e LOHN-MONATSENDE, AUDIT 15-M4 — « STUNDENZETTEL NUR
//  EINZELN, KEIN MONATS-SAMMEL-PDF ». Toutes les feuilles d'un mois dans UN
//  fichier : une page de Vorlage par Mitarbeiter (la MÊME `zeichneSeite`, la
//  même marque que la série du Verlauf, `verlaufSeiten`). `ns` vient de
//  `monatsende.js#sammelNachweise`. `bytes` : les octets, pour le banc.
//  Fichier à part : nachweisPdf.js est cité par numéro de ligne (T5 #13).
// ============================================================
import { verlaufSeiten, zeichneSeite, neuesDok } from "./nachweisPdf.js";

export async function nachweisSammelPdfErzeugen(ns, { monat, dateiname, bytes = false } = {}) {
  const daten = verlaufSeiten(ns);
  if (!daten.length) throw new Error("Kein freigegebener Nachweis in diesem Monat");
  const { doc, autoTable } = await neuesDok();
  daten.forEach((d, i) => { if (i) doc.addPage(); zeichneSeite(doc, autoTable, d); });
  if (bytes) return { bytes: new Uint8Array(doc.output("arraybuffer")), seiten: doc.getNumberOfPages(), blaetter: daten.length };
  const name = dateiname || `Nachweise_Baustelle_${monat || daten[0].kopf.monat}_alle.pdf`;
  doc.save(name);
  return name;
}
