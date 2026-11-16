// ============================================================
//  BUGS-947 · L04 · S043-7 (MEDIUM) — LA BRANCHE CHAT SE DISAIT FAITE AVANT
//  D'AVOIR ECRIT SON INDEX.
//
//  Les fils `chat:konv:*` sont deplaces (ou vides) EN DIRECT dans la branche
//  chat de la cascade ; `state:chatindex`, lui, part avec le LOT, cent lignes
//  plus bas. Entre les deux, `zweigFertig("chat")` declarait la branche FAITE.
//
//  Si le lot tombait sur cette clef, l'index continuait donc de nommer les
//  conversations qu'on venait de vider — et la reprise SAUTAIT la branche,
//  puisqu'elle etait marquee. Le journal disait « fait » sur un travail a
//  moitie ecrit, et personne ne le rejouait plus.
//
//  La branche attend desormais son lot : faite si l'index est parti, TOMBEE
//  sinon.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

/** La panne mesuree sur le NOM de la clef, en memoire, comme le banc K-1690. */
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
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../../lib/baustelleCascade.js");
const { kaskadeId, kaskadeLesen, offeneZweige } = await import("../../../lib/kaskade-journal.js");

const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const TAG = "14.09-20.09.26";
const ZIEL = "P-WEG-043-7";
const wochen = () => [{ tag: TAG, blocks: [block(ZIEL), block("Nord")] }];
const plan = () => baustellenLoeschplan(wochen(), { weekTag: TAG, bi: 0, baustelle: ZIEL });
const slugTag = TAG.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Un index de conversations ou le Kasten 1 doit glisser en 0. */
async function chatSaeen() {
  await S.sSet("state:chatindex", [`b_${slugTag}_b1`]);
  await S.sSet(`chat:konv:b_${slugTag}_b1`, { nachrichten: [{ id: "m1", text: "hallo" }] });
}

beforeEach(async () => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  PANNE_SUR_CLEF = null;
});

describe("S043-7 · la branche chat ne se declare faite qu'avec son index", () => {
  it("① index refuse par le magasin : la branche reste OUVERTE, donc rejouable", async () => {
    await chatSaeen();
    PANNE_SUR_CLEF = "state:chatindex";
    // Un lot partiel leve « nur teilweise geloescht » (R08) : c'est attendu,
    // ce banc juge le JOURNAL, pas le refus.
    await expect(baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "banc S043-7" }))
      .rejects.toThrow(/teilweise/);
    const eintrag = await kaskadeLesen(kaskadeId("baustelle_geloescht", [ZIEL]));
    expect(eintrag, "l'intention est journalisee").toBeTruthy();
    expect(eintrag.erledigt.chat, "elle ne peut pas etre FAITE : l'index n'est pas ecrit")
      .toBeUndefined();
    expect(offeneZweige(eintrag), "la reprise doit la rejouer").toContain("chat");
  });

  it("② et la branche est NOMMEE comme tombee, pas simplement oubliee", async () => {
    await chatSaeen();
    PANNE_SUR_CLEF = "state:chatindex";
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" }).catch(() => {});
    const eintrag = await kaskadeLesen(kaskadeId("baustelle_geloescht", [ZIEL]));
    expect(eintrag.fehler && eintrag.fehler.chat, "le motif voyage").toBeTruthy();
    expect(JSON.stringify(eintrag.fehler.chat)).toContain("chatindex");
  });

  it("③ lot passe : la branche est faite, et l'index nomme le nouvel indice", async () => {
    await chatSaeen();
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    expect(await S.sGet("state:chatindex", [])).toEqual([`b_${slugTag}_b0`]);
    const eintrag = await kaskadeLesen(kaskadeId("baustelle_geloescht", [ZIEL]));
    expect(eintrag.erledigt.chat, "la branche est marquee FAITE, apres son lot").toBeTruthy();
    expect(eintrag.fehler.chat).toBeUndefined();
    expect(offeneZweige(eintrag)).toEqual([]);
  });

  it("④ CE QUI NE CHANGE PAS : sans aucun fil a bouger, la branche est faite", async () => {
    await S.sSet("state:chatindex", []);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const eintrag = await kaskadeLesen(kaskadeId("baustelle_geloescht", [ZIEL]));
    expect(eintrag.erledigt.chat,
      "« rien a faire » n'est pas « pas fait »").toBeTruthy();
    expect(offeneZweige(eintrag)).toEqual([]);
  });
});
