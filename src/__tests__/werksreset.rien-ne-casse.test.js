// ============================================================
//  LA SORTIE D'USINE NE DOIT RIEN CASSER — audit demandé le 08.08.2026.
//
//  Un reset laisse des magasins VIDES. Le danger n'est pas la perte : c'est
//  la FORME. Une vue qui fait `.stellungnahmen.filter(…)` sur `{}` ne montre
//  pas « aucune donnée » — elle montre un écran blanc. Et on ne s'en aperçoit
//  qu'au premier vrai jour d'exploitation.
//
//  Ce banc remplit l'app, exécute `werksReset`, puis RELIT chaque module par
//  son vrai chemin de lecture. Aucun ne doit lever, et tous doivent rendre du
//  vide exploitable.
//
//  Il vérifie aussi les deux promesses de la fonction :
//    · les données de RÉFÉRENCE survivent (Lager, flotte, logements, comptes) ;
//    · l'acte est RÉVERSIBLE (la sauvegarde précède le ménage).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { werksReset, WERKSRESET_BACKUP_KEY, KOMPLETT_LEEREN } from "../modules/demo/global.js";
import { BACKUP_KEYS } from "../lib/backup.js";

// Les lectures réelles des modules — celles que les écrans appellent au boot.
import { lnEintraege } from "../modules/ln/logic.js";
import { alleAnschlaege } from "../modules/anschlaege/logic.js";
import { kanalNachrichten, kanalBilanz } from "../modules/ln/kanal.js";
import { artikelStand, echtzeitUebersicht } from "../modules/material/logic.js";
import { offeneStellungnahmen, notationFuerMa } from "../modules/notation/logic.js";
import { todosSortiert, gfKennzahlen } from "../modules/koordination/logic.js";
import { arbeitsliste, bilanz } from "../modules/durchfuehrung/logic.js";
import { kapazitaetsBilanz, unterkunftImpakt } from "../modules/unterkunft/logic.js";
import { antraegeFuer } from "../modules/antraege/logic.js";
import { zaehleUngelesen, gruppiere } from "../modules/notifications/logic.js";
import { sammleDokumente } from "../modules/datencenter/logic.js";
import { rechnungAbgleich } from "../modules/ln/rechnung.js";
import { buildGeld } from "../lib/geld.js";
// Les repositories des magasins nouvellement vidés (extension 08.08).
import { projekteRepository } from "../modules/projekte/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { lohnKlaerungRepository } from "../modules/lohn/klaerung.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { unterkunftZuordnungRepository, unterkunftVertragRepository,
  unterkunftZahlungRepository } from "../modules/unterkunft/repository.js";
import { fgVorschlagRepository, fahrgemeinschaftenRepository,
  fgProblemRepository } from "../modules/fahrgemeinschaft/repository.js";
import { entscheidungRepository } from "../modules/statistik/entscheidungen.js";

const MONTAG = "2026-08-10";
const WOCHE = {
  tag: "KW33", monday: MONTAG, blocks: [
    { titles: ["Kaiserslautern Hbf", "", "", "", "", "", ""], rechnr: "26100",
      days: [{ uhrzeit: "06:00-14:15", anr: "A-2270", kunde: "InfraGo" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }] },
  ],
};

/** Remplit l'app comme après quelques semaines d'essais. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna", stundenlohn: 20 }],
    loehne: { m1: { std: 20 } } });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", WOCHE);
  // référence — doit SURVIVRE
  await sSet("state:material", { inventar: [{ id: "i1", name: "Leitkegel", bestand: 200 }],
    qrEinzelKategorien: { atws: true }, bewegungen: [{ artikelId: "i1", typ: "ausgabe", menge: 40 }],
    rueckgaben: [{ id: "r1" }], audit: [{ id: "a1" }] });
  await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1", kennzeichen: "KL-JO-1" }],
    einstellungen: { verbrauch: 7 }, zuordnungen: [{ id: "z1" }], ereignisse: [{ id: "e1" }], kfzKosten: [{ id: "k1" }] });
  await sSet("state:unterkunft", { unterkuenfte: [{ id: "u1", name: "Haus Fulda", plaetze: 10,
    belegungen: [{ maId: "m1" }], zahlungen: [{ id: "p1" }] }] });
  await sSet("state:verwaltung", { dokumentTypen: [{ id: "d1" }], maFunktionen: { m1: ["150"] },
    psaArtikel: [{ id: "psa1" }], maDokumente: [{ id: "md1" }], schulungen: [{ id: "s1" }],
    kostenPositionen: [{ id: "kp1" }], medizinischZugriffe: [{ id: "mz1" }],
    // La forme RÉELLE du compte de congés (repository.js:7) : un droit qui se
    // paramètre, une consommation qui se constate.
    urlaubKonto: { m1: { anspruch: 30, uebertrag: 5, jahr: 2026, genommen: 12,
      gebuchteAntraege: { a1: { tage: 12 } } } },
    urlaubFreigaben: { a1: { status: "freigegeben" } },
    psaBestellungen: [{ id: "pb1", status: "offen" }] });
  await sSet("foto:m1", "data:image/png;base64,AAA");        // photo Mitarbeiter — RESTE
  // référence des modules récents — doit SURVIVRE (ce qui se PARAMÈTRE reste)
  await sSet("state:kundenkataloge", { InfraGo: { "150 SA": 42 } });
  await sSet("state:buerokonfig", { satz: 15 });
  await sSet("state:unterkunft_regeln", { maxKm: 50 });
  await sSet("state:fahrgemeinschaft_regeln", { minPersonen: 2 });
  await sSet("state:statistik_wirtschaftregeln", { schwelle: 0.9 });
  await sSet("state:dispoprofiles", [{ id: "dp1", name: "Fuhrpark" }]);
  await sSet("state:qualis", [{ id: "q1", name: "SAKRA" }]);
  await sSet("state:lohnkonfig", { nachtzuschlag: 25 });
  // opérationnel — doit PARTIR
  await sSet("state:projekte", [{ id: "p1", name: "Projekt Test" }]);
  await sSet("state:nachtraege", [{ id: "nt1", projektId: "p1" }]);
  await sSet("state:sonstige_antraege", { antraege: [{ id: "sa1", typ: "vorschuss" }],
    checkins: [{ id: "ci1" }] });
  await sSet("state:lohnklaerung", [{ id: "lk1", offen: true }]);
  await sSet("state:verf", { m1: { "2026-08-10": "nein" } });
  await sSet("state:lnanfragen", [{ id: "la1" }]);
  await sSet("state:monatsabschluss", { "2026-07": { geschlossen: true } });
  await sSet("state:bueroabschluss", { "2026-07": { geschlossen: true } });
  await sSet("state:unterkunft_zuordnungen", { zuordnungen: [{ id: "uz1", maId: "m1" }] });
  await sSet("state:unterkunft_vertraege", { vertraege: [{ id: "uv1" }] });
  await sSet("state:unterkunft_zahlungen", { zahlungen: [{ id: "uzh1" }] });
  await sSet("state:fahrgemeinschaft_vorschlaege", { vorschlaege: [{ id: "fv1" }] });
  await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: [{ id: "fg1" }] });
  await sSet("state:fahrgemeinschaft_probleme", { probleme: [{ id: "fp1" }] });
  await sSet("state:statistik_entscheidungen", { "Kaiserslautern Hbf": [{ id: "se1" }] });
  // pièces jointes et conversations — atteignables par le SEUL index
  // `f3` est une référence ORPHELINE : l'index la porte, le blob n'existe pas.
  // Vu en production le 08.08 (8 entrées, 6 blobs) — le compteur du journal
  // annonçait alors deux suppressions qui n'avaient pas eu lieu.
  await sSet("state:fileindex", ["f1", "f2", "f3"]);
  await sSet("file:f1", { name: "tankbeleg.jpg", data: "…" });
  await sSet("file:f2", { name: "baustelle.png", data: "…" });
  await sSet("state:chatindex", ["k1"]);
  await sSet("chat:konv:k1", { nachrichten: [{ text: "essai" }] });
  await sSet("state:anschlaege", { items: [{ id: "an1", titel: "Test" }] });
  await sSet("state:notation", { bewertungEreignisse: [{ id: "b1" }], stellungnahmen: [{ id: "st1", baustelle: "Kaiserslautern Hbf" }] });
  await sSet("state:sakrakanal", { messages: [{ id: "m1", text: "essai" }] });
  await sSet("state:koordination", { todos: [{ id: "t1" }], ziele: [{ id: "z1" }], berichte: [{ id: "b1" }] });
  await sSet("state:durchfuehrung", { KW33_Anna: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } });
  await sSet("state:antraege", [{ id: "a1", typ: "urlaub", status: "beantragt" }]);
  await sSet("state:notifv2", [{ id: "n1", an: "dispo", titel: "essai" }]);
  await sSet("state:datencenter", { dokumente: [{ id: "dc1" }] });
  await sSet("state:rechnreg", { stand: "2026-08", rows: [{ nr: "26100", anr: "A-2270", eingNetto: 2400, status: "bez." }] });
  await sSet("state:ln", { "KW33|0|0": { st: "geprueft" } });
  await sSet("state:eventlog", [{ id: "ev1" }]);
}

describe("werksReset — ce qui survit, ce qui part", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await remplir();
  });

  it("refuse tout autre profil que l'Administrator", async () => {
    await expect(werksReset("GF", "chefin")).rejects.toThrow();
  });

  it("la SAUVEGARDE est écrite AVANT le ménage, et elle est complète", async () => {
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(bk, "aucune sauvegarde = acte irréversible").toBeTruthy();
    expect(bk.keys, "elle porte les magasins").toBeTruthy();
    // ce qui a été rempli doit se retrouver DANS la photo, pas seulement vidé
    expect(bk.keys["state:anschlaege"]).toEqual({ items: [{ id: "an1", titel: "Test" }] });
    expect(bk.keys["state:notation"].stellungnahmen).toHaveLength(1);
    expect(BACKUP_KEYS.length).toBeGreaterThan(60);
  });

  it("les données de RÉFÉRENCE survivent — c'est la promesse", async () => {
    await werksReset("Administrator", "master");
    const mat = await sGet("state:material", {});
    expect(mat.inventar, "le Lager").toHaveLength(1);
    expect(mat.qrEinzelKategorien, "les réglages QR").toEqual({ atws: true });
    expect((await sGet("state:fuhrpark", {})).fahrzeuge, "la flotte").toHaveLength(1);
    expect((await sGet("state:unterkunft", {})).unterkuenfte, "les logements").toHaveLength(1);
    const vw = await sGet("state:verwaltung", {});
    expect(vw.dokumentTypen, "les types de documents").toHaveLength(1);
    expect(vw.psaArtikel, "le catalogue PSA / bureau").toHaveLength(1);
    expect(vw.maDokumente, "les documents des Mitarbeiter").toHaveLength(1);
    expect((await sGet("app:stammdaten", {})).mitarbeiter, "les Mitarbeiter").toHaveLength(1);
    expect(await sGet("foto:m1", null), "la photo du Mitarbeiter").toBeTruthy();
  });

  // ============================================================
  //  EXTENSION 08.08 — ce qui se PARAMÈTRE reste, ce qui se SAISIT part.
  // ============================================================
  it("le DROIT à congé reste, la consommation de la recette part", async () => {
    await werksReset("Administrator", "master");
    const k = (await sGet("state:verwaltung", {})).urlaubKonto.m1;
    expect(k.anspruch, "le droit annuel se paramètre — il reste").toBe(30);
    expect(k.uebertrag, "le report aussi").toBe(5);
    expect(k.jahr).toBe(2026);
    // `state:antraege` vient d'être vidé : garder `genommen` amputerait le
    // salarié de 12 jours qu'aucun Antrag ne pourrait plus expliquer.
    expect(k.genommen, "les jours pris pendant les essais").toBe(0);
    expect(k.gebuchteAntraege, "et leurs réservations, devenues orphelines").toEqual({});
    const vw = await sGet("state:verwaltung", {});
    expect(vw.urlaubFreigaben, "les validations pointaient sur ces Anträge").toEqual({});
    expect(vw.psaBestellungen, "les commandes PSA de test").toEqual([]);
  });

  it("les réglages des modules récents survivent", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet("state:kundenkataloge", null), "les prix clients").toEqual({ InfraGo: { "150 SA": 42 } });
    expect(await sGet("state:buerokonfig", null), "la config Büro").toEqual({ satz: 15 });
    expect(await sGet("state:unterkunft_regeln", null), "les règles Unterkunft").toEqual({ maxKm: 50 });
    expect(await sGet("state:fahrgemeinschaft_regeln", null), "les règles Fahrgemeinschaft").toEqual({ minPersonen: 2 });
    expect(await sGet("state:statistik_wirtschaftregeln", null), "les seuils Statistik").toEqual({ schwelle: 0.9 });
    expect(await sGet("state:dispoprofiles", null), "les profils Disposition").toHaveLength(1);
    expect(await sGet("state:qualis", null), "les qualifications").toHaveLength(1);
    expect(await sGet("state:lohnkonfig", null), "les taux de paie").toEqual({ nachtzuschlag: 25 });
  });

  it("les CINQ magasins oubliés par l'ancien reset partent enfin", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet("state:projekte", null), "projets").toEqual([]);
    expect(await sGet("state:nachtraege", null), "avenants").toEqual([]);
    expect(await sGet("state:sonstige_antraege", null), "avances & échanges")
      .toEqual({ antraege: [], checkins: [] });
    expect(await sGet("state:lohnklaerung", null), "clarifications de paie").toEqual([]);
    expect(await sGet("state:verf", null), "disponibilités").toEqual({});
  });

  it("les clés SŒURS des modules récents partent aussi", async () => {
    await werksReset("Administrator", "master");
    for (const k of ["state:lnanfragen", "state:monatsabschluss", "state:bueroabschluss",
      "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen",
      "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften",
      "state:fahrgemeinschaft_probleme", "state:statistik_entscheidungen"]) {
      const v = await sGet(k, null);
      expect(v, k).toBeTruthy();                       // jamais null : la forme reste lisible
      expect(Object.keys(v), k + " doit être vide").toHaveLength(0);
    }
  });

  it("les pièces jointes et les conversations partent VRAIMENT", async () => {
    await werksReset("Administrator", "master");
    // Le piège : vider l'index sans vider les blobs les rend inatteignables
    // — présents en base, invisibles, à jamais.
    expect(await sGet("state:fileindex", null), "l'index des fichiers").toEqual([]);
    expect(await sGet("file:f1", null), "le Tankbeleg de test").toBeNull();
    expect(await sGet("file:f2", null), "la photo de chantier de test").toBeNull();
    expect(await sGet("state:chatindex", null), "l'index des conversations").toEqual([]);
    expect(await sGet("chat:konv:k1", null), "la conversation de test").toBeNull();
  });

  it("les blobs effacés étaient DANS la sauvegarde — l'acte reste réversible", async () => {
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(bk.keys["file:f1"], "le fichier est récupérable").toEqual({ name: "tankbeleg.jpg", data: "…" });
    expect(bk.keys["chat:konv:k1"], "la conversation aussi").toBeTruthy();
    expect(bk.keys["state:projekte"], "et les projets").toHaveLength(1);
    expect(bk.keys["state:verwaltung"].urlaubKonto.m1.genommen, "et le compteur d'avant").toBe(12);
  });

  it("TOUT ce que le reset touche se trouve dans la sauvegarde", async () => {
    // Le contrôle de fond : une clé vidée mais non sauvegardée = perte sèche.
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    const manquantes = KOMPLETT_LEEREN.filter((k) => !(k in bk.keys));
    expect(manquantes, "vidées sans être sauvegardées").toEqual([]);
  });

  it("l'ACTIVITÉ part — y compris les semaines du plan", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet("plan:index", null), "l'index des semaines").toEqual([]);
    expect(await sGet("plan:week:KW33", null), "la semaine elle-même").toBeNull();
    expect((await sGet("state:material", {})).bewegungen).toEqual([]);
    expect((await sGet("state:fuhrpark", {})).ereignisse).toEqual([]);
    expect((await sGet("state:unterkunft", {})).unterkuenfte[0].belegungen).toEqual([]);
    expect((await sGet("state:verwaltung", {})).schulungen).toEqual([]);
    expect((await sGet("state:koordination", {})).todos).toEqual([]);
  });
});

describe("werksReset — AUCUN écran ne casse le lendemain", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await remplir();
    await werksReset("Administrator", "master");
  });

  // Chaque cas relit un module PAR SON VRAI CHEMIN, sur le magasin vidé.
  // Le contrat : ne pas lever, et rendre du vide exploitable.
  const cas = [
    ["Anschläge", async () => alleAnschlaege(await sGet("state:anschlaege", { items: [] }))],
    ["Kanal Sakra", async () => kanalNachrichten(await sGet("state:sakrakanal", { messages: [] }))],
    ["Kanal — bilan", async () => kanalBilanz(await sGet("state:sakrakanal", { messages: [] }), "m1")],
    ["Notation — Stellungnahmen", async () => offeneStellungnahmen((await sGet("state:notation", {})).stellungnahmen)],
    // Appelé exactement comme StellungnahmeBereich.jsx:226 — sur le TABLEAU
    // d'événements, qui vaut `undefined` après le reset (le magasin devient
    // `{}`). C'est précisément ce cas-là qu'on veut voir tenir.
    ["Notation — fiche MA", async () =>
      notationFuerMa((await sGet("state:notation", {})).bewertungEreignisse, "m1")],
    ["Koordination — todos", async () => todosSortiert((await sGet("state:koordination", {})).todos || [])],
    ["Koordination — cockpit GF", async () => gfKennzahlen({ todos: [], ziele: [], berichte: [] })],
    ["Anträge", async () => antraegeFuer(await sGet("state:antraege", []), "chefin")],
    ["Notifications — compteur", async () => zaehleUngelesen(await sGet("state:notifv2", []))],
    ["Notifications — groupes", async () => gruppiere(await sGet("state:notifv2", []))],
    ["Datencenter", async () => sammleDokumente({})],
    ["Material — stand", async () => artikelStand({ id: "i1", bestand: 200 },
      (await sGet("state:material", {})).bewegungen)],
    ["Material — temps réel", async () => echtzeitUebersicht({
      inventar: (await sGet("state:material", {})).inventar, bewegungen: [], weeks: [] })],
    ["Unterkunft — capacité", async () => kapazitaetsBilanz(
      (await sGet("state:unterkunft", {})).unterkuenfte[0], [], "2026-08-10")],
    ["Unterkunft — impact", async () => unterkunftImpakt(
      (await sGet("state:unterkunft", {})).unterkuenfte, "2026-08-10", [])],
    // ---- EXTENSION 08.08 : les magasins nouvellement vidés, par leur VRAI
    // repository. Ils deviennent `{}` ou `[]` — c'est là que se fabrique
    // l'écran blanc si un lecteur attend `{vorschlaege: []}`.
    ["Projekte", async () => projekteRepository.liste()],
    ["Projekte — avenants", async () => projekteRepository.nachtraege()],
    ["Projekte — catalogues (RESTENT)", async () => projekteRepository.kataloge()],
    ["Anträge — avances & échanges", async () => sonstigeAntraegeRepository.uebersicht()],
    ["Lohn — clarifications", async () => lohnKlaerungRepository.liste()],
    ["LN — demandes", async () => lnAnfrageRepository.list()],
    ["Monatsabschluss", async () => abschlussRepository.list()],
    ["Unterkunft — affectations", async () => unterkunftZuordnungRepository.liste()],
    ["Unterkunft — contrats", async () => unterkunftVertragRepository.liste()],
    ["Unterkunft — paiements", async () => unterkunftZahlungRepository.liste()],
    ["Fahrgemeinschaft — propositions", async () => fgVorschlagRepository.liste()],
    ["Fahrgemeinschaft — trajets", async () => fahrgemeinschaftenRepository.liste()],
    ["Fahrgemeinschaft — problèmes", async () => fgProblemRepository.liste()],
    ["Statistik — décisions", async () => entscheidungRepository.liste()],
  ];

  for (const [nom, lire] of cas)
    it(`${nom} — se relit sans lever`, async () => {
      const r = await lire();
      expect(r, nom).toBeDefined();
    });

  it("Durchführung — la liste de travail d'une semaine vide", () => {
    const liste = arbeitsliste({ tag: "KW33", monday: MONTAG }, {}, new Date("2026-08-20"), []);
    expect(liste).toEqual([]);
    expect(bilanz(liste)).toEqual({ faellig: 0, offen: 0, durchgefuehrt: 0, nichtDurchgefuehrt: 0 });
  });

  it("Rechnung — le rapprochement sans registre ni semaine", async () => {
    const r = rechnungAbgleich(null, await sGet("state:rechnreg", { stand: "", rows: [] }), {});
    expect(r.eintraege).toEqual([]);
    expect(r.bilanz.gesamt).toBe(0);
  });

  it("l'ARGENT — buildGeld sur une app vidée ne lève pas et ne compte rien", async () => {
    const g = buildGeld({ stammdaten: await sGet("app:stammdaten", {}), weeks: [] }, {},
      { rechnreg: await sGet("state:rechnreg", { stand: "", rows: [] }) });
    expect(g.all).toEqual([]);
    expect(Object.values(g.erloes)).toEqual([]);
    expect(g.unmatched).toEqual([]);
  });

  it("LN — aucune semaine, aucune entrée, aucune exception", async () => {
    expect(lnEintraege({ weeks: [], stammdaten: {} }, "Anna", await sGet("state:ln", {}))).toEqual([]);
  });

  it("le journal repart de l'acte fondateur, et de lui seul", async () => {
    const log = await sGet("state:eventlog", []);
    expect(log).toHaveLength(1);
    expect(log[0].aktion).toBe("werksreset");
  });

  it("le journal compte les blobs RÉELLEMENT effacés, pas les entrées d'index", async () => {
    const log = await sGet("state:eventlog", []);
    // 3 entrées dans l'index (f1, f2, f3) + 1 conversation, mais `f3` n'a
    // jamais eu de blob : 2 fichiers + 1 chat = 3 suppressions réelles.
    expect(log[0].details.blobs, "un journal qui exagère ne se croit plus").toBe(3);
  });
});
