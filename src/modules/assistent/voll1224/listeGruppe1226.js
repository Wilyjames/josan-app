// WILY · DIE MITARBEITERLISTE ALS EXCEL, UND EINE PERSON IN EINE GRUPPE (A1, 26.12.2026) — zwei Karten auf Türen, die es schon gibt : die Excel-Datei des Resturlaubs (`excelLaden`) und die Aufnahme in eine Gruppe (`unterweisungZuweisen`, mit ihrem Rückweg).
import { txt, klein, maVon } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { kurz } from "./haus-hilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { DRITTE_TUER } from "../handelnBueroDritte.js"; import { PAPIER_TUER } from "./personalPapier.js";

const da = (m) => m && txt(m.name) && !m.deletedAt && !m.austritt && m.aktiv !== false, tagMonat = (g) => (/^\d{4}-\d\d-\d\d/u.test(txt(g)) ? `${txt(g).slice(8, 10)}.${txt(g).slice(5, 7)}.` : "");
/** Name, Funktionen, Vertrag ; dazu nur, was der Satz nennt. Vom Geburtstag nur Tag und Monat, wie überall in der App. */
async function listeLesen(o) {
  const leute = maVon(o.welt).filter(da).sort((a, b) => txt(a.name).localeCompare(txt(b.name))); if (!leute.length) return { halt: "In den Stammdaten steht keine Person." }; const s = o.satz;
  const spalten = [["Name", (m) => txt(m.name)], ["Funktionen", (m) => (Array.isArray(m.funktionen) ? m.funktionen : []).map(txt).filter(Boolean).join(", ")], ["Vertrag", (m) => txt(m.vertrag)], ...(/geburt/iu.test(s) ? [["Geburtstag", (m) => tagMonat(m.geburtstag)]] : []), ...(/telefon|handy|nummer/iu.test(s) ? [["Telefon", (m) => txt(m.tel)]] : []), ...(/e-?mail/iu.test(s) ? [["E-Mail", (m) => txt(m.email)]] : []), ...(/eintritt/iu.test(s) ? [["Eintritt", (m) => (txt(m.eintritt) ? anzeigeTag(txt(m.eintritt).slice(0, 10)) : "")]] : [])];
  const leer = spalten.slice(3).map(([n, f]) => [n, leute.filter((m) => !f(m)).length]).filter(([, k]) => k);
  return { zeilen: [["Personen", String(leute.length)], ["Spalten", spalten.map(([n]) => n).join(", ")], ...leer.map(([n, k]) => [`Ohne ${n}`, String(k)])], offen: ["Die Datei wird auf diesem Gerät gespeichert. In der App ändert sich nichts.", "Wily verschickt sie nicht."], schritt: { porte: PAPIER_TUER.EXCEL, args: { name: `Mitarbeiter_${berlinTag(o.jetzt)}`, blatt: "Mitarbeiter", kopf: spalten.map(([n]) => n), zeilen: leute.map((m) => spalten.map(([, f]) => f(m))) }, text: "Die Excel-Datei herunterladen" } };
}
/** Nur eine Gruppe, die diese Person verwaltet ; der Server prüft es noch einmal. */
async function gruppeLesen(o) {
  const l = personenImSatz(o.satz, maVon(o.welt)).personen; if (l.length !== 1) return { halt: l.length ? "Bitte nur eine Person auf einmal nennen." : "Wen soll ich aufnehmen? Zum Beispiel: Nimm Max Muster in die Gruppe Nachtschicht auf" }; const [p] = l;
  const r = o.lesen && o.lesen.gruppen ? await Promise.resolve(o.lesen.gruppen()).catch(() => null) : null; if (!r || !Array.isArray(r.gruppen)) return { halt: "Die Gruppen sind nicht gelesen. Es wird nichts geändert.", zeilen: [["Person", p.name]] };
  const alle = r.gruppen.filter((g) => g && g.verwalter && txt(g.name)); if (!alle.length) return { halt: "Du verwaltest keine Gruppe. Aufnehmen kann nur, wer die Gruppe verwaltet.", zeilen: [["Person", p.name]] };
  const g = alle.filter((x) => klein(o.satz).includes(klein(x.name))).sort((a, b) => txt(b.name).length - txt(a.name).length)[0]; if (!g) return { halt: "Diese Gruppe finde ich bei dir nicht. In welche Gruppe?", zeilen: [["Person", p.name], ["Deine Gruppen", kurz(alle.map((x) => txt(x.name)))]] };
  const k = await Promise.resolve(o.lesen.kandidaten(g.id)).catch(() => null); if (!Array.isArray(k)) return { halt: "Die Gruppe ist nicht gelesen. Es wird nichts geändert.", zeilen: [["Person", p.name], ["Gruppe", txt(g.name)]] }; const t = k.filter((x) => x && klein(x.name) === klein(p.name)), zeilen = [["Person", p.name], ["Gruppe", txt(g.name)]];
  if (t.length > 1) return { halt: "Mehrere Konten heißen so. Bitte in der Gruppe selbst auswählen.", zeilen }; if (!t.length) return { halt: `${p.name} ist schon in der Gruppe oder hat kein Konto in der App.`, zeilen };
  return { zeilen, offen: [`${p.name} sieht danach die Gruppe und ihre Nachrichten.`], schritt: { porte: DRITTE_TUER.UNTERWEISUNG, args: { gruppen: [{ gruppe: g.id, profilId: t[0].id, name: txt(g.name) }] }, text: `${p.name} in die Gruppe „${txt(g.name)}“ aufnehmen` } };
}
export const LISTE_GESTEN = Object.freeze([
  { id: "mitarbeiter_excel", titel: "Mitarbeiterliste als Excel", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], re: /^(?:bitte\s+)?erstell\p{L}*\s+die\s+mitarbeiterliste\s+als\s+excel/iu, lesen: listeLesen },
  { id: "gruppe_person", titel: "Person in die Gruppe", auftrag: "aufgabe-zuweisen", ansichten: null, re: /^(?:bitte\s+)?nimm\s.*\sin\s+die\s+gruppe(?:\s.*)?\sauf$/iu, lesen: gruppeLesen },
]);
