//  S050-5 (LOW) — un rangement s'ecrivait SANS SA DECISION.
//
//  `entscheidungEintrag` rend `null` quand `von` est vide (une decision sans
//  auteur n'est pas une decision), et `zuordnen` ecrivait quand meme :
//  baustelle, zeitraum et kunde changeaient sans qu'aucune D_ZUORDNUNG ne dise
//  qui l'avait decide ni quand. Un changement sans auteur, dans la piece meme
//  qui sert de preuve. `akzeptieren` refuse dans ce cas ; cette porte-la ne le
//  faisait pas.
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../../lib/dokument/ablage.js");
const { D_ZUORDNUNG } = await import("../../../lib/dokument/objekt.js");

const SCAN = { name: "ln-scan.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQQ==" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "lohn" });
});

const papier = async () => {
  const r = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: "Anna Muster" });
  expect(r.refus).toBeUndefined();
  return r.dokument;
};
const gelesen = async (id) => (await sGet(DOKUMENTE_KEY, [])).find((d) => d.id === id);

describe("S050-5 — pas de rangement sans sa decision", () => {
  it("sans auteur, la porte refuse et RIEN n'est ecrit", async () => {
    const d = await papier();
    const r = await dokumentAblage.zuordnen(d.id, { baustelle: "28.09-04.10.26|0", von: "" });
    expect(r.refus).toBeTruthy();
    expect(r.refus.code).toBe("ohne_person");
    const apres = await gelesen(d.id);
    expect(apres.baustelle).toBe(d.baustelle);
    expect(apres.entscheidungen.filter((e) => e.art === D_ZUORDNUNG)).toEqual([]);
  });

  it("avec son auteur, le rangement s'ecrit ET sa decision avec lui", async () => {
    const d = await papier();
    const r = await dokumentAblage.zuordnen(d.id, { baustelle: "28.09-04.10.26|0", von: "Anna Muster" });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.baustelle).toBe("28.09-04.10.26|0");
    const zu = r.dokument.entscheidungen.filter((e) => e.art === D_ZUORDNUNG);
    expect(zu.length).toBe(1);
    expect(zu[0].von).toBe("Anna Muster");
    expect(zu[0].nachher.baustelle).toBe("28.09-04.10.26|0");
  });

  it("un auteur absent (null) refuse aussi, et le dit", async () => {
    const d = await papier();
    const r = await dokumentAblage.zuordnen(d.id, { baustelle: "28.09-04.10.26|0", von: null });
    expect(r.refus.code).toBe("ohne_person");
  });
});
