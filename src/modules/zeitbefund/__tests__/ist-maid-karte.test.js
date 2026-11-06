// ============================================================
//  ist-maid (06.11.2026) — LE REPLI « CARTE ENTIÈRE » POSE AUSSI LE maId.
//
//  `istKarteMitMaId(neu, alt, wochen)` est ce que le `setIst` legacy
//  (App.jsx, sous jeton) appellera avant d'écrire la carte entière :
//   ① une case NOUVELLE reçoit le maId de sa cellule (gemeldet / abgerechnet) ;
//   ② une case INCHANGÉE (même objet qu'avant) n'est pas touchée ;
//   ③ une case qui porte déjà un maId le garde ;
//   ④ cellule sans maId, semaine non chargée, clé illisible, valeur nulle :
//     rien n'est inventé ;
//   ⑤ rien à poser → la même carte (===) ;
//   ⑥ semaine empaquetée : même résultat.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, packWeek } from "../../../lib/woche.js";
import { istKarteMitMaId, istMitMaId, istSchluesselTeile } from "../istMaId.js";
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

  it("③ un maId déjà posé est gardé", () => {
    const r = istKarteMitMaId({ [k(0)]: { ...h, maId: "autre" } }, {}, [W]);
    expect(r[k(0)].maId).toBe("autre");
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
  it("App.jsx : setIst passe par istKarteMitMaId, zbWochen() lu UNE fois par appel (jamais en boucle), 22520 lignes", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const zeilen = src.split("\n");
    expect(zeilen.length - (src.endsWith("\n") ? 1 : 0), "comme wc -l").toBe(22520);
    expect(zeilen[489]).toMatch(/import \{ istKarteMitMaId \} from "\.\.\/modules\/zeitbefund\/istMaId\.js";$/);
    const z = zeilen[2049];
    expect(z.startsWith("  const setIst=(v,opt)=>{")).toBe(true);
    const kopf = z;   // la ligne 2050 entière (setIstS est à la ligne suivante)
    expect(kopf).toContain('const n=frischerWert(frisch,"ist",typeof v==="function"?(x)=>istKarteMitMaId(v(x),x,zbWochen()):istKarteMitMaId(v,alt,zbWochen()));');
    expect((kopf.match(/zbWochen\(\)/g) || []).length, "une fois par branche").toBe(2);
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
});
