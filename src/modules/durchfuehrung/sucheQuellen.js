// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L5 — LA SOURCE DE RECHERCHE DE LA DURCHFÜHRUNG.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elle lit la liste
//  que l'écran montre déjà (`useDurchfuehrung(week).liste`, les Schichten de
//  la semaine) : rien de neuf n'est lu, rien n'est écrit. Cible : la carte de
//  la Schicht, même constatée (l'écran passe alors sur « alle »).
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

/** La clé d'une carte — la même que `zeilenId` de l'écran, préfixée. */
export const dfSchluessel = (z) => `df:${s(z && z.name)}|${s(z && z.schichtKey)}`;

/**
 * @param zeilen   df.liste
 * @param label    { status(s), tag(z) } — les libellés de l'écran
 * @param oeffnen  (schluessel, zeile) => void
 */
export function durchfuehrungSuchQuellen({ zeilen, label = {}, oeffnen } = {}) {
  const L = { status: (x) => s(x), tag: () => "", ...label };
  return [{
    id: "schicht", titel: "Schichten der Woche",
    lesen: () => liste(zeilen).filter((z) => z && s(z.name)),
    felder: (z) => [z.name, z.baustelle, L.tag(z), z.uhrzeit, L.status(z.status)],
    zeile: (z) => ({ titel: s(z.name), art: L.status(z.status), bezug: [L.tag(z), s(z.baustelle)].filter(Boolean).join(" · ") }),
    schluessel: dfSchluessel,
    oeffnen: (z) => { if (oeffnen) oeffnen(dfSchluessel(z), z); },
  }];
}
