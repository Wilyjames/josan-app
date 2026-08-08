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
import { werksReset, WERKSRESET_BACKUP_KEY } from "../modules/demo/global.js";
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
    kostenPositionen: [{ id: "kp1" }], urlaubKonto: { m1: 30 }, medizinischZugriffe: [{ id: "mz1" }] });
  // opérationnel — doit PARTIR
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
    expect(vw.psaArtikel, "le stock PSA / bureau").toHaveLength(1);
    expect(vw.urlaubKonto, "les compteurs de congés").toEqual({ m1: 30 });
    expect((await sGet("app:stammdaten", {})).mitarbeiter, "les Mitarbeiter").toHaveLength(1);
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
});
