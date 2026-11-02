// ============================================================
//  BUGS-947 · L04 · S042-7 — REFUSE, AVEC SA PREUVE.
//
//  LE CONSTAT DU RAPPORT : « la garde /^.+\|\d+$/ rejette "KW12|3|2", alors
//  que remapPipeKey et sa regex (.+?)\|(\d+)(\|.*)? traitent le suffixe ; une
//  clef suffixee n'est donc ni reindexee ni supprimee, dans remapRefRecord
//  comme dans refRecordVerschieben. »
//
//  CE CONSTAT EST FAUX, et la raison tient en un caractere : dans
//  `/^.+\|\d+$/` le `.` ne connait pas la barre verticale comme une frontiere
//  et `+` est GLOUTON. « KW12|3|2 » se lit donc `.+` = « KW12|3 », `\|`,
//  `\d+` = « 2 », fin : la garde MATCHE. Le premier `it` ci-dessous le mesure
//  sur la regex d'avant, ecrite en clair.
//
//  Les trois suivants mesurent le comportement reel : une reference `tag|bi|d`
//  EST reindexee a la suppression comme a la duplication, et celle du Kasten
//  supprime part bien. Ils passent sur le code d'avant comme sur celui-ci —
//  c'est tout l'objet du refus.
//
//  CE QUI A QUAND MEME ETE CHANGE, par precaution : la garde est desormais
//  celle de `remapPipeKey` elle-meme (`PIPE_KEY_FORM`), si bien que les deux
//  ne peuvent plus divergier. Elle accepte en plus un troisieme segment NON
//  numerique (« tag|3|t2 »), que l'ancienne rejetait vraiment — mais aucune
//  clef de la maison n'a cette forme (`lnKey = ${tag}|${bi}|${d}`, d est
//  l'indice du jour ; `state:elkontrolle` ecrit la meme).
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";

const S = await import("../../../lib/storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen,
  nachDuplikationReindexieren } = await import("../../../lib/baustelleCascade.js");

const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const TAG = "14.09-20.09.26";
const wochen = () => [{ tag: TAG, blocks: [block("P-WEG-042-7"), block("Nord")] }];
const plan = () => baustellenLoeschplan(wochen(), { weekTag: TAG, bi: 0, baustelle: "P-WEG-042-7" });

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
});

describe("S042-7 · le mecanisme decrit n'existe pas", () => {
  it("① LA PREUVE : l'ancienne garde acceptait deja la clef a trois segments", () => {
    const alteGarde = /^.+\|\d+$/;                 // la garde d'avant, en clair
    const remapForm = /^(.+?)\|(\d+)(\|.*)?$/;     // celle de `remapPipeKey`
    for (const k of ["KW12|3|2", `${TAG}|1|2`, `${TAG}|1`]) {
      expect(alteGarde.test(k), `${k} etait pretendu rejete`).toBe(true);
      expect(remapForm.test(k)).toBe(true);
    }
    // Le seul vrai ecart entre les deux : un troisieme segment non numerique.
    expect(alteGarde.test("KW12|3|t2")).toBe(false);
    expect(remapForm.test("KW12|3|t2")).toBe(true);
  });

  it("② et la reference `tag|bi|d` est bien reindexee a la suppression", async () => {
    await S.sSet("state:elkontrolle", {
      [`${TAG}|1|2`]: { baustelleKey: `${TAG}|1|2`, entschieden: "ok" },
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "banc S042-7" });
    const e = await S.sGet("state:elkontrolle", {});
    expect(Object.keys(e)).toEqual([`${TAG}|0|2`]);
    expect(e[`${TAG}|0|2`].baustelleKey).toBe(`${TAG}|0|2`);
  });

  it("③ celle du Kasten supprime part, elle ne survit pas", async () => {
    await S.sSet("state:tankbelegzuordnung", {
      t1: { baustelleKey: `${TAG}|0|3`, liter: 40 },
      t2: { baustelleKey: `${TAG}|1|3`, liter: 10 },
    });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const z = await S.sGet("state:tankbelegzuordnung", {});
    expect(Object.keys(z)).toEqual(["t2"]);
    expect(z.t2.baustelleKey).toBe(`${TAG}|0|3`);
  });

  it("④ et a la duplication aussi", () => {
    const out = nachDuplikationReindexieren({
      weekTag: TAG,
      speicher: { "state:elkontrolle": {
        [`${TAG}|2|4`]: { kastenKey: `${TAG}|2|4`, entschieden: "ok" },
      } },
    }, 0);
    const e = out["state:elkontrolle"];
    expect(Object.keys(e)).toEqual([`${TAG}|3|4`]);
    expect(e[`${TAG}|3|4`].kastenKey).toBe(`${TAG}|3|4`);
  });

  it("⑤ la garde alignee traite le troisieme segment non numerique", async () => {
    await S.sSet("state:tankbelegzuordnung", { t1: { baustelleKey: `${TAG}|1|t2`, liter: 5 } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    expect((await S.sGet("state:tankbelegzuordnung", {})).t1.baustelleKey).toBe(`${TAG}|0|t2`);
  });
});
