// WILY · DIE MITARBEITERLISTE ALS EXCEL (A1, 26.12.2026) — eine Karte auf der Tür, die es schon gibt : die Excel-Datei des Resturlaubs (`excelLaden`). Wer sie sieht : genau, wer am Schirm « Excel exportieren » hat (Stammdaten). Eine Person in eine Gruppe : chatGruppen1225.js.
import { txt, maVon } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { PAPIER_TUER } from "./personalPapier.js";

const da = (m) => m && txt(m.name) && !m.deletedAt && !m.austritt && m.aktiv !== false, tagMonat = (g) => (/^\d{4}-\d\d-\d\d/u.test(txt(g)) ? `${txt(g).slice(8, 10)}.${txt(g).slice(5, 7)}.` : "");
/** Name, Funktionen, Vertrag ; dazu nur, was der Satz nennt. Vom Geburtstag nur Tag und Monat, wie überall in der App. */
async function listeLesen(o) {
  const leute = maVon(o.welt).filter(da).sort((a, b) => txt(a.name).localeCompare(txt(b.name))); if (!leute.length) return { halt: "In den Stammdaten steht keine Person." }; const s = o.satz;
  const spalten = [["Name", (m) => txt(m.name)], ["Funktionen", (m) => (Array.isArray(m.funktionen) ? m.funktionen : []).map(txt).filter(Boolean).join(", ")], ["Vertrag", (m) => txt(m.vertrag)], ...(/geburt/iu.test(s) ? [["Geburtstag", (m) => tagMonat(m.geburtstag)]] : []), ...(/telefon|handy|nummer/iu.test(s) ? [["Telefon", (m) => txt(m.tel)]] : []), ...(/e-?mail/iu.test(s) ? [["E-Mail", (m) => txt(m.email)]] : []), ...(/eintritt/iu.test(s) ? [["Eintritt", (m) => (txt(m.eintritt) ? anzeigeTag(txt(m.eintritt).slice(0, 10)) : "")]] : [])];
  const leer = spalten.slice(3).map(([n, f]) => [n, leute.filter((m) => !f(m)).length]).filter(([, k]) => k);
  return { zeilen: [["Personen", String(leute.length)], ["Spalten", spalten.map(([n]) => n).join(", ")], ...leer.map(([n, k]) => [`Ohne ${n}`, String(k)])], offen: ["Die Datei wird auf diesem Gerät gespeichert. In der App ändert sich nichts.", "Wily verschickt sie nicht."], schritt: { porte: PAPIER_TUER.EXCEL, args: { name: `Mitarbeiter_${berlinTag(o.jetzt)}`, blatt: "Mitarbeiter", kopf: spalten.map(([n]) => n), zeilen: leute.map((m) => spalten.map(([, f]) => f(m))) }, text: "Die Excel-Datei herunterladen" } };
}
export const LISTE_GESTEN = Object.freeze([
  { id: "mitarbeiter_excel", titel: "Mitarbeiterliste als Excel", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], re: /^(?:bitte\s+)?erstell\p{L}*\s+die\s+mitarbeiterliste\s+als\s+excel/iu, lesen: listeLesen },
]);
