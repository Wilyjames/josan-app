// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L5 — LA SOURCE DE RECHERCHE DES BESTÄTIGUNGEN.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elle lit la liste
//  que l'écran montre déjà (`useUnbestaetigt(week).zeilen` : qui n'a pas
//  confirmé, avec ses Schichten) : rien de neuf n'est lu, rien n'est écrit.
//  Cible : la ligne de la personne.
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const SCHICHTEN = ["offen", "pendeln", "geaendert", "abgelehnt"];
const WORT = { offen: "offen", pendeln: "pendeln", geaendert: "geändert", abgelehnt: "abgelehnt" };

export const ubSchluessel = (z) => "ub:" + s(z && z.name) + (z && z.maId ? "#" + s(z.maId) : "");   // MA-2 24.12 : zwei Zeilen mit gleichem Namen, zwei Schlüssel
const baustellenVon = (z) => [...new Set(SCHICHTEN.flatMap((k) => liste(z[k]).map((e) => s(e && e.baustelle)).filter((b) => b && b !== "—")))];
const stand = (z) => SCHICHTEN.filter((k) => liste(z[k]).length).map((k) => WORT[k]);

/**
 * @param zeilen   ub.zeilen
 * @param label    { wort(t) } — la traduction de l'écran
 * @param oeffnen  (schluessel, zeile) => void
 */
export function bestaetigungSuchQuellen({ zeilen, label = {}, oeffnen } = {}) {
  const L = { wort: (t) => s(t), ...label };
  return [{
    id: "unbestaetigt", titel: "Wer hat nicht bestätigt",
    lesen: () => liste(zeilen).filter((z) => z && s(z.name)),
    felder: (z) => [z.name, ...baustellenVon(z), ...stand(z).map(L.wort), z.ueberfaellig ? L.wort("überfällig") : ""],
    zeile: (z) => ({ titel: s(z.name), art: stand(z).map(L.wort).join(" · "), bezug: baustellenVon(z).slice(0, 3).join(" · ") }),
    schluessel: ubSchluessel,
    oeffnen: (z) => { if (oeffnen) oeffnen(ubSchluessel(z), z); },
  }];
}
