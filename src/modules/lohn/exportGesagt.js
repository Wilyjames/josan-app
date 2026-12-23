// ============================================================
//  A6 · 23.12.2026 — UN FICHIER DE PAIE VIDE OU INCOMPLET LE DIT EN SORTANT.
//
//  MESURE : aucun homme freigegeben, clic « CSV » → un fichier à zéro ligne,
//  « Summe 0 », et le message vert « Lohn-CSV exportiert ». Le DATEV nomme déjà
//  ce compte avant de partir (décision 1) ; les autres portes l'écrivaient
//  seulement DANS le fichier. Le fichier ne change pas : seul le message parle.
// ============================================================
import { tt } from "../../i18n.js";
import { freigabeVermerk } from "./logic.js";

/** Le message (pur). `auswahl` : freigabeAuswahl / verlaufFreigabeAuswahl. */
export function exportText(text, auswahl) {
  if (!auswahl || !auswahl.gefiltert || !(auswahl.ohneFreigabe || []).length) return { text, art: undefined };
  const n = (auswahl.rows || []).length, m = n + auswahl.ohneFreigabe.length;
  if (!n) return { text: tt("Die Datei ist leer: 0 von {m} freigegeben.").replace("{m}", String(m)), art: "warn" };
  return { text: `${text} · ${freigabeVermerk(auswahl, tt)}`, art: undefined };
}

export function exportGesagt(toast, text, auswahl) {
  if (!toast) return;
  const r = exportText(text, auswahl);
  if (r.art) toast(r.text, r.art); else toast(r.text);
}
