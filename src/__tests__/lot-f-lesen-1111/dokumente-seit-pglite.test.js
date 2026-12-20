// ============================================================================
//  LOT F 11.11.2026 « Lesen schnell » ① — dokumente_wahlkoepfe_seit /
//  dokumente_ma_koepfe_seit (20261111106000).
//  ① PARITÄT : ohne Marke = die alte Tür, Text für Text (+ marke).
//  ② « unverändert » nur bei gleicher Marke ; JEDE Quelle der Antwort (Dokumente,
//    Planwoche, neue Planwoche, Stammdaten, Profil) ändert die Marke, und die
//    Antwort danach = die alte Tür.
//  ③ RECHTE : Büro bekommt von der MA-Tür NULL (auch mit der Marke der MA) ; eine
//    fremde MA bekommt mit der Marke der ersten ihre EIGENE Antwort ; verborgene
//    Zeile → NULL ; anon : kein Recht ; Schalter AUS → MA-Tür NULL.
//  ④ GEWINN : « unverändert » gegen die volle Lesung (Zeit, Octets).
//  Rot ohne die Migration : LOTF_OHNE=1.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { welt, daten, woche, dok, median, MA, BUERO, MA2 } from "./_welt.js";

const NEU = "20261111106000_lot_f_dokumente_ma_seit.sql";
const OHNE = process.env.LOTF_OHNE === "1";
const ohneMarke = (r) => { const { marke: _m, ...rest } = r.j; void _m; return rest; };
/** rouge-t1 (13.12), réécriture DÉCLARÉE de la MESURE (seuils ×3 et ×2 inchangés, mêmes expects) : la durée de la
 *  FONCTION seule, sous le compte posé UNE fois. `W.rpc` enchaîne cinq requêtes (claims, set role, appel, reset role,
 *  claims) : ce coût fixe (~2,6 ms, le « leerer Gang » le montre) est le même pour les deux chemins ; mesuré avec lui,
 *  « unverändert » (~3 ms) n'était plus que le harnais, et la lecture complète AUS (~6 ms) tombait sur le seuil ×2
 *  (rouge 2 fois sur 3, banc joué seul). Le gain mesuré est celui de la fonction, comme le titre le dit. */
const fnMedian = (sub, name, args = []) => W.als(sub, () => median(() => W.q(`select (public.${name}(${args.map((_, i) => "$" + (i + 1)).join(", ")}))::text as t`, args)));

let W, D;
beforeAll(async () => {
  W = await welt({ ohne: OHNE ? [NEU] : [] });
  D = daten();
  await W.setzen("app:stammdaten", D.stamm);
  for (const [k, v] of Object.entries(D.wochen)) await W.setzen(k, v);
  await W.setzen("state:dokumente", D.dokumente);
}, 900_000);
afterAll(async () => { if (W) await W.db.close(); });

describe("lot-f ① Schalter e16_01 AUS — dokumente_wahlkoepfe_seit", () => {
  it("ohne Marke = dokumente_wahlkoepfe_lesen (MA und Büro), mit Marke « unverändert », nach einer Schreibung wieder ganz", async () => {
    for (const wer of [MA, BUERO]) {
      const alt = await W.rpc(wer, "dokumente_wahlkoepfe_lesen");
      const neu = await W.rpc(wer, "dokumente_wahlkoepfe_seit", [null]);
      expect(neu.fehler, JSON.stringify(neu)).toBeUndefined();
      expect(typeof neu.j.marke).toBe("string");
      expect(ohneMarke(neu)).toEqual(alt.j);
      expect(neu.j.liste.length).toBe(D.dokumente.length);
      const still = await W.rpc(wer, "dokumente_wahlkoepfe_seit", [neu.j.marke]);
      expect(still.j).toEqual({ unveraendert: true, version: alt.j.version, am: alt.j.am, marke: neu.j.marke });
      expect((await W.rpc(wer, "dokumente_wahlkoepfe_seit", ["falsch"])).j).toEqual(neu.j);
    }
    const vor = await W.rpc(MA, "dokumente_wahlkoepfe_seit", [null]);
    await W.setzen("state:dokumente", [...D.dokumente, dok("d-neu", { baustelle: "KW44|0", zeitraum: { tage: [2] } })]);
    const nach = await W.rpc(MA, "dokumente_wahlkoepfe_seit", [vor.j.marke]);
    expect(nach.j.unveraendert).toBeUndefined();
    expect(nach.j.marke).not.toBe(vor.j.marke);
    expect(ohneMarke(nach)).toEqual((await W.rpc(MA, "dokumente_wahlkoepfe_lesen")).j);
    expect(nach.j.liste.some((d) => d.id === "d-neu")).toBe(true);
    await W.setzen("state:dokumente", D.dokumente);
  });
  it("die MA-Tür antwortet bei AUS niemandem ; anon hat kein Recht", async () => {
    expect(await W.rpc(MA, "dokumente_ma_koepfe_seit", [null])).toBe(null);
    expect(await W.rpc(BUERO, "dokumente_ma_koepfe_seit", [null])).toBe(null);
    for (const f of ["dokumente_ma_koepfe_seit", "dokumente_wahlkoepfe_seit"]) {
      const r = await W.rpc(null, f, [null]);
      expect(r && r.code, f).toBe("42501");
    }
  });
});

describe("lot-f ① Schalter e16_01 EIN — dokumente_ma_koepfe_seit", () => {
  let marke, alt;
  beforeAll(async () => { await W.schalte(true); });
  afterAll(async () => { await W.schalte(false); });

  it("die Zeile ist verborgen (NULL) ; ohne Marke = dokumente_ma_koepfe_lesen ; nur die eigenen Ketten", async () => {
    expect(await W.rpc(MA, "dokumente_wahlkoepfe_seit", [null])).toBe(null);
    expect(await W.rpc(MA, "dokumente_wahlkoepfe_lesen")).toBe(null);
    alt = await W.rpc(MA, "dokumente_ma_koepfe_lesen");
    const neu = await W.rpc(MA, "dokumente_ma_koepfe_seit", [null]);
    expect(neu.fehler, JSON.stringify(neu)).toBeUndefined();
    expect(ohneMarke(neu)).toEqual(alt.j);
    expect(neu.j.liste.map((d) => d.id).sort()).toEqual(["d-a1", "d-a2", "d-u1"]);
    marke = neu.j.marke;
    const still = await W.rpc(MA, "dokumente_ma_koepfe_seit", [marke]);
    expect(still.j).toEqual({ unveraendert: true, version: alt.j.version, am: alt.j.am, marke });
  });

  it("RECHTE : Büro NULL auch mit der Marke der MA ; die andere MA bekommt mit dieser Marke IHRE Antwort, nicht « unverändert »", async () => {
    expect(await W.rpc(BUERO, "dokumente_ma_koepfe_seit", [marke])).toBe(null);
    expect(await W.rpc(BUERO, "dokumente_ma_koepfe_seit", [null])).toBe(null);
    const b = await W.rpc(MA2, "dokumente_ma_koepfe_seit", [marke]);
    expect(b.j.unveraendert).toBeUndefined();
    expect(ohneMarke(b)).toEqual((await W.rpc(MA2, "dokumente_ma_koepfe_lesen")).j);
    expect(b.j.liste.some((d) => d.id === "d-a1" || d.id === "d-u1")).toBe(false);
    expect(b.j.marke).not.toBe(marke);
  });

  it("jede Quelle ändert die Marke, und die Antwort danach = die alte Tür", async () => {
    const pruefe = async (was, erwartetIds) => {
      const r = await W.rpc(MA, "dokumente_ma_koepfe_seit", [marke]);
      expect(r.j.unveraendert, was).toBeUndefined();
      expect(r.j.marke, was).not.toBe(marke);
      expect(ohneMarke(r), was).toEqual((await W.rpc(MA, "dokumente_ma_koepfe_lesen")).j);
      if (erwartetIds) expect(r.j.liste.map((d) => d.id).sort(), was).toEqual(erwartetIds);
      marke = r.j.marke;
      expect((await W.rpc(MA, "dokumente_ma_koepfe_seit", [marke])).j.unveraendert, was).toBe(true);
    };
    // (a) ein Dokument mehr im eigenen Kasten
    await W.setzen("state:dokumente", [...D.dokumente, dok("d-neu", { baustelle: "KW44|0", zeitraum: { tage: [2] } })]);
    await pruefe("dokumente", ["d-a1", "d-a2", "d-neu", "d-u1"]);
    // (b) eine Planwoche ändert sich : Anna steht jetzt auch in KW12, Block 3 (d-x1)
    const w12 = JSON.parse(JSON.stringify(D.wochen["plan:week:KW12"]));
    w12.blocks[3].p[0][0] = ["SAKRA", "Anna Muster", "", "", "m-1"];
    await W.setzen("plan:week:KW12", w12);
    await pruefe("planwoche", ["d-a1", "d-a2", "d-neu", "d-u1", "d-x1"]);
    // (c) eine NEUE Planwoche (ohne Wirkung auf die Ketten — die Marke ändert sich trotzdem : im Zweifel neu lesen)
    await W.setzen("plan:week:KW99", woche(99, "2027-01-04", [["Bert Beispiel", "m-2"]]));
    await pruefe("neue planwoche");
    // (d) Stammdaten : die Fiche m-1 heisst anders → die Namens-Zellen fallen weg, die maId trägt weiter
    await W.setzen("app:stammdaten", { mitarbeiter: D.stamm.mitarbeiter.map((m) => (m.id === "m-1" ? { ...m, name: "Anna Anders" } : m)) });
    await pruefe("stammdaten");
    // (e) das Profil zeigt auf eine andere Fiche → nichts Eigenes mehr ausser dem, was Bert gehört
    await W.q("update public.profiles set mitarbeiter_id = 'x-299', email = 'niemand@f1111.test' where id = $1", [MA]);
    await pruefe("profil");
    await W.q("update public.profiles set mitarbeiter_id = 'm-1', email = 'ma@f1111.test' where id = $1", [MA]);
    await W.setzen("app:stammdaten", D.stamm);
    await W.setzen("plan:week:KW12", D.wochen["plan:week:KW12"]);
    await W.setzen("state:dokumente", D.dokumente);
    await pruefe("zurück", ["d-a1", "d-a2", "d-u1"]);
  });

  it("GEWINN : « unverändert » kostet einen Bruchteil der vollen Lesung und trägt keine Liste", async () => {
    const voll = await W.rpc(MA, "dokumente_ma_koepfe_seit", [null]);
    const still = await W.rpc(MA, "dokumente_ma_koepfe_seit", [voll.j.marke]);
    expect(still.j.unveraendert).toBe(true);
    const tVoll = await fnMedian(MA, "dokumente_ma_koepfe_lesen");
    const tStill = await fnMedian(MA, "dokumente_ma_koepfe_seit", [voll.j.marke]);
    const tLeer = await fnMedian(MA, "dokumente_wahlkoepfe_lesen");   // der leere Gang von heute (NULL)
    console.log(`[lot-f ①] MA e16_01 EIN : voll ${tVoll.toFixed(1)} ms / ${voll.t.length} Octets ; unverändert ${tStill.toFixed(1)} ms / ${still.t.length} Octets ; leerer Gang ${tLeer.toFixed(1)} ms`);
    expect(still.t.length).toBeLessThan(200);
    expect(tStill * 3).toBeLessThan(tVoll);
  });
});

describe("lot-f ① GEWINN bei AUS", () => {
  it("« unverändert » trägt 600 Köpfe weniger und kostet einen Bruchteil", async () => {
    const voll = await W.rpc(BUERO, "dokumente_wahlkoepfe_seit", [null]);
    const still = await W.rpc(BUERO, "dokumente_wahlkoepfe_seit", [voll.j.marke]);
    const tVoll = await fnMedian(BUERO, "dokumente_wahlkoepfe_lesen");
    const tStill = await fnMedian(BUERO, "dokumente_wahlkoepfe_seit", [voll.j.marke]);
    console.log(`[lot-f ①] e16_01 AUS : voll ${tVoll.toFixed(1)} ms / ${voll.t.length} Octets ; unverändert ${tStill.toFixed(1)} ms / ${still.t.length} Octets`);
    expect(still.t.length).toBeLessThan(200);
    expect(voll.t.length).toBeGreaterThan(40_000);
    expect(tStill * 2).toBeLessThan(tVoll);
  });
});
