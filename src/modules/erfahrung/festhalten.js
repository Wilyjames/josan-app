// ============================================================
//  mod-erfahrung (11.11.2026) — « LEHRE FESTHALTEN » : LA PARTIE PURE.
//
//  À part pour la raison de `anker.js` : un fichier de composant n'exporte que
//  des composants, et un banc doit pouvoir jouer ces deux règles sans DOM.
//
//  ① LA SOURCE COCHÉE EST UNE SOURCE, PAS UN RANG. Le formulaire tenait ses
//     cases par INDEX. Or la liste des expériences citables est triée « la
//     plus récente d'abord » et se relit (toutes les 30 s au retour sur
//     l'onglet, à chaque écriture d'une leçon, au clic « Archiv laden ») :
//     une ligne neuve du Verlauf décale tout d'un rang. La case décochée
//     passait alors à la voisine — la leçon citait une source que l'humain
//     avait écartée et perdait une qu'il avait gardée —, et la ligne neuve
//     du bas restait décochée sans que personne l'ait décochée.
//     Ici : on retient ce qui est ÉCARTÉ, par l'identité de la source.
//
//  ② « FESTGEHALTEN » NE SE DIT QUE D'UNE LEÇON ÉCRITE. La porte
//     (`lehreSchreiben`) rend `{ neu: false }` quand la même leçon existe
//     déjà — même domaine, même portée, même texte — et n'écrit rien. La
//     carte disait quand même « Lehre festgehalten » et vidait le champ ; si
//     la leçon existante était CLOSE, rien n'apparaissait nulle part.
// ============================================================

/** L'identité d'une expérience citable. Deux listes relues à trente secondes
 *  d'écart rendent la même clé pour la même ligne, quel que soit son rang. */
export function quelleSchluessel(q, i = 0) {
  if (q && q.verlaufId) return "v:" + q.verlaufId;
  if (q && q.dokumentId) return "d:" + q.dokumentId + "@" + (q.version == null ? "" : q.version);
  return "q:" + i;
}

/** Les sources retenues : toutes, sauf celles que l'humain a écartées. */
export function quellenAuswahl(kandidaten, abgewaehlt) {
  const weg = abgewaehlt && typeof abgewaehlt === "object" ? abgewaehlt : {};
  return (Array.isArray(kandidaten) ? kandidaten : []).filter((q, i) => q && !weg[quelleSchluessel(q, i)]);
}

/** La `quelle` d'une leçon, telle que la porte l'attend. */
export function quelleAusAuswahl(kandidaten, abgewaehlt) {
  const auswahl = quellenAuswahl(kandidaten, abgewaehlt);
  return {
    verlaufIds: auswahl.map((q) => q.verlaufId).filter(Boolean),
    dokumente: auswahl.filter((q) => !q.verlaufId && q.dokumentId).map((q) => ({ id: q.dokumentId, version: q.version })),
  };
}

export const SCHON_DA_TEXT = "Diese Lehre gibt es schon — nichts Neues festgehalten.";
export const SCHON_DA_GESCHLOSSEN_TEXT = "Diese Lehre gibt es schon, sie ist geschlossen — unter „Geschlossene Lehren“ mit Grund wieder öffnen.";

/**
 *  Ce que la carte DIT de la réponse de `lehreSchreiben`.
 *  @returns {{ antwort, ok }} `antwort` va au formulaire (un `refus` y garde la
 *           saisie et s'affiche), `ok` est le mot du toast (ou `null`).
 */
export function festhaltenAntwort(r) {
  if (!r || r.refus || r.neu !== false) return { antwort: r, ok: "Lehre festgehalten" };
  if (r.lehre && r.lehre.stand === "geschlossen") {
    return { antwort: { ...r, refus: { code: "schon_da_geschlossen", text: SCHON_DA_GESCHLOSSEN_TEXT } }, ok: null };
  }
  return { antwort: r, ok: SCHON_DA_TEXT };
}

/** FAUTE-A2-partiels-31 (audit 13.11) : ce qui manque encore pour « Lehre festhalten », ou null. Le formulaire
 *  le dit déjà en toutes lettres ; le bouton reste éteint et donne la raison, au lieu de laisser la porte
 *  refuser après coup (lehren.js lehrePruefen : ohne_geltung, ohne_quelle). */
export function festhaltenFehlt({ dims = [], geltung = {}, kontext = {}, kandidaten = [], abgewaehlt = {} } = {}) {
  if (!(dims || []).some((f) => geltung && geltung[f] && kontext && kontext[f])) return "Geltungsbereich fehlt — mindestens einen Bereich wählen.";
  const q = quelleAusAuswahl(kandidaten || [], abgewaehlt || {});
  if (!q.verlaufIds.length && !q.dokumente.length) return "Quelle fehlt — ohne Quelle wird keine Lehre festgehalten.";
  return null;
}
