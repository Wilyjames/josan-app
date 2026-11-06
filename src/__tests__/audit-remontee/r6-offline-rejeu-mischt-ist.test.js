// Repris de C.aud-remontee (coord/audit-remontee c6424f5b7, bancs/r6-offline-rejeu-mischt-ist.test.js) par B.r1, 06.11.2026.
// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R6 — FILE HORS LIGNE : LE REJEU
//  FUSIONNE UN POINTAGE CHAMP PAR CHAMP ET FABRIQUE UNE PLAGE QUE PERSONNE
//  N'A SAISIE, SANS CONFLIT NI TRACE.
//
//  src/lib/storage.js:2355 zusammenfuehrenUndSenden → :2174 dreiWegeZusammenfuehren
//  (base = valeur lue avant la saisie hors ligne, meins = la saisie en file,
//  server = l'état actuel). `state:ist` est un objet { [e.id]: {von,bis,st,ts} } :
//  la fusion descend jusqu'au CHAMP (dreiWege, objets clé par clé).
//  Cas : base 07:00–15:00. Appareil 1 (hors ligne) corrige le DÉBUT : 06:00–15:00.
//  Appareil 2 (en ligne, plus tard) corrige la FIN : 07:00–13:00.
//  Chaque saisie est un pointage ENTIER ; la fusion rend 06:00–13:00 et ne
//  signale aucun conflit (champs différents) → aucune trace au Verlauf.
//  Attendu : le pointage payé est l'un des deux saisis, ou un conflit est levé.
//  Données inventées. TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { dreiWegeZusammenfuehren } from "../../lib/storage.js";
import { netMinutes } from "../../lib/lohn.js";

const K = "KW37-2026_0_0_0";
const basis = { [K]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-07T15:00:00Z" } };
const geraet1 = { [K]: { ...basis[K], von: "06:00", ts: "2026-09-07T18:00:00Z" } };   // hors ligne
const geraet2 = { [K]: { ...basis[K], bis: "13:00", ts: "2026-09-07T19:00:00Z" } };   // en ligne, plus récent

describe("R6 · rejeu hors ligne de state:ist", () => {
  for (const meinsGewinnt of [true, false]) {
    it(`meinsGewinnt=${meinsGewinnt} : le résultat est un pointage saisi, ou un conflit est levé`, () => {
      const { wert, konflikte } = dreiWegeZusammenfuehren(basis, geraet1, geraet2, { meinsGewinnt });
      const r = wert[K];
      const saisi = [geraet1[K], geraet2[K]].some((x) => x.von === r.von && x.bis === r.bis);
      const plage = `${r.von}-${r.bis}`;
      const tag = new Date(2026, 8, 7);
      expect(saisi || konflikte.some((k) => String(k.pfad).includes(K) && /von|bis/.test(String(k.pfad))),
        `fusion silencieuse ${plage} = ${netMinutes(r.von, r.bis, tag)} min (saisis : 06:00-15:00 = ${netMinutes("06:00", "15:00", tag)}, 07:00-13:00 = ${netMinutes("07:00", "13:00", tag)}) ; conflits : ${JSON.stringify(konflikte.map((k) => k.pfad))}`).toBe(true);
    });
  }
});

// B.r1 · la règle de l'atome, bornée.
describe("R6 · l'atome von/bis, et seulement lui", () => {
  it("conflit des deux côtés : l'enregistrement ENTIER du gagnant, conflit tracé sur l'enregistrement", () => {
    const a = dreiWegeZusammenfuehren(basis, geraet1, geraet2, { meinsGewinnt: true });
    expect(a.wert[K]).toEqual(geraet1[K]);
    expect(a.konflikte.map((k) => k.pfad)).toEqual([K]);
    const b = dreiWegeZusammenfuehren(basis, geraet1, geraet2, { meinsGewinnt: false });
    expect(b.wert[K]).toEqual(geraet2[K]);
  });
  it("un seul côté change l'enregistrement : sa valeur, sans conflit ; les autres cases fusionnent", () => {
    const K2 = "KW37-2026_0_0_1";
    const B = { ...basis, [K2]: { von: "08:00", bis: "12:00" } };
    const M = { ...B, [K]: geraet1[K] };                       // je change K
    const Sv = { ...B, [K2]: { von: "08:00", bis: "16:00" } };  // le serveur change K2
    const r = dreiWegeZusammenfuehren(B, M, Sv);
    expect(r.wert).toEqual({ [K]: geraet1[K], [K2]: { von: "08:00", bis: "16:00" } });
    expect(r.konflikte).toEqual([]);
  });
  it("un objet SANS von/bis reste fusionné champ par champ", () => {
    const B = { x: { a: 1, b: 1 } };
    const r = dreiWegeZusammenfuehren(B, { x: { a: 2, b: 1 } }, { x: { a: 1, b: 3 } });
    expect(r.wert).toEqual({ x: { a: 2, b: 3 } });
    expect(r.konflikte).toEqual([]);
  });
});

