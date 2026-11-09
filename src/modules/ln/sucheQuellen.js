// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L2 — LES SOURCES DE RECHERCHE DU LN-MANAGEMENT.
//
//  Ce que l'écran LN montre de la semaine ouverte, à la forme de <ModulSuche>
//  (gemeinsam/modulSuche.js) : les Baustellenboxen (onglet « Ohne LN
//  (Zeitraum) ») et les Baustellen-Tage sans LN/RE (onglet « Nach Tag »).
//  Tout vient de `useLnManagement` (mgmt.boxen, mgmt.arbeit), déjà lu par
//  l'écran : rien de neuf n'est lu, rien n'est écrit. Une box qui ne compte
//  pas (`zaehlt` faux) n'est pas montrée par l'écran : elle n'est pas cherchée.
// ============================================================

export const LN_SUCHE_KATEGORIEN = Object.freeze([
  { key: "box", label: "Baustellenboxen", seg: "zeitraum" },
  { key: "tag", label: "Baustellen-Tage ohne LN/RE", seg: "offen" },
]);

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const tagDe = (d) => { if (!d) return ""; const x = d instanceof Date ? d : new Date(d); return Number.isNaN(x.getTime()) ? "" : `${String(x.getDate()).padStart(2, "0")}.${String(x.getMonth() + 1).padStart(2, "0")}.`; };
const anrVon = (o) => [...new Set([s(o.anr), ...liste(o.tage).map((t) => s(t && t.anr))].filter(Boolean))];

/**
 * @param mgmt        ce que rend useLnManagement (boxen, arbeit)
 * @param statusLabel (lnStatus) => libellé affiché (LN_STATUS_META de l'écran)
 * @param oeffnen     (seg, schluessel) => void — l'onglet, et la carte (`data-such-key`)
 */
export function lnSuchQuellen({ mgmt, statusLabel = (x) => s(x), oeffnen } = {}) {
  const m = mgmt || {};
  const boxen = liste(m.boxen).filter((b) => b && b.zaehlt && s(b.key));
  const tage = liste(m.arbeit).filter((e) => e && s(e.key));
  const geh = (seg) => (o, k) => { if (oeffnen) oeffnen(seg, k); };
  return [
    {
      id: "box", titel: LN_SUCHE_KATEGORIEN[0].label,
      lesen: () => boxen,
      felder: (b) => [b.title, b.kunde, ...anrVon(b), b.sakra, ...liste(b.team), statusLabel(b.lnStatus)],
      zeile: (b) => ({ titel: s(b.title), art: statusLabel(b.lnStatus),
        bezug: [anrVon(b).join(", "), b.von ? tagDe(b.von) + (b.bis && b.bisD !== b.vonD ? "–" + tagDe(b.bis) : "") : ""].filter(Boolean).join(" · ") }),
      schluessel: (b) => "box:" + s(b.key),
      oeffnen: (b) => geh("zeitraum")(b, "box:" + s(b.key)),
    },
    {
      id: "tag", titel: LN_SUCHE_KATEGORIEN[1].label,
      lesen: () => tage,
      felder: (e) => [e.title, e.kunde, s(e.anr), e.sakra, ...liste(e.team), statusLabel(e.lnStatus)],
      zeile: (e) => ({ titel: s(e.title), art: statusLabel(e.lnStatus), bezug: [s(e.anr), tagDe(e.dd)].filter(Boolean).join(" · ") }),
      schluessel: (e) => "tag:" + s(e.key),
      oeffnen: (e) => geh("offen")(e, "tag:" + s(e.key)),
    },
  ];
}
