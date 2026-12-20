// ============================================================
//  PERF 03.11 · UNE FRAPPE NE COPIE PAS TOUTE LA SEMAINE.
//
//  `updateWeek` passe par `wocheAendern` : seul le chemin écrit est neuf,
//  le reste est PARTAGÉ avec l'état d'avant — et l'état d'avant n'est
//  jamais écrit. Le résultat est le même que l'ancienne copie complète.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wocheAendern, istEntwurf } from "../../lib/wocheEntwurf.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const woche = () => ({
  tag: "2026-W45", monday: "02.11.2026",
  blocks: [0, 1, 2].map((bi) => ({
    titles: ["B" + bi, "", "", "", "", "", ""], addr: "Str " + bi,
    days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: "06:00-14:00", status: "", ln: d % 2 ? "X" : "" })),
    pers: [{ perDay: Array.from({ length: 7 }, () => ({ gemeldet: "Anna", funktion: "300 SAS" })) }],
    mat: [{ name: "Bake", menge: "4", tag: 0 }, { name: "ATWS", menge: "1", boxen: "2", tag: 1 }],
  })),
});

const tiefFrei = (v, seen = new Set()) => {
  if (!v || typeof v !== "object" || seen.has(v)) return true;
  if (istEntwurf(v)) return false;
  seen.add(v);
  return Object.values(v).every((x) => tiefFrei(x, seen));
};

/** L'ancienne voie, pour comparer : copie complète puis mutation. */
const alt = (w, mut) => { const k = JSON.parse(JSON.stringify(w)); mut(k); return k; };

describe("PERF 03.11 · wocheAendern — copie structurelle ciblée", () => {
  it("une frappe dans un champ Material ne copie que son bloc, sa liste et sa ligne", () => {
    const w0 = woche();
    const vorher = JSON.stringify(w0);
    const w1 = wocheAendern(w0, (w) => { w.blocks[1].mat[0].name = "Bakx"; });
    expect(w1).not.toBe(w0);
    expect(w1.blocks).not.toBe(w0.blocks);
    expect(w1.blocks[0]).toBe(w0.blocks[0]);           // bloc voisin : partagé
    expect(w1.blocks[2]).toBe(w0.blocks[2]);
    expect(w1.blocks[1]).not.toBe(w0.blocks[1]);
    expect(w1.blocks[1].days).toBe(w0.blocks[1].days); // le reste du bloc : partagé
    expect(w1.blocks[1].pers).toBe(w0.blocks[1].pers);
    expect(w1.blocks[1].mat[1]).toBe(w0.blocks[1].mat[1]);
    expect(w1.blocks[1].mat[0].name).toBe("Bakx");
    expect(JSON.stringify(w0)).toBe(vorher);           // l'état d'avant n'est jamais écrit
    expect(tiefFrei(w1)).toBe(true);                   // aucun brouillon ne reste dans l'état
  });

  it("rien d'écrit : la même semaine revient", () => {
    const w0 = woche();
    expect(wocheAendern(w0, (w) => { void w.blocks[0].mat.length; })).toBe(w0);
  });

  it("le geste rend le même résultat que l'ancienne copie complète", () => {
    const gestes = [
      (w) => { w.blocks[0].days[3].ln = "X"; },
      (w) => { w.blocks.push(w.blocks[0]); },
      (w) => { w.blocks[2].mat.splice(0, 1); },
      (w) => { w.blocks = w.blocks.filter((_, i) => i !== 1); },
      (w) => { const m = w.blocks[1].mat[1]; w.blocks[1].mat[1] = { ...m, name: "Erdung", boxen: "" }; },
      (w) => { w.blocks[0].mat.sort((a, b) => b.tag - a.tag); },
      (w) => { Object.assign(w, { addr: "neu", blocks: JSON.parse(JSON.stringify(w.blocks)) }); },
      (w) => { delete w.blocks[0].addr; w.blocks[0].pers[0].perDay[2].gemeldet = "Bert"; },
      (w) => { const a = w.blocks[0]; w.blocks[0] = w.blocks[2]; w.blocks[2] = a; a.addr = "getauscht"; },
      (w) => { w.blocks[1].mat.push({ name: "Neu", tag: 3 }); w.blocks[1].mat.length = 2; },
      (w) => w.blocks[0].rechnr = "RE-1",
    ];
    for (const g of gestes) {
      const w0 = woche();
      const vorher = JSON.stringify(w0);
      const neu = wocheAendern(w0, g);
      expect(JSON.parse(JSON.stringify(neu))).toEqual(alt(woche(), g));
      expect(JSON.stringify(w0)).toBe(vorher);
      expect(tiefFrei(neu)).toBe(true);
    }
  });

  it("le brouillon se lit comme la semaine (Array.isArray, clés, JSON, in)", () => {
    wocheAendern(woche(), (w) => {
      expect(Array.isArray(w.blocks)).toBe(true);
      expect(Array.isArray(w.blocks[0].mat)).toBe(true);
      expect(Object.keys(w.blocks[0])).toEqual(["titles", "addr", "days", "pers", "mat"]);
      expect("addr" in w.blocks[0]).toBe(true);
      expect(JSON.parse(JSON.stringify(w.blocks[0].mat[0]))).toEqual({ name: "Bake", menge: "4", tag: 0 });
      expect([...w.blocks].length).toBe(3);
      expect(w.blocks[0]).toBe(w.blocks[0]);
    });
  });

  it("updateWeek passe par wocheAendern — plus de JSON.parse(JSON.stringify(semaine))", () => {
    const i = APP.indexOf("  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    const corps = APP.slice(i, i + 500);
    expect(corps).toContain("const w=wocheAendern(weeks[ix],mut);{const ks=kontingentWocheSperre({alt:weeks[ix],neu:w,sd:d.stammdaten,tt});if(ks){toast(ks,\"err\");return d;}}weeks[ix]=w;saveWeekDebounced(w);");   // n°1051 (23.11) : 98d4283796 juge la Sperre entre wocheAendern et l'écriture ; c'est toujours w (wocheAendern) qui est posé et sauvé
    expect(corps).not.toContain("JSON.parse(JSON.stringify(weeks[ix]))");
    expect(APP).toContain('import { wocheAendern } from "../lib/wocheEntwurf.js";');
  });

  it("les quatre champs Material attendent la fin de la saisie (GeduldigesFeld)", () => {
    for (const f of ["name", "menge", "boxen", "standort"])
      expect(APP).toContain(`onCommit={v=>setPlanMaterial(bi,mi,"${f}",v)}`);
    expect(APP).not.toMatch(/<StabilesFeld[^>]*setPlanMaterial/);
    expect(APP).toContain("listId={`material-stammdaten-${bi}`}");
  });
});
