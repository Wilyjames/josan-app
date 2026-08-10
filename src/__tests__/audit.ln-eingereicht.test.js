// ============================================================
//  Test final 10.08 · S-081 / S-082 — LE DÉPÔT N'AVERTISSAIT PERSONNE.
//
//  Le Wortlaut donne la chaîne mot pour mot :
//
//      Sakra termine sa Schicht
//      → dépose son LN
//      → LN-Management REÇOIT LA NOTIFICATION
//      → OUVRE PRÉCISÉMENT LE LN
//      → le refuse → …
//
//  Les deux maillons du milieu manquaient. Mesuré avant correction : sur les
//  cinq notifications du module, quatre partent au Mitarbeiter
//  (`ln_angefordert`, `ln_akzeptiert`, `ln_abgelehnt`), une au Teamleiter
//  (`ln_eskalation`) et une à l'Einsatzleitung (`ln_klaerung`). **Aucune** ne
//  part au LN-Management quand un Nachweis arrive : son travail n'avait pas
//  de déclencheur — il fallait qu'il pense à ouvrir son écran et à comparer
//  sa liste d'hier avec celle d'aujourd'hui.
//
//  Et le `ziel` des notifications LN existantes ne porte que `view: "ln"` :
//  même prévenu, le manager arrive sur une liste et doit y retrouver sa
//  ligne. « Ouvre précisément le LN » demandait la clé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { lnRepository, LN_KEY } from "../modules/ln/repository.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { dateienVonEintrag, ungeleseneDateien, entscheidungGesperrt } from "../modules/ln/management.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { sGet } from "../lib/storage.js";

const WEEK_TAG = "10.08-16.08.26";
const KEY = `${WEEK_TAG}|0|2`; // semaine · bloc 0 · mercredi

// La cloche de démo vit hors de MEM : sans ce reset, une notification d'un
// test précédent se lirait comme un résultat de celui-ci.
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

const deponieren = (over = {}) => lnRepository.einreichen({
  key: KEY, fileId: "f1", fname: "LN.pdf",
  dateien: [{ fileId: "f1", fname: "LN.pdf" }],
  wer: "FINALTEST-MA-02", baustelle: "FINALTEST-BAU-007", datumLabel: "12.08.26",
  ...over,
});

const anLnb = async () => (await notificationsRepository.list({ art: "dispo", drole: "lnb" }))
  .filter((n) => /^ln_(eingereicht|korrigiert)$/.test(n.typ));

describe("S-081 · le dépôt d'un Sakra", () => {
  it("① écrit le Nachweis — et NE pose PAS la coche", async () => {
    await deponieren();
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st, "déposé, pas vérifié").toBe("hochgeladen");
    expect(ln[KEY].st).not.toBe("geprueft");
    expect(ln[KEY].wer).toBe("FINALTEST-MA-02");
  });

  it("② et il prévient le LN-Management — ce qui n'existait pas", async () => {
    await deponieren();
    const l = await anLnb();
    expect(l, "une notification, une seule").toHaveLength(1);
    expect(l[0].typ).toBe("ln_eingereicht");
    expect(l[0].prioritaet).toBe("wichtig");
  });

  it("③ le message nomme le chantier, le jour et l'auteur", async () => {
    await deponieren();
    const [n] = await anLnb();
    expect(n.text).toContain("FINALTEST-BAU-007");
    expect(n.text).toContain("12.08.26");
    expect(n.text).toContain("FINALTEST-MA-02");
  });

  it("④ plusieurs PDF (Wortlaut 57) : le compte est dit", async () => {
    await deponieren({ dateien: [{ fileId: "f1", fname: "a.pdf" }, { fileId: "f2", fname: "b.pdf" }] });
    const [n] = await anLnb();
    expect(n.text).toContain("2 Dateien");
  });
});

describe("S-082 · le clic ouvre LE Nachweis, pas la liste", () => {
  it("⑤ la cible porte la clé exacte de la ligne", async () => {
    await deponieren();
    const [n] = await anLnb();
    expect(n.ziel).toMatchObject({ view: "ln", weekTag: WEEK_TAG, bi: 0, tag: 2, lnKey: KEY });
  });

  it("⑥ le tag de semaine se relit ENTIER — il porte des points et des tirets", async () => {
    const [n] = await (async () => { await deponieren(); return anLnb(); })();
    expect(n.ziel.weekTag).toBe(WEEK_TAG);
    expect(n.ziel.bi).toBe(0);
    expect(n.ziel.tag).toBe(2);
  });
});

describe("S-085 · le deuxième dépôt est une CORRECTION, et il ne s'empile pas", () => {
  it("⑦ redéposer REMPLACE au lieu d'empiler — l'id est déterministe", async () => {
    await deponieren();
    await deponieren({ fileId: "f9", fname: "LN-korr.pdf", dateien: [{ fileId: "f9", fname: "LN-korr.pdf" }] });
    expect(await anLnb(), "toujours UNE ligne dans la cloche").toHaveLength(1);
  });

  it("⑧ après un refus, le message dit que c'est le 2ᵉ contrôle", async () => {
    await deponieren();
    // le LN-Management refuse
    const ln = await sGet(LN_KEY, {});
    const { sSet } = await import("../lib/storage.js");
    await sSet(LN_KEY, { ...ln, [KEY]: { ...ln[KEY], st: "abgelehnt", motiv: "Dokument unleserlich" } });
    await deponieren({ fileId: "f9", fname: "LN-korr.pdf", dateien: [{ fileId: "f9", fname: "LN-korr.pdf" }] });
    const [n] = await anLnb();
    expect(n.typ, "ce n'est plus un premier dépôt").toBe("ln_korrigiert");
    expect(n.titel).toMatch(/2\. Prüfung/);
  });

  it("⑨ un premier dépôt reste un premier dépôt", async () => {
    await deponieren();
    const [n] = await anLnb();
    expect(n.typ).toBe("ln_eingereicht");
    expect(n.titel).not.toMatch(/2\. Prüfung/);
  });
});

// ============================================================
//  S-084 — « IL FAUT L'AVOIR LU », ET LE CIRCUIT ÉTAIT BLOQUÉ.
//
//  Mesuré EN PRODUCTION : sur le Nachweis que le Sakra venait de déposer,
//  « ✓ Akzeptieren » et « ✕ Ablehnen » restaient GRIS **après** avoir ouvert
//  le fichier, et la mention ambre « · zuerst öffnen » réclamait encore une
//  lecture qui venait d'avoir lieu. Le LN-Management ne pouvait NI accepter
//  NI refuser : tout le circuit s'arrêtait là, sans un mot.
//
//  Cause : le Wortlaut 57 (plusieurs PDF par Nachweis) a fait passer au
//  bouton le DESCRIPTEUR de fichier `{fileId, fname}` au lieu de l'entrée.
//  L'ouverture marquait `e.key` — donc `undefined`. Une règle juste, un
//  paramètre changé sous elle.
// ============================================================
describe("S-084 · décider exige d'avoir lu — vraiment", () => {
  const mitEiner = { key: KEY, fileId: "f1", fname: "LN.pdf" };
  const mitDrei = { key: KEY, fileId: "f1", fname: "a.pdf",
    rec: { dateien: [{ fileId: "f1", fname: "a.pdf" }, { fileId: "f2", fname: "b.pdf" }, { fileId: "f3", fname: "c.pdf" }] } };

  it("⑪ tant que rien n'est ouvert, la décision est fermée", () => {
    expect(entscheidungGesperrt(mitEiner, new Set())).toBe(true);
  });

  it("⑫ ouvrir LE fichier ouvre la décision — c'est ce qui ne marchait plus", () => {
    expect(entscheidungGesperrt(mitEiner, new Set(["f1"]))).toBe(false);
  });

  it("⑬ marquer la LIGNE ne suffit pas — c'était exactement le bug", () => {
    // l'ancien code ajoutait `e.key` (et même `undefined`) au lieu du fileId
    expect(entscheidungGesperrt(mitEiner, new Set([KEY]))).toBe(true);
    expect(entscheidungGesperrt(mitEiner, new Set([undefined]))).toBe(true);
  });

  it("⑭ trois PDF : lire le premier ne suffit pas", () => {
    expect(ungeleseneDateien(mitDrei, new Set()).length).toBe(3);
    expect(ungeleseneDateien(mitDrei, new Set(["f1"])).length).toBe(2);
    expect(entscheidungGesperrt(mitDrei, new Set(["f1", "f2"])), "un PDF pas ouvert").toBe(true);
    expect(entscheidungGesperrt(mitDrei, new Set(["f1", "f2", "f3"]))).toBe(false);
  });

  it("⑮ un Nachweis CORRIGÉ se relit : ses fileId sont neufs", () => {
    const korrigiert = { key: KEY, fileId: "f9", fname: "LN-korr.pdf" };
    expect(entscheidungGesperrt(korrigiert, new Set(["f1"])),
      "avoir lu l'ancienne version n'ouvre pas le 2ᵉ contrôle").toBe(true);
  });

  it("⑯ sans fichier (LN reçu par WhatsApp), rien à ouvrir — rien à bloquer", () => {
    expect(dateienVonEintrag({ key: KEY })).toEqual([]);
    expect(entscheidungGesperrt({ key: KEY }, new Set())).toBe(false);
    expect(entscheidungGesperrt(null, new Set())).toBe(false);
  });

  it("⑰ liste de fichiers vide ou cassée : on retombe sur le fichier unique", () => {
    expect(dateienVonEintrag({ fileId: "f1", fname: "x.pdf", rec: { dateien: [] } }))
      .toEqual([{ fileId: "f1", fname: "x.pdf" }]);
    expect(ungeleseneDateien({ fileId: "f1", rec: { dateien: [null, { fname: "sans id" }] } }, new Set()))
      .toHaveLength(0);
  });
});

// ============================================================
//  S-083 — LE MOTIF DOIT PARLER LA LANGUE DE CELUI QUI CORRIGE.
//
//  Mesuré en production, Sakra FINALTEST-MA-02 réglé en roumain. Le refus
//  lui arrivait ainsi :
//
//    « Dovadă de prestație respinsă »                          ← roumain
//    « Dovada ta de prestație (LN) a fost respinsă ·
//      FINALTEST-BAU-001 — Unleserlich / schlechte Qualität »  ← ALLEMAND
//
//  L'enveloppe traduite, la consigne non. Les sept motifs du catalogue
//  n'existaient dans aucune langue. La note libre, elle, reste telle que
//  l'humain l'a écrite — l'app n'invente pas sa traduction.
// ============================================================
describe("S-083 · le refus arrive dans la langue du Sakra", () => {
  const refuser = (sprache) => lnManagementRepository.ablehnen({
    key: KEY, rec: { st: "hochgeladen" }, grundId: "unleserlich",
    note: "Foto unscharf", akteur: "LN-Management", baustelle: "FINALTEST-BAU-001",
    wer: "FINALTEST-MA-02", maId: "ma-02", sprache,
  });
  const anMa = async () => (await notificationsRepository.list({ art: "ma", id: "ma-02" }))
    .filter((n) => n.typ === "ln_abgelehnt");

  it("⑱ en roumain : le motif standardisé AUSSI est traduit", async () => {
    await refuser("ro");
    const [n] = await anMa();
    expect(n.text).toContain("Ilizibil / calitate slabă");
    expect(n.text, "plus un mot d'allemand dans la consigne").not.toContain("Unleserlich");
  });

  it("⑲ les cinq langues du catalogue répondent", async () => {
    const attendu = { de: "Unleserlich", fr: "Illisible", en: "Illegible", tr: "Okunaksız", pl: "Nieczytelne", ro: "Ilizibil" };
    for (const [L, mot] of Object.entries(attendu)) {
      _resetDemo();
      await refuser(L);
      const [n] = await anMa();
      expect(n.text, L).toContain(mot);
    }
  });

  it("⑳ la NOTE libre reste telle que l'humain l'a écrite", async () => {
    await refuser("ro");
    const [n] = await anMa();
    expect(n.text, "on ne traduit pas les mots de quelqu'un d'autre").toContain("Foto unscharf");
  });
});

describe("S-081 · le dépôt passe même si la cloche tombe", () => {
  it("⑩ une clé illisible ne fait pas échouer l'enregistrement", async () => {
    await lnRepository.einreichen({ key: "sans-separateur", fileId: "f1", fname: "x.pdf", wer: "X" });
    const ln = await sGet(LN_KEY, {});
    expect(ln["sans-separateur"].st, "le Nachweis est écrit quand même").toBe("hochgeladen");
    expect(await anLnb(), "…et rien n'est envoyé à l'aveugle").toHaveLength(0);
  });
});
