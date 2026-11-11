// ============================================================
//  R26 · A5 « LES BORDS » + TRANSVERSAL « INTÉGRITÉ » — LA FORME DE LA PHOTO.
//
//  Joué en machine le 03.09.2026 sur le magasin en mémoire de la maison
//  (`src/lib/storage.js`, MEM + DEMO), par les portes réelles du territoire :
//  `sammleBackup`, `backupPruefen`, `backupWiederherstellen`.
//
//  LA QUESTION DE LA RUBRIQUE (dossier R26, A5) : « la clé énorme ; le backup
//  vide ; la restauration d'un backup d'une autre version ; le conflit à trois
//  écrivains. » Et, nommée par un autre agent dans la vague de rejeu du 03.09 :
//  « `backupWiederherstellen` écrit `state:verwaltung` VERBATIM depuis une
//  photo — une photo fabriquée au bon numéro de version installe n'importe
//  quel `urlaubKonto` ».
//
//  CE QUE LE BANC TIENT : la porte refuse désormais une photo dont la FORME
//  ment (une liste là où la maison écrit un objet, et réciproquement), au
//  premier comme au second niveau ; elle ne juge JAMAIS les valeurs ; et rien
//  n'est écrit quand elle refuse.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../storage.js";
import {
  sammleBackup, backupPruefen, backupWiederherstellen, backupFormFehler,
  erwarteteForm, BACKUP_VERSION,
} from "../backup.js";

/** L'entreprise la veille du geste. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: "2026-08-10", blocks: [{ id: "b1" }] });
  await sSet("state:verwaltung", {
    dokumentTypen: [{ id: "t1", name: "Bahnarzt-Untersuchung" }],
    maDokumente: [{ id: "d1", maId: "m1", typ: "t1", gueltigBis: "2027-01-01" }],
    urlaubKonto: { m1: { jahr: 2026, anspruch: 30, uebertrag: 5, genommen: 12 } },
    psaArtikel: [], schulungen: [], kostenPositionen: [],
    medizinischZugriffe: [], psaBestellungen: [], maFunktionen: {},
  });
}

/** Une photo FABRIQUÉE : enveloppe parfaite, contenu au choix. */
const gefaelschtePhoto = (keys) => ({
  app: "josan-cockpit", typ: "backup", version: BACKUP_VERSION,
  welt: "demo", erstelltAm: new Date().toISOString(), wochen: 0, schluessel: 1, keys,
});

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplir();
});
afterEach(() => { setGlobalDemo(false); });

describe("R26 · A5 — la porte de la restauration regarde la FORME de ce qu'elle laisse entrer", () => {
  it("① le gabarit des formes vides EST la forme attendue : la maison sait déjà ce que chaque clé porte", () => {
    expect(erwarteteForm("plan:index"), "l'index du plan est une liste").toBe("liste");
    expect(erwarteteForm("state:verwaltung"), "la Verwaltung est un objet").toBe("objekt");
    expect(erwarteteForm("state:antraege"), "les Anträge sont une liste").toBe("liste");
    expect(erwarteteForm("plan:week:KW33"), "une semaine est un objet").toBe("objekt");
    // Une clé dont la maison n'écrit AUCUNE forme vide n'est pas jugée :
    // on ne refuse jamais sur une forme qu'on n'a pas écrite quelque part.
    expect(erwarteteForm("file:f1"), "un blob n'a pas de forme imposée").toBe(null);
  });

  it("② `state:verwaltung = \"kaputt\"` : la photo est REFUSÉE, et rien n'est écrit", async () => {
    const avant = await sGet("state:verwaltung", null);
    const bk = gefaelschtePhoto({ "state:verwaltung": "kaputt" });
    const fehler = backupPruefen(bk);
    expect(fehler, "la porte dit non, en clair").toMatch(/state:verwaltung/);
    expect(fehler).toMatch(/Objekt/);
    await expect(backupWiederherstellen(bk, { rolle: "master" }), "et la restauration jette").rejects.toThrow(/state:verwaltung/);
    expect(await sGet("state:verwaltung", null), "l'état d'aujourd'hui est intact").toEqual(avant);
  });

  it("③ `urlaubKonto` devenu une LISTE passe le premier niveau — le second l'arrête", async () => {
    // Le cas exact nommé le 03.09 : l'enveloppe est parfaite, `state:verwaltung`
    // EST un objet, mais le champ que les écrans parcourent avec
    // `Object.entries(...)` porte une liste.
    const bk = gefaelschtePhoto({
      "state:verwaltung": { dokumentTypen: [], maDokumente: [], urlaubKonto: [] },
    });
    const fehler = backupPruefen(bk);
    expect(fehler, "la garde nomme le CHAMP, pas seulement la clé").toMatch(/state:verwaltung\.urlaubKonto/);
    await expect(backupWiederherstellen(bk, { rolle: "master" })).rejects.toThrow(/urlaubKonto/);
    const s = await sGet("state:verwaltung", {});
    expect(Array.isArray(s.urlaubKonto), "aucun urlaubKonto difforme n'est entré").toBe(false);
    expect(s.urlaubKonto.m1.anspruch, "le droit à congé d'aujourd'hui n'a pas bougé").toBe(30);
  });

  it("④ `maDokumente` devenu un OBJET est refusé : les papiers se parcourent avec .filter", async () => {
    const bk = gefaelschtePhoto({
      "state:verwaltung": { maDokumente: { d1: { typ: "Bahnarzt" } }, urlaubKonto: {} },
    });
    expect(backupPruefen(bk)).toMatch(/state:verwaltung\.maDokumente/);
  });

  it("⑤ `plan:index` devenu un objet est refusé : la restauration entière pend à cet index", async () => {
    const bk = gefaelschtePhoto({ "plan:index": { KW33: true } });
    expect(backupPruefen(bk)).toMatch(/plan:index/);
    await expect(backupWiederherstellen(bk, { rolle: "master" })).rejects.toThrow(/plan:index/);
    expect(await sGet("plan:index", null), "l'index d'aujourd'hui tient").toEqual(["KW33"]);
  });

  it("⑥ la garde ne juge JAMAIS les valeurs : un `anspruch: 9999` reste le droit de l'administrateur", async () => {
    // C'est la limite volontaire de la garde. Une photo peut porter n'importe
    // quel CHIFFRE — c'est de la donnée d'entreprise, et la restauration d'une
    // photo légitime doit rendre exactement ce qu'elle porte (A2).
    const bk = gefaelschtePhoto({
      "state:verwaltung": { dokumentTypen: [], maDokumente: [], urlaubKonto: { m1: { anspruch: 9999 } } },
    });
    expect(backupPruefen(bk), "la forme est juste : la porte s'ouvre").toBe(null);
    await backupWiederherstellen(bk, { rolle: "master" });
    expect((await sGet("state:verwaltung", {})).urlaubKonto.m1.anspruch).toBe(9999);
  });

  it("⑦ une VRAIE photo de la maison passe la garde, toujours — la garde ne casse pas le geste normal", async () => {
    const echt = await sammleBackup();
    expect(backupFormFehler(echt.keys), "aucune forme de la maison ne fâche sa propre garde").toBe(null);
    expect(backupPruefen(echt)).toBe(null);
    const r = await backupWiederherstellen(echt, { rolle: "master" });
    expect(r.geschrieben, "et elle se restaure").toBeGreaterThan(0);
    expect((await sGet("state:verwaltung", {})).urlaubKonto.m1.genommen, "au chiffre près").toBe(12);
  });

  it("⑧ LES AUTRES BORDS de la rubrique — le vide, l'autre version, la clé énorme", async () => {
    // Le backup VIDE : enveloppe juste, `keys` sans rien. La porte s'ouvre
    // (ce n'est pas une forme fausse) mais la restauration ne ment pas sur
    // ce qu'elle rend.
    const leer = gefaelschtePhoto({});
    expect(backupPruefen(leer)).toBe(null);
    // 12.09.2026 : le retour a gagné un champ « tabellen », qui dit ce que la
    //  restauration a fait du SECOND étage. Ce que ce banc garde reste entier :
    //  les trois comptes, au chiffre près. On les nomme donc un à un plutôt que
    //  de figer la liste des champs, qui s'enrichira encore.
    const rendu = await backupWiederherstellen(leer, { rolle: "master" });
    // R24-02 (M1.r24, 11.11.2026) : une photo SANS `plan:index` ne touche plus
    //  aucune semaine — « elle ne devine rien » (photo partielle). Avant, ce
    //  compte disait 1 semaine retirée alors que `plan:index` continuait de la
    //  nommer : un index qui pointe dans le vide.
    expect(rendu).toMatchObject({ geschrieben: 0, wochen: 0, entfernteWochen: 0 });
    expect(rendu.tabellen, "et il DIT que la photo ne portait aucune table").toBeTruthy();

    // L'AUTRE VERSION : refusée, en clair, avec les deux numéros.
    const alt = { ...gefaelschtePhoto({}), version: 1 };
    expect(backupPruefen(alt)).toMatch(/Backup-Version 1, erwartet 2/);
    expect(backupPruefen({ ...gefaelschtePhoto({}), version: undefined })).toMatch(/Versionsnummer/);

    // LA CLÉ ÉNORME : un blob d'un demi-mégaoctet fait l'aller-retour entier.
    const gross = "x".repeat(512 * 1024);
    await sSet("state:fileindex", ["f1"]);
    await sSet("file:f1", { name: "plan.pdf", data: gross });
    const bk = await sammleBackup();
    expect(bk.keys["file:f1"].data.length).toBe(gross.length);
    await sSet("file:f1", null);
    await backupWiederherstellen(bk, { rolle: "master" });
    expect((await sGet("file:f1", null)).data.length, "rendu octet pour octet").toBe(gross.length);
  });
});
