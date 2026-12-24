// ============================================================
//  Z1 · C16 (13.12.2026) — LE PLAN, LU UNE FOIS POUR LES GESTES DU RESTE DU CONCEPT (clé zwilling:concept_reste_1213).
//  Pur : ni React, ni réseau. Chaque Schicht du Wochenplan (passée ET à venir), avec ses heures, son jour de Berlin,
//  sa fin (instant), sa confirmation, son constat de Durchführung (et l'heure du constat quand l'état est lu) et son LN
//  (état et heures, quand le magasin des LN est lu). Rien de la paie n'est lu : ni taux, ni montant, ni Zeitbefund.
// ============================================================
import { schichtBestaetigt } from "../../../lib/abwesendGedeckt1224.js"; import { geplanteSchicht } from "../../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";   // Z4 23.12 : la semaine découpée une fois pour tous (copies)
import { dayDate, isoDay, berlinInstant } from "../../../lib/dates.js";
import { namensSchluessel, clean } from "../../../lib/format.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";

const txt = (v) => clean(v == null ? "" : String(v));
const hm = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(s)); return m ? [Number(m[1]), Number(m[2])] : null; };

/** L'instant de fin d'une Schicht (jour de Berlin + heure de fin ; une fin avant le début passe au lendemain). */
export function schichtEnde(iso, von, bis) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  const b = hm(bis);
  if (!m || !b) return null;
  const v = hm(von);
  const ueber = v && (b[0] * 60 + b[1]) <= (v[0] * 60 + v[1]) ? 1 : 0;
  const d = berlinInstant(+m[1], +m[2], +m[3] + ueber, b[0], b[1]);
  return d ? d.toISOString() : null;
}

const sidVon = (week, e) => {
  const b = week && Array.isArray(week.blocks) ? week.blocks[e.block] : null;
  const d = b && b.days ? b.days[e.tag] : null;
  return d && d.sid ? String(d.sid) : null;
};

/**
 * @param weeks       les semaines du plan (lues par l'écran)
 * @param lnState     state:ln (null : non lu)
 * @param durchState  state:durchfuehrung (null : non lu — l'heure du constat est alors inconnue, jamais inventée)
 * @returns [{ id, sid, iso, ende, stunden, baustelle, name, funktion, geplant, bestaetigt, durchgefuehrt, durchTs,
 *             durchAkteur, ln: { st, ts, pruefTs } | null, weekTag, block, tag, pi, von, bis }]
 */
export function planSchichten(weeks = [], { lnState = null, durchState = null } = {}) {
  const out = [];
  const lnGelesen = !!(lnState && typeof lnState === "object");
  const durchGelesen = !!(durchState && typeof durchState === "object");
  for (const week of Array.isArray(weeks) ? weeks : []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      if (!e || istKeinName(e.name)) continue;
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : "";
      if (!iso) continue;
      const stunden = Math.round(((Number(e.net) || 0) / 60) * 10) / 10;
      const geplant = geplanteSchicht(e);
      let durchTs = null, durchAkteur = null;
      if (durchGelesen) {
        const w = durchState[`${e.weekTag}_${namensSchluessel(e.name)}`];
        const r = w && w.schichten && w.schichten[`b${e.block}:t${e.tag}:p${e.pi}`];
        if (r && r.st === "durchgefuehrt" && r.ts) { durchTs = String(r.ts); durchAkteur = r.akteur ? String(r.akteur) : null; }
      }
      let ln = null;
      if (lnGelesen) {
        const rec = lnState[`${e.weekTag}|${e.block}|${e.tag}`];
        if (rec && typeof rec === "object") ln = { st: txt(rec.st), ts: rec.ts ? String(rec.ts) : null, pruefTs: rec.pruefTs ? String(rec.pruefTs) : null };
      }
      out.push({ id: e.id, sid: sidVon(week, e), iso, ende: schichtEnde(iso, e.von, e.bis), stunden, baustelle: txt(e.baustelle) || "—",
        name: txt(e.name), funktion: e.funktion || "", geplant, bestaetigt: schichtBestaetigt(e, geplant, e.durchgefuehrt === true || !!durchTs),
        durchgefuehrt: e.durchgefuehrt === true || !!durchTs, durchTs, durchAkteur, ln, weekTag: e.weekTag, block: e.block, tag: e.tag, pi: e.pi,
        von: e.von || "", bis: e.bis || "" });
    }
  }
  return out;
}
