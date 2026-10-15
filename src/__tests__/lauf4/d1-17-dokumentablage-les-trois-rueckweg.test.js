// ============================================================
//  LAUF 4 · D1 — LES TROIS FAIL RÜCKWEG DE `dokumentAblage`, MESURÉS.
//
//  LA COORDINATION ME LES A ATTRIBUÉS PAR LA RÈGLE DU DOMAINE : `dokumentAblage`
//  vit dans `src/lib/dokument/ablage.js` et je tiens déjà le paquet
//  `lib/dokument` — un module ne se coupe pas en deux parce qu'un banc d'un
//  autre lot le nomme. Ils ont été MESURÉS par D2, qui ne les a pas pris, et
//  sa phrase est l'information qui compte : leurs lecteurs sont CORRECTEMENT
//  nommés, donc SA cause (un libellé d'écran là où une clé de lecteur allait)
//  ne les explique pas. C'est une famille neuve.
//
//  VOLUME ANNONCÉ AVANT DE TOUCHER UNE PORTE : **0 DÉFAUT, 3 NON-DÉFAUTS.**
//  Ce banc le vérifie, et le témoin WebCrypto est posé EN PREMIÈRE CLAUSE —
//  `versionAnlegen` est de la famille de `papierLnAnlegen`, et sans
//  `crypto.subtle` l'empreinte est `null`, `null` ne se compare à rien, et je
//  jugerais la DÉGRADATION au lieu de la porte.
//
//  ① `korrekturAnfordern` / `akzeptieren` — CAUSE M, SUR LE CHEMIN DE RETOUR.
//     Le retour joué refuse `nichts_zu_pruefen` : `akzeptieren` exige une
//     signature ou une pièce de retour (`ablage.js`), et le monde du geste
//     n'en portait aucune. Ce n'est pas la porte, c'est l'objet du retour.
//
//  ② `versionAnlegen` — LE RETOUR EST UN ACTE, PAS UNE RESTAURATION.
//     Son `@rueckweg` est `archivieren`, et la maison a écrit la doctrine à
//     côté : « Q-B1 : le retour d'une création est l'archivage ». Or
//     `archivieren` POSE un état (`Z_ARCHIVIERT`), une date, un auteur, un
//     motif obligatoire et une ligne de Verlauf. **Aucun archivage ne peut
//     rendre l'octet d'avant.** Le contrôle lit dans l'annotation une promesse
//     que la maison n'a pas faite : `@rueckweg` nomme le chemin de retour
//     OPÉRATIONNEL, pas une restauration octet pour octet.
//
//  ③ `zuordnen` — LE RETOUR N'EST PAS JOUABLE : SON ENTRÉE EST DE LA PROSE.
//     Dans `FAKTEN` (`scripts/v10/lauf4/kontrollen.mjs`, le fichier d'un autre
//     lot, que je LIS sans le toucher), le `rueckweg` de `zuordnen` porte :
//        "baustelle": "<baustelle d'avant, vorher.baustelle de la décision …>"
//        "zeitraum":  "<zeitraum d'avant, vorher.zeitraum>"
//        "kunde":     "<kunde d'avant>"
//     TROIS GABARITS NON RÉSOLUS. Et `versionAnlegen` en a un quatrième pour
//     son `id`. C'est la TROISIÈME fois cette nuit que je trouve la même
//     cause dans un instrument : `soll.zustand` = « l'état d'avant le
//     passage » (36 lignes `lesen`), `backupWiederherstellen` dont l'argument
//     enregistré est « une photo du 2026-11-30 … », et ces quatre-ci. **Une
//     PROSE là où une VALEUR allait.** C'est la cause de D2 d'un cran plus
//     loin : chez elle un LIBELLÉ d'écran là où une clé allait.
//
//  ④ ET UN CONSTAT PÉRIMÉ DANS MA PROPRE SOURCE, que je corrige : quatre
//     en-têtes d'`ablage.js` disent « HORS DU CHAMP DU GATE SWEEP … le
//     balayage n'énumère que les objets `…Repository`, et `dokumentAblage`
//     n'en est pas un ». C'était vrai du BALAYAGE. Mais la table `FAKTEN`
//     nomme aujourd'hui **les vingt portes** de cet objet, une par une, avec
//     leurs blocs `doppel`, `idempotenz`, `audit` et `rueckweg`. Un commentaire
//     qui dit « on ne me mesure pas » sur une porte mesurée envoie le lecteur
//     suivant dans le mur (clause 546 : la ligne citée est la ligne du jour).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../lib/dokument/ablage.js";
import { LNW_PAPIER_VORLAGE, LNW_VORLAGE_ID } from "../../lib/lnwVordruck.js";

const LNB = { name: "Anna Muster", rolle: "lnb", drole: "lnb" };
const MASTER = { name: "Wilfrid Nya", rolle: "master", drole: "master" };
const SCAN = { name: "ln-scan-17.pdf", type: "application/pdf",
  data: "data:application/pdf;base64,JVBERi0xLjQKJUQxLTE3LVJVRUNLV0VHCg==" };

const WURZEL = new URL("../../../", import.meta.url);
const lis = (p) => fs.readFileSync(new URL(p, WURZEL), "utf8");
const dokumente = async () => ((await sGet(DOKUMENTE_KEY, [])) || []);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur(LNB);
});

describe("⓵ LE TÉMOIN, AVANT TOUT", () => {
  it("WebCrypto est bien là : sans lui je jugerais la dégradation, pas la porte", () => {
    expect(typeof globalThis.crypto?.subtle?.digest).toBe("function");
  });
});

describe("① `akzeptieren` refuse `nichts_zu_pruefen` — cause M sur le retour", () => {
  // MESURÉ, ET C'ÉTAIT MA SIXIÈME ERREUR DE MESURE DE LA NUIT : un LN de
  // PAPIER porte déjà sa pièce (`papierLnAnlegen` renseigne la `rueckgabe`),
  // donc `akzeptieren` l'accepte tout de suite. Le refus `nichts_zu_pruefen`
  // vient d'un LN de l'APP, qui n'a encore ni signature ni pièce de retour —
  // et c'est bien ce monde-là que le geste du relevé jouait.
  it("un LN de l'app, sans signature ni pièce : le retour n'a pas d'objet", async () => {
    const a = await dokumentAblage.entwurfAnlegen({
      vorlage: LNW_VORLAGE_ID("fwd"), vorlageVersion: 1, akte: "A-2026-017",
      von: LNB.name, kennung: "d1-17-entwurf" });
    expect(a.refus, a.refus && a.refus.text).toBeUndefined();

    const r = await dokumentAblage.akzeptieren(a.dokument.id, { von: LNB.name, grund: "geprüft" });
    expect(r.refus).toBeTruthy();
    expect(r.refus.code || r.refus.motif).toBe("nichts_zu_pruefen");
    // Et rien n'a bougé : un refus n'écrit pas.
    expect((await dokumente()).find((d) => d.id === a.dokument.id).entscheidungen).toHaveLength(0);
  });

  it("TÉMOIN — un LN de PAPIER porte sa pièce, et la porte ACCEPTE", async () => {
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: LNB.name });
    expect(a.dokument.vorlage).toBe(LNW_PAPIER_VORLAGE);

    const r = await dokumentAblage.akzeptieren(a.dokument.id, { von: LNB.name, grund: "geprüft" });
    expect(r.refus, r.refus && (r.refus.text || r.refus.code)).toBeUndefined();
    const dok = (await dokumente()).find((d) => d.id === a.dokument.id);
    expect(dok.entscheidungen.length).toBeGreaterThan(0);
  });
});

describe("② `archivieren` est un ACTE : il ne peut pas rendre l'octet d'avant", () => {
  // ET LA GARDE DU DROIT PASSE AVANT : `lnb` dépose un LN de papier mais
  // n'archive pas. Mesuré — et c'est la garde qui parle, pas le motif.
  it("`lnb` ne peut pas archiver du tout : la garde du droit vient d'abord", async () => {
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: LNB.name });
    const r = await dokumentAblage.archivieren(a.dokument.id, { von: LNB.name });
    expect(r.refus).toBeTruthy();
    expect(r.refus.code || r.refus.motif).toBe("keine_berechtigung");
  });

  it("le motif est OBLIGATOIRE — un archivage sans raison n'archive rien", async () => {
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: LNB.name });
    setVerlaufAkteur(MASTER);
    const r = await dokumentAblage.archivieren(a.dokument.id, { von: MASTER.name });
    expect(r.refus).toBeTruthy();
    expect(r.refus.code || r.refus.motif).toBe("archiv_ohne_grund");
  });

  it("archivé, le document porte un ÉTAT, une date et une ligne de Verlauf NEUFS", async () => {
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: LNB.name });
    setVerlaufAkteur(MASTER);
    const avant = JSON.stringify(await dokumente());
    const zeilenAvant = (await verlaufListe("dateien")).length;

    const r = await dokumentAblage.archivieren(a.dokument.id, {
      von: MASTER.name, grund: "LAUF 4, essai : Version zurückgezogen" });
    expect(r.refus, r.refus && (r.refus.text || r.refus.code)).toBeUndefined();

    // LE CŒUR DE LA MESURE : le magasin n'est PAS revenu à l'état d'avant, et
    // il ne peut pas l'être — l'archivage AJOUTE un état, une date, un auteur
    // et un motif. Un contrôle qui exige l'octet d'avant demande à une porte
    // de ne pas avoir agi.
    expect(JSON.stringify(await dokumente())).not.toBe(avant);
    expect((await verlaufListe("dateien")).length - zeilenAvant).toBe(1);
  });

  it("et la maison a écrit sa doctrine à côté de l'annotation", () => {
    const src = lis("src/lib/dokument/ablage.js").replace(/\s+/g, " ");
    expect(src).toContain("@rueckweg archivieren (Q-B1 : le retour d'une création est l'archivage)");
  });
});

describe("③ les gabarits NON RÉSOLUS du `rueckweg`, dans la table d'un autre lot", () => {
  it("quatre entrées de `rueckweg` portent de la PROSE là où une valeur allait", () => {
    // `scripts/v10/lauf4/kontrollen.mjs` est le fichier d'un AUTRE LOT : ce
    // banc le LIT, il ne le touche pas. S'il est corrigé, cette clause
    // rougira — et ce sera la bonne nouvelle.
    const src = lis("scripts/v10/lauf4/kontrollen.mjs");
    const i = src.indexOf('"dokumentAblage.zuordnen": {');
    expect(i).toBeGreaterThan(-1);
    const bloc = src.slice(i, i + 2600);
    expect(bloc).toContain("<baustelle d'avant");
    expect(bloc).toContain("<zeitraum d'avant");
    expect(bloc).toContain("<kunde d'avant");

    const j = src.indexOf('"dokumentAblage.versionAnlegen": {');
    expect(j).toBeGreaterThan(-1);
    expect(src.slice(j, j + 2600)).toContain("<id dok-");
  });
});

describe("④ et le constat « hors du champ du Gate Sweep » est PÉRIMÉ", () => {
  it("la table FAKTEN nomme les vingt portes de `dokumentAblage`, une par une", () => {
    const src = lis("scripts/v10/lauf4/kontrollen.mjs");
    const nommees = new Set(
      (src.match(/"dokumentAblage\.[a-zA-Z]+": \{/g) || [])
        .map((x) => x.slice(1, x.indexOf('"', 1))));
    // Les quatre portes dont l'en-tête disait « on ne me mesure pas ».
    for (const p of ["dokumentAblage.korrigieren", "dokumentAblage.versenden",
      "dokumentAblage.zuordnen", "dokumentAblage.nachfuehren"])
      expect(nommees.has(p), p + " absente de FAKTEN").toBe(true);
    expect(nommees.size).toBeGreaterThanOrEqual(20);
  });

  it("et ma source ne dit plus le contraire", () => {
    const src = lis("src/lib/dokument/ablage.js");
    expect(src).not.toContain("HORS DU CHAMP DU GATE SWEEP");
    // Ce qui la remplace nomme la table qui mesure. ET LA NORMALISATION DOIT
    // MANGER LES ASTÉRISQUES DU BLOC DE COMMENTAIRE, pas seulement les blancs :
    // une phrase enveloppée sur deux lignes porte « * » au milieu. C'est la
    // même erreur de mesure que j'ai faite au paquet 1, sous une forme de plus.
    const plat = src.replace(/\s*\*\s*/g, " ").replace(/\s+/g, " ");
    expect(plat).toContain("la table FAKTEN de `kontrollen.mjs` nomme les VINGT portes");
  });
});
