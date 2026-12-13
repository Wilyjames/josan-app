// ============================================================
//  PORTE-3 · 13.12.2026 — prod 19:05Z (390 px, Lage) : la tuile « Engpass » coupait « Durchgeführt » en
//  « Durchgeführ / t » (`.zp-zahl>b` : 22 px fixes + overflow-wrap:anywhere dans une tuile de 138 px).
//  Mesuré en local (build, PGlite, 31 clés, chefin et master) : 2 lignes avant, 1 ligne après.
//  Ici : la valeur d'une tuile ne se coupe jamais n'importe où, et une tuile étroite la réduit (paliers --fs-*).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const ZP = lies("../../modules/zwillingRegler/premium/stil.js");
const ZLV = lies("../../modules/zwillingRegler/leitstand/Leitstand.jsx");
const regeln = (css, sel) => [...css.matchAll(new RegExp(sel.replace(/[.>]/g, (c) => "\\" + c) + "\\{([^}]*)\\}", "g"))].map((m) => m[1]);

describe("tuiles de chiffres : pas de coupure arbitraire d'un mot", () => {
  it(".zp-zahl est un conteneur ; une tuile étroite (≤ 170 px) réduit sa valeur à un jeton --fs-*", () => {
    expect(regeln(ZP, ".zp-zahl")[0]).toMatch(/container-type:inline-size/);
    const paliers = [...ZP.matchAll(/@container \(max-width:(\d+)px\)\{\.zp-zahlen \.zp-zahl>b,\.zp-band \.zp-zahl>b\{font-size:(var\(--fs-[a-z0-9]+\))\}\}/g)];
    expect(paliers.map((m) => Number(m[1]))).toEqual([170, 120]);
    // après les règles qu'ils doivent battre (zp ≤ 560 et .zp-band), sinon la cascade les ignore
    expect(paliers[0].index).toBeGreaterThan(ZP.indexOf(".zp-band .zp-zahl>b{font-size:var(--fs-3xl)}"));
  });
  it("aucune valeur de tuile n'autorise overflow-wrap:anywhere (zp et zlv)", () => {
    for (const r of [...regeln(ZP, ".zp-zahl>b"), ...regeln(ZLV, ".zlv-kachel>b")]) expect(r).not.toMatch(/overflow-wrap:anywhere|word-break:break-all/);
  });
});
