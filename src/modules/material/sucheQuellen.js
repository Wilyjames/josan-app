// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L2b — LES SOURCES DE RECHERCHE DE MATERIAL.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elles lisent ce que
//  MaterialView tient déjà (`useMaterial().inventar`, la semaine affichée) :
//  rien de neuf n'est lu, rien n'est écrit.
//    Positionen der Woche → « Woche (bearbeiten) », la ligne `pos:<bi>:<mi>` ;
//    Artikel (Inventar)   → « Bestand & Radar », la ligne `artikel:<id>`.
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

/** Les positions de la semaine, dans l'ordre et avec le titre que l'écran leur donne. */
export function wochenPositionen(week) {
  const out = [];
  liste(week && week.blocks).forEach((b, bi) => {
    const baustelle = s(liste(b && b.titles).find(Boolean));
    liste(b && b.mat).forEach((m, mi) => { if (m && s(m.name)) out.push({ bi, mi, m, baustelle }); });
  });
  return out;
}

/**
 * @param week     la semaine affichée
 * @param inventar mat.inventar
 * @param label    { tag(i) } — le jour, au mot de l'écran
 * @param oeffnen  (seg, schluessel) => void
 */
export function materialSuchQuellen({ week, inventar, label = {}, oeffnen } = {}) {
  const L = { tag: () => "", ...label };
  const geh = (seg, k) => { if (oeffnen) oeffnen(seg, k); };
  return [
    {
      id: "position", titel: "Positionen der Woche",
      lesen: () => wochenPositionen(week),
      felder: ({ m, baustelle }) => [m.name, baustelle, m.standort, m.status, m.menge != null ? s(m.menge) : "", L.tag(m.tag ?? 0)],
      zeile: ({ m, baustelle }) => ({ titel: s(m.name), art: [m.menge != null && m.menge !== "" ? s(m.menge) : "", s(m.status)].filter(Boolean).join(" · "), bezug: [L.tag(m.tag ?? 0), baustelle].filter(Boolean).join(" · ") }),
      schluessel: ({ bi, mi }) => `pos:${bi}:${mi}`,
      oeffnen: ({ bi, mi }) => geh("woche", `pos:${bi}:${mi}`),
    },
    {
      id: "artikel", titel: "Artikel (Inventar)",
      lesen: () => liste(inventar).filter((a) => a && s(a.id) && s(a.name) && !a.deletedAt),
      felder: (a) => [a.name, a.code, a.kategorie, a.lager, a.standort, a.einheit],
      zeile: (a) => ({ titel: s(a.name), art: s(a.kategorie), bezug: [a.bestand != null ? `Bestand ${s(a.bestand)}${a.einheit ? " " + s(a.einheit) : ""}` : "", s(a.code)].filter(Boolean).join(" · ") }),
      schluessel: (a) => "artikel:" + s(a.id),
      oeffnen: (a) => geh("bestand", "artikel:" + s(a.id)),
    },
  ];
}
