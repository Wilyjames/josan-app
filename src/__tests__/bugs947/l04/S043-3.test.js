// ============================================================
//  BUGS-947 · L04 · S043-3 (MEDIUM) — « bundefined:t2 », ET LA CONFIRMATION
//  EST PERDUE.
//
//  La branche `state:conf2` de la cascade reindexait ses Schichten ainsi :
//      schichten[`b${map.indexMap.get(oldBi)}${m[2]}`] = sv;
//  sans garde. Un indice de bloc perime ou hors plage — une confirmation
//  posee avant une refonte du plan, un rejeu sur une semaine raccourcie —
//  n'est pas dans `indexMap` : `get` rend `undefined`, et la clef ecrite
//  devenait « bundefined:t2 ». Plus personne ne la relit : la Bestaetigung
//  existe encore dans le magasin et a DISPARU de l'ecran.
//
//  La branche Durchfuehrung, dix lignes plus bas, garde deja ce cas
//  (`next == null ? sk : …`) ; conf2 etait restee nue.
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";

const S = await import("../../../lib/storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../../lib/baustelleCascade.js");

const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const TAG = "14.09-20.09.26";
const wochen = () => [{ tag: TAG, blocks: [block("P-WEG-043-3"), block("Nord")] }];
const plan = () => baustellenLoeschplan(wochen(), { weekTag: TAG, bi: 0, baustelle: "P-WEG-043-3" });

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
});

describe("S043-3 · un indice de bloc hors plage ne fabrique plus de clef morte", () => {
  it("① « b5:t2 » reste « b5:t2 » au lieu de devenir « bundefined:t2 »", async () => {
    await S.sSet("state:conf2", { [`${TAG}_Anna Weber`]: {
      wer: "Anna Weber", schichten: { "b5:t2": { am: "2026-09-16T08:00:00.000Z" } } } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "banc S043-3" });
    const c = await S.sGet("state:conf2", {});
    const schichten = c[`${TAG}_Anna Weber`].schichten;
    expect(Object.keys(schichten)).toEqual(["b5:t2"]);
    expect(Object.keys(schichten).join()).not.toContain("undefined");
  });

  it("② et la Bestaetigung reste LISIBLE : rien ne porte « undefined »", async () => {
    await S.sSet("state:conf2", { [`${TAG}_Anna Weber`]: {
      wer: "Anna Weber", schichten: {
        "b1:t2": { am: "A" },      // decale : 1 -> 0
        "b9:t3:p2": { am: "B" },   // hors plage : inchange
      } } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const schichten = (await S.sGet("state:conf2", {}))[`${TAG}_Anna Weber`].schichten;
    expect(schichten["b0:t2"].am).toBe("A");
    expect(schichten["b9:t3:p2"].am).toBe("B");
    expect(JSON.stringify(schichten)).not.toContain("undefined");
  });

  it("③ CE QUI NE CHANGE PAS : le Kasten supprime perd bien sa confirmation", async () => {
    await S.sSet("state:conf2", { [`${TAG}_Anna Weber`]: {
      wer: "Anna Weber", schichten: { "b0:t2": { am: "A" }, "b1:t2": { am: "B" } } } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const schichten = (await S.sGet("state:conf2", {}))[`${TAG}_Anna Weber`].schichten;
    expect(Object.keys(schichten)).toEqual(["b0:t2"]);
    expect(schichten["b0:t2"].am).toBe("B");
  });
});
