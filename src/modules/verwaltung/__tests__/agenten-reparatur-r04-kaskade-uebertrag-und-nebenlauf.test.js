// ============================================================
//  03.09.2026 · REPARATIONS DU TICK — R04 (+ R18, meme cascade)
//
//  Les quatre defauts que les agents R04/R07 ont MESURES a 15 h sans les
//  reparer, repares ici et prouves par des it() VERTS (jamais it.fails) :
//
//   1. (R04, mittel) le retrait d'un Mitarbeiter laissait une demande de
//      liberation « offen » dans la file de l'Einsatzleitung.
//   2. (R18, mittel, meme cascade) aucune cascade « Mitarbeiter supprime →
//      ses Antraege » : les Urlaub/Krank du partant survivaient entiers.
//   3. (R04, leicht) le declencheur qui DOCUMENTE le Verfall sautait le 30.03
//      lui-meme : le report etait deja mort, la ligne n'arrivait que le 31.
//   4. (R04, leicht) `urlaubSpeichern` ecrivait `genommen` depuis les quatre
//      chiffres du formulaire — une approbation concurrente etait ecrasee par
//      la valeur lue a l'OUVERTURE de la fiche.
//
//  Tout se joue par les PORTES REELLES du module, sur le magasin en memoire.
//  n°158 tenu partout : chaque ecriture de decision est relue au Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, ANTRAEGE_KEY } from "../repository.js";
import { uebertragGueltig, urlaubRest } from "../logic.js";
import { FREIGABE_WORT, FREIGABE_ZEICHEN } from "../../abwesenheit/logic.js";

const MA = "P-REP-ma";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  ① + ② LA CASCADE DU RETRAIT — LA FILE ET LES ANTRAEGE
// ============================================================
describe("REPARE ① — le retrait ferme la file de liberation de l'Einsatzleitung", () => {
  it("la demande « offen » d'un homme retire devient « entfallen », avec son motif et sa trace", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-REP-1", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-REP-1", maId: MA, maName: "Rep Mann", von: "2026-06-01", bis: "2026-06-05",
      schichten: [{ baustelle: "B1", datum: "2026-06-02" }] });
    expect((await verwaltungRepository.einsatzFreigaben()).filter((f) => f.status === "offen"),
      "avant : la file porte la demande").toHaveLength(1);

    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect(r.freigaben, "le compte rendu DIT combien de demandes sont tombees").toBe(1);

    expect((await verwaltungRepository.einsatzFreigaben()).filter((f) => f.status === "offen"),
      "apres : plus une seule demande ouverte pour un homme qui n'existe plus").toHaveLength(0);
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "A-REP-1");
    // « entfallen » n'est ni « abgelehnt » (personne n'a tranche) ni
    // « hinfaellig » (aucun storno) : le conge n'a pas ete refuse, son
    // destinataire a quitte la maison. Le mot juste, comme au renvoi n°14.
    expect(f.status).toBe("entfallen");
    expect(f.grund).toBe("Mitarbeiter entfernt — keine Freigabe mehr möglich");
    expect(f.entschiedenVon, "n°227 : rien ne bouge sans un humain").toBe("Chefin Josan");
    expect(f.entschiedenAm).toBeTruthy();
    // Rien n'est detruit : la demande se relit dans son etat FINAL (n°430).
    expect(f.von).toBe("2026-06-01");
    expect(f.schichten, "ce qui etait en jeu reste lisible").toHaveLength(1);
  });

  it("l'ecran de la file sait DIRE le quatrieme etat — son mot et son signe, pas la croix du refus", async () => {
    // Renvoi n°14 : « hinfaellig » n'est pas « abgelehnt » ; « entfallen » non
    // plus. Sans cette entree, l'ecran retombait sur le mot brut du statut.
    expect(FREIGABE_WORT.entfallen).toBe("entfallen");
    expect(FREIGABE_ZEICHEN.entfallen, "le signe de la question qui ne se pose plus").toBe("⊘");
    expect(FREIGABE_ZEICHEN.entfallen, "jamais la croix du refus")
      .not.toBe(FREIGABE_ZEICHEN.abgelehnt);
  });

  it("n°158 — la fermeture porte son avant → apres, son motif et son humain", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-REP-2", maId: MA, maName: "Rep Mann", von: "2026-07-01", bis: "2026-07-02" });
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    const e = (await verlaufListe("verwaltung")).filter((x) => x.aktion === "einsatz_freigabe_entfallen");
    expect(e, "une ligne, et une seule").toHaveLength(1);
    expect(e[0].vorher).toBe("offen");
    expect(e[0].nachher).toBe("entfallen");
    expect(e[0].grund).toBe("Mitarbeiter entfernt");
    expect(e[0].akteur).toBe("Chefin Josan");
    expect(e[0].details.mitarbeiterId).toBe(MA);
  });

  it("les demandes DEJA tranchees ne se reecrivent pas, et celles des AUTRES ne bougent pas", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-REP-3", maId: MA, maName: "Rep Mann", von: "2026-07-01", bis: "2026-07-02" });
    await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: "A-REP-3", status: "freigegeben", akteur: "Einsatzleitung" });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-REP-4", maId: "P-REP-autre", maName: "Autre", von: "2026-07-01", bis: "2026-07-02" });

    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect(r.freigaben, "rien d'ouvert pour lui : rien a fermer").toBe(0);
    const alle = await verwaltungRepository.einsatzFreigaben();
    expect(alle.find((x) => x.antragId === "A-REP-3").status,
      "une decision prise ne se reprend pas").toBe("freigegeben");
    expect(alle.find((x) => x.antragId === "A-REP-4").status,
      "le voisin garde sa demande").toBe("offen");
  });

  it("le geste est idempotent : rejoue, il ne ferme rien deux fois et n'ecrit pas de seconde ligne", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-REP-5", maId: MA, maName: "Rep Mann", von: "2026-07-01", bis: "2026-07-02" });
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    const zweitens = await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect(zweitens.freigaben).toBe(0);
    expect((await verlaufListe("verwaltung")).filter((x) => x.aktion === "einsatz_freigabe_entfallen"))
      .toHaveLength(1);
  });
});

describe("REPARE ② — la meme cascade atteint les Antraege du partant (state:antraege)", () => {
  it("les Urlaub/Krank du demandeur parti sont ARCHIVES, jamais detruits, et traces un par un", async () => {
    await sSet(ANTRAEGE_KEY, [
      { id: "AN-1", mitarbeiterId: MA, name: "Rep Mann", typ: "urlaub", status: "genehmigt",
        von: "2026-06-01", bis: "2026-06-05" },
      { id: "AN-2", mitarbeiterId: MA, name: "Rep Mann", typ: "krank", status: "eingereicht",
        von: "2026-07-01", bis: "2026-07-03" },
      { id: "AN-3", mitarbeiterId: "P-REP-autre", name: "Autre", typ: "urlaub", status: "genehmigt",
        von: "2026-06-01", bis: "2026-06-02" },
    ]);
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect(r.antraege, "deux demandes, et le compte rendu le dit").toBe(2);

    const alle = await sGet(ANTRAEGE_KEY, []);
    expect(alle, "rien n'est detruit — trois lignes, comme avant").toHaveLength(3);
    const par = Object.fromEntries(alle.map((a) => [a.id, a]));
    expect(par["AN-1"].deletedAt).toBeTruthy();
    expect(par["AN-1"].archiviertGrund).toBe("mitarbeiter_entfernt");
    expect(par["AN-1"].status, "l'etat d'avant reste lisible : elle n'a pas ete refusee").toBe("genehmigt");
    expect(par["AN-2"].deletedAt).toBeTruthy();
    expect(par["AN-3"].deletedAt, "le voisin n'est pas touche").toBeFalsy();

    const spur = (await verlaufListe("verwaltung")).filter((x) => x.aktion === "antrag_archiviert");
    expect(spur, "une ligne PAR piece (n°158)").toHaveLength(2);
    expect(spur.map((x) => x.ref).sort()).toEqual(["AN-1", "AN-2"]);
    const l1 = spur.find((x) => x.ref === "AN-1");
    expect(l1.vorher, "son avant : l'etat qu'elle portait").toBe("genehmigt");
    expect(l1.grund).toBe("Mitarbeiter entfernt");
    expect(l1.akteur).toBe("Chefin Josan");
    expect(l1.details).toMatchObject({ mitarbeiterId: MA, typ: "urlaub", von: "2026-06-01", bis: "2026-06-05" });
  });

  it("l'identifiant d'abord : un homonyme ne part pas avec lui (doctrine U0.1)", async () => {
    await sSet(ANTRAEGE_KEY, [
      { id: "AN-H", mitarbeiterId: "P-REP-jumeau", name: "Rep Mann", typ: "urlaub", status: "genehmigt",
        von: "2026-06-01", bis: "2026-06-02" },
    ]);
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect(r.antraege, "le meme NOM ne suffit pas — c'est l'id qui designe").toBe(0);
    expect((await sGet(ANTRAEGE_KEY, []))[0].deletedAt).toBeFalsy();
  });

  it("idempotent, et un magasin voisin illisible ne fait pas echouer le retrait", async () => {
    await sSet(ANTRAEGE_KEY, [{ id: "AN-I", mitarbeiterId: MA, typ: "urlaub", status: "genehmigt" }]);
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect((await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt")).antraege).toBe(0);
    expect((await verlaufListe("verwaltung")).filter((x) => x.aktion === "antrag_archiviert")).toHaveLength(1);
    // Best-effort : une clef qui ne rend pas une liste ne casse pas la cascade.
    for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(ANTRAEGE_KEY, { pas: "une liste" });
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-REP-Typ", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA, typId: t.id, ablaufAm: "2027-01-01" });
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");
    expect(r.archiviert, "le geste d'ICI aboutit quand meme").toBe(1);
    expect(r.antraege).toBe(0);
  });
});

// ============================================================
//  ③ LE VERFALL DU 30.03 S'ECRIT LE 30.03
// ============================================================
describe("REPARE ③ — le declencheur du Verfall ne saute plus le 30.03", () => {
  // Le garde etait `isoDay(now) <= "<jahr>-03-30"` : le 30.03 a 00:00 le report
  // est DEJA mort (`uebertragGueltig` compare `now < <jahr>-03-30T00:00:00`),
  // le solde affiche a deja perdu ses jours — et rien ne l'ecrivait. Un jour
  // entier ou l'app retirait des jours de conge sans dire pourquoi.
  const KONTO = { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 };

  it("la regle du report et celle du declencheur parlent du MEME jour", () => {
    // Ce que la lecture dit : le 29 a 23:00 le report vit, le 30 a 00:00 il est mort.
    expect(uebertragGueltig(KONTO, new Date("2026-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig(KONTO, new Date("2026-04-01T00:00:00")),
      "le 30.03 a 00:00 le report est mort").toBe(false);
    expect(urlaubRest(KONTO, new Date("2026-03-31T23:00:00"))).toBe(29);
    expect(urlaubRest(KONTO, new Date("2026-04-01T00:00:00")),
      "cinq jours ont disparu du solde ce jour-la").toBe(24);
    // Et ce que le declencheur fait, desormais : la MEME borne. Le garde est
    // relu en source — c'est un `useEffect`, il n'y a pas de porte a appeler
    // (le depot ne porte ni jsdom ni @testing-library/react).
    // Le garde du Verfall est un `useEffect` : pas de porte a appeler, on relit
    // la source (meme technique que les bancs KETTE du depot).
    const src = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    // 27.10.2026 (R3.2 F3) : le garde lit la date de la règle elle-même (01.04).
    expect(src, "le garde lit la même date que la règle")
      .toContain("if (isoDay(now) < uebertragVerfaelltAm(jahr)) return;");
    expect(src, "l'ancienne borne, celle qui documentait un jour trop tard, a disparu")
      .not.toContain("if (isoDay(now) <= `${jahr}-03-30`) return;");
  });

  it("la porte qui DOCUMENTE le Verfall n'ecrit qu'une ligne par annee, et elle nomme les hommes", async () => {
    const un = await verwaltungRepository.uebertragVerfallBuchen({
      jahr: 2026, betroffene: ["Rep Mann (5)"], akteur: "System" });
    expect(un.schonGebucht).toBe(false);
    // Rejouee le 30.03 puis le 31.03 puis a chaque rendu : une seule ligne.
    for (let i = 0; i < 5; i++)
      expect((await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: [], akteur: "System" }))
        .schonGebucht, "marque anti-double dans le magasin").toBe(true);
    const spur = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaub_uebertrag_verfallen");
    expect(spur, "un seul Verfall documente pour 2026").toHaveLength(1);
    expect(spur[0].details.jahr).toBe(2026);
    expect(spur[0].details.betroffene, "le Verfall NOMME qui il touche, et de combien")
      .toEqual(["Rep Mann (5)"]);
    expect(spur[0].grund).toMatch(/31\.03/);   // 27.10.2026 (F3) : « verfällt nach dem 31.03 »
    // L'annee suivante repart : le fait est annuel, la marque aussi.
    expect((await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2027, betroffene: [], akteur: "System" }))
      .schonGebucht).toBe(false);
  });
});

// ============================================================
//  ④ LE FORMULAIRE ECRIT SA DIFFERENCE, PAS SON CHIFFRE
// ============================================================
describe("REPARE ④ — une approbation concurrente n'est plus ecrasee par le formulaire", () => {
  it("LE SCENARIO MESURE : fiche ouverte a 9 h, approbation a 9 h 02, « Speichern » a 9 h 05", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 5, uebertrag: 0, jahr: 2026 }, "Ida");
    // 9 h — l'ecran OUVRE la fiche et lit ce qu'elle porte.
    const gesehen = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(gesehen.genommen).toBe(5);
    // 9 h 02 — une approbation de conge passe par l'autre porte : +5 jours.
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-REP-NEB", von: "2026-06-01", bis: "2026-06-05", akteur: "Einsatzleitung" });
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[MA].genommen).toBe(10);
    // 9 h 05 — la Verwaltung corrige l'ANSPRUCH (26) et ne touche PAS a `genommen`.
    await verwaltungRepository.urlaubSpeichern(MA, {
      anspruch: 26, genommen: 5, uebertrag: 0, jahr: 2026,
      basis: { anspruch: gesehen.anspruch, genommen: gesehen.genommen, uebertrag: gesehen.uebertrag },
    }, "Ida");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.anspruch, "ce que l'humain a VOULU changer est ecrit").toBe(26);
    expect(k.genommen, "ce qu'il n'a pas touche n'ecrase rien : les 10 jours tiennent").toBe(10);
    expect(k.zugeordnetVon, "n°227 : la correction porte un nom").toBe("Ida");
  });

  it("une correction VOULUE de `genommen` passe toujours — c'est une difference, pas un veto", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 5, uebertrag: 0, jahr: 2026 }, "Ida");
    const gesehen = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    // L'humain retire 2 jours a la main pendant qu'une approbation en ajoute 5.
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-REP-NEB2", von: "2026-06-01", bis: "2026-06-05", akteur: "Einsatzleitung" });
    await verwaltungRepository.urlaubSpeichern(MA, {
      anspruch: 24, genommen: 3, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 24, genommen: gesehen.genommen, uebertrag: 0 },
    }, "Ida");
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[MA].genommen,
      "10 (frais) − 2 (l'intention de l'humain) = 8 — les deux gestes comptent").toBe(8);
  });

  it("la difference ne descend jamais sous zero, et le registre gebuchteAntraege survit (JOSAN-P1-026)", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-REP-REG", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    await verwaltungRepository.urlaubSpeichern(MA, {
      anspruch: 26, genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 24, genommen: 5, uebertrag: 0 },
    }, "Ida");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.genommen, "5 − 5 = 0, jamais un negatif invente (n°215)").toBe(0);
    expect(k.gebuchteAntraege, "le registre des Antraege decomptes SURVIT a la saisie")
      .toBeTruthy();
    // Et le storno retrouve donc son entree : les jours sont rendus juste.
    const st = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-REP-REG", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    expect(st, "le storno sait combien rendre").toBeTruthy();
  });

  it("sans `basis` (appelant ancien, import), la saisie fait foi — la compatibilite est tenue", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 5, uebertrag: 3, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 20, genommen: 2, uebertrag: 1, jahr: 2026 }, "Ida");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect([k.anspruch, k.genommen, k.uebertrag]).toEqual([20, 2, 1]);
    // Et la correction manuelle reste TRACEE, avec son avant → apres (n°228).
    const spur = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaubkonto_korrigiert");
    expect(spur.length).toBeGreaterThanOrEqual(2);
    expect(spur.some((e) => e.vorher === "24/5/3" && e.nachher === "20/2/1")).toBe(true);
  });
});
