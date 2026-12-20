// ============================================================
//  M10-L (06.12.2026) · mission 21 point 4 (audit des circuits B2, T1) — les arguments de
//  `rechnungRepository.aufheben` pour « Rechnungs-Zuordnung entfernen » du Baustellen-Postfach.
//  Clé CLIENT ln:rechnung_aufheben_nr_1206 :
//   · AUS : l'objet d'hier, clé par clé (key, akteur, baustelle, grund) — un Kasten dont la Nr. vient du plan (sans
//     entrée state:rechnungzuordnung) sort muet, comme hier ;
//   · AN : + `nr` = la Nr. du Kasten (comme le hook LN, hooks.js : `nr: e.rechnr`) → la porte écrit sa ligne de
//     Verlauf avec le motif saisi (MOD-LN 1111 · 15). Un Kasten sans Nr. : l'objet d'hier.
//  Fiche : docs/schalter/ln-rechnung-aufheben-nr-1206.md
// ============================================================
import { clean } from "../../lib/format.js";

export const RECHNUNG_AUFHEBEN_NR_SCHALTER = "ln:rechnung_aufheben_nr_1206";

export function postfachAufhebenArgs({ kasten, akteur, grund }, an = false) {
  const args = { key: `${kasten.weekTag}|${kasten.bi}`, akteur, baustelle: kasten.title, grund: String(grund || "").trim() };
  const nr = clean(kasten.rechnr);
  if (an === true && nr) args.nr = nr;
  return args;
}
