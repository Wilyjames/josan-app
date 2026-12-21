// ============================================================
//  M8.planung · nuit 21.11.2026 · n°98 (voie 2, fondu dans le n°97) — LES TEXTES D'ERREUR DU CHEMIN DE LA RÉPONSE,
//  AUX POINTS D'APPEL DU TRAVAILLEUR (carte du plan, « Ganze Woche bestätigen », cloche).
//
//  Le travailleur lisait, par fehlerKlartext (règles communes au bureau) : un vouvoiement et une « neue Version »
//  qui n'existe pas, le mot interne « Kollision (mehrdeutig) » et la clé de ligne (semaine_nom), « Bitte erneut
//  speichern » sans bouton « speichern ». Règles de M6 : tutoiement, aucune clé technique, UNE consigne utile.
//  fehlerKlartext.js reste INCHANGÉ (témoin) : aucune phrase du bureau ne bouge. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
const FILE = { liste: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }));
import { antwortFehlerMeldung, wocheFehlerMeldung } from "../../modules/bestaetigung/kollisionGehalten.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const WEEK = { tag: "07.12-13.12.26" };
const E = { block: 0, tag: 3, pi: 1, name: "Erika Muster" };
const mit = (text, mehr = {}) => Object.assign(new Error(text), mehr);
// [l'erreur de la porte, la phrase lue AVANT (err.message passé par fehlerKlartext), la phrase APRÈS]
const FAELLE = [
  [mit("Kollision (veraltet): state:conf2", { kollision: true }),
    "Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version.",
    "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen."],
  [mit("Kollision: state:conf2", { kollision: true }),
    "Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version.",
    "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen."],
  [mit("Kollision (mehrdeutig): state:conf2 — Eintrag 07.12-13.12.26_erika muster wurde gerade von jemand anderem geändert, nichts wurde überschrieben", { kollision: true }),
    "Kollision (mehrdeutig): „Bestätigungen“ — Eintrag 07.12-13.12.26_erika muster wurde gerade von jemand anderem geändert, nichts wurde überschrieben",
    "Deine Antwort wurde nicht übernommen, weil dein Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen."],
  // le texte RÉEL du serveur (mesuré au monde PGlite, kollision-gehalten-pglite.test.js) :
  [mit("Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag 07.12-13.12.26_bernd baum wird nicht verändert)", { status: 403 }),
    "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag 07.12-13.12.26_bernd baum wird nicht verändert)",   // la règle commune ne retire ni la clé ni la clé de ligne
    "Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen."],
  [mit("Nicht gespeichert: state:conf2 — der Server hat die Änderung nicht übernommen. Bitte erneut speichern.", { nichtUebernommen: true }),
    "Nicht gespeichert: „Bestätigungen“ — der Server hat die Änderung nicht übernommen. Bitte erneut speichern.",
    "Deine Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten."],
];
const UNVERAENDERT = [
  "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.",
  "Die Einsatzleitung hat diese Schicht inzwischen eingetragen — bitte neu ansehen",
  "Nur die eigene Schicht: Anna kann nicht für Bernd antworten — stellvertretend antwortet die Einsatzplanung",
  "Failed to fetch", "JWT expired", "Speicher voll: state:conf2",
];

describe("n°98 · les textes d'erreur de la réponse, au travailleur (carte, semaine, cloche)", () => {
  it("TÉMOIN — fehlerKlartext est INCHANGÉ : les phrases d'AVANT sont toujours celles que rend la règle commune (le bureau ne bouge pas)", () => {
    for (const [err, vorher] of FAELLE) expect([err.message, fehlerKlartext(err.message)]).toEqual([err.message, vorher]);
  });
  it.each(FAELLE.map(([err, , nachher]) => [err.message, err, nachher]))("carte du plan et cloche — « %s » → la phrase au travailleur, en toast d'erreur", (_m, err, nachher) => {
    FILE.liste = []; FILE.eintrag = null;
    expect(antwortFehlerMeldung(err, WEEK, E, "abgelehnt")).toEqual([nachher, "err"]);
    expect(fehlerKlartext(nachher)).toBe(nachher);                                // le toast (toastText → fehlerKlartext) la laisse telle quelle
    expect(nachher).not.toMatch(/state:|Kollision|\d\d\.\d\d-\d\d\.\d\d\.\d\d_|\bSie\b|speichern/);   // ni clé, ni mot interne, ni clé de ligne, ni vouvoiement, ni « speichern »
  });
  it("« Ganze Woche bestätigen » — les mêmes phrases", () => {
    for (const [err, , nachher] of FAELLE) expect(wocheFehlerMeldung(err)).toEqual([nachher, "err"]);
  });
  // J2 · 13.12 (Z1 d) : la dernière branche d'antwortFehlerText passe par fehlerKlartext — exactement la phrase que le
  // toast montrait déjà (toastText → fehlerKlartext, idempotent) ; l'allemand inconnu reste mot pour mot.
  it("TÉMOINS — toute autre erreur : [fehlerKlartext(err.message), \"err\"] (la phrase que le toast montrait déjà)", () => {
    for (const t of UNVERAENDERT) { const e = mit(t);
      expect(antwortFehlerMeldung(e, WEEK, E, "abgelehnt")).toEqual([fehlerKlartext(t), "err"]);
      expect(wocheFehlerMeldung(e)).toEqual([fehlerKlartext(t), "err"]);
      expect(fehlerKlartext(fehlerKlartext(t))).toBe(fehlerKlartext(t)); }
    for (const t of UNVERAENDERT.slice(0, 3)) expect(antwortFehlerMeldung(mit(t), WEEK, E, "abgelehnt")).toEqual([t, "err"]);
    expect(wocheFehlerMeldung(mit("Failed to fetch"))[0]).not.toMatch(/fetch|Failed/);
  });
});
