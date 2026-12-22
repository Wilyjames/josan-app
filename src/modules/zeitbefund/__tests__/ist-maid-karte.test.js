// ============================================================
//  ist-maid (06.11.2026) — LE REPLI « CARTE ENTIÈRE » POSE AUSSI LE maId.
//
//  `istKarteMitMaId(neu, alt, wochen)` est ce que le `setIst` legacy
//  (App.jsx, sous jeton) appellera avant d'écrire la carte entière :
//   ① une case NOUVELLE reçoit le maId de sa cellule (gemeldet / abgerechnet) ;
//   ② une case INCHANGÉE (même objet qu'avant) n'est pas touchée ;
//   ③ la cellule gagne sur un maId posé par l'appelant ;
//   ④ cellule sans maId, semaine non chargée, clé illisible, valeur nulle :
//     rien n'est inventé ;
//   ⑤ rien à poser → la même carte (===) ;
//   ⑥ semaine empaquetée : même résultat.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, packWeek } from "../../../lib/woche.js";
import { istKarteMitMaId, istMitMaId, istSchluesselTeile, istSetzerWert } from "../istMaId.js";
import { saatIst, saatBlock } from "../../einsatzsteuerung/saat.js";

const TAG = "02.11-08.11.26";
function woche() {
  const b = emptyBlock();
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
  const z = (x) => Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", ...x }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: z({ gemeldet: "Anna", maId: "id-a" }) },
    { perDay: z({ gemeldet: "Bert", maId: "id-b", abgerechnet: "Carl", abMaId: "id-c" }) },
    { perDay: z({ gemeldet: "Dora" }) }];
  return { tag: TAG, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
const W = woche();
const k = (pi) => `${TAG}_0_0_${pi}`;
const h = { von: "07:00", bis: "15:00" };

describe("ist-maid — istKarteMitMaId", () => {
  it("① une case nouvelle reçoit le maId de sa cellule", () => {
    const r = istKarteMitMaId({ [k(0)]: { ...h }, [k(1)]: { ...h } }, {}, [W]);
    expect(r[k(0)]).toEqual({ ...h, maId: "id-a" });
    expect(r[k(1)]).toEqual({ ...h, maId: "id-c" });
  });

  it("② une case inchangée n'est pas touchée", () => {
    const alt = { [k(0)]: { ...h } };
    const neu = { ...alt, [k(1)]: { ...h } };
    const r = istKarteMitMaId(neu, alt, [W]);
    expect(r[k(0)]).toBe(alt[k(0)]);
    expect(r[k(1)].maId).toBe("id-c");
  });

  it("③ un maId posé par l'appelant cède à celui de la cellule (relecture : la cellule gagne)", () => {
    const r = istKarteMitMaId({ [k(0)]: { ...h, maId: "autre" } }, {}, [W]);
    expect(r[k(0)].maId).toBe("id-a");
    const same = { [k(0)]: { ...h, maId: "id-a" } };
    expect(istKarteMitMaId(same, {}, [W]), "déjà juste : la même carte").toBe(same);
  });

  it("④ rien n'est inventé", () => {
    const neu = { [k(2)]: { ...h }, ["01.01-07.01.26_0_0_0"]: { ...h }, ["kaputt"]: { ...h }, [k(0)]: null };
    const r = istKarteMitMaId(neu, {}, [W]);
    expect(r).toBe(neu);
    expect(istKarteMitMaId(neu, {}, null)).toBe(neu);
  });

  it("⑤ rien à poser → la même carte", () => {
    const neu = { [k(0)]: { ...h, maId: "id-a" } };
    expect(istKarteMitMaId(neu, {}, [W])).toBe(neu);
  });

  it("⑥ semaine empaquetée : même résultat", () => {
    const r = istKarteMitMaId({ [k(0)]: { ...h }, [k(1)]: { ...h } }, {}, [packWeek(W)]);
    expect(r[k(0)].maId).toBe("id-a");
    expect(r[k(1)].maId).toBe("id-c");
  });

  it("istMitMaId et istSchluesselTeile", () => {
    expect(istMitMaId(null, "x")).toBe(null);
    const w = { ...h };
    expect(istMitMaId(w, "")).toBe(w);
    expect(istMitMaId(w, " id ")).toEqual({ ...h, maId: "id" });
    expect(istSchluesselTeile(`${TAG}_1_2_3`)).toEqual({ weekTag: TAG, bi: 1, d: 2, pi: 3 });
    expect(istSchluesselTeile("_1_2_3")).toBe(null);
  });
  it("la graine de démo (saatIst) porte le maId de chaque cellule", () => {
    const I = saatIst(TAG, 0);
    const bloc = saatBlock();
    expect(Object.keys(I).length).toBeGreaterThan(0);
    for (const [k, v] of Object.entries(I)) {
      const o = istSchluesselTeile(k);
      expect(v.maId, k).toBe(bloc.pers[o.pi].perDay[o.d].maId);
      expect(v.maId, k).toBeTruthy();
    }
  });
  //  Jeton App.jsx (coordination, 06.11) : :490 et :2050, remplacements purs, 22520 lignes.
  it("App.jsx : setIst passe par istSetzerWert, zbWochen lu à la demande (jamais en boucle), 22520 lignes", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const zeilen = src.split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(zeilen.join("\n")).toMatch(/import \{ istSetzerWert \} from "\.\.\/modules\/zeitbefund\/istMaId\.js";$/m);   // 22.12 (point 4) : la ligne, où qu'elle soit
    const z = zeilen[2049];
    expect(z.startsWith("  const setIst=(v,opt)=>{")).toBe(true);
    const kopf = z;   // la ligne 2050 entière (setIstS est à la ligne suivante)
    //  Relecture (M2) : zbWochen passé SANS l'appeler — istSetzerWert le lit à la demande, et jamais avec durchTor:false.
    expect(kopf).toContain('const n=frischerWert(frisch,"ist",istSetzerWert(v,alt,zbWochen,opt));');
    expect((kopf.match(/zbWochen\(\)/g) || []).length, "jamais appelé sur cette ligne").toBe(0);
    expect(kopf, "aucune boucle autour").not.toMatch(/\b(for|while)\b|\.(map|forEach|reduce)\(/);
  });

  it("coût : une carte pleine (3000 cases, 40 semaines) — les semaines sont parcourues UNE fois, le tout en < 250 ms", () => {
    const wochen = [], neu = {};
    for (let w = 0; w < 40; w++) {
      const t = `${String(w + 1).padStart(2, "0")}.01-07.01.${String(20 + (w % 7)).padStart(2, "0")}-${w}`;
      wochen.push({ ...W, tag: t });
      for (let c = 0; c < 75; c++) neu[`${t}_0_0_${c % 3}x${c}`] = { ...h };
      for (let pi = 0; pi < 3; pi++) neu[`${t}_0_0_${pi}`] = { ...h };
    }
    let durchlaeufe = 0;
    const gezaehlt = new Proxy(wochen, { get(o, k) { if (k === Symbol.iterator) durchlaeufe += 1; return Reflect.get(o, k); } });
    const t0 = performance.now();
    const r = istKarteMitMaId(neu, {}, gezaehlt);
    const dauer = performance.now() - t0;
    expect(durchlaeufe, "les semaines, une seule fois").toBe(1);
    expect(dauer).toBeLessThan(250);
    expect(Object.values(r).filter((v) => v.maId).length).toBe(40 * 2);
  });
  //  Relecture ist-maid (MAJEUR 1) : la cellule gagne.
  it("⑦ M1 · une case changée qui traîne le maId d'avant (spread de r) reçoit celui de la cellule", () => {
    const alt = { [k(1)]: { ...h, maId: "id-a" } };
    const neu = { [k(1)]: { ...alt[k(1)], st: "ok" } };
    expect(istKarteMitMaId(neu, alt, [W])[k(1)].maId).toBe("id-c");
  });
  it("⑧ M1 · cellule sans maId : le maId traîné depuis la case d'avant est retiré ; un maId neuf (autre) est gardé", () => {
    const alt = { [k(2)]: { ...h, maId: "id-x" } };
    const traine = istKarteMitMaId({ [k(2)]: { ...alt[k(2)], st: "ok" } }, alt, [W]);
    expect(Object.prototype.hasOwnProperty.call(traine[k(2)], "maId")).toBe(false);
    const neuId = istKarteMitMaId({ [k(2)]: { ...h, st: "ok", maId: "id-neu" } }, alt, [W]);
    expect(neuId[k(2)].maId).toBe("id-neu");
  });
  it("⑨ M1 · semaine non chargée : la case garde son maId", () => {
    const alt = { [k(0)]: { ...h, maId: "id-a" } };
    const neu = { [k(0)]: { ...alt[k(0)], st: "ok" } };
    expect(istKarteMitMaId(neu, alt, [])).toBe(neu);
  });
  //  Relecture ist-maid (MAJEUR 2) : useDemo / restauration (durchTor:false) — aucune enveloppe, zbWochen jamais lu.
  it("M2 · istSetzerWert(durchTor:false) rend la carte TELLE QUELLE et ne lit jamais les semaines", () => {
    let lu = 0;
    const zb = () => { lu += 1; return [W]; };
    const demo = { [k(0)]: { ...h }, [k(1)]: { ...h, maId: "demo-id" } };
    expect(istSetzerWert(demo, {}, zb, { durchTor: false })).toBe(demo);
    const fn = (p) => ({ ...p, [k(0)]: { ...h } });
    expect(istSetzerWert(fn, {}, zb, { durchTor: false })).toBe(fn);
    expect(lu).toBe(0);
  });
  it("M2 · sinon : enveloppe ; les semaines lues UNE fois, et seulement si une case change", () => {
    let lu = 0;
    const zb = () => { lu += 1; return [W]; };
    const alt = { [k(0)]: { ...h } };
    expect(istSetzerWert(alt, alt, zb, undefined)).toBe(alt);
    expect(istSetzerWert({ ...alt }, alt, zb, {})).toEqual(alt);
    expect(lu, "rien de changé : pas de lecture").toBe(0);
    const r = istSetzerWert({ [k(0)]: { ...h, st: "ok" }, [k(1)]: { ...h } }, alt, zb, { grund: "x" });
    expect(r[k(0)].maId).toBe("id-a");
    expect(r[k(1)].maId).toBe("id-c");
    expect(lu).toBe(1);
    const f = istSetzerWert((p) => ({ ...p, [k(1)]: { ...h, st: "ok" } }), alt, zb, undefined);
    expect(typeof f).toBe("function");
    expect(f(alt)[k(1)].maId).toBe("id-c");
    expect(lu).toBe(2);
  });
  it("M2 · le cas réel de useDemo : nouvelles semaines posées, zbWochen voit encore les ANCIENNES — la carte de démo n'hérite d'aucun maId", () => {
    //  Les anciennes semaines : même étiquette, d'autres personnes dans les mêmes cellules.
    const ancienne = woche();
    ancienne.blocks[0].pers[0].perDay[0] = { ...ancienne.blocks[0].pers[0].perDay[0], gemeldet: "Alt Person", maId: "alt-1" };
    ancienne.blocks[0].pers[1].perDay[0] = { ...ancienne.blocks[0].pers[1].perDay[0], abgerechnet: "", gemeldet: "Alt Zwei", maId: "alt-2" };
    let lu = 0;
    const zbWochenAlt = () => { lu += 1; return [ancienne]; };   // la closure de useDemo : setData pas encore vu
    const demoIst = { [k(0)]: { ...h, st: "ok" }, [k(1)]: { ...h } };
    const altIst = { [k(0)]: { ...h, maId: "alt-1" } };
    //  Le geste de useDemo : setIst(S.ist, { durchTor: false }).
    const n = istSetzerWert(demoIst, altIst, zbWochenAlt, { durchTor: false });
    expect(n).toBe(demoIst);
    expect(Object.values(n).some((v) => v && v.maId), "aucun maId tiré des anciennes semaines").toBe(false);
    expect(lu).toBe(0);
    //  Témoin : sans le garde, les anciennes semaines estampilleraient la démo (le défaut M2).
    const ohneGarde = istSetzerWert(demoIst, altIst, zbWochenAlt, {});
    expect(ohneGarde[k(0)].maId).toBe("alt-1");
    expect(ohneGarde[k(1)].maId).toBe("alt-2");
  });
});
