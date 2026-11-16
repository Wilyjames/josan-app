// ============================================================
//  BUGS-947 · L04 · S042-5 (LOW) — LE PLAN RESTAIT SALE QUAND LE MENAGE
//  TOMBAIT.
//
//  `verwaisteBaustellendatenBereinigen` ecrivait les semaines (`writeWeek`)
//  APRES `baustelleSidecarsLoeschen`. Si celui-ci jetait — un refus du
//  magasin, un lot partiel — les Kaesten vides restaient DANS LE PLAN : le
//  geste n'avait servi a rien, et l'ecran reaffichait les memes orphelins.
//
//  Les deux moities ne se rejouent pas de la meme facon : le nettoyage des
//  sidecars est journalise par branches et se reprend tout seul ; la remise
//  au propre du plan, non. Elle part donc dans tous les cas, et le refus du
//  menage remonte ensuite, intact.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

let PANNE_SUR_CLEF = null;
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  // HOTFIX 06.11.2026 : `{ ...echt }` FIGEAIT `DEMO` à false pour les modules qui l'importent —
  //  ce banc, qui dit `setDemo(true)`, jouait la cascade HORS démo et sans client, et ne passait
  //  que parce que le verrou des mois clos rendait `[]` sans client. Ce verrou est désormais
  //  fail-closed hors DEMO (incident staging, point 1) : le getter rend au banc le monde qu'il déclare.
  return { ...echt, get DEMO() { return echt.DEMO; }, sSet: async (key, val) => {
    if (PANNE_SUR_CLEF && String(key) === PANNE_SUR_CLEF) {
      const e = new Error("Kollision: " + key); e.kollision = true; throw e;
    }
    return echt.sSet(key, val);
  } };
});

const S = await import("../../../lib/storage.js");
const { verwaisteBaustellendatenBereinigen } = await import("../../../lib/baustelleCascade.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");

const TAG = "14.09-20.09.26";
const ZIEL = "T4-WAISE-042-5";
/** Un Kasten SANS Einsatz : c'est ce qui en fait un orphelin. */
const leererBlock = (t) => ({ titles: [t, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, () => ({})), pers: [], mat: [] });
/** Un Kasten VIVANT : une personne planifiee le mercredi. Il doit survivre. */
const lebenderBlock = (t) => {
  const b = leererBlock(t);
  b.days[2] = { uhrzeit: "07:00-15:00", kunde: "DB" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "" };
  return b;
};
const wochen = () => [{ tag: TAG, blocks: [leererBlock(ZIEL), lebenderBlock("Nord")] }];

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  PANNE_SUR_CLEF = null;
});

describe("S042-5 · le plan est remis au propre meme si le menage tombe", () => {
  it("① le refus du lot remonte bien a l'appelant", async () => {
    await S.sSet("state:material", { bewegungen: [{ id: "m1", baustelle: ZIEL }], rueckgaben: [], audit: [] });
    PANNE_SUR_CLEF = "state:material";
    await expect(verwaisteBaustellendatenBereinigen(wochen(), { wer: "Administrator", drole: "master" }))
      .rejects.toThrow();
  });

  it("② et la semaine est ECRITE quand meme : le Kasten vide n'est plus dans le plan", async () => {
    await S.sSet("state:material", { bewegungen: [{ id: "m1", baustelle: ZIEL }], rueckgaben: [], audit: [] });
    PANNE_SUR_CLEF = "state:material";
    await verwaisteBaustellendatenBereinigen(wochen(), { wer: "Administrator", drole: "master" })
      .catch(() => {});
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect(w, "la semaine a bien ete ecrite").toBeTruthy();
    expect((w.blocks || []).map((b) => (b.titles || [])[0]))
      .toEqual(["Nord"]);
  });

  it("③ CE QUI NE CHANGE PAS : sans panne, la semaine part comme avant", async () => {
    await S.sSet("state:material", { bewegungen: [{ id: "m1", baustelle: ZIEL }], rueckgaben: [], audit: [] });
    const r = await verwaisteBaustellendatenBereinigen(wochen(), { wer: "Administrator", drole: "master" });
    expect(r.namen).toContain(ZIEL);
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect((w.blocks || []).map((b) => (b.titles || [])[0])).toEqual(["Nord"]);
  });
});
