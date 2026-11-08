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
    { id: "x44", am: "2026-11-07T15:05:00.000Z", mein: false, wer: "Disposition",
      text: "Unterweisung: Arbeiten im Gleisbereich — Neue Regeln für Sperrpausen und Posten ab 09.11.",
      zurueckgezogen: false, bestaetigung: true, bestaetigt: false, bestaetigt_zahl: 0, bestaetigt_von: null },
  ]),
});

/** Le Sakra-Kanal dans la forme du magasin state:sakrakanal (kanalRepository.list), vu par MA-13. */
export const SEED_SAKRA_STORE = Object.freeze({
  messages: Object.freeze([
    { id: "x35", text: "Leistungsnachweise bitte spätestens am Folgetag bis 12 Uhr hochladen. Unterschrift vom Bauleiter nicht vergessen.",
      vonName: "MA-21", vonRolle: "lnb", vonId: "ma-21", ts: "2026-11-02T06:00:00.000Z", gepinnt: true, an: null, dateien: [],
      schichtRef: null, baustelleRef: null, typ: "nachricht", gelesenVon: [] },
    { id: "x36", text: "An die Sakras von BS-021: Für Di., 03.11. fehlt noch der LN.",
      vonName: "MA-21", vonRolle: "lnb", vonId: "ma-21", ts: "2026-11-08T07:05:00.000Z", gepinnt: false, an: null, dateien: [],
      schichtRef: null, baustelleRef: { baustelle: "BS-021 Hafenblock" }, typ: "bericht", gelesenVon: [] },
    { id: "x37", text: "BS-033 ist hochgeladen.",
      vonName: "MA-20", vonRolle: "sakra", vonId: "ma-20", ts: "2026-11-08T07:20:00.000Z", gepinnt: false, an: null, dateien: [],
      schichtRef: null, baustelleRef: null, typ: "nachricht", gelesenVon: [] },
  ]),
});
export const SEED_SAKRA_LESER = Object.freeze({ michId: "ma-13", michName: "MA-13", baustelle: "BS-014" });

/** Le Schwarzes Brett dans la forme de useAnschlaege (liste de baueAnschlag), vu par MA-13, rien encore signé. */
export const SEED_BRETT_LISTE = Object.freeze([
  { id: "x47", titel: "Weihnachtsfeier am Fr., 18.12.", text: "Ab 17 Uhr im Lager. Anmeldung bis 04.12. bei der Verwaltung.",
    dateiName: null, dateiId: null, zielgruppe: "alle", gueltigBis: null, von: "MA-11", vonRolle: "verwaltung", ts: "2026-11-03T08:00:00.000Z" },
  { id: "x48", titel: "Aushang: Sicherheitsunterweisung", text: "Arbeiten im Gleisbereich · gültig ab 09.11.",
    dateiName: null, dateiId: null, zielgruppe: "alle", gueltigBis: "2026-11-30", von: "MA-1", vonRolle: "chefin", ts: "2026-11-08T06:30:00.000Z" },
]);
