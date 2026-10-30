// K4-RECHTE-ZURUECK · ⑥ (K4-PRÜFER-RZ #43 6524413608, Punkt 1) — un droit qui n'a AUCUNE
// ligne au Stichtag n'est jamais touché. Stichtag avant 20261027040750 : stammdaten.adressen_lesen
// n'existe pas encore ; aujourd'hui il a ses lignes ; le plan les garde (« neu »), il ne les retire pas.
// Rouge avant : 73f17f8a4 décidait « existait » par le catalogue du dépôt → les lignes partaient.
// Fichier à part : une seconde base PGlite dans le même processus dépasse la mémoire du banc.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lauf } from "../../../scripts/rechte/zurueck-auf-27-10.mjs";
import { LISTE, still, NIE, fehlerVon, welt } from "./_zurueck-welt.js";

describe("K4-RECHTE-ZURUECK · ⑥ ein Recht ohne Zeile am Stichtag wird nie angefasst (Prüfer-RZ 1)", () => {
  const V = welt();
  beforeAll(async () => { V.db = await V.bauen(LISTE.filter((f) => f < "20261027040750")); }, 600000);
  afterAll(async () => { if (V.db) await V.db.close(); });
  it("stammdaten.adressen_lesen : 0 Zeilen am Stichtag, heute da — bleibt im Ziel", async () => {
    expect(V.S27.rp.filter((k) => k.endsWith("|stammdaten.adressen_lesen"))).toHaveLength(0);
    const heute = (await V.rp()).filter((k) => k.endsWith("|stammdaten.adressen_lesen"));
    expect(heute.length).toBeGreaterThan(0);
    const e = await fehlerVon(lauf(V.exec, { modus: "vorschau", stichtag: V.stichtag, behaltenAb: NIE, log: still }));
    const b = e ? e.bericht : null;
    expect(b).toBeTruthy();   // Gegenprobe nicht leer (Stichtag vor vielen Migrationen) : Abbruch, aber das Ziel ist gerechnet
    expect(b.diff.faellt.filter((k) => k.endsWith("|stammdaten.adressen_lesen"))).toEqual([]);
    expect(Object.values(b.diff.je).flatMap((v) => v.neu).filter((p) => p === "stammdaten.adressen_lesen")).toHaveLength(heute.length);
  });
});
