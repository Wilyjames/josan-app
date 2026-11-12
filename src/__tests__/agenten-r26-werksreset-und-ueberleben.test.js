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
//  LA CONVENTION. Un défaut se prouve par `it.fails` : le test PASSE tant
//  que le défaut existe, et rougit le jour où quelqu'un répare — on le
//  retourne alors en `it(...)`. Les `it(...)` ordinaires sont des mesures
//  saines : elles protègent ce qui tient déjà.
//
//  03.09.2026 — LE BANC EST RETOURNÉ, il ne porte plus un seul `it.fails` :
//  toutes ses preuves sont debout et VERTES, aucune ne décrit plus un
//  défaut ouvert. Les
//  titres qui racontaient l'état d'avant portent leur verdict — « RÉPARÉ »
//  quand le code a changé, « SAIN » quand la relecture a montré que le
//  scénario n'existe pas. Ce qui a bougé dans le code ce jour-là :
//   · ⒜⒝⒞ « la plus pleine reste » se mesurait sur le NOMBRE de clés non
//     nulles ; un reset écrit des formes vides, jamais `null` — la photo du
//     vide comptait 72 clés contre 16 à la pleine et gagnait. La comparaison
//     pèse maintenant le CONTENU (`lib/backup.js`, `inhaltsGewicht`) ;
//   · ⒬ l'effacement des protocoles traçait sur l'écran d'AUDIT et laissait
//     l'écran du JOURNAL vide et innocent — il y écrit son acte fondateur ;
//   · ⒣ n'était plus un défaut : `schreibOrdnung` range déjà les blobs avant
//     leurs index, la coupure ne peut plus laisser de référence morte. La
//     preuve est devenue une mesure SAINE qui rejoue l'ordre RÉEL.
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
  AUTO_RESET_BACKUP_KEY, ADMIN_RESET_AUDIT_KEY, BACKUP_VERSION, backupGewicht,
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
//  « refait pour être sûr ». Aucune des deux remises à zéro ne demandait
//  s'il existait déjà une photo : elle écrasait, toujours.
//
//  03.09.2026 — CE QUE LE 02.09 AVAIT MANQUÉ. La règle « une photo du VIDE
//  n'écrase jamais une photo pleine » était écrite et cablée (`sicherungAblegen`),
//  mais sa MESURE comptait `schluessel`, « les clés non nulles ». Or aucune
//  remise à zéro n'écrit `null` : elle écrit la forme vide (`[]`, `{}`,
//  `{ inventar: [], … }`), qui compte comme une clé pleine. Mesuré sur ce jeu
//  de données : 16 clés avant le Werksreset, **72 après** ; 16 avant la remise
//  à zéro des tableaux, **55 après**. La photo du vide gagnait donc toujours,
//  et le filet du second clic était aussi troué qu'avant la décision. La
//  comparaison pèse désormais les FEUILLES (`inhaltsGewicht`) : un magasin
//  vide pèse 0, quelle que soit sa forme.
// ============================================================
describe("R26 · le geste rejoué ne détruit plus son propre filet", () => {
  it("⒜ RÉPARÉ — deux Werksreset de suite : la photo reste celle d'AVANT le premier", async () => {
    await werksReset("Administrator", "master");
    // Le second geste — même écran, même bouton, l'app est déjà vide.
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(bk.keys["state:projekte"],
      "la photo doit encore porter le projet d'AVANT le premier reset : la "
      + "seconde `sammleBackup()` est prise sur l'app vidée, elle pèse moins, "
      + "elle n'écrase pas — le retour en arrière existe encore")
      .toEqual([{ id: "pr1", name: "Kaiserslautern Hbf" }]);
  });

  it("⒝ RÉPARÉ — deux `dashboardsZuruecksetzen` de suite : le backup automatique tient", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "fin de recette" });
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "je refais pour être sûr" });
    const bk = await letztesResetBackup();
    expect(bk.keys["state:wa"],
      "l'écran promet « le backup automatique est enregistré pour la "
      + "restauration » : le second clic ne l'écrase plus avec la photo de "
      + "l'app qu'il vient lui-même de vider")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
  });

  it("⒞ RÉPARÉ — et la restauration rend vraiment l'état d'avant, comme elle l'annonce", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "un" });
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "deux" });
    await letztesResetBackupWiederherstellen({ rolle: "master" });
    expect(await sGet("state:wa", null),
      "« Stand vor der Zurücksetzung wiederhergestellt ✓ » s'affiche, et le "
      + "plan revient : le succès annoncé est vrai")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
  });

  // 03.09.2026 — LA MESURE QUI DÉCIDE, épinglée. `schluessel` compte les
  //  BOÎTES (clés non nulles) et MONTE quand on vide l'app ; `backupGewicht`
  //  compte les FEUILLES et descend. Sans cette différence, ⒜⒝⒞ rouvrent.
  it("SAIN · une app vidée pèse MOINS, même quand elle compte PLUS de clés", async () => {
    const avant = await sammleBackup();
    await werksReset("Administrator", "master");
    const apres = await sammleBackup();
    expect(apres.schluessel, "le piège : vider l'app AUGMENTE le nombre de clés "
      + "non nulles (les formes vides `[]`, `{}` en sont), ici 16 → 72")
      .toBeGreaterThan(avant.schluessel);
    expect(backupGewicht(apres), "…et pourtant la photo porte moins : 41 → 37 "
      + "feuilles. C'est CE poids-là que `sicherungAblegen` compare")
      .toBeLessThan(backupGewicht(avant));
    expect(backupGewicht({ keys: {} }), "une photo sans rien pèse 0").toBe(0);
    expect(backupGewicht({ keys: { "state:wa": {}, "state:projekte": [], "state:material": { inventar: [], audit: [] } } }),
      "…et une photo qui ne porte que des formes VIDES aussi").toBe(0);
    expect(backupGewicht(null), "ce qui n'est pas une photo ne pèse rien du tout").toBe(-1);
  });

  it("SAIN · la trace DIT quand la photo en place a été gardée", async () => {
    const e1 = await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "un" });
    expect(e1.backupBehalten, "le premier clic pose la photo").toBeUndefined();
    const e2 = await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "deux" });
    expect(e2.backupBehalten,
      "l'admin doit pouvoir lire, dans l'audit, que sa seconde photo n'a PAS "
      + "remplacé la première — sinon `backupAm` le trompe sur ce qu'il "
      + "récupérerait").toBe(true);
    expect(e2.backupAm, "…et la date affichée est celle de la photo qui fait foi")
      .toBe(e1.backupAm);
  });
});

// ============================================================
//  A10 / A13 · LE FILET DU WERKSRESET N'AVAIT AUCUNE PORTE DE SORTIE.
//  L'écran dit, en six langues (`i18n.auto.js:2144`) : « Der Werksreset
//  ist über das Backup umkehrbar ». La seule fonction de retour arrière
//  de la maison ne lisait que l'AUTRE clé.
//  02.09 : `WERKSRESET_BACKUP_KEY` a déménagé dans `lib/backup.js`, là où
//  vivent les chemins de retour, et `letztesResetBackup()` lit les DEUX
//  photos — la plus récente fait foi et dit sa source (`quelle`).
// ============================================================
describe("R26 · la sauvegarde du Werksreset a désormais un chemin de retour", () => {
  it("⒟ RÉPARÉ — après un Werksreset, `letztesResetBackup()` trouve la photo", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet(WERKSRESET_BACKUP_KEY, null), "la photo a bien été écrite").toBeTruthy();
    const bk = await letztesResetBackup();
    expect(bk,
      "la photo du Werksreset vit sur `backup:werksreset:latest` ; le chemin "
      + "de retour la relit, à égalité avec `backup:admin_reset:latest`")
      .toBeTruthy();
    expect(bk.quelle, "…et il DIT laquelle des deux fait foi").toBe(WERKSRESET_BACKUP_KEY);
  });

  it("⒠ RÉPARÉ — le refus ne ment plus : plus de « aucune sauvegarde » quand elle est en base", async () => {
    await werksReset("Administrator", "master");
    let motif = "";
    try { await letztesResetBackupWiederherstellen({ rolle: "master" }); } catch (e) { motif = e.message; }
    expect(motif, "il n'y a plus de refus du tout : la photo est là et se restaure")
      .not.toMatch(/Kein automatisches Reset-Backup vorhanden/);
    expect(await sGet("state:projekte", null), "…et la restauration rend le projet d'avant")
      .toEqual([{ id: "pr1", name: "Kaiserslautern Hbf" }]);
  });

  it("⒡ KETTE · un chemin de LECTURE cite `backup:werksreset:latest`", () => {
    const src = lire("lib/backup.js") + lire("modules/diagnose/components/DiagnoseView.jsx");
    expect(src.includes("backup:werksreset:latest") || src.includes("WERKSRESET_BACKUP_KEY)"),
      "la clé du Werksreset n'apparaissait dans aucun chemin de LECTURE : "
      + "`DiagnoseView.jsx` l'affichait comme texte et restaurait l'autre. La "
      + "chaîne était rompue entre les deux modules ; elle est refermée")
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

  it("⒢ RÉPARÉ — à la RESTAURATION, le blob est écrit AVANT l'index qui le désigne", async () => {
    const photo = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const ordre = temoinDesEcritures();
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(ordre.indexOf("file:f1"), "le blob doit précéder l'index qui le désigne : "
      + "la restauration écrivait `plan:index` d'abord puis parcourait les clés "
      + "dans l'ordre de `sammleBackup` — `state:fileindex` y arrivait AVANT "
      + "`file:f1`. `schreibOrdnung` (`lib/backup.js`) trie désormais le plan "
      + "d'écriture : blobs (0), magasins (1), index (2), semaines (3), "
      + "`plan:index` (4)")
      .toBeLessThan(ordre.indexOf("state:fileindex"));
    expect(ordre.indexOf("chat:konv:k1")).toBeLessThan(ordre.indexOf("state:chatindex"));
  });

  // 03.09.2026, agents — SAIN : LE SCÉNARIO N'EXISTE PLUS.
  //  La preuve d'origine s'arrêtait au milieu de `Object.keys(photo.keys)`,
  //  l'ordre de `sammleBackup` — qui n'est plus celui des ÉCRITURES depuis
  //  que `backupWiederherstellen` trie son plan (`schreibOrdnung`,
  //  `lib/backup.js`, appelé par `plan.sort` juste avant la boucle). Mesuré
  //  sur ce jeu : `chat:konv:k1` au rang 0, `file:f1` au rang 1,
  //  `state:chatindex` au rang 82, `state:fileindex` au rang 83 — 81 rangs
  //  d'écart. Aucune coupure ne peut donc poser un index avant son blob.
  //  On ne touche pas au code : on rejoue l'ordre RÉEL et on coupe dessus.
  it("SAIN · une restauration coupée à l'index ne laisse AUCUNE référence morte", async () => {
    const photo = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const ordre = temoinDesEcritures();
    await backupWiederherstellen(photo, { rolle: "master" });
    setzeSchreibBeobachter(null);

    // La coupure (réseau, quota, 401) : on rejoue l'ordre RÉEL des écritures
    // sur une base vide et on s'arrête net dès que l'index vient d'être posé.
    for (const k of Object.keys(MEM)) delete MEM[k];
    for (const k of ordre) {
      if (!(k in photo.keys)) continue;
      await sSet(k, photo.keys[k]);
      if (k === "state:fileindex") break;
    }
    const idx = await sGet("state:fileindex", []);
    expect(idx, "l'index est bien posé").toEqual(["f1"]);
    expect(await sGet("file:" + idx[0], null),
      "l'index annonce un fichier : le blob est déjà là. L'écran des Dateien "
      + "ne montre jamais une pièce jointe qui ne s'ouvrira pas, et le "
      + "prochain Werksreset la comptera comme existante")
      .toBeTruthy();
  });
});

// ============================================================
//  A10 · ORPHELINS — la restauration SUPERPOSAIT, elle ne REMETTAIT PAS.
//  `if (v == null) continue; // ne pas écraser avec du vide` : le commentaire
//  de tête du même fichier condamnait pourtant l'« état MIXTE — les semaines
//  d'hier, les projets d'aujourd'hui — pire qu'une perte franche :
//  indétectable ». Depuis le 02.09, une clé du périmètre vide dans la photo
//  est REMISE à vide, et une semaine absente de l'index restauré est retirée.
// ============================================================
describe("R26 · la restauration REND l'état de la photo", () => {
  it("⒤ RÉPARÉ — une semaine née APRÈS la photo ne survit pas à la restauration", async () => {
    const photo = await sammleBackup();               // l'index ne connaît que KW33
    await sSet("plan:index", ["KW33", "KW40"]);        // la vie continue
    await sSet("plan:week:KW40", { tag: "KW40", monday: "2026-09-28", blocks: [{ titles: ["Trier"] }] });
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("plan:index", []), "l'index revient à la photo").toEqual(["KW33"]);
    expect(await sGet("plan:week:KW40", null),
      "la semaine KW40 quittait l'index et restait en base : une orpheline "
      + "qui survivait à son parent, invisible à l'écran, emportée par aucun "
      + "reset et par aucune sauvegarde future. Elle part avec l'index")
      .toBeNull();
  });

  it("⒥ RÉPARÉ — un magasin absent de la photo ne garde plus les données d'AUJOURD'HUI", async () => {
    await sSet("state:nachtraege", null);              // ce module n'existait pas
    const photo = await sammleBackup();
    await sSet("state:nachtraege", [{ id: "n1", betrag: 1200 }]);
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("state:nachtraege", null),
      "restaurer une photo doit RENDRE un état, pas le mélanger au présent : "
      + "sauter les clés nulles faisait cohabiter l'avenant d'aujourd'hui avec "
      + "les semaines d'hier — le mensonge indétectable que le commentaire de "
      + "tête du fichier dit vouloir éviter")
      .toBeNull();
  });
});

// ============================================================
//  « CE QUI SE PARAMÈTRE RESTE » — LA MAISON A DEUX RESETS ET UN SEUL
//  ÉNONCÉ DE LA RÈGLE. `modules/demo/global.js` l'écrit noir sur blanc :
//    « RÈGLE DE PARTAGE, la même partout : ce qui se PARAMÈTRE reste
//      (`*_regeln`, `*konfig`, `kundenkataloge`, `dispoprofiles`,
//      `qualis`, `lohnkonfig`), ce qui se SAISIT part. »
//  `lib/backup.js` ne connaissait que deux exceptions : `dispoprofiles` et
//  `lohnkonfig`. Les autres paramètres nommés y passaient à la benne.
//  02.09 — le propriétaire tranche (Q45/Q46/Q47) : la règle du lieu l'emporte. Les
//  deux boutons de l'écran Diagnose disent maintenant la même chose.
// ============================================================
describe("R26 · deux resets, un seul verdict sur le même paramètre", () => {
  it("SAIN · le Werksreset garde bien les qualifications et le droit à congé", async () => {
    await werksReset("Administrator", "master");
    expect(await sGet("state:qualis", null), "le catalogue des qualifications").toHaveLength(1);
    const k = (await sGet("state:verwaltung", {})).urlaubKonto.m1;
    expect(k.anspruch, "le droit annuel").toBe(30);
    expect(k.uebertrag, "le report").toBe(5);
    expect((await sGet("state:verwaltung", {})).maDokumente, "les papiers des Mitarbeiter").toHaveLength(1);
  });

  // 02.09.2026 — décision de le propriétaire, les 245 : `state:qualis` rejoint les
  // clés gardées par `dashboardsZuruecksetzen`. Ce que cela remplace : la
  // portée de reset « décidée et écrite » de l'AUDIT 06.08 (JOSAN-P1-009),
  // « ce qu'un reset détruit reste décidé par STATE_KEYS ». La règle du lieu
  // (global.js:140) l'emporte : ce qui se PARAMÈTRE reste, comme pour le
  // droit à congé et les papiers (Q46, Q47).
  it("⒦ RÉPARÉ — `dashboardsZuruecksetzen` GARDE le catalogue des QUALIFICATIONS", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "fin de recette" });
    expect(await sGet("state:qualis", null),
      "`qualis` est nommé PARAMÈTRE par `global.js` et le Werksreset le garde ; "
      + "`backup.js:107` le remet à `[]` (il est dans STATE_KEYS et n'est "
      + "pas dans `behalten`). Deux boutons du même écran Diagnose, deux "
      + "doctrines opposées sur la même donnée")
      .toHaveLength(1);
  });

  it("⒧ RÉPARÉ — `dashboardsZuruecksetzen` GARDE le DROIT à congé : un paramètre, pas une saisie", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "fin de recette" });
    const k = (await sGet("state:verwaltung", {})).urlaubKonto?.m1;
    expect(k?.anspruch,
      "la remise à zéro réécrivait `urlaubKonto: {}` : le droit annuel (30 jours) "
      + "et le report (5) disparaissaient, et chaque salarié se retrouvait à 0 "
      + "jour de droit sans que rien ne dise pourquoi. Elle fait maintenant ce "
      + "que fait le Werksreset : seul `genommen` repart à zéro")
      .toBe(30);
  });

  it("⒨ RÉPARÉ — `dashboardsZuruecksetzen` GARDE les PAPIERS des Mitarbeiter", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "fin de recette" });
    expect((await sGet("state:verwaltung", {})).maDokumente,
      "la remise à zéro remettait `maDokumente: []`. Ce sont les Bahnarzt, "
      + "Arbeitserlaubnis et Prüfungsscheine — la référence que "
      + "RESET-SEPTEMBER.md range parmi ce qui SURVIT, et sans lesquels la "
      + "Planungs-Tür bloquerait les 69 hommes le lendemain matin")
      .toHaveLength(1);
  });

  it("⒩ RÉPARÉ — `dashboardsZuruecksetzen` garde les champs INCONNUS des magasins mixtes", async () => {
    await sSet("state:material", { inventar: [{ id: "mat1" }], qrEinzelKategorien: { atws: true },
      lagerorte: [{ id: "L1", name: "Halle Nord" }], bewegungen: [{ id: "b1" }] });
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "fin de recette" });
    expect((await sGet("state:material", {})).lagerorte,
      "la remise à zéro RECONSTRUISAIT l'objet champ par champ au lieu de "
      + "l'étendre (`...m`) comme le fait le Werksreset : tout champ ajouté au "
      + "magasin par un module futur était détruit en silence, alors même "
      + "qu'il était dans la sauvegarde. Le `...s` le garde")
      .toEqual([{ id: "L1", name: "Halle Nord" }]);
  });
});

// ============================================================
//  A13 · LA TRACE. « Un journal qu'on efface ne prouve plus rien »
//  (RESET-SEPTEMBER.md). Le bouton « Alle System- und Materialprotokolle
//  endgültig leeren » (`DiagnoseView.jsx`) appelait une fonction qui ne
//  demandait ni motif, ni mot, ne prenait aucune photo, n'écrivait aucune
//  trace — et emportait l'audit des remises à zéro avec le reste.
//
//  02.09.2026 — décision de le propriétaire, les 245 : la trace de QUI a remis
//  l'app à zéro et POURQUOI survit à l'effacement des protocoles. Ce que
//  cela remplace : le Wortlaut n°41 (« même les Protokolle » du jeu de
//  test), qui justifiait `sSet(ADMIN_RESET_AUDIT_KEY, [])`. Les journaux
//  d'exploitation partent ; l'audit des remises à zéro reste. La photo
//  préalable est prise ici aussi, avec le même filet (⒫).
//
//  03.09.2026, agents — IL RESTAIT UN MUET. L'audit vit sur l'écran
//  « Zurücksetzungen » ; celui qui ouvre le VERLAUF, lui, le trouvait vide
//  et innocent — aucune ligne n'y disait que quelqu'un venait de l'effacer.
//  Le Werksreset écrit son acte fondateur juste après son ménage
//  (`modules/demo/global.js`) ; l'effacement des protocoles écrit le sien (⒬).
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q3) : IL RESTAIT LE MOTIF ET LE NOM. Le
//  bouton demandait un mot magique et rien d'autre ; l'audit portait donc
//  `grund: null` et `wer: "Administrator"` — ni pourquoi, ni qui, pour le
//  geste qui efface la mémoire de l'app. Le motif devient obligatoire,
//  blancs compris, comme chez le voisin ; le nom RÉEL de la personne
//  voyage depuis l'écran ; et « Administrator », qui est un rôle, ne
//  s'inscrit plus à la place de quelqu'un (⒭).
// ============================================================
describe("R26 · l'effacement des protocoles laisse ce qu'il faut derrière lui", () => {
  it("⒪ RÉPARÉ — `adminProtokolleLoeschen` LAISSE l'audit des remises à zéro", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "fin de recette" });
    expect(await dashboardResetAudit(), "l'audit existe avant").toHaveLength(1);
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q3) : l'appel nu n'existe plus, le motif
    // est obligatoire. Cette preuve-ci mesure la SURVIE de l'audit, pas la
    // porte ; elle passe donc le motif que la décision impose.
    await adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "fin de recette" });
    expect((await dashboardResetAudit()).map((e) => e.aktion),
      "la remise à zéro reste nommée, et l'effacement des protocoles s'ajoute")
      .toEqual(["dashboards_zurueckgesetzt", "protokolle_geloescht"]);
  });

  it("⒫ RÉPARÉ — …et prend bien la sauvegarde préalable que son commentaire promet", async () => {
    // Q3 (03.09) : motif obligatoire — voir la preuve ⒭ plus bas.
    await adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "fin de recette" });
    expect(await sGet(AUTO_RESET_BACKUP_KEY, null),
      "le commentaire disait « le backup préalable les garde » en effaçant "
      + "`state:eventlog_archiv`, mais décrivait la sauvegarde d'une AUTRE "
      + "fonction, qui n'avait pas forcément été appelée. Cette fonction-ci "
      + "photographie maintenant elle-même, avant d'effacer")
      .toBeTruthy();
  });

  it("⒬ RÉPARÉ — l'effacement du journal ouvre le journal neuf par son propre acte", async () => {
    await adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "fin de recette" });
    const journal = await sGet("state:eventlog", []);
    expect(journal,
      "le Werksreset écrit son acte fondateur (`modules/demo/global.js`). Ici, "
      + "après l'effacement, aucun acte ne disait que le journal avait été "
      + "effacé : l'écran d'historique s'ouvrait vide et innocent")
      .toHaveLength(1);
    expect(journal[0].aktion, "…et cet acte se nomme").toBe("protokolle_geloescht");
    expect(journal[0].akteur, "…il nomme la personne, pas un rôle (n°159)").toBe("le propriétaire");
    expect(journal[0].grund, "…et il porte le motif").toBe("fin de recette");
    expect(journal[0].ts, "…daté, comme l'exige le cahier §1").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("SAIN · un motif vide est refusé par la remise à zéro, blancs compris", async () => {
    await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "A", grund: "" })).rejects.toThrow(/Grund/);
    await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "A", grund: "   " })).rejects.toThrow(/Grund/);
    await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "A" })).rejects.toThrow(/Grund/);
    expect(await sGet("state:wa", null), "aucune écriture avant le refus")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    expect(await sGet(ADMIN_RESET_AUDIT_KEY, []), "et aucune trace mensongère").toEqual([]);
  });

  // --------------------------------------------------------
  //  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q3). Les deux boutons rouges de la carte
  //  « Zurücksetzen » effacent la même mémoire ; ils exigeaient deux choses
  //  différentes. Le voisin (`dashboardsZuruecksetzen`) refuse un motif vide
  //  depuis toujours ; « Alle System- und Materialprotokolle endgültig
  //  leeren » se contentait d'un mot magique, écrivait `grund: null` et
  //  signait « Administrator » — un RÔLE, que le n°159 a compté cent fois
  //  dans la case « qui » d'un journal où soixante-quatre entrées seulement
  //  nommaient quelqu'un. Le motif devient obligatoire (blancs compris) et
  //  l'audit nomme la PERSONNE.
  // --------------------------------------------------------
  it("⒭ Q3 — le motif est obligatoire, blancs compris, et un refus n'écrit RIEN", async () => {
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "" })).rejects.toThrow(/Grund/);
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "   " })).rejects.toThrow(/Grund/);
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire" })).rejects.toThrow(/Grund/);
    await expect(adminProtokolleLoeschen({ rolle: "master" })).rejects.toThrow(/Grund/);
    expect(await sGet("state:eventlog", null),
      "le refus est jeté AVANT la photo et avant le vidage : le journal est intact")
      .toEqual([{ id: "ev1", aktion: "essai" }]);
    expect(await sGet(AUTO_RESET_BACKUP_KEY, null),
      "…et aucune photo n'a été prise pour un geste refusé").toBeNull();
    expect(await dashboardResetAudit(), "…ni aucune trace d'un acte qui n'a pas eu lieu").toEqual([]);
  });

  it("⒭ Q3 — l'audit nomme la PERSONNE, jamais « Administrator » par défaut", async () => {
    const r = await adminProtokolleLoeschen({ rolle: "master",  wer: "Romuald le propriétaire", grund: "fin de recette" });
    expect(r.eintrag.wer, "le nom réel voyage jusqu'à l'audit").toBe("Romuald le propriétaire");
    expect(r.eintrag.grund, "…avec le motif exigé, débarrassé de ses blancs").toBe("fin de recette");
    const audit = await dashboardResetAudit();
    expect(audit.at(-1).wer, "…et c'est ce que l'écran d'audit lira").toBe("Romuald le propriétaire");
    const journal = await sGet("state:eventlog", []);
    expect(journal[0].akteur, "…le Verlauf nomme le même être humain").toBe("Romuald le propriétaire");
  });

  it("⒭ Q3 — un RÔLE passé dans la case « qui » ne devient pas quelqu'un", async () => {
    const r = await adminProtokolleLoeschen({ rolle: "master",  wer: "Administrator", grund: "fin de recette" });
    expect(r.eintrag.wer,
      "« Administrator » est un rôle (n°159) : il ne s'inscrit pas comme une "
      + "personne. Faute de nom, la case dit franchement qu'elle est vide")
      .not.toBe("Administrator");
    expect(r.eintrag.wer, "…et c'est le mot que la maison emploie déjà").toBe("System");
  });

  it("⒭ Q3 KETTE — l'écran demande le motif et transmet le nom réel", () => {
    const src = lire("modules/diagnose/components/DiagnoseView.jsx");
    const corps = src.slice(src.indexOf("const protokolleLeeren"),
      src.indexOf("const baustellenWaisenLeeren"));
    expect(corps, "le bouton ouvrait une boîte à un seul mot, sans champ motif")
      .toMatch(/eingabe:\s*\{[^}]*pflicht:\s*true/);
    expect(corps, "…et appelait la fonction SANS le moindre argument")
      .toMatch(/adminProtokolleLoeschen\(\s*\{[^}]*grund:/);
    expect(corps, "…le nom réel de la personne fait le voyage")
      .toMatch(/adminProtokolleLoeschen\(\s*\{[^}]*wer:\s*adminName\(\)/);
    expect(corps, "…et le refus de la fonction se dit à l'écran, il ne meurt pas")
      .toMatch(/catch[\s\S]{0,80}toast/);
    expect(corps,
      "l'écran VIDAIT la liste des remises à zéro (`setResetAudit([])`) juste "
      + "après avoir écrit dedans : il cachait la ligne « qui a effacé, et "
      + "pourquoi » que Q48 fait survivre. Il la RELIT")
      .toMatch(/setResetAudit\(await dashboardResetAudit\(\)\)/);
  });
});

// ============================================================
//  A7 · LA PANNE ET LE FICHIER ÉTRANGER. La porte d'entrée d'une
//  restauration est `backupPruefen`. Elle regardait l'app, le type, les
//  clés — jamais la VERSION, que le même fichier exporte pourtant, et
//  jamais la FORME de `keys` (`typeof [] === "object"`). Q04 (02.09) :
//  elle relit la version, refuse un `keys` qui n'est pas un objet, et une
//  photo de la DÉMO ne rentre plus dans le réel (Q43).
// ============================================================
describe("R26 · la porte de la restauration", () => {
  it("SAIN · la porte rejette le non-objet, l'étranger et le vide, avec un motif", () => {
    expect(backupPruefen(null)).toMatch(/Ungültige Datei/);
    expect(backupPruefen("texte")).toMatch(/Ungültige Datei/);
    expect(backupPruefen({ app: "autre", typ: "backup", keys: {} })).toMatch(/Keine Josan/);
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup" })).toMatch(/keys fehlt/);
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup", version: 2, keys: {} })).toBeNull();
  });

  it("⒭ RÉPARÉ — la porte regarde la version du fichier et refuse un autre format", () => {
    expect(BACKUP_VERSION, "la maison versionne pourtant ses photos").toBe(2);
    const vieux = { app: "josan-cockpit", typ: "backup", version: 1, keys: { "app:stammdaten": { mitarbeiter: [] } } };
    expect(backupPruefen(vieux),
      "un fichier de version 1 (antérieur au n°370, quand les taux horaires "
      + "vivaient encore dans `app:stammdaten`) passait la porte sans un mot. "
      + "Restauré, il rendait une entreprise SANS AUCUN TAUX HORAIRE — la "
      + "panne exacte que le n°370 refusait")
      .not.toBeNull();
    expect(backupPruefen(vieux), "…et le motif DIT quelle version il porte")
      .toMatch(/Backup-Version 1, erwartet 2/);
  });

  it("⒮ RÉPARÉ — un `keys` qui est un TABLEAU est refusé, et la restauration ne s'ouvre pas", async () => {
    const faux = { app: "josan-cockpit", typ: "backup", version: 2, keys: [] };
    expect(backupPruefen(faux),
      "`typeof [] === \"object\"` : un JSON abîmé (un tableau au lieu d'un "
      + "objet) était accepté. `backupWiederherstellen` écrivait alors 0 clé "
      + "et l'écran annonçait « Wiederhergestellt ✓ (0 Einträge) » — un succès "
      + "pour une restauration qui n'avait rien rendu")
      .toMatch(/keys fehlt oder hat die falsche Form/);
    await expect(backupWiederherstellen(faux, { rolle: "master" }),
      "la porte refuse AVANT d'écrire : plus aucun succès annoncé pour rien")
      .rejects.toThrow(/keys fehlt oder hat die falsche Form/);
    expect(await sGet("state:wa", null), "…et rien n'a bougé en base")
      .toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
  });
});

// ============================================================
//  CE QUI TIENT — les mesures saines du territoire.
// ============================================================
describe("R26 · ce que la survie garantit déjà", () => {
  it("SAIN · chaque clé vidée par la remise à zéro a une forme vide EXPLOITABLE", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "mesure des formes" });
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
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "A", grund: "un" });
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "B", grund: "deux" });
    const audit = await dashboardResetAudit();
    expect(audit, "les deux actes").toHaveLength(2);
    expect(audit[0].grund).toBe("un");
    expect(audit[1].wer).toBe("B");
  });
});
