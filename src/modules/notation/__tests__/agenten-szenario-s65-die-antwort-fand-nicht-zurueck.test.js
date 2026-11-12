// ============================================================
//  S65 — « Die Note, die einer Entscheidung folgt — nie umgekehrt ».
//
//  CE QUI L'A FAIT NAÎTRE (mesure du 05.09.2026, voie 4, rendu S65) : trois
//  cellules du tableau d'impact sont restées « non lues » — la Stellungnahme
//  `offen → erledigt` avec « réponse datée 22.09 06:05, texte pl conservé »,
//  la ligne de Verlauf `stellungnahme_beantwortet`, et la deuxième des « 2
//  cloches, jamais 4 ». Le mesureur a mis l'échec au compte du sol absent.
//  Le sol n'est pas la cause : ces trois cellules-là étaient INMESURABLES,
//  parce que RIEN dans le dépôt ne portait la réponse d'un Mitarbeiter.
//
//  LE TORT, lu au code : `bitteUmStellungnahme` (n°205) envoie la question et
//  la fait atterrir sur le formulaire « Gespräch » — le canal que l'homme
//  possède déjà. Son texte repartait alors en Antrag LIBRE, sans un lien vers
//  l'affaire : aucun champ `antworten` sur la Stellungnahme, aucune trace de
//  la réponse au journal, aucune cloche vers le demandeur. Celui qui doit
//  trancher la Schuldfrage lisait « offen », voyait le bouton ⚖, et décidait
//  sans la version de l'intéressé — que l'app avait pourtant réclamée.
//  Une question dont la réponse n'a nulle part où aller est le n°205 sous
//  l'autre visage : là c'était l'aller, ici c'est le retour.
//
//  LA PORTE POSÉE : `notationRepository.stellungnahmeAntworten` +
//  `stellungnahmeAntwortFehler` / `unbeantwortetVon` (logic) + la réponse
//  lisible dans `SchuldZeile`.
//
//  CE QUE CE BANC NE PRÉTEND PAS : il ne fait pas de la note une proposition
//  en attente de décision. `puenktlichkeitBuchen` pose son delta tout de
//  suite (composante OBJECTIVE, logic.js `AUTO_QUELLEN`) ; le scénario, lui,
//  veut une proposition. C'est une règle de FOND, elle est rendue à le propriétaire
//  dans `offen` — on ne la tranche pas ici.
//
//  Le banc ne lit AUCUNE source : il joue sur le magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");
const { stellungnahmeAntwortFehler, unbeantwortetVon } = await import("../logic.js");

const BITTE = (st, ma) => "stellungnahme:" + st + ":" + ma;
const ANTWORT = (st, ma) => "stellungnahme-antwort:" + st + ":" + ma;

// La troupe du scénario, préfixée comme l'exige l'exploitation réelle.
const TOMASZ = "ma-p-kette-s65-tomasz";
const MAREK = "ma-p-kette-s65-marek";

const affaire = (verursacher = [TOMASZ]) =>
  notationRepository.stellungnahmeSpeichern({
    baustelle: "BS-KETTE-S65 Aschaffenburg Brücke",
    betreff: "Verspätung 38 Min am 21.09.2026 — bitte Stellung nehmen",
    verursacher, erstelltVon: "einsatzleiter",
  });

// « Pociąg z Hanau odwołany, następny o 7:10 » — sa langue, son texte.
const TEXT_PL = "Pociąg z Hanau odwołany, następny o 7:10";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  meldungen.clear();
  setVerlaufAkteur({ name: "Jörg Petrak", rolle: "teamleiter" });
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — la porte existe et range la réponse DANS l'affaire.
// ---------------------------------------------------------------
describe("S65 · la réponse revient dans le dossier", () => {
  it("MESURE DU TORT : avant la réponse, l'affaire n'en porte aucune", async () => {
    const s = await affaire();
    expect(s.antworten || {}, "champ neuf, vide à la naissance").toEqual({});
    expect(unbeantwortetVon(s), "une voix est attendue").toEqual([TOMASZ]);
  });

  it("Notation (Stellungnahme) : le texte, la date et la langue sont conservés", async () => {
    const s = await affaire();
    const neu = await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl",
      eingegangenAm: "2026-09-22T06:05:00.000Z", wer: TOMASZ,
    });
    const a = neu.antworten[TOMASZ];
    expect(a.text, "on ne traduit pas la déposition de quelqu'un").toBe(TEXT_PL);
    expect(a.sprache).toBe("pl");
    expect(a.beantwortetAm, "l'heure de SAISIE, pas celle d'arrivée")
      .toBe("2026-09-22T06:05:00.000Z");
  });

  it("le statut passe offen → erledigt quand plus personne n'est attendu", async () => {
    const s = await affaire();
    expect(s.status).toBe("offen");
    const neu = await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    expect(neu.status).toBe("erledigt");
    expect(unbeantwortetVon(neu)).toEqual([]);
  });

  it("une affaire à deux hommes ne se ferme pas sur la voix du premier", async () => {
    const s = await affaire([TOMASZ, MAREK]);
    const neu = await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    expect(neu.status, "il manque encore une version au dossier").toBe("offen");
    expect(unbeantwortetVon(neu)).toEqual([MAREK]);
    const zwei = await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: MAREK, text: "Zug ausgefallen", sprache: "de" });
    expect(zwei.status).toBe("erledigt");
  });

  it("hors ligne : sans horodatage donné, la réponse porte l'heure d'arrivée", async () => {
    const s = await affaire();
    const neu = await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL });
    expect(neu.antworten[TOMASZ].beantwortetAm, "jamais nulle").toBeTruthy();
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — les gardes. Elles vivent dans la PORTE, pas dans l'écran.
// ---------------------------------------------------------------
describe("S65 · les gardes de la porte", () => {
  it("une réponse vide n'est pas une réponse", async () => {
    expect(stellungnahmeAntwortFehler({ text: "   " })).toBeTruthy();
    expect(stellungnahmeAntwortFehler({ text: TEXT_PL })).toBe(null);
    const s = await affaire();
    await expect(notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: "  " })).rejects.toThrow();
  });

  it("« il n'est pas nommé » reste le premier motif de refus", async () => {
    const s = await affaire();
    await expect(notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: MAREK, text: TEXT_PL }))
      .rejects.toThrow(/nicht genannt/);
  });

  it("sans affaire et sans homme, la porte refuse au lieu d'inventer", async () => {
    await expect(notationRepository.stellungnahmeAntworten({
      id: "gibt-es-nicht", mitarbeiterId: TOMASZ, text: TEXT_PL })).rejects.toThrow();
    await expect(notationRepository.stellungnahmeAntworten({
      id: "x", mitarbeiterId: "", text: TEXT_PL })).rejects.toThrow(/Mitarbeiter/);
  });

  it("retiré de la liste, sa version part avec lui", async () => {
    const s = await affaire([TOMASZ, MAREK]);
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    const neu = await notationRepository.stellungnahmeSpeichern({
      id: s.id, baustelle: s.baustelle, betreff: s.betreff, verursacher: [MAREK] });
    expect(Object.keys(neu.antworten),
      "une déposition ne reste pas dans un dossier qui ne le concerne plus")
      .toEqual([]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 3 — les cellules du tableau d'impact : Verlauf et cloches.
// ---------------------------------------------------------------
describe("S65 · Verlauf et Notifications", () => {
  it("Verlauf : `stellungnahme_beantwortet`, ancien → nouveau (n°158)", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl",
      eingegangenAm: "2026-09-22T06:05:00.000Z", wer: "teamleiter" });
    const zeilen = (await verlaufListe("notation"))
      .filter((z) => z.aktion === "stellungnahme_beantwortet");
    expect(zeilen.length, "une écriture sans trace est une faute").toBe(1);
    expect(zeilen[0].vorher).toBe("offen");
    expect(zeilen[0].nachher).toBe("erledigt");
    expect(zeilen[0].details.sprache).toBe("pl");
    // Wortlaut 32 : le journal dit que la version existe, pas ce qu'elle dit.
    expect(JSON.stringify(zeilen[0]),
      "le texte privé d'un homme ne part pas au journal universel")
      .not.toContain("Pociąg");
  });

  it("Notifications : 2 cloches — la demande, puis la réponse. Jamais 4", async () => {
    const s = await affaire();
    expect(meldungen.has(BITTE(s.id, TOMASZ)), "① la demande").toBe(true);
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    // La question a sa réponse : elle cesse d'être posée.
    expect(meldungen.has(BITTE(s.id, TOMASZ))).toBe(false);
    expect(meldungen.has(ANTWORT(s.id, TOMASZ)), "② la réponse reçue").toBe(true);
    const retour = meldungen.get(ANTWORT(s.id, TOMASZ));
    expect(retour.an, "elle monte au demandeur").toBe("dispo:einsatzleiter");
    expect(retour.ziel).toEqual({ view: "notation" });
    // Répondre deux fois ne fait pas deux cloches : l'id est DÉRIVÉ.
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL + " (Korrektur)", sprache: "pl" });
    expect(meldungen.size, "2, jamais 4").toBe(1);
  });

  it("aucun chiffre ne redescend : la cloche de retour ne parle pas de note", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    expect(JSON.stringify(meldungen.get(ANTWORT(s.id, TOMASZ))))
      .not.toMatch(/\bnote\b|zuverlaessig|bewertung|objektiv/i);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 4 — la note SUIT la décision. Répondre ne la touche pas.
//  C'est le titre même du scénario, et la preuve se mesure ici.
// ---------------------------------------------------------------
describe("S65 · la note suit la décision, jamais la réponse", () => {
  it("répondre ne pose ni ne retire aucun point de note", async () => {
    const s = await affaire();
    const avant = (await notationRepository.uebersicht()).bewertungEreignisse.length;
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    const apres = (await notationRepository.uebersicht()).bewertungEreignisse;
    expect(apres.length, "la réponse est une pièce du dossier, pas une sanction")
      .toBe(avant);
  });

  it("la décision, elle, fait bouger la note — et l'annulation la rend", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl" });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: TOMASZ,
      entscheidung: "verschuldet", begruendung: "Verspätung", entschiedenVon: "teamleiter" });
    const mit = (await notationRepository.uebersicht()).bewertungEreignisse
      .filter((e) => e.mitarbeiterId === TOMASZ);
    expect(mit.length, "la décision pose le point").toBe(1);
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: TOMASZ,
      entscheidung: "kein_verschulden", begruendung: "Zug ausgefallen",
      entschiedenVon: "teamleiter" });
    const ohne = (await notationRepository.uebersicht()).bewertungEreignisse
      .filter((e) => e.mitarbeiterId === TOMASZ);
    expect(ohne.length, "« kein Verschulden » rend les points").toBe(0);
    // Et la version de l'homme survit à la décision : on doit pouvoir relire
    // ce sur quoi elle s'est fondée.
    const { stellungnahmen } = await notationRepository.uebersicht();
    expect(stellungnahmen.find((x) => x.id === s.id).antworten[TOMASZ].text)
      .toBe(TEXT_PL);
  });

  it("bord (1) du scénario : décider deux fois ne double rien", async () => {
    const s = await affaire();
    for (let i = 0; i < 2; i++)
      await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: TOMASZ,
        entscheidung: "kein_verschulden", begruendung: "Zug ausgefallen",
        entschiedenVon: "teamleiter" });
    const punkte = (await notationRepository.uebersicht()).bewertungEreignisse
      .filter((e) => e.mitarbeiterId === TOMASZ);
    expect(punkte.length, "note stable").toBe(0);
  });
});
