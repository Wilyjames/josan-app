// ============================================================
//  BUGS-947 · L04 · S042-4 (LOW) — DEUX ECRITURES DU MEME CHANTIER
//  COMPTAIENT POUR DEUX.
//
//  Le DETECTEUR d'orphelins (`verwaisteBaustellenFinden`) dedoublonne par
//  `waisenEindeutig` — « une ecriture par chantier, la premiere rencontree
//  pour chaque norm() ». Le NETTOYEUR
//  (`verwaisteBaustellendatenBereinigen`), lui, prenait le Set brut : « T4-Bau »
//  et « t4-bau » y etaient deux chantiers. L'ecran en montrait un, le rapport
//  du nettoyage en annoncait deux.
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";

const S = await import("../../../lib/storage.js");
const { verwaisteBaustellenFinden, verwaisteBaustellendatenBereinigen,
  waisenEindeutig } = await import("../../../lib/baustelleCascade.js");

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
});

/** Deux ecritures du MEME chantier, dans deux magasins differents. */
async function deuxEcrituresSaeen() {
  await S.sSet("state:material", { bewegungen: [
    { id: "m1", baustelle: "T4-Bau" }, { id: "m2", baustelle: "t4-bau" },
  ], rueckgaben: [], audit: [] });
}

describe("S042-4 · le nettoyeur compte les chantiers comme le detecteur", () => {
  it("① le detecteur n'en voit qu'un", async () => {
    await deuxEcrituresSaeen();
    expect(await verwaisteBaustellenFinden([])).toHaveLength(1);
  });

  it("② et le nettoyeur n'en RAPPORTE qu'un", async () => {
    await deuxEcrituresSaeen();
    const r = await verwaisteBaustellendatenBereinigen([], { wer: "Administrator", drole: "master" });
    expect(r.namen, "« T4-Bau » et « t4-bau » sont un seul chantier").toHaveLength(1);
  });

  it("③ et les DEUX ecritures partent quand meme — le compte change, pas le menage", async () => {
    await deuxEcrituresSaeen();
    await verwaisteBaustellendatenBereinigen([], { wer: "Administrator", drole: "master" });
    expect((await S.sGet("state:material", {})).bewegungen).toEqual([]);
  });

  it("④ deux chantiers VRAIMENT differents restent deux", async () => {
    await S.sSet("state:material", { bewegungen: [
      { id: "m1", baustelle: "T4-Bau" }, { id: "m2", baustelle: "T5-Bau" },
    ], rueckgaben: [], audit: [] });
    const r = await verwaisteBaustellendatenBereinigen([], { wer: "Administrator", drole: "master" });
    expect(r.namen).toHaveLength(2);
  });

  it("⑤ et l'autorite du dedoublonnage reste une seule fonction", () => {
    expect(waisenEindeutig(["T4-Bau", "t4-bau", "T5-Bau"])).toEqual(["T4-Bau", "T5-Bau"]);
  });
});
