// ============================================================
//  BA-05 · VT2609 AB2-0 (AUDIT-1111 Flotte §5b) — « MES SIGNALEMENTS » FUHRPARK.
//
//  Le Mitarbeiter déclare une panne (`panneMelden`) ou demande un véhicule
//  (`fahrzeugAnfrageStellen`) puis ne relit ni l'une ni l'autre : aucun écran
//  ne les lui rend. Le SERVEUR les lui donne déjà — la part « ma » de
//  `state:fuhrpark` (app_state_eigen_spec, 20261027040100) ne lui sert que SES
//  `ereignisse` (`meldungMaId`) et SES `fahrzeugAnfragen` (`maId`), prouvé par
//  `__tests__/ba05-meine-meldungen-pglite.test.js`. Il manquait la lecture.
//
//  Lecture seule, sans écriture. Le filtre est AUSSI posé ici : pour un profil
//  Dispo (qui lit tout), la liste reste « les siennes ». L'affichage est dans
//  App.jsx (MaFahrzeugPanel, A.u-app3) : `meineMeldungenLesen(fuhrparkRepository,
//  { maId, maName })`.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";

// Les quatre pas du cycle (FuhrparkBereich : gemeldet → geschaetzt → an_leitung → erledigt), dits au MA.
const PANNE_STATUS_WORT = Object.freeze({ gemeldet: "gemeldet", geschaetzt: "Kosten geschätzt",
  an_leitung: "bei der Leitung", erledigt: "erledigt" });

const SCHADEN_ART_WORT_MA = Object.freeze({ panne: "Panne", schaden: "Schaden", unfall: "Unfall" });   // = schadenMelden.js#SCHADEN_ART_WORT
const meins = (id, name, { maId, maName }) => (maId ? id === maId : (!!clean(maName) && gleicherName(name, maName)));

/** { pannen, anfragen } du Mitarbeiter, le plus récent d'abord. */
export function meineMeldungen({ ereignisse = [], fahrzeugAnfragen = [], fahrzeuge = [] } = {}, { maId = null, maName = "" } = {}) {
  if (!maId && !clean(maName)) return { pannen: [], anfragen: [] };
  const kz = new Map((fahrzeuge || []).filter(Boolean).map((f) => [f.id, f.kennzeichen || f.name || ""]));
  const zeit = (x) => String(x.createdAt || x.datum || "");
  const pannen = (ereignisse || [])
    .filter((e) => e && e.typ === "panne" && meins(e.meldungMaId, e.meldungVon, { maId, maName }))
    .map((e) => ({ id: e.id, datum: e.datum || null, createdAt: e.createdAt || null, kennzeichen: kz.get(e.fahrzeugId) || "",
      beschreibung: clean(e.beschreibung), status: PANNE_STATUS_WORT[e.panneStatus] || clean(e.panneStatus) || "gemeldet",
      art: SCHADEN_ART_WORT_MA[e.schadenArt] || "Panne" }))   // AUDIT 08.12 (C1) : Schaden / Unfall ne se disent plus « Panne » (affiché sous fuhrpark:audit_fix_1208)
    .sort((a, b) => zeit(b).localeCompare(zeit(a)));
  const anfragen = (fahrzeugAnfragen || [])
    .filter((a) => a && meins(a.maId, a.maName, { maId, maName }))
    .map((a) => ({ id: a.id, createdAt: a.createdAt || null, grund: clean(a.grund),
      kennzeichen: a.kennzeichen || kz.get(a.fahrzeugId) || "", status: a.status === "erledigt" ? "erledigt" : "offen",
      antwort: clean(a.antwort) || null, erledigtAm: a.erledigtAm || null, entscheidung: a.entscheidung || null }))   // AUDIT 08.12 (G16)
    .sort((a, b) => zeit(b).localeCompare(zeit(a)));
  return { pannen, anfragen };
}

/** La lecture par la porte du dépôt (`uebersicht`), puis le filtre. */
export async function meineMeldungenLesen(repo, wer) {
  const u = await repo.uebersicht();
  return meineMeldungen(u || {}, wer || {});
}
