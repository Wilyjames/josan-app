// ============================================================
//  LAUF 4 · GS-0 · D3 ③ — DEUX CELLULES AUDIT POSÉES SUR DES PORTES SYSTÈME.
//
//  LES DEUX PREUVES. Après le rejeu, `verwaltung` garde deux cellules AUDIT :
//    · `standardTypenSicherstellen` — « aucune entrée au nom de "VT2609
//      Verwaltung · Petra Sommer" (vus : Systemmigration) » ;
//    · `dokumentTypenDublettenZusammenfuehren` — « aucune entrée au journal ».
//  Les deux sont des TÉMOINS, et la maison a écrit sa décision avant moi.
//
//  CE QUE SONT CES DEUX PORTES, mesuré chez leur appelant réel. Elles ne sont
//  pas des gestes d'un homme : elles tournent dans un `useEffect(…, [])`, au
//  CHARGEMENT de l'écran, pour le profil qui se trouve là, et en
//  fire-and-forget (`VerwaltungBereich.jsx:244-248`, deux `.catch(() => {})`).
//  Toutes deux sont déclarées `ohneWache` comme portes SYSTÈME
//  (`repository.js:3594`), avec le motif écrit à côté : « il tourne au
//  CHARGEMENT de l'écran, pour le profil qui se trouve là, et il est
//  idempotent — il ne décide rien et n'efface rien, il range. **Ce n'est pas un
//  acte dont on demande le motif.** »
//
//  ① POURQUOI « Systemmigration » EST LA BONNE SIGNATURE. Le contrôle ⑨ attend
//  la personne de la session (`k.param("AUDIT").akteur || k.akteur.name`,
//  `pruefer.mjs:695`). Or signer cette ligne du nom de qui a ouvert l'écran
//  serait ATTRIBUER UNE MIGRATION À UN INNOCENT : Petra Sommer n'a pas fondu le
//  catalogue, elle a chargé une vue. Un journal d'audit qui nomme le mauvais
//  auteur est pire qu'un journal qui nomme la machine. **Corriger l'app ici
//  dégraderait la trace** ; le remède est dans le juge, à qui il manque la
//  notion de porte système.
//
//  ② POURQUOI L'AUTRE NE JOURNALISE RIEN. `dokumentTypenDublettenZusammenfuehren`
//  écrit `sSet` SANS CONDITION une fois passée sa garde de version (:1745) —
//  mais ce qu'il écrit alors, quand il n'y a aucun doublon, est le SEUL
//  marqueur d'idempotence (`dokumentTypenDublettenVersion`), pas une donnée
//  métier ; la ligne de journal, elle, est conditionnée à `fusionen.length`
//  (:1748). Le banc voit donc « il a écrit, il n'a rien tracé » — et les deux
//  sont vrais. Une ligne « maintenance passée, rien à faire » par installation
//  neuve serait du bruit, et elle serait signée « Systemmigration » de toute
//  façon.
//
//  CE QUE JE NE TRANCHE PAS, ET QUI RESTE À D3 : faut-il tracer le marqueur de
//  version lui-même ? C'est une écriture sans trace, et la doctrine de la
//  maison veut qu'une écriture se relise. Je ne l'ajoute pas de ma main — ça
//  pose une ligne de Verlauf chez tout le monde au premier chargement, et c'est
//  une décision de produit. Nommée ici, propriétaire `verwaltung` = D3.
//
//  PROPRIÉTAIRE DU REMÈDE des deux rouges : contrôle AUDIT de
//  `scripts/v10/lauf4/banc/pruefer.mjs` (M4/K12) — classe C du §2. Aucune ligne
//  de produit à changer : c'est le résultat de ce cas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const V = await import("../../modules/verwaltung/repository.js");
const { verwaltungRepository, VERWALTUNG_KEY } = V;
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");

const PERSONNE = { name: "VT2609 Verwaltung · Petra Sommer", drole: "verwaltung" };

async function journal() {
  const l = (await verlaufListe()) || [];
  return l.map((e) => ({ aktion: e.aktion, akteur: e.akteur }));
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur(PERSONNE);
});

describe("LAUF 4 · GS-0 · D3 ③ les portes système ne signent pas du nom d'un homme", () => {
  it("① deux doublons fondus : la ligne EXISTE et elle est signée « Systemmigration », pas Petra Sommer", async () => {
    await S.sSet(VERWALTUNG_KEY, { dokumentTypen: [
      { id: "t1", name: "Führerschein", pflicht: false },
      { id: "t2", name: "Führerschein", pflicht: false },
    ], maDokumente: [] });
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(1);
    const j = await journal();
    const ligne = j.find((e) => e.aktion === "dokumenttypen_dubletten_zusammengefuehrt");
    expect(ligne).toBeTruthy();
    expect(ligne.akteur).toBe("Systemmigration");
    // et surtout : PAS la personne qui a ouvert l'écran
    expect(ligne.akteur).not.toBe(PERSONNE.name);
  });

  // H3 · audit prod (06.11.2026) : la question laissée à D3 ci-dessus est
  // tranchée par le coordinateur — SANS FUSION, PAS D'ÉCRITURE. Le marqueur
  // seul réécrivait TOUT state:verwaltung à chaque premier montage, y compris
  // par-dessus un registre lu en échec (le défaut de l'audit). Il n'y a donc
  // plus d'« écriture sans trace » : il n'y a plus d'écriture.
  it("② aucun doublon : la porte n'ÉCRIT RIEN (ni marqueur ni registre) et ne trace RIEN", async () => {
    await S.sSet(VERWALTUNG_KEY, { dokumentTypen: [{ id: "t1", name: "Führerschein", pflicht: false }], maDokumente: [] });
    const avant = await journal();
    const vorher = await S.sGet(VERWALTUNG_KEY, {});
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(0);
    // rien n'est écrit : le registre est celui d'avant, sans marqueur
    const S2 = await S.sGet(VERWALTUNG_KEY, {});
    expect(S2).toEqual(vorher);
    expect(+S2.dokumentTypenDublettenVersion || 0).toBe(0);
    // et le journal n'a pas bougé
    expect(await journal()).toEqual(avant);
  });

  it("③ la porte est idempotente : rejouée, elle ne refond rien", async () => {
    await S.sSet(VERWALTUNG_KEY, { dokumentTypen: [
      { id: "t1", name: "Führerschein", pflicht: false },
      { id: "t2", name: "Führerschein", pflicht: false },
    ], maDokumente: [] });
    expect((await verwaltungRepository.dokumentTypenDublettenZusammenfuehren()).zusammengefuehrt).toBe(1);
    expect((await verwaltungRepository.dokumentTypenDublettenZusammenfuehren()).zusammengefuehrt).toBe(0);
  });

  it("④ la décision est ÉCRITE dans la maison, elle n'est pas de moi", () => {
    const repo = readFileSync("src/modules/verwaltung/repository.js", "utf8");
    // les deux portes sont déclarées SYSTÈME
    const i = repo.indexOf("ohneWache: [\"standardTypenSicherstellen\"");
    expect(i).toBeGreaterThan(0);
    expect(repo.slice(i, i + 200)).toContain("dokumentTypenDublettenZusammenfuehren");
    // et le motif de la maison, à côté
    expect(repo.slice(Math.max(0, i - 700), i)).toMatch(/pas un acte dont on demande le motif/);
    // l'appelant : au chargement de l'écran, fire-and-forget
    const schirm = readFileSync("src/modules/verwaltung/components/VerwaltungBereich.jsx", "utf8");
    const j = schirm.indexOf("vw.standardTypenSicherstellen()");
    // H3 (06.11.2026) : toujours sans attendre ni lever — le résultat est lu (un abandon se dit, montageMeldung.js), l'erreur reste avalée.
    expect(schirm.slice(j, j + 260)).toMatch(/catch\(\(\) => \{\}\)|catch\(\) => \{\}|, \(\) => \{\}\)/);
  });
});
