// P098-3 (parcours 098, Administrator · Lohnabrechnungen), 11.11.2026 — la liste « Abgelegte Abrechnungen »
// se groupait et se FILTRAIT par l'identifiant du Mitarbeiter (`l.maId || l.name`) : l'en-tête montrait
// « bertil-bornemann » et la recherche par nom complet (« Bertil Bornemann ») cachait sa fiche de paie.
// Ici : la clé du groupe reste l'identifiant ; le TITRE et le FILTRE lisent le nom de la fiche Stammdaten
// (repli : le nom porté par la fiche de paie, puis la clé). Fonction pure : App.jsx l'appelle (l. ~13926).

const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();

/**
 * @param {Array<{id, maId?, name?, monat?}>} lohn  fiches de paie déposées
 * @param {Array<{id, name?}>} mitarbeiter          Stammdaten
 * @param {string} suche                            texte de recherche (vide = tout)
 * @returns {Array<{key: string, titel: string, liste: Array}>} groupes triés par titre, fiches du plus récent mois au plus ancien
 */
export function lohnabrechnungenGruppen(lohn, mitarbeiter, suche = "") {
  const namen = new Map((Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.id != null).map((m) => [String(m.id), m.name]));
  const gruppen = new Map();
  for (const l of Array.isArray(lohn) ? lohn : []) {
    if (!l) continue;
    const key = String(l.maId || l.name || "");
    if (!gruppen.has(key)) gruppen.set(key, { key, titel: "", liste: [] });
    const g = gruppen.get(key);
    g.liste.push(l);
    if (!g.titel) g.titel = String(namen.get(String(l.maId)) || l.name || "").trim();
  }
  const q = norm(suche);
  return [...gruppen.values()]
    .map((g) => ({ ...g, titel: g.titel || g.key, liste: [...g.liste].sort((a, b) => String(b.monat || "").localeCompare(String(a.monat || ""))) }))
    .filter((g) => !q || norm(g.titel).includes(q))
    .sort((a, b) => a.titel.localeCompare(b.titel, "de"));
}
