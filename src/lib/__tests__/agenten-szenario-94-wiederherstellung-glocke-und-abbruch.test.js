// ============================================================
//  S94 — « DAS GEBAUTE FOTO, DIE PLATTE VOLL, UND DIE BLOBS ZUERST »
//  Le banc des DEUX cellules que le terrain n'a pas pu jouer (05.09.2026).
//
//  CE QUE LE TERRAIN A RENDU. La remesure du 05.09 a joué pour de vrai la
//  photo de référence (« Backup herunterladen », toast « 84 Einträge »), et
//  s'est arrêtée là : restaurer une photo par-dessus la base d'EXPLOITATION
//  est l'un des gestes globaux interdits au mesureur. Neuf cellules du tableau
//  d'impact sont donc rentrées « non jouée : geste global ». Deux d'entre
//  elles ne dépendent pas de l'état de la maison mais du COMPORTEMENT de la
//  porte — elles se mesurent ici, sur les portes réelles :
//   · « Backup (coupure) — la restauration dit où elle s'est arrêtée » ;
//   · « Notifications — cloche de restauration, motif Wiederherstellung ».
//
//  CE QUI MANQUAIT, MESURÉ DANS LE CODE AVANT RÉPARATION.
//   ① La coupure était DITE — `backupWiederherstellen` jette une erreur qui
//     nomme la clé cassée, le nombre de clés écrites et ce qui reste — mais
//     l'écran n'en faisait qu'un TOAST (DiagnoseView `backupLaden`). Un toast
//     s'efface ; la maison, elle, reste à moitié restaurée, et le F5 du
//     scénario (10:30) ne retrouvait plus rien qui le dise. C'est la signature
//     d'échec nommée par S94 : « la restauration coupée qui laisse l'écran
//     muet ». La coupure se DÉPOSE désormais sous `backup:wiederherstellung_
//     abbruch` — hors de `BACKUP_KEYS`, donc jamais photographiée ni
//     restaurée — et la Diagnose la rend en bandeau.
//   ② La restauration ne sonnait NULLE PART. Le geste qui EMPORTE la donnée
//     (téléchargement) avait sa cloche depuis la ronde ABC ; celui qui
//     REMPLACE toute la maison n'avait qu'une ligne de Verlauf.
//
//  L'ADRESSE DE LA CLOCHE EST UNE DOCTRINE, PAS UN CHOIX. Le tableau dit
//  « chez master et chefin ». On n'invente pas `dispo:master` : le propriétaire a
//  tranché le 11.08 (n°59, notifications/logic.js `SIEHT_ALLE_DISPO`) —
//  l'Administrator VOIT TOUT par une règle de LECTURE, on ne l'adresse pas.
//  Une cloche émise à `dispo:chefin`, deux cloches lues.
//
//  AUCUNE ASSERTION NE LIT DU TEXTE DE SOURCE : tout passe par les portes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../storage.js";
import {
  sammleBackup, backupWiederherstellen, abgebrocheneWiederherstellung,
  wiederherstellungAbbruchQuittieren, WIEDERHERSTELLUNG_ABBRUCH_KEY, BACKUP_KEYS,
  // 25.09.2026 — le chemin de retour perdu, mesuré sur le staging.
  verlorenerRueckweg, vorWiederherstellungBackup, vorWiederherstellungVoll, VOR_WIEDERHERSTELLUNG_KEY,
} from "../backup.js";
import { EVENTLOG_KEY } from "../verlauf.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

/** L'état de 08:05 : des Stammdaten, une semaine, et un fichier avec son
 *  index — le trio dont S94 exige l'ordre (blobs avant index). */
async function maison0805() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-03 Andrei" }] });
  await sSet("plan:index", ["KW38"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
  await sSet("state:fileindex", ["f1", "f2", "f3"]);
  await sSet("file:f1", { name: "P-FOTO.jpg", data: "…" });
  await sSet("file:f2", { name: "P-LN-HANAU-37.pdf", data: "…" });
  await sSet("file:f3", { name: "P-TANKBELEG.jpg", data: "…" });
}

// ------------------------------------------------------------
//  A — LA CLOCHE ET LA LIGNE (démo : le store de la cloche est en mémoire).
// ------------------------------------------------------------
describe("S94 · la restauration SONNE et se relit — cellules Notifications + Verlauf", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await maison0805();
  });

  it("une restauration qui aboutit sonne à la chefin avec le motif « Wiederherstellung », nomme la personne et la photo", async () => {
    const photo = await sammleBackup();
    expect(photo.keys["file:f1"], "la photo de 08:05 emporte les blobs").toBeTruthy();

    // 08:20 — la maison continue de vivre : une 4ᵉ pièce naît APRÈS la photo.
    await sSet("file:f4", { name: "P-FOTO-4.jpg", data: "…" });
    await sSet("state:fileindex", ["f1", "f2", "f3", "f4"]);

    const vorher = (await notificationsRepository.list({ art: "dispo", drole: "chefin" })).length;
    const r = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });
    expect(r.geschrieben, "la restauration a écrit").toBeGreaterThan(0);

    // La cellule « Dateien/Postfach » de la doctrine, à l'échelle du magasin :
    // ce qui est né après 08:05 part, et aucun index ne pointe dans le vide.
    expect(await sGet("state:fileindex", []), "retour aux 3 pièces de 08:05")
      .toEqual(["f1", "f2", "f3"]);
    const morts = [];
    for (const id of await sGet("state:fileindex", [])) {
      if ((await sGet("file:" + id, null)) == null) morts.push(id);
    }
    expect(morts, "aucun index orphelin").toEqual([]);
    expect(await sGet("file:f4", null), "la 4ᵉ pièce, née après la photo, est partie").toBe(null);

    // ⑵ LA CLOCHE — une seule émission, à la chefin ; l'Administrator la voit
    //   par SIEHT_ALLE_DISPO (n°59), on ne l'adresse pas.
    const nach = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
    expect(nach.length, "la chefin a UNE cloche de plus").toBe(vorher + 1);
    const glocke = nach.find((n) => n.typ === "backup_wiederhergestellt");
    expect(glocke, "la restauration n'est plus muette côté cloche").toBeTruthy();
    expect(glocke.titel, "le motif est nommé").toBe("Wiederherstellung");
    expect(glocke.text, "elle nomme la personne").toContain("le propriétaire");
    expect(glocke.text, "et la photo qui fait foi, jamais la clé technique")
      .toContain("Stand vom");
    expect(glocke.text, "jamais la clé technique").not.toContain("backup:");

    // « 1 chacune » — l'Administrator la lit SANS être adressé : c'est la
    // règle de lecture n°59 (`SIEHT_ALLE_DISPO`), tranchée par le propriétaire le
    // 11.08. Une seule émission, deux cloches ; `dispo:master` n'existe pas
    // et ne doit pas naître.
    const beimMaster = await notificationsRepository.list({ art: "dispo", drole: "master" });
    expect(beimMaster.filter((n) => n.typ === "backup_wiederhergestellt").length,
      "l'Administrator voit la même cloche, une seule fois").toBe(1);

    // ⑶ LA LIGNE DE VERLAUF — qui / quand / quelle photo.
    const log = await sGet(EVENTLOG_KEY, []);
    const ligne = log.find((e) => e && e.aktion === "backup_wiederhergestellt");
    expect(ligne, "la restauration est une ligne, jamais un silence").toBeTruthy();
    expect(ligne.akteur, "elle nomme QUI — pas « System »").toBe("le propriétaire");
    expect(ligne.details.erstelltAm, "elle nomme QUELLE photo").toBe(photo.erstelltAm);
    expect(ligne.ts, "et QUAND").toBeTruthy();
  });

  it("la mémoire de coupure n'entre JAMAIS dans une photo — elle raconte l'app, elle n'en fait pas partie", async () => {
    expect(BACKUP_KEYS).not.toContain(WIEDERHERSTELLUNG_ABBRUCH_KEY);
    await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, { ts: "2026-09-14T10:01:00.000Z", schluessel: "state:fileindex" });
    const photo = await sammleBackup();
    expect(Object.keys(photo.keys)).not.toContain(WIEDERHERSTELLUNG_ABBRUCH_KEY);
  });
});

// ------------------------------------------------------------
//  B — LA COUPURE : un magasin d'équipe qui REFUSE une clé nommée, comme le
//  serveur refuse une collision. C'est la seule façon de couper pour de vrai
//  (le rejeu d'une séquence capturée ne coupe rien : R26 ⒣, 03.09).
// ------------------------------------------------------------
describe("S94 · la coupure se DÉPOSE — cellule « Backup (coupure) » du tableau d'impact", () => {
  let LAGER = new Map();
  let VERWEIGERT = null;
  let hatteWindow = false;

  beforeEach(async () => {
    setDemo(false);
    for (const k of Object.keys(MEM)) delete MEM[k];
    LAGER = new Map();
    VERWEIGERT = null;
    hatteWindow = typeof globalThis.window !== "undefined";
    if (!hatteWindow) globalThis.window = {};
    globalThis.window.storage = {
      async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
      // 08.10.2026, chaîne 14 : la lecture par préfixe du vrai backend
      // (supabase.js, clause 480), que la sauvegarde appelle pour les
      // tranches de jour du journal archivé. Même forme de réponse.
      async getPraefix(p) {
        const zeilen = [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([key, value]) => ({ key, value }));
        return { zeilen, abgeschnitten: false };
      },
      async set(key, json) {
        if (VERWEIGERT && key === VERWEIGERT) {
          const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e;
        }
        LAGER.set(key, json); return { version: 2 };
      },
    };
    // La garde `nachKollision` (n°428) reste armée tant que la clé n'a pas été
    // RELUE : une lecture la lève, comme le rechargement de l'écran le ferait.
    for (const k of ["state:fileindex", "plan:index"]) await sGet(k, null);
    await maison0805();
  });

  afterEach(() => {
    VERWEIGERT = null;
    if (globalThis.window) delete globalThis.window.storage;
    if (!hatteWindow) delete globalThis.window;
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
  });

  // Mesuré à ~21 s sur plusieurs conteneurs cloud, pas une marge trop
  // courte : backendFlag.js importe supabase.js pour lire son drapeau
  // read_from, et cet import pose window.storage={...} par effet de bord,
  // par-dessus celui que ce banc avait posé ; les lectures qui suivent
  // partent alors vers le vrai Supabase (aucun réseau base ici), 3 x 7 s de
  // retry avant de retomber sur MEM (BEFUNDE.jsonl, LAUF 4 K0, 12.10.2026 —
  // défaut réel, hors de ce que ce banc peut corriger). Délai propre au cas.
  it("10:01 la platte est pleine — la coupure survit au toast : elle NOMME l'étape, ce qui est écrit et ce qui reste", async () => {
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];

    VERWEIGERT = "state:fileindex";
    const err = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" }).then(() => null, (e) => e);
    expect(err, "la restauration s'est bien interrompue").toBeTruthy();
    expect(err.fehlgeschlagen).toBe("state:fileindex");

    // CE QUE LE TOAST DISAIT ET QUE PLUS RIEN NE DISAIT APRÈS LUI.
    const merker = await abgebrocheneWiederherstellung();
    expect(merker, "la coupure est déposée — l'écran ne reste pas muet").toBeTruthy();
    expect(merker.schluessel, "elle nomme l'étape atteinte").toBe("state:fileindex");
    expect(merker.geschrieben, "combien de clés sont passées").toBe(err.geschrieben);
    expect(merker.verbleibend, "et combien restent").toBe(err.verbleibend);
    expect(merker.gesamt).toBeGreaterThan(merker.geschrieben);
    expect(merker.erstelltAm, "elle nomme la photo en cours de restauration").toBe(photo.erstelltAm);
    expect(merker.wer, "et la personne").toBe("le propriétaire");

    // L'ordre de S94 tient PENDANT la coupure : le blob est déjà là, l'index non.
    expect(err.keys).toContain("file:f1");
    expect(err.keys).not.toContain("state:fileindex");

    // …et la coupure a SA ligne de Verlauf, à l'instant où elle se produit.
    // (Elle ne survit pas à la reprise : la photo restaure aussi le journal —
    //  c'est la doctrine de S94, « ce qui est né après 08:05 part ». La
    //  mémoire de coupure, elle, vit hors de la photo, et c'est elle que
    //  l'écran rend tant que la restauration n'a pas abouti.)
    const logAbbruch = await sGet(EVENTLOG_KEY, []);
    expect(logAbbruch.some((e) => e && e.aktion === "backup_wiederherstellung_abgebrochen"),
      "la coupure a sa ligne").toBe(true);

    // 10:05 — on libère la place, on relance LA MÊME photo : la restauration
    // reprend, achève, et la coupure n'a plus rien à dire (idempotence).
    VERWEIGERT = null;
    await sGet("state:fileindex", null);      // lecture qui lève la garde de collision
    const r2 = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });
    expect(r2.geschrieben, "la reprise réécrit tout le plan").toBeGreaterThan(err.geschrieben);
    expect(await sGet("state:fileindex", []), "les 3 pièces sont revenues").toEqual(["f1", "f2", "f3"]);
    expect(await abgebrocheneWiederherstellung(), "et le bandeau s'efface de lui-même").toBe(null);

    // La restauration ABOUTIE, elle, laisse sa ligne — écrite APRÈS les clés,
    // donc au-dessus du journal restauré : elle n'est jamais un silence.
    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.some((e) => e && e.aktion === "backup_wiederhergestellt"),
      "la reprise a sa ligne").toBe(true);
  }, 40000);

  it("l'accusé de lecture efface le bandeau et ne répare RIEN d'autre", async () => {
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];
    VERWEIGERT = "state:fileindex";
    await backupWiederherstellen(photo, { rolle: "master" }).catch(() => {});
    expect(await abgebrocheneWiederherstellung()).toBeTruthy();

    VERWEIGERT = null;
    await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
    await wiederherstellungAbbruchQuittieren();
    expect(await abgebrocheneWiederherstellung(), "le bandeau part").toBe(null);
    // …et la maison reste EXACTEMENT dans l'état où la coupure l'a laissée :
    // l'index refusé n'est toujours pas là. Quittancer n'est pas réparer.
    expect(await sGet("state:fileindex", null)).toBe(null);
  });

  // ------------------------------------------------------------
  //  25.09.2026 — LE CHEMIN DE RETOUR PERDU EN SILENCE.
  //
  //  MESURÉ sur le staging, séquence de fin, TROIS passages de restauration :
  //  aucun bouton « ↩ Letzte Wiederherstellung rückgängig » après le geste,
  //  aux trois. Ce n'est pas la restauration qui l'efface (la clé est hors de
  //  BACKUP_KEYS, l'instantané survit au geste) et l'écran ne désarme pas
  //  `schnappschuss`. C'est son écriture qui tombait — elle dépose une photo
  //  ENTIÈRE de la maison — et son échec ne vivait que dans un `console.warn`.
  //
  //  C'est la signature d'échec de S94, appliquée à sa sœur : un filet absent
  //  ne se voit par AUCUN symptôme, le bouton manquant étant justement ce qui
  //  manque. Il fallait donc que la perte se DISE.
  // ------------------------------------------------------------
  it("le filet qui n'a pas pu être posé se DIT — motif, ligne de Verlauf, et il s'efface quand il est posé", async () => {
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];

    // Le magasin refuse LA CLÉ DU FILET, et rien d'autre : la restauration
    // elle-même aboutit. C'est le cas mesuré, et le plus traître.
    VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY;
    const r = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire", ohneRueckweg: true });   // H3 (06.11.2026) : sans filet, la restauration ne passe que sur la seconde confirmation

    expect(r.geschrieben, "la restauration, elle, a bien abouti").toBeGreaterThan(0);
    expect(await vorWiederherstellungBackup(), "et le filet n'est pas là").toBe(null);

    // ① le résultat le porte : l'écran peut le dire à l'instant même.
    expect(r.rueckwegVerloren, "le résultat nomme la perte").toBeTruthy();
    expect(String(r.rueckwegVerloren)).toMatch(/Kollision|veraltet/);

    // ② la mémoire le porte : un F5 ne l'efface pas, la carte la rendra.
    const merker = await verlorenerRueckweg();
    expect(merker, "la perte est déposée — l'écran ne reste pas muet").toBeTruthy();
    expect(merker.grund).toMatch(/Kollision|veraltet/);
    expect(merker.wer, "et la personne").toBe("le propriétaire");
    expect(merker.zeit, "et l'instant").toBeTruthy();

    // ③ le Verlauf le porte : le dossier garde la trace, pas seulement l'écran.
    const log = await sGet(EVENTLOG_KEY, []);
    const ligne = (Array.isArray(log) ? log : []).find((e) => e && e.aktion === "backup_rueckweg_verloren");
    expect(ligne, "la perte a sa ligne").toBeTruthy();
    expect(ligne.akteur).toBe("le propriétaire");
    expect(ligne.grund).toMatch(/Kollision|veraltet/);

    // ④ ET ELLE S'EFFACE D'ELLE-MÊME quand le filet se pose enfin — même
    //    idempotence que le bandeau de coupure : une mémoire, pas une cicatrice.
    VERWEIGERT = null;
    await sGet(VOR_WIEDERHERSTELLUNG_KEY, null);   // la lecture lève la garde de collision
    const r2 = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });
    expect(r2.rueckwegVerloren, "le second geste a son filet").toBe(null);
    expect(await vorWiederherstellungBackup(), "et la photo d'avant est là").toBeTruthy();
    expect(await verlorenerRueckweg(), "la perte n'a plus rien à dire").toBe(null);
  });

  // La clé du marqueur vit HORS de la photo : sinon une restauration
  // ressusciterait un motif périmé, et la carte annoncerait une perte qui
  // n'a pas eu lieu. Même règle que la mémoire de coupure de S94.
  it("le marqueur de la perte n'est jamais photographié ni restauré", () => {
    expect(BACKUP_KEYS).not.toContain("backup:rueckweg_verloren");
    expect(BACKUP_KEYS).not.toContain(VOR_WIEDERHERSTELLUNG_KEY);
  });
});

// ------------------------------------------------------------
//  25.09.2026 — C — LA COLLISION QUI COUPAIT UNE RESTAURATION SAINE.
//
//  MESURE sur le staging (rejeu de `master-backup-restaurer`, horloge 10:04) :
//  « Wiederherstellung abgebrochen — state:notifv2, 171 von 265 Schlüsseln
//  geschrieben, 94 ausstehend ». La clé des cloches, coupée en plein plan.
//
//  LE MECANISME : le n°428 (storage.js:446) refuse localement toute ecriture
//  d une cle que le serveur a deja refusee et que RIEN n a relue depuis. Seule
//  une lecture leve la garde (storage.js:313) — et `mitWiederholung` ne relit
//  pas : ses dix reprises sont donc toutes refusees d avance.
//
//  CE QUE CE BANC PROTEGE : une restauration REMPLACE, elle ne fusionne pas.
//  Elle relit la cle et reprend UNE fois. Deux refus coupent toujours — le
//  bandeau de S94 garde son travail.
// ------------------------------------------------------------
describe("C · la restauration relit une cle refusee, une fois, et pas plus", () => {
  let LAGER = new Map();
  let REFUS = null;        // la cle refusee
  let REFUS_RESTE = 0;     // combien de fois encore
  let hatteWindow = false;

  beforeEach(async () => {
    setDemo(false);
    for (const k of Object.keys(MEM)) delete MEM[k];
    LAGER = new Map(); REFUS = null; REFUS_RESTE = 0;
    hatteWindow = typeof globalThis.window !== "undefined";
    if (!hatteWindow) globalThis.window = {};
    globalThis.window.storage = {
      async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
      // 08.10.2026, chaîne 14 : la lecture par préfixe du vrai backend
      // (supabase.js, clause 480), que la sauvegarde appelle pour les
      // tranches de jour du journal archivé. Même forme de réponse.
      async getPraefix(p) {
        const zeilen = [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([key, value]) => ({ key, value }));
        return { zeilen, abgeschnitten: false };
      },
      async set(key, json) {
        if (REFUS && (key === REFUS || (REFUS.startsWith("*") && key.endsWith(REFUS.slice(1)))) && REFUS_RESTE > 0) {   // H3 · tour 2 : « *suffixe » vise un morceau du filet, dont le nom porte sa génération
          REFUS_RESTE -= 1;
          const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e;
        }
        LAGER.set(key, json); return { version: 2 };
      },
    };
    // La garde du n°428 (`nachKollision`) est un Set de MODULE : elle survit
    // au test precedent, qui a fait refuser cette cle exprès. Une lecture la
    // leve (storage.js:313) — meme geste que les deux `it` de la partie B.
    // Sans elle, le `sSet` juste dessous serait refuse et le banc mentirait
    // sur l ordre dans lequel il tourne.
    await sGet("state:statistik", null);
    // H3 (06.11.2026) : un cas qui REFUSE une clé du filet laisse sa garde de
    // collision dans l'état du module ; le cas suivant posait alors son filet
    // en échec SANS LE VOIR (la restauration continuait). La lecture la lève.
    await sGet(VOR_WIEDERHERSTELLUNG_KEY, null);   // H3 · tour 3 : l'index seul ; les morceaux portent une génération (plus de nom fixe à relire)
    await sSet("state:statistik", { eigeneKosten: [{ id: "x", betrag: 12, kategorie: "frei" }] });
  });

  afterEach(() => {
    REFUS = null; REFUS_RESTE = 0;
    if (globalThis.window) delete globalThis.window.storage;
    if (!hatteWindow) delete globalThis.window;
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
  });

  // LA MESURE EST UNE COMPARAISON, pas un chiffre absolu : le plan n est pas
  // exactement les cles de la photo (il remet `plan:index` en dernier, ajoute
  // les semaines qui partent, saute les vides hors perimetre). Ce qui compte
  // est qu UNE COLLISION NE COUTE RIEN : le meme nombre de cles passe.
  it("UN refus : la cle est relue, la reprise passe, et la collision ne coute RIEN", async () => {
    const photo = await sammleBackup();

    // l etalon : la meme photo, sans aucun refus
    const sans = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });
    expect(sans.geschrieben, "l etalon ecrit quelque chose").toBeGreaterThan(0);

    REFUS = "state:statistik"; REFUS_RESTE = 1;
    const avec = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });

    expect(REFUS_RESTE, "le refus a bien ete consomme : la collision a eu lieu").toBe(0);
    expect(avec.geschrieben, "autant de cles qu un passage sans collision").toBe(sans.geschrieben);
    expect(await abgebrocheneWiederherstellung(), "aucun bandeau : rien n a ete coupe").toBe(null);
    // et la valeur de la PHOTO est en place, celle que la relecture aurait pu perdre
    expect((await sGet("state:statistik", null)).eigeneKosten[0].betrag).toBe(12);
  });

  it("DEUX refus : elle coupe, et le bandeau nomme la cle — S94 garde son travail", async () => {
    const photo = await sammleBackup();
    REFUS = "state:statistik"; REFUS_RESTE = 99;

    const err = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" }).then(() => null, (e) => e);
    expect(err, "une cle refusee deux fois coupe").toBeTruthy();
    expect(err.fehlgeschlagen).toBe("state:statistik");
    const merker = await abgebrocheneWiederherstellung();
    expect(merker, "le bandeau est depose").toBeTruthy();
    expect(merker.schluessel).toBe("state:statistik");
  });

  // ------------------------------------------------------------
  //  25.09.2026 — LE FILET EN MORCEAUX. En un bloc il ne passait pas : la carte
  //  du staging a rendu « canceling statement due to statement timeout ». La
  //  restauration, elle, ecrit les memes donnees en ~265 ecritures et passe.
  // ------------------------------------------------------------
  it("le filet s ecrit EN MORCEAUX : l index nomme les cles et ne porte pas la maison", async () => {
    const photo = await sammleBackup();
    await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });

    const index = await sGet(VOR_WIEDERHERSTELLUNG_KEY, null);
    expect(index, "l index existe").toBeTruthy();
    expect(index.keys, "et il NE porte PAS la maison — c est tout le point").toBeUndefined();
    expect(Array.isArray(index.teile), "il nomme ses morceaux").toBe(true);
    expect(index.teile.length, "autant de morceaux que de cles de la photo").toBe(Object.keys(photo.keys).length);

    // chaque morceau est une ligne a lui, sous son propre nom
    for (const k of index.teile.slice(0, 5)) {
      expect(LAGER.has(`backup:vor_wiederherstellung:g:${index.gen}:t:` + k), `le morceau « ${k} » est une ligne, sous la génération que l index nomme (H3 · tour 2)`).toBe(true);
    }
    // et le tout se relit
    const voll = await vorWiederherstellungVoll();
    expect(Object.keys(voll.keys).sort(), "le tout rendu porte les memes cles").toEqual(index.teile.slice().sort());
  });

  it("l index part EN DERNIER : un morceau refuse laisse un filet ABSENT, jamais un filet qui mentirait", async () => {
    const photo = await sammleBackup();
    // on refuse UN morceau, pas l index : sans la regle, l index serait ecrit
    // quand meme et nommerait une cle qui n existe pas — une reference morte.
    REFUS = "*:t:state:statistik"; REFUS_RESTE = 99;   // H3 · tour 2 : le morceau de state:statistik, quelle que soit sa génération

    const r = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire", ohneRueckweg: true });   // H3 (06.11.2026) : sans filet, la restauration ne passe que sur la seconde confirmation
    expect(r.rueckwegVerloren, "la perte est nommee").toBeTruthy();
    // H3 · tour 3 : ce banc n'a AUCUN filet antérieur, donc aucun index ne se lit. Avec un filet d'avant, un morceau refusé laisse
    // l'index PRÉCÉDENT debout et entier (S041-8 ③, h3-backup ④) — jamais un mélange.
    expect(await vorWiederherstellungBackup(), "pas de filet antérieur : aucun index ne se lit").toBe(null);
    expect(await vorWiederherstellungVoll(), "et le tout ne rend rien non plus").toBe(null);
    // la restauration, elle, a bien eu lieu : sur la seconde confirmation (`ohneRueckweg`), un filet manquant ne l annule pas (H3)
    expect(r.geschrieben).toBeGreaterThan(0);
  });

  it("un filet de l ANCIENNE forme se lit encore — une maison en service ne perd pas son retour", async () => {
    const photo = await sammleBackup();
    await sSet(VOR_WIEDERHERSTELLUNG_KEY, { ...photo, erstelltAm: "2026-09-24T18:05:00.000Z" });
    const kopf = await vorWiederherstellungBackup();
    expect(kopf, "l index de l ancienne forme est reconnu").toBeTruthy();
    expect(kopf.erstelltAm).toBe("2026-09-24T18:05:00.000Z");
    const voll = await vorWiederherstellungVoll();
    expect(voll.keys, "et le tout rend ses cles telles quelles").toEqual(photo.keys);
  });

  it("aucun refus : rien ne change, la restauration passe comme avant", async () => {
    const photo = await sammleBackup();
    const r = await backupWiederherstellen(photo, { rolle: "master",  wer: "le propriétaire" });
    expect(r.geschrieben, "le plan est ecrit").toBeGreaterThan(0);
    expect(await abgebrocheneWiederherstellung()).toBe(null);
    expect((await sGet("state:statistik", null)).eigeneKosten[0].betrag).toBe(12);
  });
});
