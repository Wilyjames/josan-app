// ============================================================
//  L1 · 30.11.2026 — constat M9 B6bis (a) : la HF B6bis (m9/hf-b6bis-maid*) écrit,
//  EN PLUS de « <tag>_<nom> », la clé « <tag>#<maId> » dans state:wa. Les deux
//  outils qui effacent une semaine par le préfixe « <tag>_ » la laissaient
//  orpheline (une semaine effacée encore « envoyée » à une maId).
//  Rouge sur eab71a3d38 : la clé « # » de la semaine reste. Vert : elle part,
//  celle de l'autre semaine reste. (Prod 30.11 : 0 clé « # » dans state:wa.)
// ============================================================
import { describe, it, expect } from "vitest";
import { kw41Loeschplan } from "../../lib/dispo/kw41Loeschplan.js";
import { rueckbauPlan } from "../../../scripts/v10/balayage/excel-import-zuruecknehmen.mjs";

const TAG = "05.10-11.10.26", ANDERE = "12.10-18.10.26";

describe("B6bis (a) · kw41Loeschplan efface aussi « <tag>#<maId> »", () => {
  it("state:wa : la clé par maId de la semaine part, l'autre semaine reste", () => {
    const werte = {
      [`plan:week:${TAG}`]: { tag: TAG, monday: "2026-10-04T22:00:00.000Z", blocks: [] },
      "state:wa": { [`${TAG}_person eins`]: "2026-10-01T08:00:00Z", [`${TAG}#ma-1`]: { am: "2026-10-01T08:00:00Z", s: ["s1"] },
        [`${ANDERE}_person eins`]: "x", [`${ANDERE}#ma-1`]: { am: "x", s: ["s2"] } },
    };
    const p = kw41Loeschplan({ tag: TAG, werte, unpack: (w) => w });
    const f = p.familien.find((x) => x.key === "state:wa");
    expect(f).toMatchObject({ geste: "entfernen", vorher: 4, entfernt: 2, bleibt: 2 });
    expect(Object.keys(f.neu).sort()).toEqual([`${ANDERE}#ma-1`, `${ANDERE}_person eins`]);
  });
});

describe("B6bis (a) · excel-import-zuruecknehmen efface aussi « <tag>#<maId> »", () => {
  it("les sidecars de la semaine vidée perdent la clé « # »", () => {
    const leer = "14.09-20.09.26";
    const plan = rueckbauPlan({ index: [], wochen: {}, stammdaten: null, warueck: null,
      sidecars: { "state:wa": { [`${leer}_a`]: "t", [`${leer}#ma-9`]: { am: "t", s: ["x"] }, ["31.08-06.09.26#ma-9"]: { am: "t", s: ["y"] } } },
      leeren: [leer], wiederaufbau: [] });
    expect([...(plan.bericht.sidecars["state:wa"] || [])].sort()).toEqual([`${leer}#ma-9`, `${leer}_a`]);
  });
});
