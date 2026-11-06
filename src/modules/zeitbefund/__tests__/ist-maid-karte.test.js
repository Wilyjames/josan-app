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
import { emptyBlock, packWeek } from "../../../lib/woche.js";
import { istKarteMitMaId, istMitMaId, istSchluesselTeile } from "../istMaId.js";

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
});
