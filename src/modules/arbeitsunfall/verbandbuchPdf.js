// T01 · le Verbandbuch en PDF (lib/export : la composition de la maison, paysage). `erzeuge` remplace
// erzeugePremiumPdf au banc. Aucun nom de type médical ne sort d'ici que dans ce registre.
import { VERBANDBUCH_KOPF, verbandbuchZeilen } from "./logic.js";
import { berlinTag } from "../../lib/dates.js"; import { exDatum } from "../../lib/export/brand.js";

export async function verbandbuchPdf(liste, { jetzt = new Date(), erzeuge = null } = {}) {
  const { neuesDokument, tabelleBlock, textBlock } = await import("../../lib/export/dokument.js");
  const zeilen = verbandbuchZeilen(liste);
  const tag = berlinTag(jetzt);   // NUIT 21.11 : le jour de Berlin, pas le jour UTC (entre 00:00 et 01:00, c était la veille)
  const dok = neuesDokument({
    titel: "Verbandbuch", untertitel: "Arbeitsunfälle und Erste-Hilfe-Leistungen", querformat: true,
    meta: [["Stand", exDatum(tag)], ["Einträge", String(zeilen.length)]],
    bloecke: [
      textBlock("Vertraulich — Gesundheitsdaten (Art. 9 DSGVO). Aufbewahrung mindestens 5 Jahre.", "hinweis"),
      tabelleBlock({ kopf: VERBANDBUCH_KOPF, zeilen }),
    ],
    dateiname: `Verbandbuch_${tag}.pdf`,
  });
  const f = erzeuge || (await import("../../lib/export/pdf.js")).erzeugePremiumPdf;
  await f(dok);
  return dok;
}
