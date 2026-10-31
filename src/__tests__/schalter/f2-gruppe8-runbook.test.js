// ============================================================
//  K3-SPIEGEL-F2 (30.10.2026, #20 6523956998 §3) — DAS RUNBOOK F2 GRUPPE 8
//  (docs/schalter/f2-gruppe8-lohn-buero.md) PASST ZU DEN SKRIPTEN.
//   ① die zehn Domänen = f2-pruefen `lohn_buero` = Spiegel- und Lese-Register ;
//   ② jedes Werkzeug kennt jede Domäne (kv-spiegel, lese-schalter, retest-e) ;
//   ③ jeder Schreibbefehl im Runbook trägt --ref in vollen Buchstaben und --ja,
//     und die Prod-Wachen (Exit 2) stehen drin ;
//   ④ die Falle `lohn` : der Schalter ist `kvs:lohn`, nie `read_from.lohn`.
//  Nur lesend, kein Netz.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { F2_GRUPPEN } from "../../../scripts/schalter/f2-pruefen.mjs";
import { DOMAENEN, sqlFuer } from "../../../scripts/w2-kv/kv-spiegel.mjs";
import { domPruefen } from "../../../scripts/w4/lese-schalter.mjs";
import { KV_LESE_QUELLEN, leseOffen, LESE_PRAEFIX } from "../../data/kvLeseQuellen.js";

const RB = readFileSync(new URL("../../../docs/schalter/f2-gruppe8-lohn-buero.md", import.meta.url), "utf8");
const tabelle = [...RB.matchAll(/^\| (\d+) \| `([a-z_]+)` \| `(state:[a-z_]+)` \|$/gm)].map((m) => ({ nr: +m[1], d: m[2], schluessel: m[3] }));

describe("F2 Gruppe 8 · Runbook = Skripte", () => {
  it("① zehn Domänen, dieselben wie f2-pruefen lohn_buero und die Register", () => {
    const g = F2_GRUPPEN.find((x) => x.gruppe === "lohn_buero");
    expect(tabelle.map((z) => z.nr)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(tabelle.map((z) => z.d).sort()).toEqual([...g.domaenen].sort());
    for (const { d, schluessel } of tabelle) {
      expect(KV_LESE_QUELLEN[d], d).toMatchObject({ schluessel, zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null });
      expect(DOMAENEN, d).toContain(KV_LESE_QUELLEN[d].spiegel || d);
    }
  });

  it("② jedes Werkzeug nimmt jede Domäne an", () => {
    for (const { d } of tabelle) {
      for (const g of ["paritaet", "vorschau", "kv4", "anwenden"]) expect(() => sqlFuer(g, d), `${g} ${d}`).not.toThrow();
      expect(sqlFuer("schalter", d, "an")).toContain(`'{"${d}":"an"}'`);
      expect(domPruefen(d)).toBe(d);
      expect(leseOffen(d), d).toBe(true);
    }
  });

  it("③ Schreibbefehle mit --ref in vollen Buchstaben und --ja ; Prod-Wachen genannt", () => {
    const befehle = [...RB.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("node scripts/")), ...[...RB.matchAll(/`(node scripts\/[^`]+)`/g)].map((m) => m[1])];
    const schreib = befehle.filter((l) => /kv-spiegel\.mjs (schalter|anwenden|kv4)|lese-schalter\.mjs (form|quittieren|schalten)/.test(l));
    expect(schreib.length).toBeGreaterThanOrEqual(7);
    for (const l of schreib) {
      expect(l, l).toMatch(/--ja\b/);
      expect(l, l).toMatch(/--ref (sbiwnyrmfroabvnbjslj|uvtruhrykxkvjutbzkup|<S\|P>)(?=\s|$)/);
      expect(l, l).not.toMatch(/--staging/);
    }
    expect(RB).toContain("--nur-lesen-prod --gruppe lohn_buero");
    expect(RB).toMatch(/retest-e\.mjs[^\n]*\n?[^\n]*Exit 2 auf Prod|nur Staging erlaubt \(Exit 2 auf Prod\)/);
    expect(RB).toContain("`kv-spiegel.mjs` von\n`ad11ace5f` kennt keine der zehn Domänen");
  });

  it("④ die Falle lohn : kvs:lohn, nie read_from.lohn", () => {
    expect(LESE_PRAEFIX).toBe("kvs:");
    expect(RB).toContain('`read_from["kvs:lohn"]`');
    expect(RB).toMatch(/\*\*Nicht\*\* `read_from\.lohn`/);
    expect(RB).not.toMatch(/node scripts\/[^\n]*read_from\.lohn/);
  });
});
