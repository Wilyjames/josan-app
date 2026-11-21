// ============================================================
//  04.09.2026 · CONSTRUCTEUR R6 — LES QUATRE DÉCISIONS DU COVOITURAGE
//  QUI N'AVAIENT PAS DE RETOUR.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — l'audit ENTSCHEIDUNGEN-OHNE-RUECKWEG
//  du 04.09.2026, §6.1 (Fahrgemeinschaft), quatre lignes verbatim :
//
//   ① « Vorschlag accepté — le Vorschlag source est détruit | IRRÉVERSIBLE
//       — statusSetzen (:465) n'admet pas "Vorschlag" | bestaetigungAufheben
//       (id, grund, akteur) — quelleVorschlagId est déjà conservé (:406) »
//   ② « Vorschlag refusé | AUCUN écran — filtrée hors écran
//       (FgVorschlaege.jsx:158) alors que :26 lui réserve une puce rouge
//       (UI MORTE) | RÉVISABLE SANS ÉCRAN | retirer le filtre +
//       ↩ Ablehnung aufheben (mit Grund) »
//   ③ « Fahrer d'une FG confirmée | FgVorschlaege.jsx:304 ne transmet jamais
//       `fahrer` ; :248 l'affiche en lecture seule | RÉVISABLE SANS ÉCRAN |
//       fahrerWechseln(id, {fahrerId, fahrerName}, grund, akteur) »
//   ④ « Problem "geklärt" | IRRÉVERSIBLE — l'écran promet pourtant
//       "Jeder Fall bleibt offen, bis ein Mensch entscheidet" (:38) |
//       wiederOeffnen(id, grund, akteur) »
//
//  UNE CINQUIÈME CHOSE EST MESURÉE ICI, celle que l'audit n'a pas nommée
//  et que la construction a trouvée : `_fahrgemeinschaften.aendern` (l.442)
//  — contrairement à `anlegen` et `aendern` des Fahrten (l.51, l.101) — n'a
//  JAMAIS appelé `fuehrerscheinPruefen`. Wortlaut 170 / décision Q16 du
//  26.08 : personne ne conduit sans permis au dossier. La porte du permis
//  est donc posée sur `fahrerWechseln`, et ce banc la joue.
//
//  ATTENDUS : la règle posée par Proprietaire le 04.09.2026 — motif Pflicht,
//  Verlauf avant/après, cloche aux intéressés, verrou du mois clos — et les
//  règles 9/10 que le module s'est données (« personne dans deux
//  Fahrgemeinschaften CONFIRMÉES le même jour », repository.js `pruefeKollision`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fahrgemeinschaftenRepository, fgProblemRepository,
  FG_PROBLEM_EMPFAENGER, _fgGlockenRuhe } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import FgProbleme from "../components/FgProbleme.jsx";

const AKTEUR = "P-R6-FG";
const TAG = "2026-09-07";
const MONAT = "2026-09";
const GUELTIG = { nummer: "B-1", klasse: "B", gueltigBis: "2030-01-01" };
const ABGELAUFEN = { nummer: "B-9", klasse: "B", gueltigBis: "2026-01-01" };
const SCHEINE = { "ma-anna": GUELTIG, "ma-boris": ABGELAUFEN, "ma-carl": GUELTIG };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Einsatzleitung" });
});

const ROH = (extra = {}) => ({
  datum: TAG, baustelle: "Worms Hbf", treffpunkt: "Netto-Parkplatz", abfahrtZeit: "05:30",
  fahrer: { maId: "ma-anna", name: "Anna" },
  mitfahrer: [{ maId: "ma-dana", name: "Dana" }],
  plaetze: 4, kmErsparnis: 42, ...extra });

async function bestaetigt(extra) {
  return fahrgemeinschaftenRepository.bestaetigen(ROH(extra), AKTEUR);
}

const cloches = async (typ) => {
  const out = [];
  for (const drole of FG_PROBLEM_EMPFAENGER)
    out.push(...(await notificationsRepository.list({ art: "dispo", drole }))
      .filter((n) => n && n.typ === typ));
  return out;
};

describe("R6 · ① la BESTÄTIGUNG se reprend — l'équipage redevient libre", () => {
  it("sans motif : refus. Avec motif : « Änderung erforderlich », Verlauf avant/après", async () => {
    const fg = await bestaetigt();
    await expect(fahrgemeinschaftenRepository.bestaetigungAufheben(fg.id, "", AKTEUR))
      .rejects.toThrow(/Grund/i);
    const neu = await fahrgemeinschaftenRepository.bestaetigungAufheben(fg.id,
      "falscher Tag — die Schicht ist am 08.", AKTEUR);
    expect(neu.status, "le statut orphelin trouve enfin son émetteur").toBe("Änderung erforderlich");
    const e = (await verlaufListe("fahrgemeinschaft"))
      .find((x) => x.aktion === "bestaetigung_aufgehoben");
    expect(e, "la ligne existe").toBeTruthy();
    expect(e.vorher).toMatch(/Bestätigt/);
    expect(e.nachher).toBe("Änderung erforderlich");
    expect(e.grund).toMatch(/falscher Tag/);
  });

  it("LA CONSÉQUENCE RÉELLE : Anna redevient plaçable le même jour (règles 9/10)", async () => {
    const fg = await bestaetigt();
    // tant que la FG est confirmée, la règle 9/10 la bloque ailleurs
    await expect(bestaetigt({ baustelle: "Speyer Nord" }))
      .rejects.toThrow(/bestätigten Fahrgemeinschaft/i);
    await fahrgemeinschaftenRepository.bestaetigungAufheben(fg.id, "Umplanung", AKTEUR);
    const zweite = await bestaetigt({ baustelle: "Speyer Nord" });
    expect(zweite.status, "l'équipage est libre — la seconde passe").toBe("Bestätigt");
  });

  it("une FG qui n'est pas confirmée ne se « déconfirme » pas", async () => {
    const fg = await bestaetigt();
    await fahrgemeinschaftenRepository.bestaetigungAufheben(fg.id, "Irrtum", AKTEUR);
    await expect(fahrgemeinschaftenRepository.bestaetigungAufheben(fg.id, "nochmal", AKTEUR))
      .rejects.toThrow(/Änderung erforderlich/);
  });

  it("LE MOIS CLOS REFUSE — l'économie d'un mois payé ne se rejuge pas en silence", async () => {
    const fg = await bestaetigt();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: AKTEUR, rolle: "master" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    await expect(fahrgemeinschaftenRepository.bestaetigungAufheben(fg.id, "Irrtum", AKTEUR))
      .rejects.toThrow(/geschlossen/i);
    const nach = (await fahrgemeinschaftenRepository.liste()).find((x) => x.id === fg.id);
    expect(nach.status, "le mois clos a tenu").toBe("Bestätigt");
  });
});

describe("R6 · ② l'ABLEHNUNG se lève — la ligne revient de l'UI morte", () => {
  it("le refus revient à « Bestätigt », son motif est effacé, le Verlauf le garde", async () => {
    const ab = await fahrgemeinschaftenRepository.ablehnen(ROH(), "zu wenig Plätze", AKTEUR);
    expect(ab.status).toBe("Abgelehnt");
    await expect(fahrgemeinschaftenRepository.ablehnungAufheben(ab.id, "", AKTEUR))
      .rejects.toThrow(/Grund/i);
    const neu = await fahrgemeinschaftenRepository.ablehnungAufheben(ab.id,
      "der zweite Wagen ist doch frei", AKTEUR);
    expect(neu.status).toBe("Bestätigt");
    expect(neu.ablehnGrund, "le motif du refus ne reste pas collé à une FG active").toBeFalsy();
    const e = (await verlaufListe("fahrgemeinschaft"))
      .find((x) => x.aktion === "ablehnung_aufgehoben");
    expect(e.vorher, "l'ancien motif reste lisible dans l'histoire").toMatch(/zu wenig Plätze/);
    expect(e.nachher).toBe("Bestätigt");
  });

  it("le retour REJOUE les règles 9/10 — le monde a pu changer depuis le refus", async () => {
    const ab = await fahrgemeinschaftenRepository.ablehnen(ROH(), "zu wenig Plätze", AKTEUR);
    await bestaetigt({ baustelle: "Speyer Nord" }); // Anna roule ailleurs entre-temps
    await expect(fahrgemeinschaftenRepository.ablehnungAufheben(ab.id, "doch nötig", AKTEUR))
      .rejects.toThrow(/bestätigten Fahrgemeinschaft/i);
  });
});

describe("R6 · ③ le FAHRER d'un équipage confirmé — et la porte du permis", () => {
  it("le permis PÉRIMÉ est refusé : la garde que `aendern` n'a jamais eue", async () => {
    const fg = await bestaetigt();
    await expect(fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-boris", fahrerName: "Boris", fuehrerscheine: SCHEINE },
      "Anna ist krank", AKTEUR)).rejects.toThrow(/abgelaufen/i);
    const nach = (await fahrgemeinschaftenRepository.liste()).find((x) => x.id === fg.id);
    expect(nach.fahrer.name, "l'ancien conducteur est resté").toBe("Anna");
  });

  it("le permis VALIDE passe — motif Pflicht, Verlauf ancien → nouveau", async () => {
    const fg = await bestaetigt();
    await expect(fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-carl", fahrerName: "Carl", fuehrerscheine: SCHEINE }, "", AKTEUR))
      .rejects.toThrow(/Grund/i);
    const neu = await fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-carl", fahrerName: "Carl", fuehrerscheine: SCHEINE },
      "Anna ist krank", AKTEUR);
    expect(neu.fahrer.name).toBe("Carl");
    expect(neu.fahrer.maId).toBe("ma-carl");
    const e = (await verlaufListe("fahrgemeinschaft"))
      .find((x) => x.aktion === "fahrer_gewechselt");
    expect(e.vorher).toBe("Anna");
    expect(e.nachher).toBe("Carl");
    expect(e.grund).toMatch(/krank/);
  });

  it("LA CLOCHE part au nouveau conducteur — il apprend qu'il roule", async () => {
    const fg = await bestaetigt();
    await fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-carl", fahrerName: "Carl", fuehrerscheine: SCHEINE },
      "Anna ist krank", AKTEUR);
    const seine = await notificationsRepository.list({ art: "ma", maId: "ma-carl" });
    expect(seine.length, "le nouveau conducteur est prévenu").toBeGreaterThan(0);
  });
});

describe("R6 · ④ un PROBLEM clarifié se rouvre — l'écran tient sa promesse", () => {
  it("motif Pflicht, retour à `offen`, Verlauf avant/après, cloche aux deux profils", async () => {
    const p = await fgProblemRepository.melden(
      { typ: "sonstiges", text: "Treffpunkt unklar" }, AKTEUR);
    await fgProblemRepository.geklaert(p.id, AKTEUR, "mit dem Fahrer geklärt"); await _fgGlockenRuhe();
    await expect(fgProblemRepository.wiederOeffnen(p.id, "", AKTEUR)).rejects.toThrow(/Grund/i);
    _resetDemo(); // on ne compte que les cloches du retour
    const neu = await fgProblemRepository.wiederOeffnen(p.id,
      "der Fahrer sagt, es war nie geklärt", AKTEUR); await _fgGlockenRuhe();
    expect(neu.status).toBe("offen");
    const e = (await verlaufListe("fahrgemeinschaft"))
      .find((x) => x.aktion === "problem_wieder_geoeffnet");
    expect(e.vorher).toBe("geklaert");
    expect(e.nachher).toBe("offen");
    expect((await cloches("fahrgemeinschaft_sonstiges")).length,
      "les deux profils qui en répondent l'apprennent").toBeGreaterThan(0);
  });

  it("rouvrir un cas DÉJÀ ouvert ne fabrique pas de trace", async () => {
    const p = await fgProblemRepository.melden(
      { typ: "sonstiges", text: "Treffpunkt unklar" }, AKTEUR);
    const avant = (await verlaufListe("fahrgemeinschaft")).length;
    await fgProblemRepository.wiederOeffnen(p.id, "sans objet", AKTEUR);
    expect((await verlaufListe("fahrgemeinschaft")).length).toBe(avant);
  });
});

describe("R6 · ⑤ les écrans RENDUS : le bouton est là pour le rôle, absent pour l'autre", () => {
  const probleme = [{ id: "p1", typ: "sonstiges", text: "Treffpunkt unklar",
    status: "geklaert", geklaertAm: "2026-09-03T10:00:00.000Z" }];

  it("FgProbleme offre « wieder öffnen » à l'einsatzleiter, pas au Mitarbeiter", () => {
    const mit = renderToStaticMarkup(createElement(FgProbleme,
      { probleme, fahrgemeinschaften: [], toast: () => {}, akteur: AKTEUR, drole: "einsatzleiter" }));
    const ohne = renderToStaticMarkup(createElement(FgProbleme,
      { probleme, fahrgemeinschaften: [], toast: () => {}, akteur: AKTEUR, drole: "mitarbeiter" }));
    expect(mit).toMatch(/wieder öffnen/);
    expect(ohne).not.toMatch(/wieder öffnen/);
    // LA LECTURE NE CHANGE PAS — le cas clarifié reste lisible pour les deux.
    expect(ohne).toMatch(/Treffpunkt unklar/);
  });
});
