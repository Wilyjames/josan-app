// ============================================================
//  LAUF 4 · D1 · PAQUET 2 — `notationRepository.bewertungHinzufuegen`,
//  DOUBLE CLICK + IDEMPOTENCE. C'EST LE GESTE QUI FAIT BOUGER CE QU'UN HOMME
//  VAUT DANS LA MAISON.
//
//  LES DEUX CELLULES du relevé de K12 (src/modules/notation/repository.js:988),
//  même magasin : `state:notation`.
//    · DOUBLE CLICK  « deux appels en vol n'égalent pas un appel »
//    · IDEMPOTENCE   « le geste rejoué change le monde »
//  Et l'`aufruf` porte un objet RÉEL : la porte a bien été interrogée, donc la
//  règle de M4 (« jamais interrogée ») ne les couche pas.
//
//  LA GARDE ⑦ EXISTE DÉJÀ, et la maison a écrit sa condition (17.09.2026) :
//  « Quand l'appelant nomme son écriture (`e.id`), on rend celle qui existe
//  déjà. » Et la porte SŒUR est la route idempotente de la maison :
//  `bewertungEinmalig` — « une seule fois par quelle+refId, pour les détections
//  automatiques (LN verspätet, Tankbeleg fehlt, Dokument spät) qui peuvent être
//  re-scannées sans empiler les deltas ».
//
//  CE BANC MESURE LES TROIS QUESTIONS, ET PAS UNE DE MOINS :
//   ① la garde a-t-elle été ATTEINTE ? (avec un `id`, oui ; sans, elle ne
//      peut pas l'être — et c'est écrit)
//   ② surveille-t-elle ce que le SUCCÈS déplace ? (leçon de `belegErgaenzen`)
//   ③ et le contrôle était-il seulement JOUÉ ?
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { notationRepository } from "../../modules/notation/repository.js";

const NOTATION_KEY = "state:notation";
const MA = "m05";
const WURZEL = new URL("../../../", import.meta.url);
const lis = (p) => fs.readFileSync(new URL(p, WURZEL), "utf8");

const ereignisse = async () => {
  const S = await sGet(NOTATION_KEY, null);
  return (S && Array.isArray(S.bewertungEreignisse)) ? S.bewertungEreignisse : [];
};
const punkte = async () =>
  (await ereignisse()).filter((e) => e.mitarbeiterId === MA)
    .reduce((s, e) => s + (+e.delta || 0), 0);

const malus = () => ({
  mitarbeiterId: MA, quelle: "ln_verspaetet", delta: -3,
  notiz: "LN verspätet", erstelltVon: "chefin",
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① la garde ⑦ de la porte, et la condition que la maison a écrite", () => {
  it("avec un `id` nommé, le second appel rend la MÊME écriture : rien ne double", async () => {
    const a = await notationRepository.bewertungHinzufuegen({ ...malus(), id: "bw-1" });
    const b = await notationRepository.bewertungHinzufuegen({ ...malus(), id: "bw-1" });
    expect(b.id).toBe(a.id);
    expect(b.createdAt).toBe(a.createdAt);   // la date de naissance est gardée
    expect(await ereignisse()).toHaveLength(1);
    expect(await punkte()).toBe(-3);
  });

  it("SANS `id`, la garde ne peut PAS être atteinte — deux appels, deux points", async () => {
    await notationRepository.bewertungHinzufuegen(malus());
    await notationRepository.bewertungHinzufuegen(malus());
    // Ce n'est pas un défaut de la garde : c'est sa condition, écrite et datée.
    // C'est l'APPELANT qui ne nomme pas son écriture.
    expect(await ereignisse()).toHaveLength(2);
    expect(await punkte()).toBe(-6);
  });

  it("la porte SŒUR est la route idempotente de la maison : quelle + refId", async () => {
    const a = await notationRepository.bewertungEinmalig({ ...malus(), refId: "ln-77" });
    const b = await notationRepository.bewertungEinmalig({ ...malus(), refId: "ln-77" });
    expect(a).toBeTruthy();
    expect(b).toBeNull();                    // « déjà compté »
    expect(await ereignisse()).toHaveLength(1);
    expect(await punkte()).toBe(-3);
  });
});

describe("② DEUX APPELS EN VOL — ce que le contrôle DOUBLE CLICK mesure", () => {
  it("deux appels concurrents ne perdent pas d'écriture et n'en inventent pas", async () => {
    await Promise.all([
      notationRepository.bewertungHinzufuegen({ ...malus(), id: "bw-vol" }),
      notationRepository.bewertungHinzufuegen({ ...malus(), id: "bw-vol" }),
    ]);
    // Deux appels EN VOL avec la même identité : une seule écriture. Si la
    // porte lisait-puis-écrivait sans file, la seconde écrasait la première
    // avec un magasin périmé — ce banc le verrait comme une PERTE, pas comme
    // un doublon, et c'est exactement la panne qu'on ne veut pas découvrir en
    // production sur la note d'un homme.
    expect(await ereignisse()).toHaveLength(1);
    expect(await punkte()).toBe(-3);
  });

  it("et deux écritures DIFFÉRENTES en vol se retrouvent toutes les deux", async () => {
    await Promise.all([
      notationRepository.bewertungHinzufuegen({ ...malus(), id: "bw-a" }),
      notationRepository.bewertungHinzufuegen({ ...malus(), id: "bw-b", delta: -2 }),
    ]);
    expect(await ereignisse()).toHaveLength(2);
    expect(await punkte()).toBe(-5);
  });
});

describe("③ L'ÉCRAN APPELLE LA PORTE QUE LA MAISON N'A PAS ÉCRITE POUR LUI", () => {
  it("`objektivBuchen` poste les TROIS sources de la route idempotente, sans identité", () => {
    const src = lis("src/modules/notation/components/StellungnahmeBereich.jsx")
      .replace(/\s+/g, " ");
    const i = src.indexOf("const objektivBuchen");
    expect(i).toBeGreaterThan(-1);
    const corps = src.slice(i, i + 460);
    // Le commentaire de l'écran nomme lui-même les trois sources que
    // `bewertungEinmalig` a été écrite pour recevoir.
    expect(src).toContain("LN verspätet / Tankbeleg fehlt / Dokument spät");
    // Et l'appel ne porte NI `id` NI `refId` : la garde ⑦ de la porte est
    // hors d'atteinte depuis cet écran, et la seule reprise du module
    // (`bewertungZuruecknehmen`) EXIGE un `refId` — la maison l'a écrit
    // elle-même dans `logic.js` (R6 · 04.09.2026).
    expect(corps).toContain("bewertungHinzufuegen");
    expect(corps).not.toContain("refId");
    expect(corps).not.toContain("id:");
  });
});
