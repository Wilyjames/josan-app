// rechteKatalogEinmal (wagon b, PR-gf-l-04 ; porteur du fichier : A.chef-lib, bus …d7gm) — banc exigé :
//  a) deux select sur rechte_katalog = UN appel réel, mêmes données pour les deux ;
//  b) une autre table passe au client d'origine ;
//  c) rpc passe : rechteSetzen et c15ScharfeTuerenLesen marchent à travers l'enveloppe ;
//  d) un premier select en { error } n'est pas gardé : le second relit et obtient les données.
import { describe, it, expect, vi } from "vitest";
import { rechteKatalogEinmal } from "../rechteKatalogEinmal.js";
import { rechteSetzen } from "../rechte.js";
import { c15ScharfeTuerenLesen } from "../rechteKatalog.js";

function faux({ katalog = [{ recht: "x" }], fehler = 0 } = {}) {
  const ruf = { from: [], select: 0, rpc: [] };
  let rest = fehler;
  const sb = {
    auth: { getSession: async () => ({ data: { session: null } }) },
    from(t) {
      ruf.from.push(t);
      return { select: async () => { ruf.select += 1; if (rest > 0) { rest -= 1; return { data: null, error: { message: "offline" } }; } return { data: t === "rechte_katalog" ? katalog : [{ t }], error: null }; } };
    },
    async rpc(name, args) { ruf.rpc.push([name, args]); return { data: name === "c15_tuer_zu" ? true : null, error: null }; },
  };
  return { sb, ruf };
}

describe("rechteKatalogEinmal", () => {
  it("a) deux select sur rechte_katalog → un seul appel réel, mêmes données", async () => {
    const { sb, ruf } = faux();
    const e = rechteKatalogEinmal(sb);
    const [r1, r2] = await Promise.all([e.from("rechte_katalog").select("recht"), e.from("rechte_katalog").select("recht, art")]);
    expect(ruf.select).toBe(1);
    expect(r1).toBe(r2);
    expect(r1.data).toEqual([{ recht: "x" }]);
  });
  it("b) une autre table passe au client d'origine", async () => {
    const { sb, ruf } = faux();
    const r = await rechteKatalogEinmal(sb).from("profiles").select("*");
    expect(ruf.from).toEqual(["profiles"]);
    expect(r.data).toEqual([{ t: "profiles" }]);
  });
  it("c) rpc passe : rechteSetzen et c15ScharfeTuerenLesen", async () => {
    const { sb, ruf } = faux();
    const e = rechteKatalogEinmal(sb);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(rechteSetzen(e, [{ drole: "lohn", recht: "lohn.read", an: true }])).resolves.toBe(true);
    warn.mockRestore();
    expect(ruf.rpc.some(([n]) => n === "rechte_setzen")).toBe(true);
    const tueren = await c15ScharfeTuerenLesen(e);
    expect(tueren.length).toBeGreaterThan(0);
  });
  it("d) un échec n'est pas gardé : le second select relit", async () => {
    const { sb, ruf } = faux({ fehler: 1 });
    const e = rechteKatalogEinmal(sb);
    const r1 = await e.from("rechte_katalog").select("recht");
    expect(r1.error).toBeTruthy();
    const r2 = await e.from("rechte_katalog").select("recht");
    expect(r2.data).toEqual([{ recht: "x" }]);
    expect(ruf.select).toBe(2);
  });
});
