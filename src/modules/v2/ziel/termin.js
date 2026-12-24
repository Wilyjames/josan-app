// ============================================================
//  V2 · ZIEL · termin.js (T-B, 16.12.2026) — NOUVEAU CHANTIER À DATE NÉGOCIABLE (concept 7.7, R40, R41).
//  Chaque départ autorisé est testé séparément avec l'équipe ENTIÈRE à la même date. Deux journées-personnes
//  dispersées (X lundi, Y mardi) restent une indication séparée : 0 Std. de service prêt.
//  Réutilise l'idée de q2/neueBaustellePaar.js:29 (teamFenster, hotfix:neue_baustelle_paar_1215) sans l'importer :
//  ce fichier tire supabase par backendFlag.js. Rien n'est écrit : le planning de production reste inchangé.
//  PUR : importe ../kern et ./suche.js.
// ============================================================
import { stundenText } from "../kern/index.js";
import { alleLoesungen, slotsVon, passt, serviceMinuten } from "./suche.js";

/**
 * @param o.starts        ["YYYY-MM-DD", …] départs à tester
 * @param o.engagementFuer (iso) → Engagement (le besoin posé à cette date)
 * @param o.ressourcen    Ressource[]
 * @param o.erlaubt       jours admis par le projet (absent = tous)
 */
export function terminSuche({ starts = [], engagementFuer, ressourcen = [], erlaubt = null, pruefer = null } = {}) {
  const tage = starts.map((iso) => {
    const e = engagementFuer(iso);
    const personenSlots = slotsVon(e).filter((s) => s.art === "person");
    //  JUMEAU-3 24.12 : les postes tenables UN PAR UN = couplage postes ↔ personnes (chemins augmentants). Hier : min(personnes
    //  admises, postes) — trois personnes de la même fonction donnaient « 3 von 3 » pour une équipe de trois fonctions.
    const kann = personenSlots.map((s) => ressourcen.filter((r) => passt(r, s, e, { pruefer }).ok).map((r) => r.id));
    const wer = new Map();
    const setzen = (i, gesehen) => { for (const id of kann[i]) { if (gesehen.has(id)) continue; gesehen.add(id); if (!wer.has(id) || setzen(wer.get(id), gesehen)) { wer.set(id, i); return true; } } return false; };
    const personentage = personenSlots.reduce((n, _, i) => n + (setzen(i, new Set()) ? 1 : 0), 0);
    if (erlaubt && !erlaubt.includes(iso)) return { datum: iso, gesperrt: true, moeglich: false, personentage, bereitMinuten: 0, text: `${iso}: vom Projekt nicht erlaubt.` };
    //  JUMEAU-3 24.12 : un poste sans personne → pas de recherche (60 postes pour 40 personnes : la recherche essayait tous les sous-ensembles)
    const ok = personentage === personenSlots.length && alleLoesungen([e], ressourcen, { pruefer, limit: 1 }).loesungen.length > 0;
    return { datum: iso, gesperrt: false, moeglich: ok, personentage, besetzbar: `${personentage} von ${personenSlots.length}`, bereitMinuten: ok ? serviceMinuten(e) : 0, gefragt: serviceMinuten(e),
      text: ok ? `${iso}: ganzes Team möglich, unter Vorbehalt der übrigen Prüfungen.` : `${iso}: ${personentage} von ${personenSlots.length} Posten einzeln besetzbar, kein ganzes Team.` };
  });
  const gefragt = tage.length ? serviceMinuten(engagementFuer(starts[0])) : 0;
  const moeglich = tage.filter((t) => t.moeglich).map((t) => t.datum);
  const personentage = tage.reduce((s, t) => s + t.personentage, 0);
  return Object.freeze({
    tage, moeglich, personentage,
    bereitMinuten: Math.max(0, ...tage.map((t) => t.bereitMinuten)),
    gefragtMinuten: gefragt,
    text: moeglich.length
      ? `Möglich ab: ${moeglich.join(", ")}. Bestätigte Stunden im Einsatzplan bleiben unverändert.`
      : `${personentage} Personentage theoretisch, kein ganzes Team am selben Tag: 0 Std. von ${stundenText(gefragt)} einsatzbereit.`,
    planUnveraendert: true,
    kopie: true,
  });
}
