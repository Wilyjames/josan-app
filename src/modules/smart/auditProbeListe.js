// S4-VERBUNDEN · 23.12.2026 — LA LISTE DE L'ÉCRAN « AUDIT-PROBE ». PUR : les probes rangées au serveur (`audit_probe_lage`) et le plan.
import { planEinsaetze } from "../../lib/smart/verbundenEins.js";
import { clean } from "../../lib/format.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

const k = (v) => clean(v).toLowerCase();
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/**
 *  @param proben  la réponse du serveur ; `null` = pas lue.
 *  @param weeks   le plan de l'app ; sans lui, pas d'Akte à ouvrir.
 *  @returns `{ gelesen, gemessen: [zeile], offen: [zeile] }`, la plus faible d'abord. `zeile.akte` : la clé du Kasten le plus
 *           récent de ce chantier, ou null. `offen` : les chantiers du plan (28 jours avant, 14 après) sans aucune probe.
 */
export function auditProbeListe({ proben = null, weeks = null, heute = "" } = {}) {
  const orte = new Map();
  for (const e of planEinsaetze(weeks)) {
    const o = orte.get(k(e.baustelle)) || { name: e.baustelle, von: e.iso, bis: "", akte: null };
    if (e.iso >= o.bis) { o.bis = e.iso; if (!o.akte || e.iso <= heute || o.vor === undefined) { o.akte = `${e.weekTag}|${e.block}`; o.vor = e.iso; } }
    orte.set(k(e.baustelle), o);
  }
  if (!Array.isArray(proben)) return { gelesen: false, gemessen: [], offen: [] };
  const gemessen = proben.filter((p) => p && (p.bezeichnung || p.ziel_id)).map((p) => {
    const o = orte.get(k(p.bezeichnung)) || orte.get(k(p.ziel_id));
    return { id: String(p.ziel_id), name: clean(p.bezeichnung) || clean(p.ziel_id), score: n(p.score), gedeckt: n(p.gedeckt), gesamt: n(p.gesamt), offen: n(p.offen), nichtBewertet: n(p.nicht_bewertet),
      luecken: n(p.luecken), am: berlinTag(p.gemessen_am) || "", akte: o ? o.akte : (/\|\d+$/.test(String(p.ziel_id)) ? String(p.ziel_id) : null) };
  }).sort((a, b) => a.score - b.score || a.name.localeCompare(b.name));
  const da = new Set(gemessen.flatMap((g) => [k(g.name), k(g.id)]));
  const von = heute ? berlinTagPlus(heute, -28) : "", bis = heute ? berlinTagPlus(heute, 14) : "9999";
  const offen = [...orte.entries()].filter(([s, o]) => s && s !== "—" && !da.has(s) && o.bis >= von && o.von <= bis).map(([, o]) => ({ name: o.name, akte: o.akte }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { gelesen: true, gemessen, offen };
}
