// ============================================================
//  R19 · RECETTES ET STATISTIQUE — LA BATTERIE JOUÉE EN MACHINE (03.09.2026)
//  A1 (les droits) · A4 (les déclencheurs) · A5 (les bords) · A7 (la panne) ·
//  A8 (les six langues, la part jouable en machine) · A10 (orphelins et
//  cascades) · A12 (le temps) · A14 (le poids) · A15 (les clauses du Wortlaut)
//  TRANSVERSAL : panne, frontières nommées (R6, R8, R5, R2).
//
//  CE QUE CE BANC JOUE, ET PAR OÙ. Les portes réelles du territoire sur le
//  magasin en mémoire (`setDemo(true)`), plus les DEUX CÔTÉS des frontières
//  qu'il nomme : `lib/roles.js` (R6, la matrice des droits),
//  `lib/baustelleCascade.js` (R8, la cascade d'un chantier supprimé),
//  `src/i18n.auto.js` (le dictionnaire des six langues, lu — jamais écrit).
//
//  CE QU'IL NE PEUT PAS DIRE : A9, l'écran (aucun navigateur), et la moitié
//  d'A8 qui se voit — un libellé traduit peut encore déborder de sa tuile.
//  Ces deux-là partent à la ronde, nommément.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository, STATISTIK_KEY } from "../repository.js";
import { baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { schreibRollen, darfSchreiben, ansichtenVon, DROLE_START } from "../../../lib/roles.js";
import auto from "../../../i18n.auto.js";
import {
  rentabilitaetJeBaustelle, kostenInventar, offeneVorschlaege, giltInZeitraum,
  periodenKey, periodenTitel, inPeriode, eigeneKostenFehler, kostenmodell,
  PERIODEN, periodeLabel, ZUORDNUNG_STATUS, zuordnungStatusInfo,
  KOSTEN_WIRKUNG, WIRKUNG_META, BASIS_WORT, RHYTHMUS, rhythmusLabel,
  EINHEIT, einheitLabel, KRAFTSTOFF_MODUS_WORT, kraftstoffModusInfo,
} from "../logic.js";

const BAU_A = "P-Karlsruhe Gbf";
const BAU_B = "P-Güterbahnhof Karlsruhe";
const ANKER = "2026-07-15";
const EINSAETZE = [
  { id: "e1", date: "2026-07-06", baustelle: BAU_A, kunde: "DB", wi: "2026-W28", tag: "Mo", wirk: { zaehlt: true } },
  { id: "e2", date: "2026-07-07", baustelle: BAU_A, kunde: "DB", wi: "2026-W28", tag: "Di", wirk: { zaehlt: true } },
  { id: "e3", date: "2026-08-04", baustelle: BAU_B, kunde: "DB", wi: "2026-W32", tag: "Di", wirk: { zaehlt: true } },
];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Statistiker" });
});

// ------------------------------------------------------------
//  A1 · LES DROITS DU LIEU — la frontière R6, prouvée des DEUX côtés
// ------------------------------------------------------------
describe("R19 · A1 — qui voit le cockpit, qui zuordnet, qui règle la répartition", () => {
  it("côté R6 : la Kosten-Zuordnung n'est écrivable que par master, chefin et statistiker", () => {
    expect(schreibRollen("kosten")).toEqual(["master", "chefin", "statistiker"]);
    expect(darfSchreiben("kosten", "statistiker")).toBe(true);
    expect(darfSchreiben("kosten", "chefin")).toBe(true);
    // Les métiers qui NOURRISSENT les chiffres n'ont pas le droit de décider à
    // quel chantier un euro appartient — c'est la moitié de l'entrée 155 :
    // UNE seule autorité.
    for (const fremd of ["lohn", "kraftstoff", "verwaltung", "material", "fuhrpark", "teamleiter", "einsatzleiter"])
      expect(darfSchreiben("kosten", fremd), fremd).toBe(false);
  });

  it("côté R19 : le Statistiker a bien les écrans d'argent, et un profil de saisie ne les a PAS", () => {
    const stat = ansichtenVon("statistiker");
    for (const ecran of ["rentab", "statzuord", "statkosten", "defizit", "finanzen"])
      expect(stat, `le Statistiker perdrait ${ecran}`).toContain(ecran);
    expect(DROLE_START.statistiker, "il atterrit sur la Rentabilität").toBe("rentab");
    // Le Kraftstoff-Manager alimente la colonne Kraftstoff ; il ne lit pas la
    // rentabilité des chantiers.
    for (const ecran of ["rentab", "statzuord", "defizit"])
      expect(ansichtenVon("kraftstoff"), ecran).not.toContain(ecran);
    // Un rôle inconnu n'hérite d'aucun écran (jamais un droit par défaut).
    expect(ansichtenVon("inexistant")).toEqual([]);
  });

  it("la matrice est une COPIE : personne ne peut élargir ses droits en mutant la liste rendue", () => {
    const liste = schreibRollen("kosten");
    liste.push("lohn");
    expect(schreibRollen("kosten")).toEqual(["master", "chefin", "statistiker"]);
  });
});

// ------------------------------------------------------------
//  A4 · LES DÉCLENCHEURS — chaque promesse chiffrée a son mécanisme
// ------------------------------------------------------------
describe("R19 · A4 — les déclencheurs : une décision propage, un panneau compte comme le moteur", () => {
  it("le badge des Vorschläge ouverts SUIT la décision, geste après geste", async () => {
    const positionen = [
      { id: "kp-1", kategorie: "frei", betrag: 100, datum: "2026-07-08", baustelle: BAU_A },
      { id: "kp-2", kategorie: "frei", betrag: 200, datum: "2026-07-09", baustelle: BAU_B },
    ];
    expect(offeneVorschlaege(positionen, {})).toBe(2);
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "bestaetigt", akteur: "Wilfrid" });
    let S = await statistikRepository.uebersicht();
    expect(offeneVorschlaege(positionen, S.zuordnungen)).toBe(1);
    // Défaire ramène la question : le compteur ne se fige pas à la baisse.
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "vorschlag", akteur: "Wilfrid" });
    S = await statistikRepository.uebersicht();
    expect(offeneVorschlaege(positionen, S.zuordnungen)).toBe(2);
  });

  it("le panneau (Kosten-Inventar) compte les MÊMES euros que le moteur — n°85 tenu", () => {
    // Un coût au TAUX : 10 €/Einsatztag. Deux Einsatztage sur BAU_A en 07/2026.
    const kp = { id: "kp-3", kategorie: "frei", satzModus: "satz", satz: 10,
      einheit: "einsatztag", datum: "2026-07-08" };
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      kostenPositionen: [kp], decisions: {}, periode: "monat", ankerIso: ANKER });
    const inv = kostenInventar({ kostenPositionen: [kp], periode: "monat", ankerIso: ANKER,
      satzBasis: res.basis });
    const zeile = inv.find((x) => x.kategorie === "frei");
    expect(res.basis.einsatztag).toBe(2);
    expect(res.pauschal.gesamt).toBe(20);
    expect(zeile.summe, "le panneau et le moteur ne disent pas le même euro").toBe(20);
  });
});

// ------------------------------------------------------------
//  A5 · LES BORDS
// ------------------------------------------------------------
describe("R19 · A5 — les bords : le mois vide, le chantier sans recette, le Defizit", () => {
  it("un mois sans rien ne casse pas et n'invente aucun chiffre", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: {},
      kostenPositionen: [], decisions: {}, periode: "monat", ankerIso: "2026-12-15" });
    expect(res.zeilen).toEqual([]);
    expect(res.summe.kosten).toBe(0);
    expect(res.summe.gewinn).toBe(0);
    expect(res.summe.marge, "une marge sur rien serait un mensonge").toBeNull();
    expect(res.pauschal.gesamt).toBe(0);
    expect(res.summe.defizitaer).toBe(0);
  });

  it("un chantier SANS recette n'est pas déclaré déficitaire — il est incomplet (S-116/S-120)", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: {},
      kostenPositionen: [{ id: "k", kategorie: "frei", betrag: 500, datum: "2026-07-08", baustelle: BAU_A }],
      decisions: {}, periode: "monat", ankerIso: ANKER });
    const a = res.zeilen.find((z) => z.baustelle === BAU_A);
    expect(a.kosten).toBe(500);
    expect(a.defizit, "on condamnait un chantier parce que sa facture n'est pas saisie").toBe(false);
    expect(a.erloesFehlt).toBe(true);
    expect(a.marge).toBeNull();
    expect(res.summe.defizitaer).toBe(0);
    expect(res.summe.erloesFehlt).toBe(1);
  });

  it("Defizit négatif ET positif : dès qu'un euro de recette existe, le verdict redevient arithmétique", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 100, e2: 100 },
      kostenPositionen: [{ id: "k", kategorie: "frei", betrag: 500, datum: "2026-07-08", baustelle: BAU_A }],
      decisions: {}, periode: "monat", ankerIso: ANKER });
    const a = res.zeilen.find((z) => z.baustelle === BAU_A);
    expect(a.erloes).toBe(200);
    expect(a.gewinn).toBe(-300);
    expect(a.defizit).toBe(true);
    expect(a.marge).toBe(-150);
    const gut = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 5000 },
      kostenPositionen: [{ id: "k", kategorie: "frei", betrag: 500, datum: "2026-07-08", baustelle: BAU_A }],
      decisions: {}, periode: "monat", ankerIso: ANKER });
    const b = gut.zeilen.find((z) => z.baustelle === BAU_A);
    expect(b.gewinn).toBe(4500);
    expect(b.defizit).toBe(false);
    expect(b.marge).toBe(90);
  });

  it("un montant à la virgule décimale et un centime impair : rien ne se perd à l'arrondi", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000, e3: 1000 },
      kostenPositionen: [{ id: "k", kategorie: "steuern", betrag: 100.01, datum: "2026-07-08" }],
      decisions: {}, periode: "jahr", ankerIso: ANKER });
    expect(res.pauschal.gesamt).toBe(100.01);
    // Le résidu d'arrondi va à la plus grosse part — il ne s'évapore pas.
    expect(res.pauschal.verteilt).toBe(100.01);
    const somme = res.zeilen.reduce((s, z) => s + z.pauschalUmlage, 0);
    expect(Math.round(somme * 100)).toBe(10001);
  });
});

// ------------------------------------------------------------
//  A7 · LA PANNE — la saisie qui NE S'EFFACE PAS (entrée 106)
// ------------------------------------------------------------
describe("R19 · A7 et TRANSVERSAL-panne — la coupure, et rien compté deux fois au retour", () => {
  it("la saisie tient à la coupure : ce qui est écrit se relit tel quel après un redémarrage à froid", async () => {
    const neu = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Schienenklemmen", betrag: 749.5,
      datum: "2026-07-08", verteilungsregel: "direkt", baustelle: BAU_A, akteur: "Wilfrid" });
    // « la coupure » : on jette tout ce qui est en RAM d'application et on
    // relit le magasin par la porte brute, comme au redémarrage.
    const roh = await sGet(STATISTIK_KEY, null);
    expect(roh, "le magasin est vide après la coupure — la saisie s'est effacée").toBeTruthy();
    const wieder = (roh.eigeneKosten || []).find((x) => x.id === neu.id);
    expect(wieder, "entrée 106 : la saisie qui s'efface toute seule").toBeTruthy();
    expect(wieder.betrag).toBe(749.5);
    expect(wieder.baustelle).toBe(BAU_A);
  });

  it("l'import interrompu puis REJOUÉ ne compte rien deux fois — la reprise porte le même id", async () => {
    const eins = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Lieferung 4711", betrag: 300,
      datum: "2026-07-08", verteilungsregel: "direkt", baustelle: BAU_A, akteur: "Wilfrid" });
    // La reprise renvoie la MÊME position (même id) : c'est une mise à jour,
    // pas une seconde ligne. Sans cet id, le rejeu doublerait la facture.
    await statistikRepository.eigeneKostenSpeichern({
      id: eins.id, kategorie: "material", bezeichnung: "Lieferung 4711", betrag: 300,
      datum: "2026-07-08", verteilungsregel: "direkt", baustelle: BAU_A, akteur: "Wilfrid" });
    const S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten).toHaveLength(1);
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      kostenPositionen: S.eigeneKosten, decisions: S.zuordnungen, periode: "monat", ankerIso: ANKER });
    expect(res.zeilen.find((z) => z.baustelle === BAU_A).material).toBe(300);
    // Et la reprise se LIT : le journal la nomme « geändert », pas « erfasst ».
    const log = await verlaufListe("statistik");
    expect(log.filter((e) => e.aktion === "eigene_kosten_erfasst")).toHaveLength(1);
    expect(log.filter((e) => e.aktion === "eigene_kosten_geaendert")).toHaveLength(1);
  });

  it("une saisie REFUSÉE n'écrit rien du tout — un magasin à moitié écrit serait pire qu'un refus", async () => {
    await expect(statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", betrag: -5, datum: "2026-07-08", akteur: "Wilfrid" })).rejects.toThrow();
    const S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten).toEqual([]);
    expect(await verlaufListe("statistik")).toEqual([]);
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES — frontière R8
// ------------------------------------------------------------
describe("R19 · A10 — le chantier supprimé et ce que ce territoire en garde (frontière R8)", () => {
  it("côté R8 : la cascade emporte les Kosten du Statistiker ET leurs décisions", async () => {
    await statistikRepository.eigeneKostenSpeichern({ kategorie: "material",
      bezeichnung: "Kabel", betrag: 300, datum: "2026-07-08",
      verteilungsregel: "direkt", baustelle: BAU_A, akteur: "Wilfrid" });
    const bleibt = await statistikRepository.eigeneKostenSpeichern({ kategorie: "material",
      bezeichnung: "Muffen", betrag: 120, datum: "2026-07-08",
      verteilungsregel: "direkt", baustelle: BAU_B, akteur: "Wilfrid" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-fremd", status: "manuell",
      baustelle: BAU_A, akteur: "Wilfrid" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-anders", status: "manuell",
      baustelle: BAU_B, akteur: "Wilfrid" });

    await baustelleSidecarsLoeschen({ baustelle: BAU_A, refs: [], maps: new Map() },
      { wer: "Disposition", grund: "Baustelle geloescht" });

    const S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten.map((x) => x.id)).toEqual([bleibt.id]);
    expect(S.zuordnungen["kp-fremd"], "une décision pointe encore un chantier supprimé").toBeUndefined();
    expect(S.zuordnungen["kp-anders"], "la cascade a emporté le voisin").toBeTruthy();
  });

  it("côté R19 : une facture ORPHELINE (aucun Einsatz sur son chantier) reste VISIBLE, jamais perdue", () => {
    // Le chantier n'a aucun Einsatz dans la période : sa ligne est CRÉÉE pour
    // porter le coût. « Un montant écarté doit rester visible, jamais
    // s'évaporer » (la loi écrite deux fois dans logic.js).
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      kostenPositionen: [{ id: "k", kategorie: "frei", betrag: 480, datum: "2026-07-08",
        baustelle: "P-Stillgelegt" }],
      decisions: {}, periode: "monat", ankerIso: ANKER });
    const waise = res.zeilen.find((z) => z.baustelle === "P-Stillgelegt");
    expect(waise, "les 480 € n'existent nulle part").toBeTruthy();
    expect(waise.sonstige).toBe(480);
    expect(waise.anzahl).toBe(0);
    expect(waise.erloesFehlt).toBe(true);
    expect(res.summe.kosten).toBe(480);
  });

  it("le matériel d'un chantier sans Einsatz de la période ne s'évapore pas non plus (D8, réparé)", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      materialJeBaustelle: { "P-Ohne-Einsatz": 500 },
      periode: "monat", ankerIso: ANKER });
    const total = res.summe.material + res.pauschal.gesamt + res.pauschal.nichtUmgelegt
      + res.pauschal.nichtZugeordnet;
    expect(total).toBe(500);
    expect(res.zeilen.find((z) => z.baustelle === "P-Ohne-Einsatz").material).toBe(500);
  });
});

// ------------------------------------------------------------
//  A12 · LE TEMPS — l'Einsatzzeitraum, les mois comparés, la période close
// ------------------------------------------------------------
describe("R19 · A12 — le temps : l'Einsatzzeitraum (entrée 18) et les mois comparés", () => {
  it("un coût à période précise ne pèse QUE dans sa fenêtre — hors d'elle, il ne concerne pas le chantier", () => {
    const kp = { id: "k", kategorie: "frei", betrag: 900, datum: "2026-07-08",
      baustelle: BAU_A, von: "2026-07-01", bis: "2026-07-31" };
    expect(giltInZeitraum(kp, "2026-07-15")).toBe(true);
    expect(giltInZeitraum(kp, "2026-08-15")).toBe(false);
    const juli = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      kostenPositionen: [kp], decisions: {}, periode: "monat", ankerIso: "2026-07-15" });
    const august = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e3: 1000 },
      kostenPositionen: [kp], decisions: {}, periode: "monat", ankerIso: "2026-08-15" });
    expect(juli.zeilen.find((z) => z.baustelle === BAU_A).sonstige).toBe(900);
    expect(august.summe.kosten, "un coût de juillet pèse encore en août").toBe(0);
  });

  it("deux mois comparés : chaque période porte SES Einsätze, et l'ancre le dit", () => {
    const juli = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000, e2: 1000, e3: 4000 },
      periode: "monat", ankerIso: "2026-07-15" });
    const august = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000, e2: 1000, e3: 4000 },
      periode: "monat", ankerIso: "2026-08-15" });
    expect(juli.ankerKey).toBe(periodenKey("2026-07-15", "monat"));
    expect(juli.zeilen.map((z) => z.baustelle)).toEqual([BAU_A]);
    expect(juli.summe.erloes).toBe(2000);
    expect(august.zeilen.map((z) => z.baustelle)).toEqual([BAU_B]);
    expect(august.summe.erloes).toBe(4000);
    // Le titre de la période est un fait daté, pas une supposition.
    expect(periodenTitel(juli.ankerKey, "monat")).toBeTruthy();
    expect(inPeriode("2026-07-06", "monat", "2026-07-15")).toBe(true);
    expect(inPeriode("2026-08-04", "monat", "2026-07-15")).toBe(false);
  });

  it("frontière R5 — une période CLOSE se relit à l'identique : la lecture ne réécrit rien", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "Wilfrid" });
    const avant = JSON.stringify(await sGet(STATISTIK_KEY, null));
    const a = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      periode: "monat", ankerIso: "2026-07-15" });
    const b = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 1000 },
      periode: "monat", ankerIso: "2026-07-15" });
    expect(JSON.stringify(a.zeilen)).toBe(JSON.stringify(b.zeilen));
    expect(JSON.stringify(await sGet(STATISTIK_KEY, null)),
      "lire une période close a modifié le magasin").toBe(avant);
    // Le journal non plus ne bouge pas : lire n'est pas un acte.
    expect((await verlaufListe("statistik")).filter((e) => e.aktion === "kosten_zuordnung")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A14 · LE POIDS
// ------------------------------------------------------------
describe("R19 · A14 — le poids : une année entière de factures", () => {
  it("60 chantiers, 600 factures, 1 200 Einsätze : le moteur rend juste, et vite", () => {
    const einsaetze = [];
    const erloes = {};
    for (let b = 0; b < 60; b++) {
      for (let i = 0; i < 20; i++) {
        const id = `e${b}-${i}`;
        const mois = String((i % 12) + 1).padStart(2, "0");
        einsaetze.push({ id, date: `2026-${mois}-1${i % 9}`, baustelle: `P-BAU-${b}`,
          kunde: "DB", wi: `2026-W${i}`, tag: `T${i}`, wirk: { zaehlt: true } });
        erloes[id] = 100;
      }
    }
    const kostenPositionen = [];
    for (let i = 0; i < 600; i++)
      kostenPositionen.push({ id: `kp-${i}`, kategorie: "frei", betrag: 10,
        datum: "2026-06-15", baustelle: `P-BAU-${i % 60}` });

    const t0 = Date.now();
    const res = rentabilitaetJeBaustelle({ einsaetze, erloes, kostenPositionen,
      decisions: {}, periode: "jahr", ankerIso: ANKER, sortBy: "name" });
    const ms = Date.now() - t0;

    expect(res.zeilen).toHaveLength(60);
    expect(res.summe.erloes).toBe(120000);        // 1 200 × 100 €
    expect(res.summe.sonstige).toBe(6000);        // 600 × 10 €
    expect(res.summe.kosten).toBe(6000);
    // Aucun euro perdu ni inventé sous la charge : l'invariant d'A11 tient
    // aussi à 1 200 lignes.
    expect(res.zeilen.reduce((s, z) => s + z.sonstige, 0)).toBe(6000);
    expect(res.zeilen.every((z) => z.sonstige === 100)).toBe(true);
    // Un seuil LARGE, tenu par la machine la plus lente du parc : ce qui est
    // mesuré, c'est l'absence d'explosion quadratique, pas un chrono.
    expect(ms, `rentabilitaetJeBaustelle a mis ${ms} ms`).toBeLessThan(2000);
  });
});

// ------------------------------------------------------------
//  A8 · LES SIX LANGUES — la part jouable en machine
// ------------------------------------------------------------
describe("R19 · A8 — les mots du territoire dans les six langues (étalon n°336)", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];
  /** Tous les libellés allemands que les écrans d'argent passent à `tt()`. */
  const WORTE = [
    ...PERIODEN.map(periodeLabel),
    ...ZUORDNUNG_STATUS.map((s) => zuordnungStatusInfo(s).label),
    ...KOSTEN_WIRKUNG.map((w) => WIRKUNG_META[w].label),
    ...Object.values(BASIS_WORT),
    ...RHYTHMUS.map(rhythmusLabel),
    ...EINHEIT.map(einheitLabel),
    ...Object.values(KRAFTSTOFF_MODUS_WORT),
  ];

  // 03.09 (15 h 30) : la dette a été posée par la session, le banc mesure la
  // règle d'aujourd'hui. Les sept libellés que ce banc avait nommés le matin
  // — « abgelehnt (pauschal) », « einmalig », « jährlich », « manuell
  // zugeordnet », « quartalsweise », « € / Einsatz », « € / Einsatztag » — ont
  // leurs cinq traductions dans `src/i18n.auto.js` (dictionnaire toujours HORS
  // de la propriété de cet agent : il mesure, il ne paie pas). L'étalon n°336
  // est tenu sur les vingt-sept mots des écrans d'argent. La liste RESTE, vide :
  // c'est la garde qui empêche la dette de repousser en silence.
  const DETTE = [];

  it("tout ce qui EST traduit l'est dans les CINQ langues — jamais trois sur cinq", () => {
    const partiel = {};
    for (const w of WORTE) {
      const fehlt = LANGUES.filter((l) => !auto[l] || !auto[l][w]);
      if (fehlt.length && fehlt.length < LANGUES.length) partiel[w] = fehlt;
    }
    expect(partiel, "un libellé traduit à moitié : l'écran mélange deux langues").toEqual({});
  });

  it("la liste des libellés SANS aucune traduction est EXACTEMENT la dette connue — aujourd'hui VIDE", () => {
    const ohne = WORTE.filter((w) => LANGUES.every((l) => !auto[l] || !auto[l][w]));
    expect([...new Set(ohne)].sort()).toEqual([...DETTE].sort());
    // Le compte, en toutes lettres : EXACTEMENT zéro libellé monolingue.
    expect(ohne, "un mot des écrans d'argent est retombé en allemand nu").toHaveLength(0);
  });

  it("les VINGT-SEPT mots des écrans d'argent sont traduits — cinq langues, du texte, et pas l'allemand", () => {
    const mots = [...new Set(WORTE)];
    expect(mots.length, "le banc doit avoir de quoi mesurer").toBeGreaterThanOrEqual(20);
    for (const w of mots)
      for (const l of LANGUES) {
        expect(auto[l] && auto[l][w], `« ${w} » / ${l} : sans traduction`).toBeTruthy();
        expect(String(auto[l][w]).trim(), `« ${w} » / ${l} : entrée vide`).not.toBe("");
        expect(auto[l][w], `« ${w} » / ${l} : l'allemand recopié`).not.toBe(w);
      }
  });

  it("le mot du régime de carburant, lui, est complet dans les cinq langues (K-1677)", () => {
    for (const w of Object.values(KRAFTSTOFF_MODUS_WORT))
      for (const l of LANGUES)
        expect(auto[l][w], `${w} / ${l}`).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  A15 · SES CLAUSES DU WORTLAUT, une par une
// ------------------------------------------------------------
describe("R19 · A15 — les charnières du Wortlaut, jouées et non résumées", () => {
  it("155 — UNE facture, UN chantier : le moteur ne connaît qu'une seule cible effective", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "Wilfrid" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_B, akteur: "Wilfrid" });
    const S = await statistikRepository.uebersicht();
    expect(Object.keys(S.zuordnungen)).toEqual(["kp-1"]);
    expect(S.zuordnungen["kp-1"].baustelle).toBe(BAU_B);
  });

  it("34 — aucune Zuordnung automatique n'est définitive sans un homme : elle PORTE son nom", async () => {
    setVerlaufAkteur({ name: "Anna Weber", rolle: "Statistiker" });
    const z = await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "Anna Weber" });
    expect(z.status).toBe("manuell");
    expect(z.baustelle).toBe(BAU_A);
    expect(z.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // Le tampon sur la donnée (Wortlaut 24.07 : « nom et date sur toute
    // Zuordnung ») ET la ligne de journal : les deux, jamais l'un pour l'autre.
    const journal = (await verlaufListe("statistik")).find((e) => e.aktion === "kosten_zuordnung");
    expect(journal.akteur).toBe("Anna Weber");
    // Et le geste manuel EXIGE un chantier : refuser est la moitié de la règle.
    await expect(statistikRepository.zuordnungSetzen({ kostenId: "kp-2", status: "manuell",
      baustelle: "", akteur: "Anna Weber" })).rejects.toThrow(/Baustelle/);
  });

  it("105/106 — l'app est la source, et la saisie tient : elle se relit avec sa règle et son heure", async () => {
    const neu = await statistikRepository.eigeneKostenSpeichern({ kategorie: "leasing",
      bezeichnung: "Bagger", betrag: 1500, datum: "2026-07-08",
      rhythmus: "monatlich", akteur: "Wilfrid" });
    const roh = await sGet(STATISTIK_KEY, null);
    const wieder = roh.eigeneKosten.find((x) => x.id === neu.id);
    expect(wieder.betrag).toBe(1500);
    expect(wieder.rhythmus).toBe("monatlich");
    expect(wieder.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(wieder.erstelltRolle).toBe("statistiker");
    expect(wieder.eigen).toBe(true);
  });

  it("97 — TOUS les Kosten remontent, et le forfait joue : rien ne reste hors du compte", () => {
    const positionen = [
      { id: "d", kategorie: "material", betrag: 100, datum: "2026-07-08", baustelle: BAU_A }, // direkt
      { id: "p", kategorie: "steuern", betrag: 200, datum: "2026-07-08" },                     // pauschal
      { id: "g", kategorie: "frei", betrag: 300, datum: "2026-07-08", wirkung: "nicht_umlegen" }, // écarté
      { id: "o", kategorie: "frei", betrag: 400, datum: "2026-07-08", zielAnr: "A-INCONNUE",
        verteilungsregel: "direkt" },                                                          // en attente
    ];
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: { e1: 5000 },
      kostenPositionen: positionen, decisions: {}, periode: "monat", ankerIso: ANKER });
    expect(res.summe.sonstige + res.summe.material).toBe(100);
    expect(res.pauschal.gesamt).toBe(200);
    expect(res.pauschal.nichtUmgelegt).toBe(300);
    expect(res.pauschal.nichtZugeordnet).toBe(400);
    // 1 000 € entrés, 1 000 € nommés — aucun n'a disparu en chemin.
    const total = res.summe.kosten + res.pauschal.nichtUmgelegt + res.pauschal.nichtZugeordnet;
    expect(Math.round(total * 100)).toBe(100000);
  });

  it("26 — le panneau qui règle la répartition règle VRAIMENT, et la garde n°84 juge sur la règle effective", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "material",
      wirkung: "aufteilen", akteur: "Wilfrid" });
    const S = await statistikRepository.uebersicht();
    const modell = kostenmodell(S.einstellungen);
    expect(modell.material).toBe("aufteilen");
    // Réglée « aufteilen » par le PANNEAU, une saisie sans ventilation est
    // refusée — la même porte que si la position portait la règle elle-même.
    expect(eigeneKostenFehler({ kategorie: "material", betrag: 100, datum: "2026-07-08" }, modell))
      .toBeTruthy();
    // Et 60 + 20 est refusé, avec le total obtenu NOMMÉ.
    const fehler = eigeneKostenFehler({ kategorie: "material", betrag: 100, datum: "2026-07-08",
      aufteilung: [{ baustelle: BAU_A, prozent: 60 }, { baustelle: BAU_B, prozent: 20 }] }, modell);
    expect(String(fehler)).toMatch(/80/);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL — les frontières nommées, côté R19
// ------------------------------------------------------------
describe("R19 · TRANSVERSAL — les frontières, côté R19", () => {
  it("R1/R11/R12/R13 — ce territoire LIT les coûts des voisins, il n'en crée aucun", () => {
    // Lohn (R1), Kraftstoff (R12/R11), Unterkunft (R13) arrivent par les maps
    // de `buildGeld` et par les positions de la Verwaltung. Le moteur les
    // agrège ; aucune porte d'ici ne fabrique un euro de paie ou d'essence.
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE,
      lohnBy: { e1: 800, e2: 800 }, fuelBy: { e1: 40 }, erloes: { e1: 5000 },
      periode: "monat", ankerIso: ANKER });
    const a = res.zeilen.find((z) => z.baustelle === BAU_A);
    expect(a.lohn).toBe(1600);
    expect(a.kraftstoff).toBe(40);
    expect(a.kosten).toBe(1640);
    // Et la garde ANTI-DOUBLE-COMPTE : là où le carburant RÉEL existe,
    // l'estimation se tait (frontière R11/R12, n°247).
    const echt = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE,
      lohnBy: { e1: 800, e2: 800 }, fuelBy: { e1: 40 }, erloes: { e1: 5000 },
      echterKraftstoff: new Set([BAU_A]), periode: "monat", ankerIso: ANKER });
    expect(echt.zeilen.find((z) => z.baustelle === BAU_A).kraftstoff,
      "la même essence comptée deux fois — une vraie, une devinée").toBe(0);
  });

  it("K-1677 — le régime du carburant estimé se NOMME, au domicile unique de logic.js", () => {
    expect(kraftstoffModusInfo({ "2026-W28": { modus: "tag", tage: 3 } }))
      .toEqual({ modus: "tag", tag: 1, woche: 0, wochen: 1 });
    expect(kraftstoffModusInfo({ "2026-W28": { modus: "tag" }, "2026-W29": { modus: "woche" } }))
      .toEqual({ modus: "gemischt", tag: 1, woche: 1, wochen: 2 });
    // Aucune semaine ne verse : on ne qualifie pas un total absent.
    expect(kraftstoffModusInfo({}, [])).toBeNull();
    expect(kraftstoffModusInfo(null)).toBeNull();
  });
});
