// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ⑧ — LA CLOCHE DE LA RÉPONSE, SANS IDENTITÉ.
//
//  D'OÙ IL VIENT. Le rejeu unique de K2 (28 jours, 7 281 gestes, juge
//  `vergleich.mjs:9f1a88784055`) a rendu 976 contrôles en échec sur un geste
//  que la porte a ACCEPTÉ. DOUBLE CLICK et IDEMPOTENCE en portent 649 à elles
//  deux, et 326 d'entre eux — 163 + 163, le MÊME geste jugé deux fois —
//  tombent sur une seule porte, `bestaetigungRepository.antwort`, avec un
//  seul écart : `<meldungen>`. L'état ne double pas ; c'est la cloche de
//  l'Einsatzplanung qui prend une seconde ligne, mot pour mot la même.
//
//  LE MÉCANISME, lu dans le code. `antwort` (repository.js:303) appelle
//  `melde(zuweisungStatusNotif(…))` dès que `args.status` est posé
//  (l.315-317), et cet avis-là ne porte AUCUN `id`
//  (notifications/ereignisse.js, `zuweisungStatusNotif`). Or la maison a
//  déjà la règle, écrite et mesurée en production le 08.08 :
//  « RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE » (notifications/
//  repository.js, en-tête du backend KV). `sende` la tient dans ses DEUX
//  backends : avec un `id` stable, une réémission au contenu identique rend
//  l'entrée d'origine et n'écrit rien. Sans `id`, elle empile.
//
//  LE TÉMOIN QUI DÉSIGNE LA CORRECTION. Douze lignes plus bas dans le même
//  fichier, `schichtZuweisungNotif` frappe un `id` stable par
//  `schichtZuweisungId(maId, ziel)` — et rend `null` quand le ciblage est
//  incomplet, auquel cas l'avis garde son identifiant libre. La porte voisine
//  sait donc le faire ; la réponse du Mitarbeiter, non.
//
//  CE QUE LE DOUBLON COÛTE. Rien en argent, tout en confiance : la cloche de
//  l'Einsatzleitung est la liste de ce qui reste à faire. Deux lignes « Hasan
//  Yildiz: bestätigt » pour une seule réponse, c'est une liste qui ment sur
//  sa longueur — et le pouce qui glisse, ou la file hors-ligne qui rejoue,
//  suffisent à la produire.
//
//  MÉTHODE (clause 546 : le code d'aujourd'hui fait foi). La porte est JOUÉE
//  sur le magasin en mémoire (MEM/DEMO), pas lue. Le témoin contraire est
//  joué dans le même banc : si la cloche empilait par construction, lui aussi
//  doublerait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
const { schichtZuweisungNotif } = await import("../../modules/notifications/ereignisse.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");

const EREIGNISSE_SRC = readFileSync(new URL("../../modules/notifications/ereignisse.js", import.meta.url), "utf8");
const NOTIF_SRC = readFileSync(new URL("../../modules/notifications/repository.js", import.meta.url), "utf8");

/** Le geste du 26.11 que le rejeu de K2 a joué 163 fois en famille. */
const ANTWORT = {
  tag: "2026-11-26", name: "Hasan Yildiz", schichtKey: "b5:t3:0",
  status: "bestaetigt", snap: { b: "B05", von: "13:00", bis: "21:00" },
  baustelle: "VT2609-B05 Darmstadt", quelle: "app",
};

const glocke = () => notificationsRepository.meldungenVomTyp(null);

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = await glocke();
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
  setVerlaufAkteur(null);
});

// ------------------------------------------------------------
//  ① LA RÈGLE DE LA MAISON EXISTE, ET ELLE EST MESURÉE
// ------------------------------------------------------------
describe("① « Réémettre à l'identique n'est pas émettre » est une règle écrite", () => {
  it("les DEUX backends de `sende` rendent l'entrée d'origine quand l'id et le contenu ne bougent pas", () => {
    expect(NOTIF_SRC).toContain("RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE");
    // Le garde, TROIS fois : le backend démo (`sende`), le backend KV
    // (`sende`), et le lot du backend KV (`sendeAlle`). Compté, pas supposé.
    const gardes = NOTIF_SRC.split("meldungUnveraendert(vorhanden, neu)").length - 1;
    expect(gardes).toBe(3);
  });

  it("la règle est ARMÉE PAR L'ID : sans `id`, `sende` empile — témoin joué", async () => {
    const n = { an: "dispo:einsatzleiter", typ: "essai_m4", titel: "même ligne", text: "même texte" };
    await notificationsRepository.sende({ ...n });
    await notificationsRepository.sende({ ...n });
    expect((await glocke()).filter((x) => x.typ === "essai_m4")).toHaveLength(2);
    // Et AVEC un id stable, la seconde émission ne pose rien.
    await notificationsRepository.sende({ ...n, id: "essai-m4-stabil", typ: "essai_m4_id" });
    await notificationsRepository.sende({ ...n, id: "essai-m4-stabil", typ: "essai_m4_id" });
    expect((await glocke()).filter((x) => x.typ === "essai_m4_id")).toHaveLength(1);
  });

  it("TÉMOIN CONTRAIRE : la cloche voisine `schichtZuweisungNotif` PORTE un id stable", () => {
    const ziel = { weekTag: "2026-11-26", block: 5, tag: 3 };
    const a = schichtZuweisungNotif("m01", "VT2609-B05 Darmstadt", ziel);
    const b = schichtZuweisungNotif("m01", "VT2609-B05 Darmstadt", ziel);
    expect(a.id).toBeTruthy();
    expect(a.id).toBe(b.id);
    // …et elle rend l'identifiant libre quand le ciblage est incomplet.
    expect(schichtZuweisungNotif("m01", "B05", { weekTag: "2026-11-26" }).id).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ② LA PORTE JOUÉE — DEUX FOIS LA MÊME RÉPONSE, DEUX FOIS LA CLOCHE
// ------------------------------------------------------------
describe("② `bestaetigungRepository.antwort` rejouée à l'identique", () => {
  it("l'ÉTAT ne double pas : `state:conf2` est le même, l'horodatage mis à part", async () => {
    await bestaetigungRepository.antwort({ ...ANTWORT });
    const avant = JSON.stringify(S.MEM["state:conf2"]).replace(/"ts":"[^"]*"/g, "");
    await bestaetigungRepository.antwort({ ...ANTWORT });
    const apres = JSON.stringify(S.MEM["state:conf2"]).replace(/"ts":"[^"]*"/g, "");
    expect(apres).toBe(avant);
  });

  it("LA CORRECTION : la seconde réponse identique ne pose PAS une seconde ligne de cloche", async () => {
    await bestaetigungRepository.antwort({ ...ANTWORT });
    const une = (await glocke()).filter((n) => n.typ === "zuweisung_status");
    expect(une, "la première réponse avise bien l'Einsatzplanung").toHaveLength(1);
    await bestaetigungRepository.antwort({ ...ANTWORT });
    const deux = (await glocke()).filter((n) => n.typ === "zuweisung_status");
    // CE QUE CELA REMPLACE : 2. C'est l'écart `<meldungen> : n → n+1` que le
    // rejeu de K2 a mesuré 163 fois en DOUBLE CLICK et 163 fois en IDEMPOTENCE.
    expect(deux, "la réponse rejouée ne double pas la cloche").toHaveLength(1);
    expect(deux[0].id, "elle est tenue par un id stable, comme sa voisine").toBeTruthy();
  });

  it("le DOUBLE CLIC — deux appels EN VOL — ne pose qu'une ligne de cloche", async () => {
    await Promise.all([
      bestaetigungRepository.antwort({ ...ANTWORT }),
      bestaetigungRepository.antwort({ ...ANTWORT }),
    ]);
    expect((await glocke()).filter((n) => n.typ === "zuweisung_status")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE LA CORRECTION NE DOIT PAS EMPORTER
// ------------------------------------------------------------
describe("③ Les réponses qui SONT des nouvelles gardent leur ligne", () => {
  it("un statut qui CHANGE pose une seconde ligne : l'Einsatzplanung doit le savoir", async () => {
    await bestaetigungRepository.antwort({ ...ANTWORT, status: "bestaetigt" });
    await bestaetigungRepository.antwort({ ...ANTWORT, status: "abgelehnt", grund: "krank" });
    const l = (await glocke()).filter((n) => n.typ === "zuweisung_status");
    expect(l).toHaveLength(2);
    expect(l.map((n) => n.titel).sort()).toEqual(["Hasan Yildiz: abgesagt", "Hasan Yildiz: bestätigt"]);
  });

  it("DEUX Schichten différentes du même homme : deux lignes, jamais confondues", async () => {
    await bestaetigungRepository.antwort({ ...ANTWORT, schichtKey: "b5:t3:0" });
    await bestaetigungRepository.antwort({ ...ANTWORT, schichtKey: "b5:t4:0" });
    expect((await glocke()).filter((n) => n.typ === "zuweisung_status")).toHaveLength(2);
  });

  it("le même statut avec un MOTIF neuf remplace la ligne au lieu d'en ajouter une", async () => {
    await bestaetigungRepository.antwort({ ...ANTWORT, status: "abgelehnt", grund: "krank" });
    await bestaetigungRepository.antwort({ ...ANTWORT, status: "abgelehnt", grund: "Arzttermin" });
    const l = (await glocke()).filter((n) => n.typ === "zuweisung_status");
    expect(l, "une seule ligne : c'est la même réponse, mieux dite").toHaveLength(1);
    expect(l[0].text).toContain("Arzttermin");
  });

  it("DEUX HOMMES, même Schicht : deux lignes", async () => {
    await bestaetigungRepository.antwort({ ...ANTWORT, name: "Hasan Yildiz" });
    await bestaetigungRepository.antwort({ ...ANTWORT, name: "Sverre Morgental" });
    expect((await glocke()).filter((n) => n.typ === "zuweisung_status")).toHaveLength(2);
  });

  it("l'identifiant reste LIBRE quand le geste ne nomme pas sa Schicht", () => {
    const { zuweisungStatusNotif } = require1();
    const n = zuweisungStatusNotif({ name: "Hasan Yildiz", status: "bestaetigt", baustelle: "B05" });
    expect(n.id, "sans schichtKey ni tag, aucune clef stable n'est inventée").toBeUndefined();
  });
});

/** Import synchrone déjà résolu en tête de fichier (vitest ESM). */
function require1() { return MOD; }
const MOD = await import("../../modules/notifications/ereignisse.js");

// ------------------------------------------------------------
//  ④ LA FORME DE LA CORRECTION — l'idiome de la maison, pas un idiome neuf
// ------------------------------------------------------------
describe("④ La clef stable est écrite comme ses voisines", () => {
  it("elle a un préfixe nommé et une fonction qui rend `null` sur un ciblage incomplet", () => {
    expect(EREIGNISSE_SRC).toMatch(/export const ZUWEISUNG_STATUS_PRAEFIX/);
    expect(EREIGNISSE_SRC).toMatch(/export function zuweisungStatusId/);
  });
});
