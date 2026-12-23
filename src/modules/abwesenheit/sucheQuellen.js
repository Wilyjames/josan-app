// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L5 — LES SOURCES DE RECHERCHE DES ABWESENHEITEN.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Tout vient de la
//  liste que l'écran calcule déjà (`abwesenheitsListe`) : rien de neuf n'est
//  lu, rien n'est écrit. Une famille par catégorie, la ligne pour cible —
//  même les périodes passées (l'écran lève alors « nur aktuelle »).
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

export const FAMILIEN = Object.freeze([
  ["urlaub", "Urlaub (genehmigt)"], ["krank", "Krank (bestätigt)"],
  ["abwesend", "Abwesend (Grund nicht sichtbar)"], ["nichtVerfuegbar", "Nicht verfügbar"],
]);

/** La clé d'une ligne de l'Übersicht — la même dans l'écran et dans la recherche. */
export const abwSchluessel = (fam, z) => `abw:${fam}:${s(z && z.antragId) || s(z && z.name) + "|" + s(z && z.von)}`;

/**
 * @param liste    abwesenheitsListe(...) : { urlaub, krank, abwesend, nichtVerfuegbar }
 * @param oeffnen  (schluessel, zeile) => void
 */
export function abwesenheitSuchQuellen({ liste: l = {}, oeffnen } = {}) {
  return FAMILIEN.map(([fam, titel]) => ({
    id: fam, titel,
    lesen: () => liste(l[fam]).filter((z) => z && s(z.name)),
    felder: (z) => [z.name, tagDe(z.von), tagDe(z.bis), z.quelle, z.status],
    zeile: (z) => ({ titel: s(z.name), art: s(z.status), bezug: [tagDe(z.von), tagDe(z.bis)].filter(Boolean).join(" – ") }),
    schluessel: (z) => abwSchluessel(fam, z),
    oeffnen: (z) => { if (oeffnen) oeffnen(abwSchluessel(fam, z), z); },
  }));
}
