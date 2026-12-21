// ============================================================
//  M3 · 22.11.2026 · n°256 — LES TEXTES DE LA PORTE DE LA RÉPONSE, AU TRAVAILLEUR, EN « SIE ».
//
//  kollisionGehalten.js (antwortFehlerText et ses 4 constantes) tutoyait le travailleur (« Deine Antwort »,
//  « dein Eintrag », « zu dir »). Règle du propriétaire : vouvoiement. Sous la clé
//  read_from["bestaetigung:gehalten_sie_1122"] = "an" : les textes en « Sie ». AUS (défaut, carte illisible,
//  toute autre valeur) : les textes d'avant, au caractère près. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import * as K from "../../modules/bestaetigung/kollisionGehalten.js";
import { antwortFehlerText, antwortFehlerMeldung, wocheFehlerMeldung } from "../../modules/bestaetigung/kollisionGehalten.js";

const CLE = "bestaetigung:gehalten_sie_1122";
const mit = (text, mehr = {}) => Object.assign(new Error(text), mehr);
const ERR = {
  veraltet: mit("Kollision (veraltet): state:conf2", { kollision: true }),
  kollision: mit("Kollision: state:conf2", { kollision: true }),
  mehrdeutig: mit("Kollision (mehrdeutig): state:conf2 — Eintrag 07.12-13.12.26_erika muster wurde gerade von jemand anderem geändert, nichts wurde überschrieben", { kollision: true }),
  fremd: mit("Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag 07.12-13.12.26_bernd baum wird nicht verändert)", { status: 403 }),
  nicht: mit("Nicht gespeichert: state:conf2 — der Server hat die Änderung nicht übernommen. Bitte erneut speichern.", { nichtUebernommen: true }),
};
const ALT = {
  veraltet: "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.",
  kollision: "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.",
  mehrdeutig: "Deine Antwort wurde nicht übernommen, weil dein Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen.",
  fremd: "Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen.",
  nicht: "Deine Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten.",
};
const NEU = {
  veraltet: "Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.",
  kollision: "Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.",
  mehrdeutig: "Ihre Antwort wurde nicht übernommen, weil Ihr Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen.",
  fremd: "Keine Berechtigung — diese Schicht gehört nicht zu Ihnen. Bitte die Einsatzplanung fragen.",
  nicht: "Ihre Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten.",
};
const DUZEN = /(^|[^\p{L}])(du|dein\p{L}*|dir|dich)(?![\p{L}])/iu;
// Toute autre erreur : le texte que la PROD rend pour elle, au caractère près. Mise à jour 21.12.2026 (C3, n°138) :
// depuis J2 (13.12, commit 95d78525a8, kollisionGehalten.js:71 `return tt(fehlerKlartext(err))`), la prod 46d67593ac
// traduit « Failed to fetch » et « Speicher voll: state:conf2 » ; les valeurs attendues sont celles rendues par 46d67593ac.
const UNVERAENDERT = [
  ["Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.", "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung."],
  ["Failed to fetch", "Keine Verbindung zum Server — bitte Internet prüfen und erneut versuchen."],
  ["Speicher voll: state:conf2", "Speicher voll: „Bestätigungen“"],
];

afterEach(() => schalterLeserSetzen(null));

describe("n°256 — clé AN : antwortFehlerText vouvoie", () => {
  for (const [fall, err] of Object.entries(ERR)) {
    it(`AN · ${fall} : texte en « Sie », sans du/dein/dir/dich`, () => {
      schalterLeserSetzen(() => ({ [CLE]: "an" }));
      const t = antwortFehlerText(err);
      expect(t).not.toMatch(DUZEN);
      expect(t).toBe(NEU[fall]);
      expect(antwortFehlerMeldung(err, null, null, "bestaetigt")).toEqual([NEU[fall], "err"]);
      expect(wocheFehlerMeldung(err)).toEqual([NEU[fall], "err"]);
    });
  }
  it("AN : toute autre erreur garde son texte", () => {
    schalterLeserSetzen(() => ({ [CLE]: "an" }));
    for (const [m, prod] of UNVERAENDERT) expect(antwortFehlerText(new Error(m))).toBe(prod);
  });
});

describe("n°256 — clé AUS : les textes d'avant, au caractère près", () => {
  const KARTEN = {
    "sans lecteur": null,
    "carte vide": () => ({}),
    "valeur « AN »": () => ({ [CLE]: "AN" }),
    "valeur true": () => ({ [CLE]: true }),
    "valeur « ein »": () => ({ [CLE]: "ein" }),
    "lecteur qui lève": () => { throw new Error("kaputt"); },
  };
  for (const [nom, leser] of Object.entries(KARTEN)) {
    it(`AUS (${nom}) : identiques à l'existant`, () => {
      schalterLeserSetzen(leser);
      for (const [fall, err] of Object.entries(ERR)) expect(antwortFehlerText(err)).toBe(ALT[fall]);
      for (const [m, prod] of UNVERAENDERT) expect(antwortFehlerText(new Error(m))).toBe(prod);
    });
  }
  it("les 4 constantes exportées restent les textes d'avant", () => {
    expect(K.ANTWORT_PLAN_GEAENDERT).toBe(ALT.veraltet);
    expect(K.ANTWORT_EINTRAG_GEAENDERT).toBe(ALT.mehrdeutig);
    expect(K.ANTWORT_FREMDE_SCHICHT).toBe(ALT.fremd);
    expect(K.ANTWORT_NICHT_GESPEICHERT).toBe(ALT.nicht);
  });
  it("la clé est exportée sous son nom", () => {
    expect(K.GEHALTEN_SIE_SCHALTER).toBe(CLE);
  });
});
