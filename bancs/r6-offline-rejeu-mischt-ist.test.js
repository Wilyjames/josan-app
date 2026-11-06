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
