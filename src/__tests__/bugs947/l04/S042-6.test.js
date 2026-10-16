// ============================================================
//  BUGS-947 · L04 · S042-6 (MEDIUM) — LA TROISIEME ECRITURE MANQUAIT.
//
//  `remapRefRecord` (src/lib/baustelleCascade.js) lit la reference d'un
//  enregistrement a trois endroits possibles :
//      const key = value.baustelleKey || value.kastenKey || value.key;
//  puis reecrit... DEUX d'entre eux. Quand la seule reference est `value.key`,
//  la nouvelle clef `nk` etait bien calculee, puis JETEE : `key` restait sur
//  l'ancien indice, qui apres le decalage de la suppression nomme un AUTRE
//  Kasten. Le rattachement de la piece suivait donc le chantier qui a herite
//  de la place.
//
//  Mesure par le chemin reel : `state:tankbelegzuordnung` passe chacune de ses
//  valeurs par `remapRefRecord` (cascade l.872-879).
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";

const S = await import("../../../lib/storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../../lib/baustelleCascade.js");

const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const TAG = "14.09-20.09.26";
/** Le Kasten 0 part ; le Kasten 1 (« Nord ») prend donc sa place. */
const wochen = () => [{ tag: TAG, blocks: [block("P-WEG-042-6"), block("Nord")] }];
const plan = () => baustellenLoeschplan(wochen(), { weekTag: TAG, bi: 0, baustelle: "P-WEG-042-6" });

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
});

describe("S042-6 · une reference portee par `key` seul est reindexee aussi", () => {
  it("① `key` suit le decalage, comme `baustelleKey` et `kastenKey`", async () => {
    await S.sSet("state:tankbelegzuordnung", {
      t1: { key: `${TAG}|1`, liter: 40 },
      t2: { baustelleKey: `${TAG}|1`, liter: 10 },
      t3: { kastenKey: `${TAG}|1`, liter: 20 },
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "banc S042-6" });
    const z = await S.sGet("state:tankbelegzuordnung", {});
    expect(z.t1.key, "`key` restait sur l'ancien indice").toBe(`${TAG}|0`);
    expect(z.t2.baustelleKey).toBe(`${TAG}|0`);
    expect(z.t3.kastenKey).toBe(`${TAG}|0`);
    expect(z.t1.liter, "le reste de l'enregistrement ne bouge pas").toBe(40);
  });

  it("② et une reference `key` vers le Kasten SUPPRIME part, elle", async () => {
    await S.sSet("state:tankbelegzuordnung", { t1: { key: `${TAG}|0`, liter: 40 } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    expect(await S.sGet("state:tankbelegzuordnung", {})).toEqual({});
  });

  it("③ quand `baustelleKey` est la, c'est lui qui gagne — l'ordre ne change pas", async () => {
    await S.sSet("state:tankbelegzuordnung", {
      t1: { baustelleKey: `${TAG}|1`, key: "etwas-anderes", liter: 5 },
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const z = await S.sGet("state:tankbelegzuordnung", {});
    expect(z.t1.baustelleKey).toBe(`${TAG}|0`);
    expect(z.t1.key, "`key` n'est pas touche quand il n'est pas la reference").toBe("etwas-anderes");
  });

  it("④ une reference d'une AUTRE semaine ne bouge pas", async () => {
    await S.sSet("state:tankbelegzuordnung", { t1: { key: "21.09-27.09.26|1", liter: 5 } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    expect((await S.sGet("state:tankbelegzuordnung", {})).t1.key).toBe("21.09-27.09.26|1");
  });
});
