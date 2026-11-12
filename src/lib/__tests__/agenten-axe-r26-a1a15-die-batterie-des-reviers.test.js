// ============================================================
//  R26 · WERKSRESET ET SURVIE — LA BATTERIE DES QUINZE, JOUÉE EN MACHINE.
//
//  03.09.2026. Le magasin en mémoire de la maison (`src/lib/storage.js`,
//  MEM + DEMO), les portes réelles du territoire : `sammleBackup`,
//  `backupPruefen`, `backupWiederherstellen`, `dashboardsZuruecksetzen`,
//  `adminProtokolleLoeschen`, `letztesResetBackup`, `werksReset`.
//
//  Une rubrique par bloc, dans l'ordre du dossier (docs/AUTOPILOT/V10/
//  DOSSIERS/R26.md § III). Ce que la campagne du 02-03.09 a déjà mesuré et
//  réparé n'est pas rejoué (voir INSTRUIT/AGENTEN/R26.md) : ces tests jouent
//  la QUESTION de chaque rubrique, et gardent ce qui tient.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  MEM, setDemo, setGlobalDemo, sGet, sSet, setzeSchreibBeobachter, KOLLISION_MELDUNG,
} from "../storage.js";
import {
  sammleBackup, backupPruefen, backupWiederherstellen, backupDateiname,
  dashboardsZuruecksetzen, dashboardResetAudit, adminProtokolleLoeschen,
  letztesResetBackup, letztesResetBackupWiederherstellen,
  STATE_KEYS, BACKUP_KEYS, ZUSATZ_BACKUP_KEYS, WERKSRESET_BACKUP_KEY, AUTO_RESET_BACKUP_KEY,
} from "../backup.js";
import { werksReset } from "../../modules/demo/global.js";
import { EVENTLOG_KEY } from "../verlauf.js";

const MONTAG = "2026-08-10";

/** L'entreprise la veille du geste — réglages ET saisies, pour que la ligne de
 *  partage du territoire (« ce qui se paramètre reste, ce qui se saisit part »)
 *  ait quelque chose à trancher. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bogdan" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [{ id: "b1", ma: "m1" }] });
  // Les RÉGLAGES (restent) :
  await sSet("state:qualis", [{ id: "q1", maId: "m1", name: "150 SA", ablauf: "2027-05-01" }]);
  await sSet("state:dispoprofiles", { "chef@josan.de": { name: "Chef" } });
  await sSet("state:lohnkonfig", { nachtzuschlag: 25 });
  await sSet("state:lohnsaetze", { loehne: { m1: 18.75 }, zuschlaege: { nacht: 25 } });
  await sSet("state:verwaltung", {
    dokumentTypen: [{ id: "t1", name: "Bahnarzt-Untersuchung" }],
    maDokumente: [{ id: "d1", maId: "m1", typ: "t1", gueltigBis: "2027-01-01" }],
    urlaubKonto: { m1: { jahr: 2026, anspruch: 30, uebertrag: 5, genommen: 12 } },
    psaArtikel: [{ id: "psa1" }], schulungen: [{ id: "s1" }],
    kostenPositionen: [], medizinischZugriffe: [], psaBestellungen: [], maFunktionen: {},
  });
  await sSet("state:monatsabschluss", { "2026-07": { gesperrt: true, wer: "le propriétaire" } });
  // Les SAISIES (partent) :
  await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
  await sSet("state:antraege", [{ id: "a1", maId: "m1", tage: 3 }]);
  await sSet("state:notifv2", [{ id: "n1", text: "Schicht morgen" }]);
  await sSet(EVENTLOG_KEY, [{ id: "ev1", aktion: "essai" }]);
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "tankbeleg.jpg", data: "AAA" });
  await sSet("state:chatindex", ["k1"]);
  await sSet("chat:konv:k1", { messages: [{ t: "salut" }] });
}

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplir();
});
afterEach(() => { setzeSchreibBeobachter(null); setGlobalDemo(false); });

// ------------------------------------------------------------
describe("R26 · A1 — LES DROITS DU LIEU", () => {
  it("① le Werksreset n'obéit qu'au master ; les deux autres gestes exigent un MOTIF, blancs compris", async () => {
    for (const rolle of ["admin", "teamleiter", "mitarbeiter", "", null, undefined]) {
      await expect(werksReset("le propriétaire", rolle), `rôle ${rolle}`).rejects.toThrow();
    }
    expect(await sGet("state:wa", null), "un refus n'écrit rien").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    for (const grund of [undefined, "", "   ", null]) {
      await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund })).rejects.toThrow(/Grund ist Pflicht/);
      await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund })).rejects.toThrow(/Grund ist Pflicht/);
    }
    expect(await dashboardResetAudit(), "et aucune trace d'un acte qui n'a pas eu lieu").toEqual([]);
    expect(await sGet(EVENTLOG_KEY, null), "le journal est intact").toHaveLength(1);
  });

  it("② personne ne déclenche un Werksreset pendant la démo globale — le refus se dit en clair", async () => {
    await sSet("app:demoglobal", { aktiv: true, ts: new Date().toISOString() });
    await expect(werksReset("le propriétaire", "master")).rejects.toThrow(/globale Demo/);
    expect(await sGet("plan:index", null), "le plan n'a pas bougé").toEqual(["KW33"]);
  });
});

// ------------------------------------------------------------
describe("R26 · A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT", () => {
  it("③ le droit à congé de m1 : écrit, photographié, remis à zéro, restauré à l'identique", async () => {
    const lire = async () => (await sGet("state:verwaltung", {})).urlaubKonto?.m1;
    expect(await lire()).toEqual({ jahr: 2026, anspruch: 30, uebertrag: 5, genommen: 12 });

    const photo = await sammleBackup();
    expect(photo.keys["state:verwaltung"].urlaubKonto.m1.genommen, "la photo porte le chiffre").toBe(12);
    expect(photo.version).toBe(2);
    expect(photo.erstelltAm, "et sa date").toBeTruthy();

    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "fin de recette" });
    const apres = await lire();
    expect(apres.anspruch, "le DROIT se paramètre : il reste").toBe(30);
    expect(apres.uebertrag).toBe(5);
    expect(apres.genommen, "ce qui a été CONSOMMÉ part").toBe(0);

    expect(backupPruefen(photo)).toBe(null);
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await lire(), "et la photo le rend au jour près").toEqual({ jahr: 2026, anspruch: 30, uebertrag: 5, genommen: 12 });
  });

  it("④ le conflit de version se dit EN CLAIR (Wortlaut 127) — la phrase existe, nommée, une seule fois", () => {
    expect(KOLLISION_MELDUNG, "la phrase du concept, mot pour mot").toContain("Daten wurden zwischenzeitlich geändert");
    expect(KOLLISION_MELDUNG).toContain("Bitte prüfen Sie die neue Version");
  });
});

// ------------------------------------------------------------
describe("R26 · A3 — LE CYCLE DE VIE D'UNE PHOTO", () => {
  it("⑤ prise, datée, nommée, testée, restaurée, périmée : les six âges d'un backup", async () => {
    const bk = await sammleBackup();
    expect(bk.app).toBe("josan-cockpit");
    expect(bk.typ).toBe("backup");
    expect(bk.welt, "elle dit de quel monde elle vient").toBe("demo");
    expect(bk.wochen).toBe(1);
    expect(bk.schluessel).toBeGreaterThan(0);
    expect(backupDateiname(bk.erstelltAm), "son nom porte sa date").toMatch(/^josan-backup_\d{4}-\d{2}-\d{2}_\d{4}\.json$/);
    expect(backupPruefen(bk), "elle passe la porte").toBe(null);
    await sSet("state:wa", {});
    await backupWiederherstellen(bk, { rolle: "master" });
    expect(await sGet("state:wa", null), "elle rend l'état").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    // PÉRIMÉE : le même fichier, un autre format de la maison.
    expect(backupPruefen({ ...bk, version: 1 })).toMatch(/Backup-Version 1, erwartet 2/);
    expect(backupPruefen({ ...bk, app: "autre-app" })).toMatch(/Keine Josan-Backup-Datei/);
  });
});

// ------------------------------------------------------------
describe("R26 · A4 — LES DÉCLENCHEURS", () => {
  it("⑥ le balayage : LIRE le territoire n'écrit rien — aucun reset ne part tout seul", async () => {
    const ecrits = [];
    setzeSchreibBeobachter((k) => ecrits.push(k));
    await sammleBackup();
    await letztesResetBackup();
    await dashboardResetAudit();
    backupDateiname(new Date().toISOString());
    backupPruefen({ app: "josan-cockpit", typ: "backup", version: 2, keys: {} });
    expect(ecrits, "les portes de lecture du lieu n'écrivent RIEN").toEqual([]);
  });

  it("⑦ …et les trois gestes n'écrivent QUE sur demande explicite, chacun avec sa trace", async () => {
    const ecrits = [];
    setzeSchreibBeobachter((k) => ecrits.push(k));
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "fin de recette" });
    expect(ecrits, "la photo de sécurité passe AVANT le ménage").toContain(AUTO_RESET_BACKUP_KEY);
    expect(ecrits.indexOf(AUTO_RESET_BACKUP_KEY)).toBeLessThan(ecrits.indexOf("state:admin_reset_audit"));
  });
});

// ------------------------------------------------------------
describe("R26 · A6 — LA RÉPÉTITION", () => {
  it("⑧ double photo, double restauration, double remise à zéro : le second geste ne casse rien", async () => {
    const a = await sammleBackup();
    const b = await sammleBackup();
    expect(b.keys, "deux photos du même instant portent la même chose").toEqual(a.keys);

    const r1 = await backupWiederherstellen(a, { rolle: "master" });
    const etat1 = await sGet("state:verwaltung", null);
    const r2 = await backupWiederherstellen(a, { rolle: "master" });
    // 12.10.2026 · n°484 — CE QUI DOIT ÊTRE IDEMPOTENT EST LE MONDE RENDU, et
    // il l'est (la ligne suivante le mesure au contenu). Le seul nombre qui
    // peut bouger d'une unité est le COMPTE DE CLEFS TOUCHÉES, et sa cause est
    // nommable : une restauration écrit sa propre trace, et depuis que la
    // fenêtre vive du journal est en tranches de jour, cette trace peut faire
    // naître une tranche que la restauration SUIVANTE doit vider — une clef de
    // plus touchée, pour le même monde. La restauration l'a toujours fait pour
    // les tranches de l'archive (clause 480) ; elle le fait maintenant aussi
    // pour celles de la fenêtre.
    const { geschrieben: g2, ...reste2 } = r2;
    const { geschrieben: g1, ...reste1 } = r1;
    expect(reste2, "la restauration est idempotente").toEqual(reste1);
    expect(Math.abs(g2 - g1), "au plus une tranche de journal née entre les deux").toBeLessThanOrEqual(1);
    expect(await sGet("state:verwaltung", null), "et l'état ne bouge plus").toEqual(etat1);

    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "un" });
    const filet = await sGet(AUTO_RESET_BACKUP_KEY, null);
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "deux, je refais pour être sûr" });
    const filet2 = await sGet(AUTO_RESET_BACKUP_KEY, null);
    expect(filet2.erstelltAm, "R26 ⒜ : la photo PLEINE reste, le second clic ne l'écrase pas").toBe(filet.erstelltAm);
    expect(filet2.keys["state:wa"], "…et elle porte encore la vraie vie").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    const audit = await dashboardResetAudit();
    expect(audit, "deux actes, deux traces empilées").toHaveLength(2);
    expect(audit.map((e) => e.grund)).toEqual(["un", "deux, je refais pour être sûr"]);
    expect(audit[1].backupBehalten, "et la seconde DIT qu'elle a gardé la photo d'avant").toBe(true);
  });

  it("⑨ le second Werksreset ne trouve plus rien à faire, et ne détruit pas le filet du premier", async () => {
    await werksReset("le propriétaire", "master");
    const p1 = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(p1.keys["state:wa"], "la photo du premier geste porte la vie d'avant").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    await werksReset("le propriétaire", "master");
    const p2 = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(p2.keys["state:wa"], "et le second ne l'a pas remplacée par la photo du vide").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    expect(await sGet("plan:index", null), "l'app reste vide : le second geste n'a rien de plus à emporter").toEqual([]);
  });
});

// ------------------------------------------------------------
describe("R26 · A10 — ORPHELINS ET CASCADES", () => {
  it("⑩ une semaine née APRÈS la photo est emportée par la restauration : plus d'orpheline invisible", async () => {
    const photo = await sammleBackup();
    await sSet("plan:index", ["KW33", "KW40"]);
    await sSet("plan:week:KW40", { tag: "KW40", monday: "2026-09-28", blocks: [{ id: "b9" }] });
    const r = await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("plan:index", null)).toEqual(["KW33"]);
    expect(await sGet("plan:week:KW40", null), "elle ne survit pas hors de son index").toBe(null);
    expect(r.entfernteWochen, "…et la restauration DIT combien elle a retirées").toBe(1);
  });

  it("⑪ la portée du Werksreset, clé par clé : les réglages survivent, les saisies partent", async () => {
    await werksReset("le propriétaire", "master");
    // CE QUI SE PARAMÈTRE RESTE (Wortlaut 41bis : « zéro SAISIE, pas zéro CONFIGURATION »)
    expect(await sGet("state:qualis", null), "le catalogue des qualifications").toHaveLength(1);
    expect(await sGet("state:dispoprofiles", null), "les accès Disposition").toEqual({ "chef@josan.de": { name: "Chef" } });
    expect(await sGet("state:lohnkonfig", null), "la configuration de paie").toEqual({ nachtzuschlag: 25 });
    expect((await sGet("app:stammdaten", {})).mitarbeiter, "les Mitarbeiter").toHaveLength(2);
    const v = await sGet("state:verwaltung", {});
    expect(v.maDokumente, "les PAPIERS (Bahnarzt, Arbeitserlaubnis)").toHaveLength(1);
    expect(v.dokumentTypen, "leurs types").toHaveLength(1);
    expect(v.psaArtikel, "le catalogue PSA").toHaveLength(1);
    expect(v.urlaubKonto.m1.anspruch, "le DROIT à congé").toBe(30);
    // CE QUI SE SAISIT PART
    expect(await sGet("plan:index", null)).toEqual([]);
    expect(await sGet("plan:week:KW33", null)).toBe(null);
    expect(await sGet("state:wa", null)).toEqual({});
    expect(await sGet("state:antraege", null)).toEqual([]);
    expect(v.schulungen, "les formations de test").toEqual([]);
    expect(v.urlaubKonto.m1.genommen, "les jours consommés pendant la recette").toBe(0);
    // LES BLOBS AVANT LES INDEX (TEST 100) : plus de référence morte.
    expect(await sGet("file:f1", null), "le blob est parti").toBe(null);
    expect(await sGet("state:fileindex", null), "et son index avec").toEqual([]);
    expect(await sGet("chat:konv:k1", null)).toBe(null);
  });

  it("⑫ …et rien n'est laissé à `null` : chaque clé du périmètre porte une forme que les vues savent lire", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "recette finie" });
    for (const k of STATE_KEYS) {
      const v = await sGet(k, null);
      expect(v, `${k} ne doit jamais être null après une remise à zéro`).not.toBe(null);
      expect(v, `${k}`).not.toBe(undefined);
    }
  });
});

// ------------------------------------------------------------
describe("R26 · A11 — L'ARGENT", () => {
  it("⑬ les taux horaires ne sont TOUCHÉS par aucun des deux gestes, et reviennent au centime", async () => {
    const taux = { loehne: { m1: 18.75 }, zuschlaege: { nacht: 25 } };
    const photo = await sammleBackup();
    expect(photo.keys["state:lohnsaetze"], "la photo les emporte (n°370)").toEqual(taux);
    expect(ZUSATZ_BACKUP_KEYS, "…et ils sont hors de la portée d'un reset").toContain("state:lohnsaetze");
    expect(STATE_KEYS).not.toContain("state:lohnsaetze");

    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "recette" });
    expect(await sGet("state:lohnsaetze", null), "le bouton « tableaux » ne les touche pas").toEqual(taux);
    await werksReset("le propriétaire", "master");
    expect(await sGet("state:lohnsaetze", null), "la sortie d'usine non plus").toEqual(taux);

    await sSet("state:lohnsaetze", { loehne: { m1: 0.01 } });
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("state:lohnsaetze", null), "et la photo les rend au centime").toEqual(taux);
  });

  it("⑭ la portée du reset est INCLUSE dans celle de la photo : aucune clé vidée sans être photographiée", () => {
    const manquantes = STATE_KEYS.filter((k) => !BACKUP_KEYS.includes(k));
    expect(manquantes, "sinon l'acte n'est pas réversible").toEqual([]);
  });
});

// ------------------------------------------------------------
describe("R26 · A12 — LE TEMPS", () => {
  it("⑮ les blobs s'écrivent AVANT leurs index, et l'index du plan en dernier", async () => {
    const photo = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const ordre = [];
    setzeSchreibBeobachter((k) => ordre.push(k));
    await backupWiederherstellen(photo, { rolle: "master" });
    const pos = (k) => ordre.indexOf(k);
    expect(pos("file:f1"), "le blob avant son index").toBeLessThan(pos("state:fileindex"));
    expect(pos("chat:konv:k1"), "la conversation avant le sien").toBeLessThan(pos("state:chatindex"));
    expect(pos("plan:week:KW33"), "la semaine avant l'index du plan").toBeLessThan(pos("plan:index"));
    // L'index du plan est écrit APRÈS toutes les clés de la photo. Ce qui le
    // suit dans le témoin n'est plus une restauration : c'est la TRACE
    // (`logEreignis`, A13), écrite une fois le monde rendu.
    // 05.09.2026, S94 — la trace a désormais DEUX écritures et non plus une :
    // la restauration SONNE aussi (tableau d'impact S94, cellule
    // « Notifications : cloche de restauration, motif Wiederherstellung » ;
    // `lib/backup.js` → `wiederherstellungGlocke`), et la cloche vit dans le
    // sidecar `state:notifv2`. L'invariant mesuré ici est INCHANGÉ — l'index
    // du plan reste la dernière DONNÉE de la photo ; ce banc nomme seulement
    // la seconde clé de trace à côté de la première.
    // 12.10.2026 · n°484 — LA TRACE EST UNE FAMILLE. La fenêtre vive du
    // journal s'écrit depuis ce soir par tranches de jour avec son compteur
    // (`state:eventlog_tag_<date>`, `state:eventlog_stand`), pour cesser
    // d'envoyer 250 Ko au serveur à chaque acte. Ce que ce cas mesure est
    // INCHANGÉ — l'index du plan reste la dernière DONNÉE de la photo ; ce qui
    // la suit est la trace, et la trace porte maintenant plusieurs clefs.
    const SPUR = (k) => k === "state:notifv2" || k === "state:notifstatus"
      || k.startsWith("state:eventlog");
    const derniereDonnee = ordre.map((k, i) => (SPUR(k) ? -1 : i)).reduce((a, b) => Math.max(a, b), -1);
    expect(pos("plan:index"), "et l'index du plan tout à la fin des données").toBe(derniereDonnee);
  });

  it("⑯ restaurer un PASSÉ sur un PRÉSENT : la règle est dite, et le compte rendu la porte", async () => {
    const passe = await sammleBackup();
    await sSet("state:antraege", [{ id: "a1" }, { id: "a2-daujourdhui" }]);
    await sSet("plan:index", ["KW33", "KW44"]);
    await sSet("plan:week:KW44", { tag: "KW44" });
    const r = await backupWiederherstellen(passe, { rolle: "master" });
    expect(await sGet("state:antraege", null), "le présent cède : c'est l'état de la photo").toEqual([{ id: "a1", maId: "m1", tage: 3 }]);
    expect(r.wochen).toBe(1);
    expect(r.entfernteWochen, "et le compte rendu dit ce qu'il a retiré").toBe(1);
    expect(r.geschrieben).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
describe("R26 · A13 — LA TRACE", () => {
  it("⑰ chaque geste laisse QUI, QUAND et sa PORTÉE ; le journal survit à ce qui le vide", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "recette terminée" });
    const a1 = await dashboardResetAudit();
    expect(a1).toHaveLength(1);
    expect(a1[0]).toMatchObject({ aktion: "dashboards_zurueckgesetzt", wer: "le propriétaire", grund: "recette terminée" });
    expect(a1[0].ts, "quand").toBeTruthy();
    expect(a1[0].bereiche, "portée : combien de magasins").toBeGreaterThan(0);
    expect(a1[0].backupAm, "et la photo à laquelle revenir").toBeTruthy();

    await adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "purge annuelle" });
    const a2 = await dashboardResetAudit();
    expect(a2, "l'audit des remises à zéro SURVIT à l'effacement des protocoles (Q48)").toHaveLength(2);
    const journal = await sGet(EVENTLOG_KEY, []);
    expect(journal, "…et le journal neuf s'ouvre sur l'acte qui l'a vidé").toHaveLength(1);
    expect(journal[0].aktion).toBe("protokolle_geloescht");
  });

  it("⑱ la restauration laisse sa trace, avec ce qu'elle a écrit et d'où venait la photo", async () => {
    const photo = await sammleBackup();
    await sSet(EVENTLOG_KEY, []);
    const r = await backupWiederherstellen(photo, { rolle: "master" });
    const journal = await sGet(EVENTLOG_KEY, []);
    const spur = journal.find((e) => e.aktion === "backup_wiederhergestellt");
    expect(spur, "n158 : aucune décision sans trace").toBeTruthy();
    expect(spur.details.geschrieben).toBe(r.geschrieben);
    expect(spur.details.welt, "et le monde d'où la photo vient").toBe("demo");
  });

  it("⑲ la photo du Werksreset A un chemin de retour, et le refus ne ment plus", async () => {
    await werksReset("le propriétaire", "master");
    const retour = await letztesResetBackup();
    expect(retour, "la photo se retrouve").toBeTruthy();
    expect(retour.quelle, "…et elle dit d'où elle vient").toBe(WERKSRESET_BACKUP_KEY);
    await letztesResetBackupWiederherstellen({ rolle: "master" });
    expect(await sGet("plan:index", null), "le monde d'avant revient").toEqual(["KW33"]);
    // Aucune photo nulle part : le refus dit la vérité, il ne nomme pas une seule clé.
    await sSet(WERKSRESET_BACKUP_KEY, null); await sSet(AUTO_RESET_BACKUP_KEY, null);
    expect(await letztesResetBackup()).toBe(null);
    await expect(letztesResetBackupWiederherstellen({ rolle: "master" })).rejects.toThrow(/weder von einer Zurücksetzung noch vom Werksreset/);
  });
});

// ------------------------------------------------------------
describe("R26 · A14 — LE POIDS", () => {
  it("⑳ toutes les clés de la maison, 40 semaines et 120 blobs : la photo complète en temps borné", async () => {
    const semaines = Array.from({ length: 40 }, (_, i) => "KW" + (i + 1));
    await sSet("plan:index", semaines);
    for (const t of semaines) await sSet("plan:week:" + t, { tag: t, blocks: Array.from({ length: 20 }, (_, j) => ({ id: t + "-" + j })) });
    const fichiers = Array.from({ length: 120 }, (_, i) => "f" + i);
    await sSet("state:fileindex", fichiers);
    for (const f of fichiers) await sSet("file:" + f, { name: f + ".jpg", data: "x".repeat(4096) });

    const t0 = Date.now();
    const bk = await sammleBackup();
    const dauer = Date.now() - t0;
    expect(bk.wochen).toBe(40);
    expect(Object.keys(bk.keys).length, "chaque clé de la maison + les blobs").toBeGreaterThan(BACKUP_KEYS.length + 150);
    expect(bk.keys["file:f119"], "le dernier blob y est").toBeTruthy();
    expect(dauer, `la photo complète en ${dauer} ms`).toBeLessThan(8000);
    // …et elle se relit entière.
    for (const k of Object.keys(MEM)) delete MEM[k];
    const r = await backupWiederherstellen(bk, { rolle: "master" });
    expect(r.wochen).toBe(40);
    expect((await sGet("file:f60", null)).data.length).toBe(4096);
  }, 30000);
});

// ------------------------------------------------------------
describe("R26 · A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE", () => {
  it("㉑ (41) + (41bis) LA SORTIE D'USINE — « RESTE : les bases de référence … PART : toutes les saisies fictives »", async () => {
    // Texte lu VERBATIM à la source (docs/ANFORDERUNGEN-WORTLAUT.md l.511-517,
    // l.550-558) : « RESTE : les bases de référence — Mitarbeiter (noms),
    // Fuhrpark, Lager, et les données de même nature (Stammdaten). PART :
    // toutes les saisies fictives de test — plannings, confirmations, LN,
    // Tankbelege, chats, notifications, MÊME les Protokolle/Verläufe de test.
    // L'app se présente "ganz neu", zéro entrée. » — et (41bis) : « Sortie
    // d'usine = zéro SAISIE d'exploitation, pas zéro CONFIGURATION. »
    await sSet("state:fuhrpark", { fahrzeuge: [{ id: "v1", kennz: "KL-JS-1" }], zuordnungen: [{ id: "z1" }], ereignisse: [{ id: "e1" }] });
    await sSet("state:material", { inventar: [{ id: "art1" }], bewegungen: [{ id: "bw1" }] });
    await werksReset("le propriétaire", "master");
    expect((await sGet("state:fuhrpark", {})).fahrzeuge, "Fuhrpark : les véhicules RESTENT").toHaveLength(1);
    expect((await sGet("state:fuhrpark", {})).zuordnungen, "leurs affectations de test PARTENT").toEqual([]);
    expect((await sGet("state:material", {})).inventar, "Lager : l'inventaire RESTE").toHaveLength(1);
    expect((await sGet("state:material", {})).bewegungen, "ses mouvements de test PARTENT").toEqual([]);
    expect(await sGet("state:notifv2", null), "notifications").toEqual([]);
    expect(await sGet("plan:index", null), "« ganz neu », zéro entrée").toEqual([]);
    const journal = await sGet(EVENTLOG_KEY, []);
    expect(journal, "MÊME les Protokolle — le journal neuf ne porte que l'acte fondateur").toHaveLength(1);
    expect(journal[0].aktion).toBe("werksreset");
  });

  it("㉒ (127) §14.3 LE CONFLIT DE VERSION SE DIT EN CLAIR, ET NE SE PERD PLUS EN SILENCE", async () => {
    // Verbatim (l.2038-2040) : « Daten wurden zwischenzeitlich geändert.
    // Bitte prüfen Sie die neue Version. » La phrase vit à UN seul endroit
    // (storage.js) — le territoire des clés la porte pour toute la maison.
    expect(KOLLISION_MELDUNG).toBe("Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version.");
    // …et une restauration coupée ne se perd pas non plus en silence : elle
    // dit OÙ elle s'est arrêtée et combien elle avait écrit.
    const photo = await sammleBackup();
    // Une clé qui REFUSE d'être écrite — le quota, le 401, l'onglet fermé. En
    // mode démo, `sSet` dépose dans MEM : un accesseur qui jette y reproduit
    // exactement la coupure (le témoin d'écriture, lui, est protégé par un
    // `catch` dans storage.js — il ne sait pas casser une écriture).
    let err = null;
    try {
      Object.defineProperty(MEM, "state:fileindex", {
        configurable: true, enumerable: true,
        get: () => undefined, set: () => { throw new Error("Quota überschritten"); },
      });
      await backupWiederherstellen(photo, { rolle: "master" });
    } catch (e) { err = e; }
    finally { delete MEM["state:fileindex"]; }
    expect(err, "la restauration coupée JETTE").toBeTruthy();
    expect(err.message).toMatch(/Wiederherstellung bei/);
    expect(err.message, "…en nommant la clé et le compte").toMatch(/von \d+ Schlüssel geschrieben/);
    expect(err.fehlgeschlagen, "la clé exacte").toBeTruthy();
    expect(err.verbleibend, "et ce qui reste à faire").toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
describe("R26 · TRANSVERSAL — concurrence, intégrité, panne, répétition, frontières", () => {
  it("㉓ CONCURRENCE — une semaine effacée PENDANT la photo ne laisse pas une référence morte dans la photo", async () => {
    await sSet("plan:index", ["KW33", "KW40"]);
    await sSet("plan:week:KW40", { tag: "KW40" });
    expect(await sGet("plan:index", []), "l'index promet deux semaines").toEqual(["KW33", "KW40"]);
    // LA COURSE, jouée : la photo part, et l'AUTRE écrivain supprime KW40
    // pendant qu'elle lit — après la lecture de l'index, avant celle des
    // semaines. C'est l'écart qui existe dans la vie (deux postes, un
    // planificateur qui efface une semaine de test au moment de la sortie
    // d'usine), et qu'aucune transaction ne protège ici.
    const p = sammleBackup();
    await sSet("plan:week:KW40", null);
    const bk = await p;
    const index = bk.keys["plan:index"] || [];
    expect(index, "l'index de la photo ne promet plus la semaine disparue").toEqual(["KW33"]);
    expect(bk.wochen, "…et le compte annoncé suit").toBe(1);
    for (const t of index) {
      // L'invariant : ce que l'index promet, la photo le porte — ou l'index ne
      // le promet plus. Jamais une entrée d'index sans sa semaine.
      const w = bk.keys["plan:week:" + t];
      expect(w == null, `la photo promet ${t} sans le porter`).toBe(false);
    }
  });

  it("㉔ INTÉGRITÉ — la photo dit ce qu'elle porte, et la porte refuse tout ce dont la forme ment", async () => {
    const bk = await sammleBackup();
    expect(bk.schluessel, "le compte annoncé est celui des clés non vides")
      .toBe(Object.values(bk.keys).filter((v) => v != null).length);
    for (const casse of [null, undefined, "texte", 42, [], { app: "josan-cockpit" },
      { app: "josan-cockpit", typ: "backup", version: 2, keys: [] },
      { app: "josan-cockpit", typ: "backup", version: 2, keys: "nope" }]) {
      expect(backupPruefen(casse), `refus attendu pour ${JSON.stringify(casse)}`).toBeTruthy();
    }
  });

  it("㉕ PANNE — coupée sur un index, la restauration ne laisse jamais une référence morte", async () => {
    const photo = await sammleBackup();
    // On coupe successivement sur CHACUN des trois index : ce sont les seules
    // clés dont l'échec pourrait laisser un pointeur sans sa cible.
    for (const cible of ["state:fileindex", "state:chatindex", "plan:index"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      let err = null;
      try {
        Object.defineProperty(MEM, cible, {
          configurable: true, enumerable: true,
          get: () => undefined, set: () => { throw new Error("Netz weg"); },
        });
        await backupWiederherstellen(photo, { rolle: "master" });
      } catch (e) { err = e; }
      finally { delete MEM[cible]; }
      expect(err, `${cible} : la coupure se dit`).toBeTruthy();
      expect(err.fehlgeschlagen, "et nomme la clé exacte").toBe(cible);
      for (const f of (await sGet("state:fileindex", [])) || [])
        expect(await sGet("file:" + f, null), `${cible} : file:${f} promis sans exister`).not.toBe(null);
      for (const c of (await sGet("state:chatindex", [])) || [])
        expect(await sGet("chat:konv:" + c, null), `${cible} : chat ${c}`).not.toBe(null);
      for (const t of (await sGet("plan:index", [])) || [])
        expect(await sGet("plan:week:" + t, null), `${cible} : semaine ${t}`).not.toBe(null);
    }
  }, 20000);

  it("㉖ FRONTIÈRE R25 (le drapeau démo) — une photo de la démo ne rentre jamais dans le réel", async () => {
    setGlobalDemo(true);
    const demoPhoto = await sammleBackup();
    expect(demoPhoto.welt).toBe("demo");
    setGlobalDemo(false); setDemo(false);
    expect(backupPruefen(demoPhoto), "la porte du réel la refuse, en clair").toMatch(/DEMO/);
    setDemo(true);
    expect(backupPruefen(demoPhoto), "…et la démo la reprend sans peine").toBe(null);
  });

  it("㉗ FRONTIÈRE R5 (les verrous) — le bouton « tableaux » garde le mois clôturé, la sortie d'usine l'emporte", async () => {
    const verrou = { "2026-07": { gesperrt: true, wer: "le propriétaire" } };
    expect(ZUSATZ_BACKUP_KEYS, "il est photographié…").toContain("state:monatsabschluss");
    expect(STATE_KEYS, "…et hors de la portée d'un reset").not.toContain("state:monatsabschluss");
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "recette" });
    expect(await sGet("state:monatsabschluss", null), "le verrou survit au bouton « tableaux »").toEqual(verrou);
    // TRANCHÉ LE 03.09.2026 — LA FRONTIÈRE, PROUVÉE DES DEUX CÔTÉS. Le second
    // bouton de la même carte, lui, l'emporte : `state:monatsabschluss` figure
    // dans `KOMPLETT_LEEREN` (src/modules/demo/global.js). Ce ne sont pas deux
    // doctrines contradictoires mais UNE règle appliquée deux fois — celle du
    // n°41bis / TEST 100, « ce qui se PARAMÈTRE reste, ce qui se SAISIT part »
    // (cf. Q45/Q46/Q47, tranchées le 02.09) : une clôture de mois PORTE sur
    // des données saisies, donc la sortie d'usine l'emporte (la matière du
    // mois part avec elle) ; le bouton « tableaux », qui ne touche à aucun
    // mois, la garde (l'effacer rouvrirait un mois clos sans qu'un homme
    // l'ait décidé). Les deux doctrines sont écrites DANS `KOMPLETT_LEEREN`
    // et chacune est prouvée par son geste dans
    // `src/modules/demo/__tests__/agenten-reparatur-r26-die-zwei-doktrinen-
    //  des-monatsabschlusses.test.js`.
    const photo = await sammleBackup();
    await werksReset("le propriétaire", "master");
    expect(await sGet("state:monatsabschluss", null),
      "doctrine tranchée le 03.09 : une clôture est une SAISIE, la sortie d'usine l'emporte").toEqual({});
    // Et l'acte reste réversible : la photo prise juste avant le rend.
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("state:monatsabschluss", null), "le filet du Werksreset le rend").toEqual(verrou);
  });

  it("㉘ FRONTIÈRE R24 (les canaux du téléphone) — les notifications partent au reset et reviennent par la photo", async () => {
    const photo = await sammleBackup();
    await werksReset("le propriétaire", "master");
    expect(await sGet("state:notifv2", null), "les notifications de test partent").toEqual([]);
    expect(await sGet("state:notifstatus", null)).toEqual({});
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("state:notifv2", null), "et la photo les rend").toEqual([{ id: "n1", text: "Schicht morgen" }]);
  });
});
