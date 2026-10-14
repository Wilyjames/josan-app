// ============================================================
//  LAUF 4 · LOT D3 · DÉFAUT ② — « PROBLEM MELDEN » : SIX CLOCHES POUR DEUX
//  CLICS, ET UN PROBLÈME SANS MAISON QUI PASSE.
//
//  D'OÙ IL VIENT. `BEFUNDE-M4-K4-POSE.jsonl` ligne 5 (lot K4 pour la pose du
//  fait, M4 pour la mise en forme et la vérification), classe A,
//  « defaut-a-jouer », gravité « données ». La porte :
//  `unterkunftProblemMelden` (`src/modules/unterkunft/repository.js`), son
//  appelante : `src/legacy/App.jsx:19642`.
//
//  LES DEUX DÉFAUTS, du même ordre — AUCUNE IDENTITÉ DE GESTE :
//
//  ① SIX CLOCHES POUR DEUX CLICS. La porte boucle sur
//     `UNTERKUNFT_PROBLEM_EMPFAENGER = [unterkunft, verwaltung,
//     einsatzleiter]` et appelle `melde()` pour chacun SANS aucun
//     identifiant. Or `sende` tient la règle 19 de la maison — « réémettre à
//     l'identique n'est pas émettre » — ARMÉE PAR L'ID
//     (`notifications/repository.js:278-282`) : sans `id`, chaque appel
//     empile. Deux clics du même homme = deux lignes de Verlauf et SIX
//     cloches, au lieu de trois remplacées. Le fichier SAIT le faire vingt
//     lignes plus haut : `meldeBelegungOhneKonto` pose
//     `uk-belegt-namenlos:${drole}:${b.id}` — « Id déterministe par
//     destinataire ET par Belegung : rejouer remplace, ne s'empile pas ».
//
//  ② UN PROBLÈME SANS MAISON PASSE. L'appelante passe
//     `unterkunftId: uh ? uh.unterkunft.id : null` : un Mitarbeiter SANS
//     logement attribué (`uh` reste `null`) peut signaler, et la porte
//     ACCEPTE — `ref: null`, `haus: null`, et trois profils reçoivent un
//     avertissement qui ne dit PAS de quelle maison il parle. Un id INCONNU
//     passe de la même façon : la recherche rend `undefined` et la porte
//     continue. La porte EXIGE le texte (« Beschreibung ist Pflicht. ») —
//     le seul refus qu'elle sache prononcer — mais pas le logement, alors
//     qu'elle pourrait le faire de la même manière.
//
//  CE QUE CE BANC NE DEMANDE PAS, ET POURQUOI. La DOUBLE ligne de Verlauf
//  reste. Un journal garde chaque acte (n°158, « kein Akt ohne Spur ») :
//  dédupliquer la trace, ce serait effacer un geste réellement fait. Le
//  précédent de la maison le dit déjà — pour `bestaetigungRepository.antwort`
//  (M4, cause ①, 163 cas), « l'état ne double pas ; c'est la CLOCHE qui
//  prenait une seconde ligne », et seule la cloche a été corrigée. Ici non
//  plus : on corrige l'identité de l'avis, pas la mémoire de l'acte.
//
//  MÉTHODE. La porte est JOUÉE sur le magasin en mémoire (MEM/DEMO), les
//  cloches sont interceptées pour être LUES, et la règle 19 est éprouvée par
//  le vrai `sende` du dépôt de démo — pas par un compteur de banc.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// Les cloches passent par le VRAI `sende` de la démo (c'est lui qui porte la
// règle 19), et on les relit dans sa liste. On n'intercepte donc rien : on
// mesure l'état de la cloche, pas le nombre d'appels.
const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const NOTIF = await import("../../modules/notifications/repository.js");
const UK = await import("../../modules/unterkunft/repository.js");
const { unterkunftRepository, unterkunftProblemMelden, UNTERKUNFT_PROBLEM_EMPFAENGER } = UK;

const TEXT = "Heizung im Bad fällt seit zwei Tagen aus.";
const AKTEUR = "Hasan Yildiz";

async function haus() {
  return unterkunftRepository.anlegen({
    name: "D3 Haus Süd", adresse: "Lindenweg 7", plaetze: 3, kostenMonat: 900,
    betten: ["B1", "B2", "B3"],
  }, "Wilfrid");
}

/** Les avis « unterkunft_problem » que la cloche porte VRAIMENT, après coup. */
const problemGlocken = async () =>
  NOTIF.notificationsRepository.meldungenVomTyp(["unterkunft_problem"]);

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  // La liste des avis de la DÉMO vit dans une variable de module, PAS dans
  // `S.MEM` : vider le magasin ne la vide pas. Sans ce retrait, les cloches
  // d'une clause fuient dans la suivante et tous les comptes sont faux.
  const alle = await NOTIF.notificationsRepository.meldungenVomTyp([]);
  await NOTIF.notificationsRepository.zurueckziehenAlle(alle.map((n) => n.id));
  expect(await NOTIF.notificationsRepository.meldungenVomTyp([])).toHaveLength(0);
  setVerlaufAkteur({ name: AKTEUR, rolle: "Mitarbeiter" });
});

// ------------------------------------------------------------
//  ① L'IDENTITÉ DE L'AVIS — deux clics ne font pas six cloches
// ------------------------------------------------------------
describe("① Deux clics du même homme sur le même problème", () => {
  it("les trois destinataires sont bien les trois profils annoncés", () => {
    expect(UNTERKUNFT_PROBLEM_EMPFAENGER).toEqual(["unterkunft", "verwaltung", "einsatzleiter"]);
  });

  it("deux appels identiques laissent TROIS cloches, une par destinataire — pas six", async () => {
    const u = await haus();
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);

    const g = await problemGlocken();
    expect(g).toHaveLength(3);
    expect(g.map((n) => n.an).sort()).toEqual([
      "dispo:einsatzleiter", "dispo:unterkunft", "dispo:verwaltung",
    ]);
  });

  it("chaque avis porte un id DÉTERMINISTE, par destinataire et par problème", async () => {
    const u = await haus();
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    const g = await problemGlocken();
    // Règle 19, l'idiome du fichier (`uk-belegt-namenlos:${drole}:${id}`) :
    // sans id, `sende` ne PEUT pas remplacer — elle empile.
    for (const n of g) {
      expect(n.id, `avis sans id pour ${n.an}`).toBeTruthy();
      expect(n.id).toMatch(/^uk-problem:/);
      expect(n.id).toContain(u.id);
    }
    // Un id par destinataire : la déduplication de `sende` est GLOBALE sur
    // l'id — trois avis qui le partageraient n'en laisseraient qu'UN.
    expect(new Set(g.map((n) => n.id)).size).toBe(3);
  });

  it("UN AUTRE problème le même jour sonne quand même : rien n'est avalé", async () => {
    // La règle est « réémettre à L'IDENTIQUE n'est pas émettre ». Deux
    // problèmes DIFFÉRENTS sont deux faits : une clef qui ne porterait que
    // (maison, jour) remplacerait le premier par le second et perdrait le
    // premier — on aurait troqué un défaut de cloche contre une perte de
    // données, ce qui est pire.
    const u = await haus();
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    await unterkunftProblemMelden({ unterkunftId: u.id, text: "Fenster im Flur ist gebrochen." }, AKTEUR);
    expect(await problemGlocken()).toHaveLength(6);
  });

  it("le JOURNAL, lui, garde les DEUX actes — une trace ne se déduplique pas", async () => {
    const u = await haus();
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    const spur = (await verlaufListe()).filter((e) => e.aktion === "problem_gemeldet");
    expect(spur).toHaveLength(2);
    // Et chaque acte nomme la maison, pas seulement l'id.
    for (const e of spur) expect(e.details.haus).toBe("D3 Haus Süd");
  });
});

// ------------------------------------------------------------
//  ② LE LOGEMENT EST EXIGÉ, COMME LE TEXTE
// ------------------------------------------------------------
describe("② Un problème sans maison", () => {
  it("TÉMOIN : le texte est exigé, et c'est le refus que la porte sait déjà dire", async () => {
    const u = await haus();
    await expect(unterkunftProblemMelden({ unterkunftId: u.id, text: "   " }, AKTEUR))
      .rejects.toThrow(/Beschreibung ist Pflicht/);
  });

  it("un signalement SANS logement est REFUSÉ, du même refus nommé", async () => {
    await expect(unterkunftProblemMelden({ unterkunftId: null, text: TEXT }, AKTEUR))
      .rejects.toThrow(/Unterkunft ist Pflicht/);
    expect(await problemGlocken()).toHaveLength(0);
    expect((await verlaufListe()).filter((e) => e.aktion === "problem_gemeldet")).toHaveLength(0);
  });

  it("un logement INCONNU est refusé comme partout ailleurs dans le fichier", async () => {
    // `unterkunftRepository` dit « Unterkunft nicht gefunden. » l.132, 257,
    // 505 ; cette porte-là continuait avec `undefined`.
    await expect(unterkunftProblemMelden({ unterkunftId: "uk-does-not-exist", text: TEXT }, AKTEUR))
      .rejects.toThrow(/Unterkunft nicht gefunden/);
    expect(await problemGlocken()).toHaveLength(0);
  });

  it("aucune cloche ne peut donc plus partir sans nommer sa maison", async () => {
    const u = await haus();
    await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    for (const n of await problemGlocken()) {
      expect(n.titel).toContain("D3 Haus Süd");
      expect(n.titel).not.toBe("Unterkunft-Problem");
    }
  });

  it("NON-RÉGRESSION : le signalement ordinaire garde tout ce qu'il faisait", async () => {
    const u = await haus();
    const r = await unterkunftProblemMelden({ unterkunftId: u.id, text: TEXT }, AKTEUR);
    expect(r).toBe(true);
    const g = await problemGlocken();
    expect(g).toHaveLength(3);
    for (const n of g) {
      expect(n.prioritaet).toBe("warnung");
      expect(n.text).toBe(TEXT);
      expect(n.ziel).toEqual({ view: "unterkunft" });
    }
    const spur = (await verlaufListe()).filter((e) => e.aktion === "problem_gemeldet");
    expect(spur).toHaveLength(1);
    expect(spur[0].ref).toBe(u.id);
    expect(spur[0].details.text).toBe(TEXT);
  });
});
