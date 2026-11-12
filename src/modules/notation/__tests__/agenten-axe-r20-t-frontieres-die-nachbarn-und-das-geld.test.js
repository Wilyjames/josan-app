// ============================================================
//  03.09.2026 — R20 · TRANSVERSAL DU LIEU, VOLET « FRONTIERES NOMMEES ».
//
//  Le dossier R20 nomme cinq frontieres : R1 (ce que le bareme coute a la
//  paie), R2 (les faits venus des LN), R10 (les faits venus du terrain),
//  R6 (qui voit quoi), R17 (les relances d'Aufgaben). « Une frontiere se
//  prouve des DEUX cotes » — ce banc tient LE COTE R20 : ce que le lieu
//  offre a ses voisins, et ce qu'il n'offre pas. Le cote voisin appartient
//  au voisin ; les lignes exactes qu'il doit prouver partent en `offen`.
//
//  Les portes REELLES des voisins sont appelees ici (durchfuehrung, antraege,
//  todo) — pas simulees : c'est la seule facon qu'un cablage rompu se voie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";
import { koordinationRepository, KOORD_KEY } from "../../koordination/repository.js";
import { AUTO_QUELLEN, puenktlichkeitDelta, noteSichtbar, notationFuerMa } from "../logic.js";

const MA = "P-MA-GRENZE-1";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const ev = (id) => ((MEM[NOTATION_KEY] || {}).bewertungEreignisse || [])
  .filter((e) => e.mitarbeiterId === id);

describe("R20 · FRONTIERE R1 — ce que le bareme coute a la PAIE", () => {
  it("le cote R20 : le bareme se regle en POINTS DE NOTE, il ne porte aucun montant", async () => {
    const regeln = await notationRepository.regelnSpeichern({
      deltas: { stellungnahme: -8, tankbeleg_fehlt: -2 } });
    const plat = JSON.stringify(regeln);
    for (const geld of ["betrag", "euro", "eur", "cent", "lohn", "brutto", "netto", "stundensatz"])
      expect(plat.toLowerCase().includes(geld),
        `le bareme ne porte pas « ${geld} » : la paie ne se regle pas ici`).toBe(false);
    // Les valeurs sont des points bornes a -100, jamais des sommes.
    for (const d of Object.values(regeln.deltas)) {
      expect(typeof d).toBe("number");
      expect(d).toBeLessThanOrEqual(0);
      expect(d).toBeGreaterThanOrEqual(-100);
    }
  });

  it("le cote R20 : aucune ecriture de la notation n'ouvre un magasin de paie", async () => {
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-R1", betreff: "Verstoss", verursacher: [MA] });
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    // 05.09.2026 — DECISION n°20 DE LE PROPRIÉTAIRE (S65) : le retard se PROPOSE, la
    // note ne bouge qu'apres un OK humain. La frontiere se mesure donc sur les
    // DEUX temps — le constat, puis la decision — et pas un seul magasin de
    // paie ne s'ouvre ni a l'un ni a l'autre.
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: MA,
      minutenVerspaetung: 40, refId: "P-CHECKIN-1" });
    expect(ev(MA).length, "constate, pas encore note").toBe(1);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "40 Min.", wer: "P-el" });
    const geschrieben = Object.keys(MEM);
    for (const k of geschrieben)
      expect(/lohn|abrechn|rechnung|zahlung|gehalt|payroll/i.test(k),
        `la notation a ouvert ${k} — la frontiere R1 serait percee`).toBe(false);
    // CE QUE LE VOISIN R1 DOIT PROUVER DE SON COTE (part en `offen`) : que sa
    // paie ne LIT jamais `state:notation` — que la note ne devienne pas une
    // retenue par la bande.
    expect(ev(MA).length, "deux faits notes ici, et rien ailleurs").toBe(2);
  });
});

describe("R20 · FRONTIERES R2 / R10 — les faits venus des LN et du TERRAIN", () => {
  it("le cote R20 : la porte des faits objectifs est OUVERTE, idempotente et tracee", async () => {
    // C'est LA porte que R2 (les LN) et R10 (le terrain) empruntent.
    const posé = await notationRepository.bewertungEinmalig({
      mitarbeiterId: MA, quelle: "ln_verspaetung", delta: -3,
      refTabelle: "leistungsnachweise", refId: "P-LN-99", notiz: "LN verspaetet" });
    expect(posé, "un fait venu d'un LN se note").toBeTruthy();
    expect(AUTO_QUELLEN.includes("ln_verspaetung"),
      "et il compte dans la note OBJECTIVE, pas dans le jugement humain").toBe(true);
    // Le meme fait re-scanne ne se recompte pas : le voisin peut rejouer.
    expect(await notationRepository.bewertungEinmalig({
      mitarbeiterId: MA, quelle: "ln_verspaetung", delta: -3, refId: "P-LN-99" })).toBe(null);
    // Et le fait ANNULE se reprend : le voisin peut se dedire.
    const { entfernt } = await notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: MA, quelle: "ln_verspaetung", refId: "P-LN-99" });
    expect(entfernt, "le voisin peut retirer ce qu'il a pose").toBe(1);
    expect(ev(MA).length).toBe(0);
  });

  it("le cote R20 : un fait du terrain ne CONDAMNE pas — il alimente l'objectif, jamais la Schuldfrage", async () => {
    await notationRepository.bewertungEinmalig({ mitarbeiterId: MA, quelle: "tankbeleg_fehlt",
      delta: -2, refTabelle: "tankbelege", refId: "P-TB-9" });
    const n = notationFuerMa(ev(MA), MA, 100);
    expect(n.objektiv, "l'objectif bouge").toBe(98);
    expect((MEM[NOTATION_KEY] || {}).stellungnahmen || [],
      "et AUCUNE mise en cause ne nait toute seule (Wortlaut 117)").toEqual([]);
    expect(ev(MA).every((e) => e.quelle !== "stellungnahme"),
      "aucun point de Schuldfrage n'a ete pose sans main humaine").toBe(true);
  });

  it("le cote R20 : le check-in du terrain se traduit au BAREME REGLE, pas a une constante", async () => {
    await notationRepository.regelnSpeichern({
      puenktlichkeit: { bonus: 2, toleranzMinuten: 3, leichtMinuten: 10,
        leichtDelta: -4, starkDelta: -9 } });
    const { regeln } = await notationRepository.uebersicht();
    expect(puenktlichkeitDelta(0, regeln), "a l'heure : le bonus REGLE").toBe(2);
    expect(puenktlichkeitDelta(2, regeln), "sous la tolerance : rien").toBe(0);
    expect(puenktlichkeitDelta(8, regeln), "retard leger : le delta REGLE").toBe(-4);
    expect(puenktlichkeitDelta(45, regeln), "retard fort").toBe(-9);
    const e = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: MA,
      minutenVerspaetung: 45, refId: "P-CHECKIN-2" });
    expect(e.delta, "et la porte du voisin pose bien CE delta").toBe(-9);
    expect(e.notiz, "avec le fait qui l'explique").toContain("45");
  });
});

describe("R20 · FRONTIERE R6 — qui voit quoi", () => {
  it("le cote R20 : la note n'a qu'UNE porte de visibilite, et elle se ferme sur le Mitarbeiter", () => {
    expect(noteSichtbar("einsatzleiter")).toBe(true);
    expect(noteSichtbar(null), "sans drole, aucune note (Wortlaut 32)").toBe(false);
    // CE QUE R6 DOIT PROUVER DE SON COTE (part en `offen`) : qu'aucun profil
    // Mitarbeiter ne recoit de `drole`, et que la RLS serveur refuse
    // `state:notation` a un jeton MA. Ce banc ne peut prouver que la regle
    // COTE UI ; le verrou reel est au reseau, et il se joue chez R6.
    expect(typeof noteSichtbar("chefin")).toBe("boolean");
  });
});

describe("R20 · FRONTIERE R17 — les relances d'Aufgaben", () => {
  it("le cote R20 : une Aufgabe en retard se DIT en retard, avec de quoi relancer", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Relance-faehig", quelle: "zugewiesen",
      zugewiesenVon: "P-teamleiter", deadline: "2020-01-01T00:00:00.000Z" });
    const { todos } = await koordinationRepository.uebersicht();
    const { istUeberfaellig, ueberwachung } = await import("../../koordination/logic.js");
    expect(istUeberfaellig(todos[0], new Date()), "R20 declare le retard").toBe(true);
    const [zeile] = ueberwachung(todos);
    // Ce que R17 a besoin de lire pour relancer, et rien de moins :
    expect(zeile.ueberfaellig).toBe(true);
    expect(zeile.zugewiesenVon, "QUI relancer").toBe("P-teamleiter");
    expect(zeile.besitzerRolle, "QUI est relance").toBe("lohn");
    expect(zeile.deadline, "DEPUIS QUAND").toBeTruthy();
    expect(zeile.titel, "et SUR QUOI").toBe("Relance-faehig");
    expect(t.id).toBeTruthy();
    // CE QUE R17 DOIT PROUVER DE SON COTE (part en `offen`) : que sa relance
    // LIT bien `ueberwachung`/`istUeberfaellig` de koordination et n'en
    // redefinit pas une seconde — deux definitions du retard, c'est deux
    // verites (la lecon de la ligne `todo/logic.js:107`, deja payee).
    expect((MEM[KOORD_KEY] || {}).todos.length).toBe(1);
  });
});
