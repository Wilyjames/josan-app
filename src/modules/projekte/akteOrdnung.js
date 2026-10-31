// ============================================================
//  AKTE · DIE DOKUMENTE GEORDNET — nach Kalenderwoche oder nach Typ.
//
//  Inhaber, 31.10.2026 (~09:30Z, laut Auftrag des Koordinators, diktiert) :
//  « Même dans le acte [Akten], il faudrait que tout soit classé, bien trié.
//  … je veux un système d'ordre dans les modules. »
//
//  Die Akte ist schon EINE Baustelle (alle Wochen ihrer Grappe). Ihre
//  Dokumente standen als eine Liste, das Neueste zuerst. Hier werden sie
//  gruppiert : nach KW (Standard ; die Woche des Erstelldatums, neueste Woche
//  zuerst) oder nach Typ (Vorlage, alphabetisch). In jeder Gruppe bleibt die
//  Reihenfolge « Neuestes zuerst ». Kein Dokument geht verloren : ohne Datum
//  « Ohne Datum », ohne Vorlage « Ohne Typ », beide zuletzt.
//  KW nur über `kwVon`/`kwLabel`/`kwSchluessel` der gemeinsamen Navigation.
// ============================================================
import { kwVon, kwLabel, kwSchluessel } from "../gemeinsam/modulNavigation.js";

export const AKTE_ORDNUNG = Object.freeze([
  { id: "kw", label: "Nach KW" },
  { id: "typ", label: "Nach Typ" },
  { id: "keine", label: "Liste" },
]);

const txt = (v) => String(v == null ? "" : v).trim();
const DE = new Intl.Collator("de-DE", { sensitivity: "base", numeric: true });
const neuZuerst = (a, b) => String(b.erstelltAm || "").localeCompare(String(a.erstelltAm || ""));

/** Gruppen [{ schluessel, label, anzahl, eintraege }] ; `nach` = kw | typ | keine. */
export function akteDokumenteOrdnen(dokumente, nach = "kw", { typLabel = (v) => v } = {}) {
  if (!Array.isArray(dokumente)) return null;
  const liste = [...dokumente].filter(Boolean).sort(neuZuerst);
  if (nach === "keine") return [{ schluessel: "alle", label: "", anzahl: liste.length, eintraege: liste }];
  const m = new Map();
  for (const d of liste) {
    let s, label;
    if (nach === "typ") {
      const v = txt(d.vorlage);
      s = v || "~ohne"; label = v ? typLabel(v) : "Ohne Typ";
    } else {
      const k = d.erstelltAm ? kwVon(d.erstelltAm) : null;
      s = k ? kwSchluessel(k) : "~ohne"; label = k ? kwLabel(k) : "Ohne Datum";
    }
    const g = m.get(s) || { schluessel: s, label, anzahl: 0, eintraege: [] };
    g.eintraege.push(d); g.anzahl += 1; m.set(s, g);
  }
  const gruppen = [...m.values()];
  const ohne = (g) => (g.schluessel === "~ohne" ? 1 : 0);
  return nach === "typ"
    ? gruppen.sort((a, b) => ohne(a) - ohne(b) || DE.compare(a.label, b.label))
    : gruppen.sort((a, b) => ohne(a) - ohne(b) || b.schluessel.localeCompare(a.schluessel));
}
