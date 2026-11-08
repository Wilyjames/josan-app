// ============================================================
//  08.11.2026 · LAUF 4 · B2 — FRAGMENT DE SEED des sous-écrans Team MA, aux
//  données des vues de référence (team.html#ma @ 78c2eecb84, celles que montrent
//  palette/ecrans/team.png et dk-team.png) : le groupe « Unterweisung
//  Gleisbereich », sa fiche Info, le Sakra-Kanal, le Schwarzes Brett.
//  Fichier passif : aucun appel, aucune écriture ; demoData.js n'est pas touché.
//  Forme : la réponse de team_gruppe_lesen (chat/gruppen.js). Pseudonymes MA-n.
// ============================================================
export {
  DEMO_GRUPPE_UNTERWEISUNG as SEED_GRUPPE_ANZEIGE,
  DEMO_SAKRA_KANAL as SEED_SAKRA_KANAL,
  DEMO_BRETT as SEED_BRETT,
  DEMO_SCHULUNGEN as SEED_SCHULUNGEN,
} from "../maTabbarB2/demoDaten.js";

/** Le groupe g-unt dans la forme de team_gruppe_lesen (vu par MA-13). */
export const SEED_GRUPPE_LESEN = Object.freeze({
  id: "g-unt", name: "Unterweisung Gleisbereich", typ: "unterweisung", bild: null, verwalter: false,
  mitglieder: Object.freeze([
    { id: "ma-13", name: "MA-13", verwalter: false, ich: true },
    { id: "dispo", name: "Disposition", verwalter: true, ich: false },
    { id: "ma-4", name: "MA-4", verwalter: false, ich: false },
    { id: "ma-14", name: "MA-14", verwalter: false, ich: false },
    { id: "ma-15", name: "MA-15", verwalter: false, ich: false },
    { id: "ma-17", name: "MA-17", verwalter: false, ich: false },
  ]),
  nachrichten: Object.freeze([
    { id: "x44", am: "2026-11-07T16:05:00.000Z", mein: false, wer: "Disposition",
      text: "Unterweisung: Arbeiten im Gleisbereich — Neue Regeln für Sperrpausen und Posten ab 09.11.",
      zurueckgezogen: false, bestaetigung: true, bestaetigt: false, bestaetigt_zahl: 0, bestaetigt_von: null },
  ]),
});
