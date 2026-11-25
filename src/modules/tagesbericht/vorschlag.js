// ============================================================
//  TAGESBERICHT · F2 — les textes du Vorschlag (purs, sans React) : la date courte et la ligne proposée pour un
//  groupe du Verlauf. Ce qui DÉCRIT, jamais ce qui juge (T5 §2.1 règle 6) : « Einsatzplanung: 14 Vorgänge im
//  Cockpit (Schicht angelegt 9) », jamais « abgeschlossen ». Aucun texte du rapport ne passe ici ; rien ne part.
// ============================================================
import { tt, activeLocale } from "../../i18n.js";
import { formatFuer } from "../../lib/dates.js";
import { bereichName } from "../verlauf/bereiche.js";
import { aktionLabel } from "../verlauf/aktionen.js";

/** « Fr 20.11. » */
export function kurzDatum(datum) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(datum || ""));
  if (!t) return String(datum || "");
  const d = new Date(+t[1], +t[2] - 1, +t[3], 12);
  const wt = formatFuer(activeLocale(), { weekday: "short" }).format(d).replace(/\.$/, "");
  return `${wt} ${t[3]}.${t[2]}.`;
}

/** La ligne proposée pour un groupe du Verlauf : ce qui décrit, jamais ce qui juge (T5 §2.1 règle 6). */
export function verlaufZeile(g) {
  const n = Number(g && g.anzahl) || 0;
  const teile = ((g && g.aktionen) || []).map((a) => {
    const name = aktionLabel(a && a.aktion, tt) || String((a && a.aktion) || "").replace(/_/g, " ");
    return `${name} ${Number(a && a.anzahl) || 0}`;
  }).filter(Boolean);
  return `${bereichName(g && g.domaene, tt)}: ${n} ${n === 1 ? tt("Vorgang") : tt("Vorgänge")} ${tt("im Cockpit")}`
    + (teile.length ? ` (${teile.join(" · ")})` : "");
}
