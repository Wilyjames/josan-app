// ============================================================
//  n°203 — LA FAUTE SE CONSTATAIT SANS DIRE POURQUOI.
//
//  Joué en production le 17.08.2026 sur `T4-MA-STORNO` : le panneau
//  « ⚖ Schuldfrage entscheiden » s'ouvre avec un champ « Begründung », on
//  clique « ⚠ Verschulden festgestellt » SANS RIEN ÉCRIRE, et la décision
//  passe. Mesuré au pont de l'app : `schuldfrage[74mhuf0]` =
//  `{status:"verschuldet", begruendung:null}`, la note tombe de 95 à 90, et
//  la carte affiche « (master, 17.08.26) » — l'auteur, la date, pas le motif.
//
//  RÉFÉRENCE — Wortlaut n°117 (08.08.2026), mot pour mot :
//    « Verschulden festgestellt » (−5, AVEC MOTIF, auteur et date)
//  L'auteur et la date s'écrivaient tout seuls. Le motif n'avait aucune
//  garde qui l'appelle au moment où la note baisse.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT. La règle existe, elle est
//  écrite, le champ est à l'écran, la valeur est stockée et même affichée
//  quand elle est là (`SchuldZeile`, ligne `stand.begruendung && …`).
//  Simplement, rien ne la réclamait. La maison a pourtant la convention
//  trois lignes plus loin : `stellungnahmeSpeichern` appelle
//  `stellungnahmeFehler`, `regelnSpeichern` appelle `regelnFehler`.
//  `schuldEntscheiden` n'appelait personne.
//
//  DEUXIÈME OCCURRENCE, MÊME FAMILLE, MÊME COMMIT : le motif ne voyageait
//  pas jusqu'à l'ÉVÉNEMENT. `verursacherEreignis` posait un `notiz` figé,
//  « Verschulden festgestellt (Stellungnahme) ». La décision était donc
//  motivée sur l'écran de la Stellungnahme, et muette partout où la note se
//  lit vraiment — c'est-à-dire là où l'explication sert (n°200).
//
//  CE QUI N'EST PAS CORRIGÉ, ET C'EST VOULU : « kein Verschulden » et le
//  retrait d'une décision restent libres. On motive une sanction, pas une
//  innocence ; exiger un texte pour acquitter rendrait l'issue clémente plus
//  coûteuse que l'autre, et la réversibilité — le cœur de la décision du
//  08.08 — se paierait d'un péage.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { schuldEntscheidungFehler, verursacherEreignis, schuldStand, zuverlaessigkeitWert } from "../logic.js";
import { notationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle seule, par sa surface exportée.
// ---------------------------------------------------------------
describe("n203 · UNIT — constater une faute exige son motif", () => {
  it("« Verschulden festgestellt » sans motif est REFUSÉ", () => {
    expect(schuldEntscheidungFehler({ entscheidung: "verschuldet" })).toMatch(/Begründung/);
    expect(schuldEntscheidungFehler({ entscheidung: "verschuldet", begruendung: "" })).toMatch(/Begründung/);
  });

  it("un motif fait d'espaces n'est pas un motif", () => {
    expect(schuldEntscheidungFehler({ entscheidung: "verschuldet", begruendung: "   " })).toMatch(/Begründung/);
    expect(schuldEntscheidungFehler({ entscheidung: "verschuldet", begruendung: "\n\t " })).toMatch(/Begründung/);
  });

  it("avec un motif, la décision passe", () => {
    expect(schuldEntscheidungFehler({ entscheidung: "verschuldet", begruendung: "Warnweste fehlte" })).toBeNull();
  });

  // L'ACQUITTEMENT NE SE JUSTIFIE PAS. Si « kein Verschulden » exigeait un
  // texte, la sortie clémente coûterait plus cher que la sanction — et
  // personne n'acquitterait par paresse.
  it("« kein Verschulden » et le RETRAIT restent libres de motif", () => {
    expect(schuldEntscheidungFehler({ entscheidung: "kein_verschulden" })).toBeNull();
    expect(schuldEntscheidungFehler({ entscheidung: "offen" })).toBeNull();
  });

  it("une décision inconnue se refuse avant tout le reste", () => {
    expect(schuldEntscheidungFehler({ entscheidung: "vielleicht" })).toMatch(/Entscheidung/);
    expect(schuldEntscheidungFehler()).toMatch(/Entscheidung/);
  });

  // Le motif doit ATTEINDRE l'événement : c'est lui, et pas la Stellungnahme,
  // que lisent les écrans qui expliquent une note.
  it("l'événement de malus PORTE le motif", () => {
    const e = verursacherEreignis("m1", "st1", null, "Warnweste fehlte");
    expect(e.notiz).toContain("Warnweste fehlte");
  });

  it("sans motif, l'événement garde son libellé d'origine (données anciennes)", () => {
    expect(verursacherEreignis("m1", "st1", null).notiz).toBe("Verschulden festgestellt (Stellungnahme)");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les VRAIS voisins. Seul le KV est simulé.
//    appelant  -> module   : le repository refuse et n'écrit RIEN
//    module    -> lecteurs : `schuldStand` et la note portent le motif
// ---------------------------------------------------------------
describe("n203 · KETTE — de la décision jusqu'à la note", () => {
  const neueAffaire = async () => notationRepository.stellungnahmeSpeichern({
    baustelle: "Baustelle Nord", betreff: "Vorfall", verursacher: ["m1"], erstelltVon: "gf",
  });

  // SENS 1 — appelant → module. Un refus qui laisserait une trace serait
  // pire que pas de refus du tout : la note dirait une chose, l'étiquette
  // une autre (`widerspruch`).
  it("le repository REFUSE la sanction sans motif, et ne laisse aucune trace", async () => {
    const s = await neueAffaire();
    await expect(notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "m1", entscheidung: "verschuldet", entschiedenVon: "gf",
    })).rejects.toThrow(/Begründung/);

    const { stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht();
    const nach = stellungnahmen.find((x) => x.id === s.id);
    expect(nach.schuldfrage || {}).toEqual({});                 // aucune étiquette
    expect(bewertungEreignisse.filter((e) => e.quelle === "stellungnahme")).toHaveLength(0);
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(100); // la note n'a pas bougé
  });

  // « Il n'est pas nommé » doit rester le PREMIER motif de refus : un motif
  // manquant n'a de sens que sur une personne réellement mise en cause.
  it("un Mitarbeiter non nommé est refusé POUR CETTE RAISON, pas pour le motif", async () => {
    const s = await neueAffaire();
    await expect(notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "m9", entscheidung: "verschuldet", entschiedenVon: "gf",
    })).rejects.toThrow(/nicht genannt/);
  });

  // SENS 2 — module → lecteurs. Le motif traverse le repository, atterrit
  // dans l'événement, et ressort par `schuldStand` : les deux bouts (P8).
  it("avec motif : la note baisse ET le motif se lit aux deux bouts", async () => {
    const s = await neueAffaire();
    await notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "m1", entscheidung: "verschuldet",
      begruendung: "Warnweste lag im Fahrzeug", entschiedenVon: "gf",
    });

    const { stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht();
    const stand = schuldStand(stellungnahmen.find((x) => x.id === s.id), "m1", bewertungEreignisse);

    expect(stand.status).toBe("verschuldet");
    expect(stand.bestraft).toBe(true);
    expect(stand.widerspruch).toBe(false);
    expect(stand.begruendung).toBe("Warnweste lag im Fahrzeug");   // bout amont
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(95);    // −5, barème standard

    const malus = bewertungEreignisse.find((e) => e.quelle === "stellungnahme");
    expect(malus.notiz).toContain("Warnweste lag im Fahrzeug");    // bout aval
  });

  // La réversibilité du 08.08 ne doit RIEN payer au nouveau garde-fou.
  it("le retrait reste gratuit et rend les points", async () => {
    const s = await neueAffaire();
    await notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "m1", entscheidung: "verschuldet",
      begruendung: "Warnweste lag im Fahrzeug", entschiedenVon: "gf",
    });
    await notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "m1", entscheidung: "offen", entschiedenVon: "gf",
    });

    const { stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht();
    const stand = schuldStand(stellungnahmen.find((x) => x.id === s.id), "m1", bewertungEreignisse);
    expect(stand.status).toBe("offen");
    expect(stand.bestraft).toBe(false);
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(100);
  });

  // L'acquittement non plus : sinon la voie clémente serait la plus chère.
  it("acquitter ne demande aucun motif et ne coûte aucun point", async () => {
    const s = await neueAffaire();
    await notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "m1", entscheidung: "kein_verschulden", entschiedenVon: "gf",
    });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(100);
  });

  // NOMMER N'EST PAS CONDAMNER — rejoué ici parce que le nouveau garde-fou
  // ne doit surtout pas devenir une raison de condamner à la création.
  it("créer l'affaire ne coûte toujours pas un point", async () => {
    await neueAffaire();
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.filter((e) => e.quelle === "stellungnahme")).toHaveLength(0);
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(100);
  });
});
