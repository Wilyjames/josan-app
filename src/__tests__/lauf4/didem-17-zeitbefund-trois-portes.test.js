// ============================================================
//  LAUF 4 · D-IDEM ⑰ · LES TROIS PORTES DU ZEITBEFUND
//    `zeitbefundRepository.korrigieren`            (repository.js:522)
//    `zeitbefundRepository.abwesenheitEintragen`   (repository.js:420)
//    `zeitbefundRepository.abrechnungNachtragen`   (repository.js:787)
//  AUCUNE N'AVAIT DE GARDE : `id: rid()` à chaque appel, aucune clef, aucune
//  comparaison de contenu. Elles partagent un banc parce qu'elles partagent
//  le magasin, la file d'écriture et la cause — mais chacune a SA clause, SON
//  `fichier:ligne` et SA mesure.
//
//  CE QUE LE SECOND GESTE DOUBLE, porte par porte :
//   · `korrigieren`           → 2 corrections identiques sur le même
//     Zeitbefund. La chefin, le teamleiter et l'admin doivent viser CHAQUE
//     ligne (`korrekturAlsGelesen`, clause 222) : deux fois la même remarque,
//     trois regards chacun, six visas pour une seule correction.
//   · `abwesenheitEintragen`  → 2 absences `status: "genehmigt"` sur la MÊME
//     période pour la même personne : deux congés accordés pour un demandé.
//   · `abrechnungNachtragen`  → **DE L'ARGENT** : les mêmes `minuten` au même
//     `satzCentProStunde`, payées deux fois, dans un mois DÉJÀ CLOS — celui
//     que le Steuerberater a peut-être déjà reçu.
//
//  LE GESTE QUI LES DOUBLE : le même envoi livré deux fois — double clic, F5
//  pendant l'envoi, rejeu de la file hors-ligne. Du point de vue de la porte,
//  ces trois gestes sont le MÊME.
//
//  LA CORRECTION, forme (a) tranchée par le propriétaire le 14.10.2026. Et un détail
//  qui compte sur `abwesenheitEintragen` : la clef s'y relit DANS LA MÊME FILE
//  que l'écriture (`sSeriell("state:antraege")`), donc deux appels simultanés
//  ne peuvent pas lire tous les deux avant qu'aucun n'écrive.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet, sSet } from "../../lib/storage.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { ZEITBEFUND_KEY } from "../../modules/zeitbefund/logic.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const TAG = "2026-09-15";
const PERSON = { name: "Anna Weber", id: "ma-1" };
const RUF = "ruf-zeitbefund-2026-09-15-anna";

const zusatz = async () => Object.values(await sGet(ZEITBEFUND_KEY, {}));
const korrekturen = async () => (await zusatz()).flatMap((z) => (z && z.korrekturen) || []);
const antraege = async () => (await sGet("state:antraege", [])) || [];

/** Le mois clos — `abrechnungNachtragen` l'EXIGE (`NACHTRAG_MONAT_OFFEN`) :
 *  un Nachtrag n'a de sens qu'après la clôture. On le sème tel que
 *  `abschlussRepository.istGeschlossen` le lit. */
const semerMoisClos = async () => {
  await sSet("state:monatsabschluss", { "2026-09": { monat: "2026-09", status: "geschlossen",
    geschlossenVon: "le propriétaire", geschlossenAm: "2026-10-01T08:00:00.000Z", verlauf: [] } });
};

describe("LAUF 4 · D-IDEM ⑰ · zeitbefund — correction, absence, Nachtrag", () => {
  beforeEach(() => monde());

  // ---------------------------------------------------------- korrigieren
  const CORRECTION = { sid: "s-1", tag: TAG, person: PERSON, ort: "Baustelle 1",
    kategorie: "zeit_falsch", text: "Ende war 17:00, nicht 16:00",
    akteur: "Anna Weber", rolle: "teamleiter" };

  it("① `korrigieren` SANS CLEF : le second envoi écrit — le témoin de l'accusation", async () => {
    await deuxFois(zeitbefundRepository.korrigieren, { ...CORRECTION });
    const k = await korrekturen();
    expect(k.length, `korrigieren : sans clef, ${k.length} correction(s) pour un geste`).toBe(2);
  });

  it("② `korrigieren` AVEC SA CLEF : un seul envoi, une seule correction", async () => {
    await deuxFois(zeitbefundRepository.korrigieren, { ...CORRECTION, clientRequestId: RUF });
    const k = await korrekturen();
    expect(k.length, `repository.js:532 : ${k.length} correction(s) pour un seul envoi`).toBe(1);
    expect(k[0].text).toBe("Ende war 17:00, nicht 16:00");
    const j = await journal("zeitbefund", "zeitbefund_korrigiert");
    expect(j.length, `korrigieren : ${j.length} ligne(s) au Verlauf pour une correction`).toBe(1);
  });

  it("③ `korrigieren` : deux corrections VOULUES restent deux corrections", async () => {
    await zeitbefundRepository.korrigieren({ ...CORRECTION, clientRequestId: `${RUF}-a` });
    await zeitbefundRepository.korrigieren({ ...CORRECTION, clientRequestId: `${RUF}-b` });
    expect(await korrekturen()).toHaveLength(2);
  });

  it("④ `korrigieren` : les gardes de la maison parlent AVANT la clef", async () => {
    await expect(zeitbefundRepository.korrigieren({ ...CORRECTION, kategorie: "", clientRequestId: RUF }))
      .rejects.toThrow();
    await expect(zeitbefundRepository.korrigieren({ ...CORRECTION, text: "  ", clientRequestId: RUF }))
      .rejects.toThrow();
    expect(await korrekturen()).toHaveLength(0);
  });

  // ------------------------------------------------- abwesenheitEintragen
  const ABSENCE = { person: PERSON, von: TAG, bis: TAG, art: "urlaub",
    grund: "Familienfeier", akteur: "Büro", rolle: "lohn", kanal: "lohn", maId: "ma-1" };

  it("⑤ `abwesenheitEintragen` SANS CLEF : 27.10.2026, la règle de chevauchement de l'Antrag refuse le second envoi", async () => {
    await expect(deuxFois(zeitbefundRepository.abwesenheitEintragen, { ...ABSENCE })).rejects.toThrow(/bereits erfasst/);
    const a = await antraege();
    expect(a.length, `abwesenheitEintragen : sans clef, ${a.length} absence(s)`).toBe(1);
    expect(a.every((x) => x.status === "genehmigt"), "et la seule est ACCORDÉE").toBe(true);
  });

  it("⑥ `abwesenheitEintragen` AVEC SA CLEF : une seule absence", async () => {
    await deuxFois(zeitbefundRepository.abwesenheitEintragen, { ...ABSENCE, clientRequestId: RUF });
    const a = await antraege();
    expect(a.length, `repository.js:437 : ${a.length} absence(s) pour un seul envoi`).toBe(1);
    expect(a[0].typ).toBe("urlaub");
    const j = await journal("zeitbefund", "zeitbefund_abwesenheit");
    expect(j.length, `abwesenheitEintragen : ${j.length} ligne(s) au Verlauf`).toBe(1);
  });

  it("⑦ `abwesenheitEintragen` : deux périodes distinctes restent deux absences", async () => {
    await zeitbefundRepository.abwesenheitEintragen({ ...ABSENCE, clientRequestId: `${RUF}-a` });
    await zeitbefundRepository.abwesenheitEintragen({ ...ABSENCE, von: "2026-09-20",
      bis: "2026-09-20", clientRequestId: `${RUF}-b` });
    expect(await antraege()).toHaveLength(2);
  });

  it("⑧ `abwesenheitEintragen` : les gardes parlent AVANT la clef", async () => {
    // Période retournée, et type d'absence manquant.
    await expect(zeitbefundRepository.abwesenheitEintragen({ ...ABSENCE, von: TAG,
      bis: "2026-09-01", clientRequestId: RUF })).rejects.toThrow();
    await expect(zeitbefundRepository.abwesenheitEintragen({ ...ABSENCE, art: "",
      clientRequestId: RUF })).rejects.toThrow();
    expect(await antraege()).toHaveLength(0);
  });

  // ------------------------------------------------- abrechnungNachtragen
  const NACHTRAG = { sid: "s-1", tag: TAG, person: PERSON, ort: "Baustelle 1",
    minuten: 120, kategorie: "einsatz_nicht_erfasst", text: "Zwei Stunden nachgemeldet",
    grund: "Vom Teamleiter erst nach Monatsende gemeldet",
    satzCentProStunde: 1800, akteur: "Chefin", rolle: "chefin" };

  it("⑨ `abrechnungNachtragen` SANS CLEF : les mêmes minutes payées DEUX FOIS", async () => {
    await semerMoisClos();
    await deuxFois(zeitbefundRepository.abrechnungNachtragen, { ...NACHTRAG });
    const n = (await korrekturen()).filter((k) => k && k.nachtrag);
    const minutes = n.reduce((s, x) => s + (+x.minuten || 0), 0);
    expect(n.length, `abrechnungNachtragen : sans clef, ${n.length} Nachtrag/Nachträge`).toBe(2);
    expect(minutes, `et ${minutes} minutes payées au lieu de 120`).toBe(240);
  });

  it("⑩ `abrechnungNachtragen` AVEC SA CLEF : 120 minutes, une seule fois", async () => {
    await semerMoisClos();
    await deuxFois(zeitbefundRepository.abrechnungNachtragen, { ...NACHTRAG, clientRequestId: RUF });
    const n = (await korrekturen()).filter((k) => k && k.nachtrag);
    const minutes = n.reduce((s, x) => s + (+x.minuten || 0), 0);
    expect(n.length, `repository.js:849 : ${n.length} Nachtrag pour un seul envoi`).toBe(1);
    expect(minutes, `${minutes} minutes pour un Nachtrag de 120`).toBe(120);
    expect(n[0].satzCentProStunde).toBe(1800);
    // ET LE NUMÉRO DE VERSION NE SAUTE PAS : un envoi avalé ne consomme rien.
    expect(n[0].version, "la version du décompte").toBe(1);
    const j = await journal("zeitbefund", "zeitbefund_nachtrag");
    expect(j.length, `abrechnungNachtragen : ${j.length} ligne(s) au Verlauf`).toBe(1);
  });

  it("⑪ `abrechnungNachtragen` : deux Nachträge voulus restent deux Nachträge", async () => {
    await semerMoisClos();
    await zeitbefundRepository.abrechnungNachtragen({ ...NACHTRAG, clientRequestId: `${RUF}-a` });
    await zeitbefundRepository.abrechnungNachtragen({ ...NACHTRAG, minuten: 60,
      clientRequestId: `${RUF}-b` });
    const n = (await korrekturen()).filter((k) => k && k.nachtrag);
    expect(n.length).toBe(2);
    expect(n.reduce((s, x) => s + (+x.minuten || 0), 0), "120 + 60").toBe(180);
  });

  it("⑫ `abrechnungNachtragen` : LE MOIS OUVERT ET LE RÔLE REFUSENT TOUJOURS, clef ou pas", async () => {
    // Sans mois clos : `NACHTRAG_MONAT_OFFEN`. Un Nachtrag n'existe qu'après
    // la clôture — la clef d'envoi ne doit pas ouvrir cette porte.
    await expect(zeitbefundRepository.abrechnungNachtragen({ ...NACHTRAG, clientRequestId: RUF }))
      .rejects.toThrow();
    // Mois clos, mais le rôle n'est pas la Geschäftsführung (`NACHTRAG_ROLLEN`).
    await semerMoisClos();
    await expect(zeitbefundRepository.abrechnungNachtragen({ ...NACHTRAG, rolle: "teamleiter",
      clientRequestId: RUF })).rejects.toThrow();
    expect((await korrekturen()).filter((k) => k && k.nachtrag)).toHaveLength(0);
  });
});
