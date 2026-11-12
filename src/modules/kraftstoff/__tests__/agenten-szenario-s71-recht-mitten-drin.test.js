// ============================================================
//  S71 — « DER KRAFTSTOFF-FADEN IN ECHTZEIT, UND DAS RECHT, DAS MITTEN
//  DRIN FÄLLT » · le banc de la cellule « Rôles & droits ».
//
//  LE RÉCIT (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S71) :
//    06 h 02 — Ercan fixe 30,00 € sur un Vorschlag de 34,80 €.
//    06 h 12 — il cède et porte à 33,50 €.
//    06 h 20 — le propriétaire, en master, lui RETIRE le droit d'écriture
//              `kraftstoff` (audit en cours). Ercan a sa session OUVERTE.
//    06 h 21 — Ercan tente 36,00 € : « refus sur la session vivante, pas au
//              prochain rechargement ».
//  Et la signature d'échec, mot pour mot : « le droit retiré ne mord qu'après
//  rechargement » ; « l'écran ne montre qu'un seul montant ».
//
//  CE QUE LA MESURE DU 05.09 A TROUVÉ (rendu S71, ROUGE). Le mesureur a joué
//  le retrait/la restitution du droit à l'écran des SCHREIBRECHTE et l'a vu
//  mordre LÀ. Personne n'avait jamais mesuré s'il mordait AILLEURS. Il ne
//  mordait pas :
//
//   ① `LeitstandAnfragen.jsx` l. 389 lisait `darfSchreiben("kraftstoff",
//      drole)` — SANS troisième argument. `roles.js#schreibRollen` retombe
//      alors TOUJOURS sur la liste STANDARD : la surcharge saisie au tableau
//      des droits n'était lue nulle part sur cet écran. Le droit retiré
//      laissait tous les boutons armés, avant comme après rechargement.
//
//   ② `repository.js#annehmen` et `#ablehnen` — les DEUX portes qui décident
//      en PREMIER — ne recevaient ni rôle ni surcharge et ne regardaient
//      aucun droit. Les portes de RETOUR (`freigabeKorrigieren`, …) le
//      faisaient depuis le 04.09 : exactement l'asymétrie que le module avait
//      déjà nommée pour le mois clos (« on ne pouvait plus CORRIGER dans un
//      mois arrêté, mais on pouvait encore y libérer de l'argent neuf »).
//
//   ③ `hooks.js#useLeitstand` — `aktion()`, qui sert `annehmen`/`ablehnen`,
//      ne passait NI `rolle` NI `schreibRechte`. Un magasin ne refuse que ce
//      qu'il reçoit.
//
//  CE BANC JOUE LES PORTES SUR LE VRAI MAGASIN (MEM/DEMO) par le chemin réel
//  — einreichen → annehmen/ablehnen/freigabeKorrigieren — avec les euros du
//  récit, et REND le composant de production (react-dom/server) pour lire ce
//  que l'écran MONTRE. Il tient aussi la cellule « Kraftstoff » du tableau
//  d'impact : les DEUX montants, jamais un seul.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import LeitstandAnfragen from "../components/LeitstandAnfragen.jsx";

// Les hommes et les euros du récit.
const ERCAN = "kraftstoff";               // le profil de celui qui libère
const IONUT = { id: "p-kette-s71-ionut", name: "P-KETTE-S71-IONUT" };
const VORSCHLAG = 34.8;
const FREIGABE_1 = 30.0;
const FREIGABE_2 = 33.5;
const VERSUCH_0621 = 36.0;

// 06 h 20 : la maison retire le domaine `kraftstoff` au profil du même nom.
// La surcharge reste VALABLE (elle nomme des profils connus) — c'est
// exactement ce que `roles.js#schreibRechteFehler` laisse enregistrer.
const RECHTE_ENTZOGEN = { kraftstoff: ["master", "chefin"] };
// …et la surcharge d'AVANT, qui le porte.
const RECHTE_INTAKT = { kraftstoff: ["master", "chefin", "kraftstoff"] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Le dépôt réel de Ionuț — une Besonderheit se passe de Schicht confirmée. */
async function eingereicht(betrag = VORSCHLAG) {
  return kraftstoffRepository.einreichen({
    maId: IONUT.id, maName: IONUT.name, name: IONUT.name, schichtId: null,
    besonderheit: true, besonderheitGrund: "Materialfahrt Hanau → Darmstadt",
    betragVorschlag: betrag,
    startAdresse: "Hauptstr. 12, 63450 Hanau",
    zielAdresse: "Industriestr. 40, 64293 Darmstadt",
  });
}

/** Ce que l'écran du gestionnaire lit — le modèle de lecture, pas le magasin. */
const ausLeitstand = async (id) =>
  (await kraftstoffRepository.leitstand()).anfragen.find((x) => x.id === id);

// ------------------------------------------------------------
//  ① LA PORTE QUI LIBÈRE — le droit retiré mord, sans rechargement
// ------------------------------------------------------------
describe("PORTE — `annehmen` demande le droit du domaine `kraftstoff`", () => {
  it("DROIT RETIRÉ — la Freigabe est refusée et RIEN n'est écrit", async () => {
    const a = await eingereicht();

    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: FREIGABE_1, notiz: "Kein Umweg anerkannt",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_ENTZOGEN }),
    "06 h 21 : la porte refuse sur la session vivante")
      .rejects.toThrow(/Kein Schreibrecht/);

    const k = await ausLeitstand(a.id);
    expect(k.status, "un refus de droit n'écrit rien").toBe("eingereicht");
    expect(k.betragFreigegeben, "aucun euro n'a été libéré").toBe(null);
  });

  it("DROIT INTACT — la même Freigabe passe, avec la même surcharge lisible", async () => {
    const a = await eingereicht();
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: FREIGABE_1, notiz: "Kein Umweg anerkannt",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_INTAKT });
    expect(r.betragFreigegeben).toBe(FREIGABE_1);
    expect((await ausLeitstand(a.id)).status).toBe("angenommen");
  });

  it("LE DOUTE NE REFUSE JAMAIS — un appel SANS rôle passe comme avant", async () => {
    const a = await eingereicht();
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: FREIGABE_1, notiz: "Machine / Rejeu",
      bearbeiter: "Ercan Öz" });
    expect(r.betragFreigegeben, "machine, rejeu d'outbox, semis : rien ne change")
      .toBe(FREIGABE_1);
  });
});

describe("PORTE — `ablehnen` ferme la demande d'un homme : même droit", () => {
  it("DROIT RETIRÉ — le refus est refusé, la demande reste dans la file", async () => {
    const a = await eingereicht();
    await expect(kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Ercan Öz",
      rolle: ERCAN, schreibRechte: RECHTE_ENTZOGEN }))
      .rejects.toThrow(/Kein Schreibrecht/);
    expect((await ausLeitstand(a.id)).status).toBe("eingereicht");
  });

  it("DROIT INTACT — le refus passe", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Ercan Öz",
      rolle: ERCAN, schreibRechte: RECHTE_INTAKT });
    expect((await ausLeitstand(a.id)).status).toBe("abgelehnt");
  });
});

// ------------------------------------------------------------
//  ② 06 h 12 → 06 h 21 — LA CORRECTION, PUIS CELLE QUI TOMBE
// ------------------------------------------------------------
describe("LE RÉCIT — 30,00 € · 33,50 € · puis 36,00 € qui ne passe plus", () => {
  it("la correction de 06 h 12 s'écrit, celle de 06 h 21 tombe sur le droit", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: FREIGABE_1, notiz: "Kein Umweg anerkannt",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_INTAKT });

    // 06 h 12 — Ercan cède : 30,00 € → 33,50 €.
    await kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: FREIGABE_2, grund: "Umweg Baustelle bestätigt",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_INTAKT });
    expect((await ausLeitstand(a.id)).betragFreigegeben).toBe(FREIGABE_2);

    // 06 h 20 — le droit tombe. 06 h 21 — 36,00 € ne passe plus.
    await expect(kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: VERSUCH_0621, grund: "Nachtrag",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_ENTZOGEN }),
    "la surcharge de la maison, pas la liste standard")
      .rejects.toThrow(/Kraftstoff-Manager/);

    const k = await ausLeitstand(a.id);
    expect(k.betragFreigegeben, "le montant reste celui de 06 h 12").toBe(FREIGABE_2);
  });

  it("LES DEUX MONTANTS restent lus — jamais le libéré seul (cellule Kraftstoff)", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: FREIGABE_1, notiz: "Kein Umweg anerkannt",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_INTAKT });
    await kraftstoffRepository.freigabeKorrigieren({
      anfrageId: a.id, betragNeu: FREIGABE_2, grund: "Umweg Baustelle bestätigt",
      bearbeiter: "Ercan Öz", rolle: ERCAN, schreibRechte: RECHTE_INTAKT });

    const k = await ausLeitstand(a.id);
    expect(k.betragVorschlag, "vorgeschlagen").toBe(VORSCHLAG);
    expect(k.betragFreigegeben, "freigegeben").toBe(FREIGABE_2);
    expect(k.revisionen[0].betragAlt).toBe(FREIGABE_1);
    expect(k.revisionen[0].betragNeu).toBe(FREIGABE_2);
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN — ce que le Leitstand MONTRE quand le droit est tombé
// ------------------------------------------------------------
describe("SCHIRM — l'écran lit la surcharge de la maison, pas la liste standard", () => {
  const lt = (anfragen, rechte = null) => ({ laedt: false, anfragen, schreibRechte: rechte,
    annehmen: async () => {}, ablehnen: async () => {},
    anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} });
  const OFFEN = [{ id: "a-s71", maId: IONUT.id, name: IONUT.name, status: "eingereicht",
    betragVorschlag: VORSCHLAG, betragFreigegeben: null,
    createdAt: new Date().toISOString(), revisionen: [] }];

  it("DROIT INTACT — « Annehmen » et « Ablehnen » sont rendus", () => {
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(OFFEN), fahrzeuge: [], toast: null, weeks: [], drole: ERCAN,
        schreibRechte: RECHTE_INTAKT }));
    expect(html).toMatch(/Annehmen/);
    expect(html).toMatch(/Ablehnen/);
  });

  it("DROIT RETIRÉ — les deux décisions d'argent partent, la demande RESTE lisible", () => {
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(OFFEN), fahrzeuge: [], toast: null, weeks: [], drole: ERCAN,
        schreibRechte: RECHTE_ENTZOGEN }));
    expect(html, "aucune promesse que la porte refuserait").not.toMatch(/Annehmen/);
    expect(html, "le mot qui dit pourquoi, là où le geste a lieu")
      .toMatch(/Kein Schreibrecht/);
    expect(html, "le récit l'exige : le fil reste LISIBLE")
      .toContain(IONUT.name);
  });

  it("KETTE — l'écran ne lit plus le droit sans la surcharge", () => {
    // La faute mesurée le 05.09 : `darfSchreiben("kraftstoff", drole)` à deux
    // arguments. Le troisième est désormais présent — ce banc tombe si on le
    // retire, avant même que l'écran ne mente.
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(OFFEN, RECHTE_ENTZOGEN), fahrzeuge: [], toast: null, weeks: [], drole: ERCAN }));
    expect(html, "la surcharge portée par le modèle de lecture suffit")
      .toMatch(/Kein Schreibrecht/);
  });
});
