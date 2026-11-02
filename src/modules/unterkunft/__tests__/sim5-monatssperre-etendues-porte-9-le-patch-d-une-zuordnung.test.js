// ============================================================
//  SIM5 — O6 · PORTE ⑨ : `zuordnungAendern` — LE ✎ D'UNE AFFECTATION.
//
//  `unterkunftZuordnungRepository.aendern` (repository.js:1221) est le crayon
//  de l'affectation maison↔chantier : il change `von`, `bis`, `geplant`,
//  `tatsaechlich`, la part manuelle. Quand il touche une DATE, il déplace des
//  nuits — donc la clé de répartition du loyer entre les chantiers.
//
//  IL NE DEMANDAIT AUCUN VERROU. Et son voisin direct le demande depuis le
//  train 4 : `belegungAendern` (l.460) est LE MÊME GESTE sur l'occupation, et
//  je l'ai porté aux étendues à la porte ②. Deux crayons, le même mois clos,
//  deux règles.
//
//  LE CALCUL EST DONC CELUI DE LA PORTE ② (`belegungPatchMonate`,
//  monatsTore.js, non cité) : un seul vocabulaire pour un seul fait. Il connaît
//  déjà les trois mensonges des bornes, prouvés là-bas — raccourcir, allonger,
//  déplacer le début — et l'étendue entre elles.
//
//  CE QUE CE BANC JUGE ICI, c'est le CÂBLAGE de cette porte-ci :
//    ① RACCOURCIR : 01.06 → 30.09 ramené au 05.07 — août entier se vide.
//    ③ ALLONGER : 01.06 → 10.07 poussé au 10.09 — des nuits NAISSENT en août.
//    ④ DÉPLACER LE DÉBUT : 01.06 → 30.09 commencé au 20.08 — juillet se vide.
//
//  UN SEUL MOIS EST CLOS PAR CLAUSE DE REFUS, les mois des bornes restant
//  OUVERTS : sans quoi une borne porterait le refus à la place du mois du
//  milieu et le banc ne prouverait rien.
//
//  ET TROIS CLAUSES GARDENT L'AUTRE BORD.
//    ⑤ Un patch qui ne touche AUCUNE date (`geplant`) passe sous un mois clos.
//      C'est écrit noir sur blanc dans le commentaire du train 4 chez le
//      crayon voisin — « il ne déplace aucun euro » — et un correctif qui
//      demanderait le verrou pour un effectif rendrait le crayon inutilisable.
//    ⑥ Un patch de date entièrement dans un mois ouvert passe.
//    ⑦ L'ORDRE DES REFUS : une fin avant le début dit « Ende liegt vor dem
//      Beginn », pas le message du mois. Le verrou se place APRÈS les deux
//      refus que la porte avait déjà — celui de la forme et celui de Q24 (la
//      somme des parts manuelles) — pour que chacun nomme SA faute.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE. La l.1230 porte deux
//  citations, sur `if (anteilFehler) throw new Error(anteilFehler);` — cet
//  acte reste EN TÊTE de sa ligne, le verrou vient derrière.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftZuordnungRepository as Z } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Etendues-9";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const relire = async (id) => (await Z.liste()).find((x) => x.id === id) || {};

const affectation = async (uId, von, bis) => {
  const z = await Z.anlegen({ unterkunftId: uId, baustelle: "VT2609-B11",
    von, ...(bis ? { bis } : {}), geplant: 2 }, AKTEUR);
  return z.id;
};

describe("SIM5 O6 — porte ⑨ : le crayon d'une Zuordnung demande tous les mois qu'il déplace", () => {
  it("① RACCOURCIR : un AOÛT clos refuse le patch, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => Z.aendern(zId, { bis: "2026-07-05" }, AKTEUR));
    expect(f, "aout se vidait : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Zuordnung ändern");
  });

  it("② et RIEN n'est écrit : la borne n'a pas bougé", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await refus(() => Z.aendern(zId, { bis: "2026-07-05" }, AKTEUR));
    expect((await relire(zId)).bis, "la borne n'a pas bouge").toBe("2026-09-30");
  });

  it("③ ALLONGER : un AOÛT clos refuse — un loyer qui NAÎT dans un mois arrêté le fausse aussi", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => Z.aendern(zId, { bis: "2026-09-10" }, AKTEUR));
    expect(f, "des nuits naissaient en aout : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect((await relire(zId)).bis, "la borne n'a pas bouge").toBe("2026-07-10");
  });

  it("④ DÉPLACER LE DÉBUT : un JUILLET clos refuse quand l'affectation commence plus tard", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-07");
    await ouverts("2026-06", "2026-08", "2026-09");
    const f = await refus(() => Z.aendern(zId, { von: "2026-08-20" }, AKTEUR));
    expect(f, "juillet se vidait : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-07");
    expect((await relire(zId)).von, "le debut n'a pas bouge").toBe("2026-06-01");
  });

  it("⑤ L'AUTRE BORD : un patch qui ne touche AUCUNE date passe sous un mois clos", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    const r = await Z.aendern(zId, { geplant: 4 }, AKTEUR);
    expect(r && r.geplant, "l'effectif est bien change").toBe(4);
    const relu = await relire(zId);
    expect(relu.von, "et les dates sont intactes").toBe("2026-06-01");
    expect(relu.bis).toBe("2026-09-30");
  });

  it("⑥ L'AUTRE BORD : un patch de date dans un mois OUVERT passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-10-02", "2026-10-20");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await Z.aendern(zId, { bis: "2026-10-25" }, AKTEUR);
    expect(r && r.bis, "la borne est bien deplacee dans le mois ouvert").toBe("2026-10-25");
  });

  it("⑦ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-09-05", "2026-09-20");
    await clore("2026-08");
    const f = await refus(() => Z.aendern(zId, { bis: "2026-08-30" }, AKTEUR));
    expect(f, "une fin avant le debut est refusee").toBeTruthy();
    expect(String(f && f.message), "et c'est SA faute qui est nommee, pas le mois")
      .toContain("Ende liegt vor dem Beginn");
  });
});
