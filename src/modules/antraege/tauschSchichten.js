// ============================================================
//  ma-audit-fix-1208 · B2 (M3, 08.12.2026) — LES SCHICHTEN QU'UN MITARBEITER PEUT PROPOSER À L'ÉCHANGE.
//
//  Le formulaire « Schicht tauschen » ne lisait que la semaine COURANTE (App.jsx MaAntraege → `week`) :
//  le dimanche, il ne restait rien à échanger ; la semaine suivante, déjà envoyée, n'existait pas pour lui ;
//  et les jours DÉJÀ PASSÉS de la semaine restaient offerts.
//  La règle : les semaines N, N+1 et N+2 (N = celle d'aujourd'hui, jour de Berlin), telles que le Mitarbeiter
//  les voit (`data` du MA = `weltFuerMa` : une case non envoyée y est déjà vide — « publiée » pour lui), et
//  seulement les Schichten d'aujourd'hui ou après. Même filtre que le Check-in pour le reste (son nom,
//  `schichtFindetStatt`). Pure.
// ============================================================
import { istMeineZelle } from "../../lib/sakraMaIdRein.js";
import { berlinTag, berlinTagPlus, dateLabel, dayDate, heuteIso } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { schichtFindetStatt } from "./logic.js";

export const TAUSCH_WOCHEN = 3;

/** Le lundi (jour de Berlin) de la semaine qui contient `tag`. */
function montagVon(tag) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag || ""));
  if (!m) return "";
  const wt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay();   // 0 = dimanche
  return berlinTagPlus(tag, -((wt + 6) % 7));
}

/** Les semaines de `weeks` qui tombent dans [N, N+2]. */
export function tauschWochen(weeks, heute = heuteIso()) {
  const n0 = montagVon(heute);
  if (!n0) return [];
  const bis = berlinTagPlus(n0, 7 * (TAUSCH_WOCHEN - 1));
  return (Array.isArray(weeks) ? weeks : []).filter((w) => {
    const mo = w && berlinTag(w.monday);
    return !!mo && mo >= n0 && mo <= bis;
  }).sort((a, b) => String(berlinTag(a.monday)).localeCompare(String(berlinTag(b.monday))));
}

/** Les options du <select> « Welche Schicht » : { key, weekTag, block, tag, pi, datum, baustelle, uhrzeit, label }. */
export function tauschSchichten({ weeks, me, heute = heuteIso() }) {
  if (!me) return [];
  const out = [];
  for (const week of tauschWochen(weeks, heute)) {
    const montag = berlinTag(week.monday);
    for (const e of weekEinsaetze(week)) {
      if (!istMeineZelle(e, me.id, me.name) || !schichtFindetStatt(e)) continue;
      const zeile = week.blocks && week.blocks[e.block] && (week.blocks[e.block].pers || [])[e.pi];
      if (zeile && zeile.ausKopie) continue;   // revue (réserve 4) : la rangée « verlassen » (weltFuerMa, planSenden.js) — retiré de la case après l'envoi, lecture seule : rien à échanger
      const datum = berlinTagPlus(montag, e.tag);
      if (!datum || datum < heute) continue;
      const dd = dayDate(week.monday, e.tag);
      out.push({
        key: `${week.tag}:${e.block}:${e.tag}:${e.pi}`,
        weekTag: week.tag, block: e.block, tag: e.tag, pi: e.pi, datum,
        baustelle: e.baustelle || "",
        uhrzeit: e.uhrzeit || (e.von ? `${e.von}${e.bis ? "-" + e.bis : ""}` : ""),
        label: `${dd ? dateLabel(dd) : datum} · ${e.baustelle || "—"}${e.von ? ` · ${e.von}` : ""}`,
      });
    }
  }
  return out.sort((a, b) => a.datum.localeCompare(b.datum) || (a.block - b.block));
}
