// ============================================================
//  BUGS-947 · L04 · R1-13 (annexe B, LOW) — DEUX TIROIRS RESTAIENT EN ARRIERE.
//
//  `state:material` porte CINQ listes (material/repository.js : inventar,
//  bewegungen, rueckgaben, verbrauch, nichtErhalten). La cascade de
//  suppression n'en reecrivait que trois : un Verbrauch du jour
//  (`schicht.baustelle`) et une mesprise « nicht erhalten » (`baustelle`)
//  continuaient de nommer un chantier supprime.
//
//  Ce que ca coute : `artikelStand(..., { verbrauch })` lit `verbrauch` pour
//  savoir ce qui reste dehors PAR CHANTIER, et la file des mesprises lit
//  `nichtErhalten`. Les deux comptaient encore pour un chantier que l'ecran
//  dit parti.
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";

const S = await import("../../../lib/storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../../lib/baustelleCascade.js");

const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const TAG = "14.09-20.09.26";
const ZIEL = "P-WEG-R1-13";
const plan = () => baustellenLoeschplan([{ tag: TAG, blocks: [block(ZIEL), block("Nord")] }],
  { weekTag: TAG, bi: 0, baustelle: ZIEL });

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
});

describe("R1-13 · verbrauch et nichtErhalten partent avec le chantier", () => {
  it("① un Verbrauch du chantier supprime ne reste pas", async () => {
    await S.sSet("state:material", {
      inventar: [], bewegungen: [], rueckgaben: [],
      verbrauch: [
        { id: "v1", name: "Schraube", menge: 10, schicht: { baustelle: ZIEL, tag: "2026-09-16" } },
        { id: "v2", name: "Schraube", menge: 2, schicht: { baustelle: "Nord", tag: "2026-09-16" } },
      ],
      nichtErhalten: [], audit: [],
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "banc R1-13" });
    const m = await S.sGet("state:material", {});
    expect(m.verbrauch.map((v) => v.id)).toEqual(["v2"]);
  });

  it("② une mesprise « nicht erhalten » non plus", async () => {
    await S.sSet("state:material", {
      inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [],
      nichtErhalten: [
        { id: "n1", baustelle: ZIEL, artikel: "Helm", menge: 3 },
        { id: "n2", baustelle: "Nord", artikel: "Helm", menge: 1 },
      ],
      audit: [],
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const m = await S.sGet("state:material", {});
    expect(m.nichtErhalten.map((n) => n.id)).toEqual(["n2"]);
  });

  it("③ les deux a la fois, et l'inventaire reste intact", async () => {
    await S.sSet("state:material", {
      inventar: [{ id: "a1", name: "Helm", menge: 20 }],
      bewegungen: [], rueckgaben: [],
      verbrauch: [{ id: "v1", schicht: { baustelle: ZIEL } }],
      nichtErhalten: [{ id: "n1", baustelle: ZIEL }],
      audit: [],
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const m = await S.sGet("state:material", {});
    expect(m.verbrauch).toEqual([]);
    expect(m.nichtErhalten).toEqual([]);
    expect(m.inventar, "l'inventaire ne bouge jamais dans cette cascade")
      .toEqual([{ id: "a1", name: "Helm", menge: 20 }]);
  });

  it("④ un magasin sans ces tiroirs ne les invente pas en contenu", async () => {
    await S.sSet("state:material", { inventar: [], bewegungen: [], rueckgaben: [], audit: [] });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const m = await S.sGet("state:material", {});
    expect(m.verbrauch).toEqual([]);
    expect(m.nichtErhalten).toEqual([]);
  });
});
