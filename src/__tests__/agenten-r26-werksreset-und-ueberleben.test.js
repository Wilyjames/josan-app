// ============================================================
//  R26 — WERKSRESET ET SURVIE. LA MESURE, PAS LA PROMESSE.
//
//  La ligne du territoire (REVIERE.md l.165) tient en trois membres :
//  « ce qui se paramètre reste, ce qui se saisit part, les blobs avant
//  les index ». Les trois sont écrits dans le code de la maison — le
//  premier en toutes lettres (`modules/demo/global.js`, le bloc
//  « RÈGLE DE PARTAGE, la même partout »), le troisième en toutes
//  lettres aussi (`global.js`, bloc « 2bis) LES PIÈCES JOINTES … avant
//  de vider les index »). Ce banc les prend au mot et les MESURE.
//
//  CE QUI L'A FAIT NAÎTRE. Le 02.09.2026, RESET-SEPTEMBER.md décide que
//  l'exploitation commence en septembre et que le geste passera « par
//  l'outil de l'app (le Werksreset de l'écran Speicher, qui écrit sa
//  propre sauvegarde) », avec cette consigne : « une sauvegarde datée
//  AVANT le geste. La base porte déjà `backup:werksreset:latest` et
//  `backup:admin_reset:latest` : le mécanisme existe, il faut s'en
//  servir et vérifier la sauvegarde AVANT, pas après. »
//
//  Le mécanisme existe. Ce banc mesure ce qu'il fait vraiment quand on
//  s'en sert deux fois, quand on veut revenir en arrière, et quand on
//  réinjecte la photo. Rien n'est supposé : chaque fait est une lecture
//  du KV après un appel réel, ou l'ORDRE réel des écritures capté par
//  `setzeSchreibBeobachter` (le témoin d'écriture de `lib/storage.js`).
//
//  Les `it.fails` PASSENT aujourd'hui : leur assertion échoue, donc le
//  défaut existe. Le jour où quelqu'un répare, ils rougissent — et on
//  les retourne en `it(...)`. Les `it(...)` ordinaires sont des mesures
//  saines : elles protègent ce qui tient déjà.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet, setzeSchreibBeobachter } from "../lib/storage.js";
import { werksReset, WERKSRESET_BACKUP_KEY } from "../modules/demo/global.js";
import {
  STATE_KEYS, BACKUP_KEYS, sammleBackup, backupPruefen, backupWiederherstellen,
  dashboardsZuruecksetzen, dashboardResetAudit, letztesResetBackup,
  letztesResetBackupWiederherstellen, adminProtokolleLoeschen,
  AUTO_RESET_BACKUP_KEY, ADMIN_RESET_AUDIT_KEY, BACKUP_VERSION,
} from "../lib/backup.js";

const RACINE = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(RACINE, rel), "utf8");

const MONTAG = "2026-08-10";

/** L'entreprise après quelques semaines d'essais — la veille du geste. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [] });
  // Ce qui se PARAMÈTRE (la règle du lieu le dit nommément).
  await sSet("state:qualis", [{ id: "q1", name: "150 SA", gueltig: 24 }]);
  await sSet("state:dispoprofiles", [{ id: "p1", name: "Dispo Nord" }]);
  await sSet("state:lohnkonfig", { nachtzuschlag: 25 });
  await sSet("state:verwaltung", {
    dokumentTypen: [{ id: "t1", name: "Bahnarzt-Untersuchung" }],
    maFunktionen: { m1: ["150 SA"] },
    psaArtikel: [{ id: "psa1" }],
    maDokumente: [{ id: "d1", maId: "m1", typ: "t1", gueltigBis: "2027-01-01" }],
    urlaubKonto: { m1: { jahr: 2026, anspruch: 30, uebertrag: 5, genommen: 12, gebuchteAntraege: { a1: 12 } } },
    schulungen: [{ id: "s1" }], kostenPositionen: [], medizinischZugriffe: [], psaBestellungen: [],
  });
  await sSet("state:material", { inventar: [{ id: "mat1" }], qrEinzelKategorien: { atws: true }, bewegungen: [{ id: "b1" }] });
  await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1" }], einstellungen: { x: 1 }, ereignisse: [{ id: "e1" }] });
  // Ce qui se SAISIT.
  await sSet("state:projekte", [{ id: "pr1", name: "Kaiserslautern Hbf" }]);
  await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
  await sSet("state:eventlog", [{ id: "ev1", aktion: "essai" }]);
  // Les blobs et leurs index — le troisième membre de la ligne du territoire.
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "tankbeleg.jpg", data: "…" });
  await sSet("state:chatindex", ["k1"]);
  await sSet("chat:konv:k1", { messages: [{ t: "salut" }] });
}

/** Capte l'ORDRE réel des écritures — la seule façon de prouver
 *  « les blobs AVANT les index » sans supposer l'ordre d'un `for…of`. */
function temoinDesEcritures() {
  const ordre = [];
  setzeSchreibBeobachter((k) => ordre.push(k));
  return ordre;
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplir();
});
afterEach(() => { setzeSchreibBeobachter(null); });

// ============================================================
//  A6 · LA RÉPÉTITION — le geste joué deux fois.
//  Le double-clic, le F5 pendant l'attente, le second administrateur qui
//  « refait pour être sûr ». Aucune des deux remises à zéro ne demande
//  s'il existe déjà une photo : elle écrase, toujours.
// ============================================================
describe("R26 · le geste rejoué détruit son propre filet", () => {
  it.fails("⒜ deux Werksreset de suite : la seule sauvegarde devient la photo du VIDE", async () => {
    await werksReset("Administrator", "master");
    // Le second geste — même écran, même bouton, l'app est déjà vide.
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(bk.keys["state:projekte"],
      "la photo doit encore porter le projet d'AVANT le premier reset ; "
      + "`global.js:187` refait `sammleBackup()` sur l'app vidée et l'écrit "
      + "sur la même clé — le retour en arrière n'existe plus")
      .toEqual([{ id: "pr1", name: "Kaiserslautern Hbf" }]);
  });

  it.fails("⒝ deux `dashboardsZuruecksetzen` de suite : le backup automatique devient la photo du VIDE", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "fin de recette" });
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "je refais pour être sûr" });
    const bk = await letztesResetBackup();
    expect(bk.keys["state:wa"],
      "l'écran promet « le backup automatique est enregistré pour la "
      + "restauration » ; `backup.js:194-195` l'écrase sans regarder s'il en "
      + "existe déjà un — le second clic efface le seul état récupérable")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
  });

  it.fails("⒞ …et la restauration du filet écrasé rend une app vide sans le dire", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "un" });
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "deux" });
    await letztesResetBackupWiederherstellen();
    expect(await sGet("state:wa", null),
      "« Stand vor der Zurücksetzung wiederhergestellt ✓ » s'affiche, et "
      + "le plan est vide : le succès annoncé est faux")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
  });
});

// ============================================================
//  A10 / A13 · LE FILET DU WERKSRESET N'A AUCUNE PORTE DE SORTIE.
//  L'écran dit, en six langues (`i18n.auto.js:2144`) : « Der Werksreset
//  ist über das Backup umkehrbar ». La seule fonction de retour arrière
//  de la maison ne lit que l'AUTRE clé.
// ============================================================
describe("R26 · la sauvegarde du Werksreset n'a pas de chemin de retour", () => {
  it("⒟ après un Werksreset, `letztesResetBackup()` ne trouve rien — la photo existe pourtant", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet(WERKSRESET_BACKUP_KEY, null), "la photo a bien été écrite").toBeTruthy();
    expect(await letztesResetBackup(),
      "`backup.js:241` ne lit que `backup:admin_reset:latest` ; la photo du "
      + "Werksreset vit sur `backup:werksreset:latest` et personne ne la relit")
      .toBeTruthy();
  });

  it("⒠ le message de refus MENT : « aucune sauvegarde » alors qu'elle est en base", async () => {
    await werksReset("Administrator", "master");
    let motif = "";
    try { await letztesResetBackupWiederherstellen(); } catch (e) { motif = e.message; }
    expect(motif, "le motif doit nommer la clé où la photo se trouve vraiment, "
      + "pas affirmer qu'il n'y en a aucune")
      .not.toMatch(/Kein automatisches Reset-Backup vorhanden/);
  });

  it("⒡ KETTE · aucune fonction de restauration ne cite `backup:werksreset:latest`", () => {
    const src = lire("lib/backup.js") + lire("modules/diagnose/components/DiagnoseView.jsx");
    expect(src.includes("backup:werksreset:latest") || src.includes("WERKSRESET_BACKUP_KEY)"),
      "la clé du Werksreset n'apparaît dans aucun chemin de LECTURE : "
      + "`DiagnoseView.jsx:502` l'affiche comme texte, `DiagnoseView.jsx:402` "
      + "restaure l'autre. La chaîne est rompue entre les deux modules")
      .toBe(true);
  });
});

// ============================================================
//  LES BLOBS AVANT LES INDEX — le troisième membre de la ligne R26.
//  Il n'existe aucune API de listage de clés : `state:fileindex` et
//  `state:chatindex` sont le SEUL chemin vers `file:*` et `chat:konv:*`.
//  Le Werksreset l'a compris (bloc 2bis). La RESTAURATION, non.
// ============================================================
describe("R26 · l'ordre des écritures : les blobs et leurs index", () => {
  it("SAIN · au Werksreset, les blobs partent AVANT que leurs index soient vidés", async () => {
    const ordre = temoinDesEcritures();
    await werksReset("Administrator", "master");
    expect(ordre.indexOf("file:f1"), "le blob fichier est écrit").toBeGreaterThanOrEqual(0);
    expect(ordre.indexOf("file:f1")).toBeLessThan(ordre.indexOf("state:fileindex"));
    expect(ordre.indexOf("chat:konv:k1")).toBeLessThan(ordre.indexOf("state:chatindex"));
  });

  it("⒢ à la RESTAURATION, l'index est écrit AVANT son blob — l'inverse de la règle", async () => {
    const photo = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const ordre = temoinDesEcritures();
    await backupWiederherstellen(photo);
    expect(ordre.indexOf("file:f1"), "le blob doit précéder l'index qui le désigne : "
      + "`backup.js:279-283` écrit `plan:index` d'abord puis parcourt les clés "
      + "dans l'ordre de `sammleBackup` — `state:fileindex` y arrive AVANT "
      + "`file:f1`. Une restauration interrompue (coupure, quota, 401) laisse "
      + "un index qui désigne des pièces jointes absentes")
      .toBeLessThan(ordre.indexOf("state:fileindex"));
  });

  it.fails("⒣ une restauration interrompue après les index laisse des références mortes", async () => {
    const photo = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    // La coupure : on rejoue exactement l'ordre de `backupWiederherstellen`
    // et on s'arrête au moment où les index viennent d'être posés.
    const cles = Object.keys(photo.keys);
    for (const k of cles) {
      if (photo.keys[k] == null) continue;
      await sSet(k, photo.keys[k]);
      if (k === "state:fileindex") break;
    }
    const idx = await sGet("state:fileindex", []);
    expect(idx, "l'index est bien posé, lui").toEqual(["f1"]);
    expect(await sGet("file:" + idx[0], null),
      "l'index annonce un fichier ; le blob n'est pas encore là. L'écran des "
      + "Dateien montre une pièce jointe qui ne s'ouvrira jamais, et le "
      + "prochain Werksreset la comptera comme inexistante")
      .toBeTruthy();
  });
});

// ============================================================
//  A10 · ORPHELINS — la restauration SUPERPOSE, elle ne REMET PAS.
//  `backup.js:282` : `if (v == null) continue; // ne pas écraser avec du
//  vide`. Le commentaire de tête du même fichier condamne pourtant
//  l'« état MIXTE — les semaines d'hier, les projets d'aujourd'hui —
//  pire qu'une perte franche : indétectable ».
// ============================================================
describe("R26 · la restauration superpose au lieu de remettre", () => {
  it("⒤ une semaine née APRÈS la photo survit à la restauration, hors de l'index", async () => {
    const photo = await sammleBackup();               // l'index ne connaît que KW33
    await sSet("plan:index", ["KW33", "KW40"]);        // la vie continue
    await sSet("plan:week:KW40", { tag: "KW40", monday: "2026-09-28", blocks: [{ titles: ["Trier"] }] });
    await backupWiederherstellen(photo);
    expect(await sGet("plan:index", []), "l'index revient à la photo").toEqual(["KW33"]);
    expect(await sGet("plan:week:KW40", null),
      "la semaine KW40 n'est plus dans l'index et reste en base : une "
      + "orpheline qui survit à son parent, invisible à l'écran, emportée "
      + "par aucun reset et par aucune sauvegarde future")
      .toBeNull();
  });

  it("⒥ un magasin absent de la photo garde les données d'AUJOURD'HUI — l'état mixte", async () => {
    await sSet("state:nachtraege", null);              // ce module n'existait pas
    const photo = await sammleBackup();
    await sSet("state:nachtraege", [{ id: "n1", betrag: 1200 }]);
    await backupWiederherstellen(photo);
    expect(await sGet("state:nachtraege", null),
      "restaurer une photo doit RENDRE un état, pas le mélanger au présent : "
      + "`backup.js:282` saute les clés nulles, donc l'avenant d'aujourd'hui "
      + "cohabite avec les semaines d'hier — le mensonge indétectable que le "
      + "commentaire de tête du fichier dit vouloir éviter")
      .toBeNull();
  });
});

// ============================================================
//  « CE QUI SE PARAMÈTRE RESTE » — LA MAISON A DEUX RESETS ET UN SEUL
//  ÉNONCÉ DE LA RÈGLE. `modules/demo/global.js` l'écrit noir sur blanc :
//    « RÈGLE DE PARTAGE, la même partout : ce qui se PARAMÈTRE reste
//      (`*_regeln`, `*konfig`, `kundenkataloge`, `dispoprofiles`,
//      `qualis`, `lohnkonfig`), ce qui se SAISIT part. »
//  `lib/backup.js` ne connaît que deux exceptions : `dispoprofiles` et
//  `lohnkonfig`. Les autres paramètres nommés y passent à la benne.
// ============================================================
describe("R26 · deux resets, deux verdicts sur le même paramètre", () => {
  it("SAIN · le Werksreset garde bien les qualifications et le droit à congé", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet("state:qualis", null), "le catalogue des qualifications").toHaveLength(1);
    const k = (await sGet("state:verwaltung", {})).urlaubKonto.m1;
    expect(k.anspruch, "le droit annuel").toBe(30);
    expect(k.uebertrag, "le report").toBe(5);
    expect((await sGet("state:verwaltung", {})).maDokumente, "les papiers des Mitarbeiter").toHaveLength(1);
  });

  // 02.09.2026 — décision de Wilfrid, les 245 : `state:qualis` rejoint les
  // clés gardées par `dashboardsZuruecksetzen`. Ce que cela remplace : la
  // portée de reset « décidée et écrite » de l'AUDIT 06.08 (JOSAN-P1-009),
  // « ce qu'un reset détruit reste décidé par STATE_KEYS ». La règle du lieu
  // (global.js:140) l'emporte : ce qui se PARAMÈTRE reste, comme pour le
  // droit à congé et les papiers (Q46, Q47).
  it("⒦ `dashboardsZuruecksetzen` GARDE le catalogue des QUALIFICATIONS", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "fin de recette" });
    expect(await sGet("state:qualis", null),
      "`qualis` est nommé PARAMÈTRE par `global.js` et le Werksreset le garde ; "
      + "`backup.js:107` le remet à `[]` (il est dans STATE_KEYS et n'est "
      + "pas dans `behalten`). Deux boutons du même écran Diagnose, deux "
      + "doctrines opposées sur la même donnée")
      .toHaveLength(1);
  });

  it("⒧ `dashboardsZuruecksetzen` efface le DROIT à congé — un paramètre, pas une saisie", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "fin de recette" });
    const k = (await sGet("state:verwaltung", {})).urlaubKonto?.m1;
    expect(k?.anspruch,
      "`backup.js:214-216` réécrit `urlaubKonto: {}` : le droit annuel (30 jours) "
      + "et le report (5) disparaissent. Le Werksreset, lui, ne remet que "
      + "`genommen` à zéro. Après ce bouton, chaque salarié a 0 jour de droit "
      + "et rien ne dit pourquoi")
      .toBe(30);
  });

  it("⒨ `dashboardsZuruecksetzen` efface les PAPIERS des Mitarbeiter", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "fin de recette" });
    expect((await sGet("state:verwaltung", {})).maDokumente,
      "`backup.js:214` remet `maDokumente: []`. Ce sont les Bahnarzt, "
      + "Arbeitserlaubnis et Prüfungsscheine — la référence que "
      + "RESET-SEPTEMBER.md range parmi ce qui SURVIT, et sans lesquels la "
      + "Planungs-Tür bloque les 69 hommes le lendemain matin")
      .toHaveLength(1);
  });

  it("⒩ `dashboardsZuruecksetzen` jette les champs INCONNUS des magasins mixtes", async () => {
    await sSet("state:material", { inventar: [{ id: "mat1" }], qrEinzelKategorien: { atws: true },
      lagerorte: [{ id: "L1", name: "Halle Nord" }], bewegungen: [{ id: "b1" }] });
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "fin de recette" });
    expect((await sGet("state:material", {})).lagerorte,
      "`backup.js:204-207` RECONSTRUIT l'objet champ par champ au lieu de "
      + "l'étendre (`...m`) comme le fait le Werksreset : tout champ ajouté "
      + "au magasin par un module futur est détruit en silence, alors même "
      + "qu'il est dans la sauvegarde")
      .toEqual([{ id: "L1", name: "Halle Nord" }]);
  });
});

// ============================================================
//  A13 · LA TRACE. « Un journal qu'on efface ne prouve plus rien »
//  (RESET-SEPTEMBER.md). Le bouton « Alle System- und Materialprotokolle
//  endgültig leeren » (`DiagnoseView.jsx:412`) appelle une fonction qui
//  ne demande ni motif, ni mot, ne prend aucune photo, n'écrit aucune
  // 02.09.2026 — décision de Wilfrid, les 245 : la trace de QUI a remis
  // l'app à zéro et POURQUOI survit à l'effacement des protocoles. Ce que
  // cela remplace : le Wortlaut n°41 (« même les Protokolle » du jeu de
  // test), qui justifiait `sSet(ADMIN_RESET_AUDIT_KEY, [])`. Les journaux
  // d'exploitation partent ; l'audit des remises à zéro reste.
//  trace — et GARDE l'audit des remises à zéro.
// ============================================================
describe("R26 · l'effacement des protocoles ne laisse rien derrière lui", () => {
  it("⒪ `adminProtokolleLoeschen` emporte l'audit des remises à zéro", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "fin de recette" });
    expect(await dashboardResetAudit(), "l'audit existe avant").toHaveLength(1);
    await adminProtokolleLoeschen();
    expect((await dashboardResetAudit()).map((e) => e.aktion),
      "la remise à zéro reste nommée, et l'effacement des protocoles s'ajoute")
      .toEqual(["dashboards_zurueckgesetzt", "protokolle_geloescht"]);
  });

  it("⒫ …sans aucune sauvegarde préalable, contre son propre commentaire", async () => {
    await adminProtokolleLoeschen();
    expect(await sGet(AUTO_RESET_BACKUP_KEY, null),
      "`backup.js:256` dit « le backup préalable les garde (Bloc 2) » en "
      + "effaçant `state:eventlog_archiv` : cette fonction ne fait AUCUN "
      + "backup. Le commentaire décrit la sauvegarde d'une AUTRE fonction, "
      + "qui n'a pas forcément été appelée")
      .toBeTruthy();
  });

  it.fails("⒬ …et n'écrit rien nulle part : l'effacement du journal est muet", async () => {
    await adminProtokolleLoeschen();
    const journal = await sGet("state:eventlog", []);
    expect(journal,
      "le Werksreset écrit son acte fondateur (`global.js:258`). Ici, après "
      + "l'effacement, aucun acte ne dit que le journal a été effacé : "
      + "l'écran d'historique est vide et innocent")
      .toHaveLength(1);
  });

  it("SAIN · un motif vide est refusé par la remise à zéro, blancs compris", async () => {
    await expect(dashboardsZuruecksetzen({ wer: "A", grund: "" })).rejects.toThrow(/Grund/);
    await expect(dashboardsZuruecksetzen({ wer: "A", grund: "   " })).rejects.toThrow(/Grund/);
    await expect(dashboardsZuruecksetzen({ wer: "A" })).rejects.toThrow(/Grund/);
    expect(await sGet("state:wa", null), "aucune écriture avant le refus")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    expect(await sGet(ADMIN_RESET_AUDIT_KEY, []), "et aucune trace mensongère").toEqual([]);
  });
});

// ============================================================
//  A7 · LA PANNE ET LE FICHIER ÉTRANGER. La porte d'entrée d'une
//  restauration est `backupPruefen`. Elle regarde l'app, le type, les
//  clés — jamais la VERSION, que le même fichier exporte pourtant.
// ============================================================
describe("R26 · la porte de la restauration", () => {
  it("SAIN · la porte rejette le non-objet, l'étranger et le vide, avec un motif", () => {
    expect(backupPruefen(null)).toMatch(/Ungültige Datei/);
    expect(backupPruefen("texte")).toMatch(/Ungültige Datei/);
    expect(backupPruefen({ app: "autre", typ: "backup", keys: {} })).toMatch(/Keine Josan/);
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup" })).toMatch(/keys fehlt/);
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup", version: 2, keys: {} })).toBeNull();
  });

  it("⒭ la porte ne regarde JAMAIS la version du fichier", () => {
    expect(BACKUP_VERSION, "la maison versionne pourtant ses photos").toBe(2);
    const vieux = { app: "josan-cockpit", typ: "backup", version: 1, keys: { "app:stammdaten": { mitarbeiter: [] } } };
    expect(backupPruefen(vieux),
      "un fichier de version 1 (antérieur au n°370, quand les taux horaires "
      + "vivaient encore dans `app:stammdaten`) passe la porte sans un mot. "
      + "Restauré, il rend une entreprise SANS AUCUN TAUX HORAIRE — la panne "
      + "exacte que le n°370 refusait")
      .not.toBeNull();
  });

  it.fails("⒮ un `keys` qui est un TABLEAU passe la porte et la restauration ne rend rien", async () => {
    const faux = { app: "josan-cockpit", typ: "backup", version: 2, keys: [] };
    const r = await backupWiederherstellen(faux);
    expect(r.geschrieben, "la restauration n'écrit rien du tout").toBe(0);
    expect(backupPruefen(faux),
      "`typeof [] === \"object\"` : un JSON abîmé (un tableau au lieu d'un "
      + "objet) est accepté. `backupWiederherstellen` écrit alors 0 clé et "
      + "l'écran annonce « Wiederhergestellt ✓ (0 Einträge) » — un succès "
      + "pour une restauration qui n'a rien rendu")
      .toBeTruthy();
  });
});

// ============================================================
//  CE QUI TIENT — les mesures saines du territoire.
// ============================================================
describe("R26 · ce que la survie garantit déjà", () => {
  it("SAIN · chaque clé vidée par la remise à zéro a une forme vide EXPLOITABLE", async () => {
    await dashboardsZuruecksetzen({ wer: "Admin", grund: "mesure des formes" });
    for (const k of STATE_KEYS) {
      const v = await sGet(k, null);
      expect(v, k + " ne doit jamais devenir null : les vues font .filter/.map dessus")
        .not.toBeNull();
    }
  });

  it("SAIN · la portée du reset reste incluse dans celle de la sauvegarde", () => {
    expect(STATE_KEYS.filter((k) => !BACKUP_KEYS.includes(k)),
      "une clé vidée mais non photographiée est une perte sèche").toEqual([]);
  });

  it("SAIN · la photo emporte les blobs par leurs index, et ignore une référence morte", async () => {
    await sSet("state:fileindex", ["f1", "fantome"]);   // vu en production le 08.08
    const bk = await sammleBackup();
    expect(bk.keys["file:f1"], "le blob réel est dans la photo").toBeTruthy();
    expect("file:fantome" in bk.keys, "la référence morte n'invente rien").toBe(false);
    expect(bk.keys["chat:konv:k1"], "la conversation aussi").toBeTruthy();
    expect(bk.keys["foto:m1"] === undefined || bk.keys["foto:m1"] === null, "aucune photo posée").toBe(true);
  });

  it("SAIN · l'historique des remises à zéro s'empile, il ne s'écrase pas", async () => {
    await dashboardsZuruecksetzen({ wer: "A", grund: "un" });
    await dashboardsZuruecksetzen({ wer: "B", grund: "deux" });
    const audit = await dashboardResetAudit();
    expect(audit, "les deux actes").toHaveLength(2);
    expect(audit[0].grund).toBe("un");
    expect(audit[1].wer).toBe("B");
  });
});
