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
import { CHECKLISTE_VORLAGE } from "../../lib/checkliste.js"; import { KONTROLLE_VORLAGE_ID } from "../../lib/kontrolle.js";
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

// ============================================================
//  11.11.2026 · AUDIT MODUL PROJEKTE — « Schichten (140) », et 60 lignes.
//  Les tableaux « Schichten » et « Material » de l'Akte s'arrêtent à 60 lignes
//  (une Akte porte une ligne par personne et par jour : dix personnes, une
//  semaine, et la borne est passée). Le titre annonçait le total, le tableau
//  en montrait 60, et RIEN ne disait que la suite manquait — une liste coupée
//  qui se lit comme entière. La borne reste (le panneau est étroit) ; elle se
//  DIT. `null` tant que tout est montré.
// ============================================================
export const AKTE_ZEILEN_MAX = 60;
export function akteGekuerztText(liste, max = AKTE_ZEILEN_MAX) {
  const n = Array.isArray(liste) ? liste.length : 0;
  return n > max ? `${max} von ${n} — die übrigen ${n - max} stehen im Wochenplan` : null;
}

/** P1 (23.12.2026) — le mot d'un modèle de document : l'Akte montrait son nom interne (« baustellen-checkliste »). Inconnu : tel quel. */
export function vorlageWort(vorlage) {
  const v = txt(vorlage);
  if (v === CHECKLISTE_VORLAGE) return "Checkliste";
  if (v === KONTROLLE_VORLAGE_ID) return "Baustellenkontrolle";
  return v.startsWith("LNW-") ? `Leistungsnachweis · ${v.slice(4)}` : v;
}
