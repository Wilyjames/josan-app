// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-css 9nzm ①, JETON CSS A 12:58Z : coque src/styles/ma-app.js L141-144, sur place, sans
//  ligne ajoutée ; MaHeute.jsx intouché) — Heute, « Diese Woche » : la cellule entière est la cible (≥ --mx-ziel).
//   · gap 0 ; la pastille garde sa taille (bord transparent : un demi-écart, ou au téléphone de quoi garder la
//     pastille d'avant, (100vw − 2·--sp-7)/7) ; là où 7 cellules tiennent, dessin et positions identiques ;
//   · ≤ 359 px, la rangée prend 7 × --mx-ziel en débordant de la marge de la carte ; aucun défilement de page ;
//   · jetons seuls (--sp, --mx-ziel) dans ce qui a changé.
//  Sonde ma-heute-woche-tage.mjs (320/360/390/430) : avant 21 rouges, après 0 ; mutant gap:6px rouge.
//  Mutants de source : écart remis, cellule sans --mx-ziel, bord ôté.
//  J1 (A 13:58Z) : ce qui est PEINT. Le raccourci `background:` venu après `background-clip` remettait le clip à
//  border-box : pastilles collées, Mo/So sur le bord de la carte à 320. Le jour (et .today) prend background-color, le
//  clip vient après ; le rayon est elliptique (13 + bord / 13) pour garder la pastille arrondie comme avant ; sous
//  ~330 px la pastille se réduit (écran − 2·--sp-4 − 6·--mx-ziel) pour rester dans la carte. Sonde : clip padding-box,
//  écart peint > 0, pastille dans la carte ; mutants : raccourci remis, la coque 5225 → rouges.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const L = SRC.split("\n");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const WEEK = ".maapp .mx-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;";
const regel = (z141, z142) => z141.startsWith(WEEK) && /--mxw-e:max\(var\(--mxw-h\), calc\(\(7 \* var\(--mx-ziel\) \+ 2 \* var\(--mxw-r\) - 100%\) \/ 2\)\)/.test(z141)
  && /margin-inline:min\(/.test(z141)
  && z142.startsWith(".maapp .mx-day{--mxd-b:max(var(--mxw-h), calc((var(--mx-ziel) - min((100vw - 2 * var(--sp-7)) / 7, 100vw - 2 * var(--sp-4) - 6 * var(--mx-ziel))) / 2));min-width:var(--mx-ziel);min-height:var(--mx-ziel);border:solid transparent;border-width:0 var(--mxd-b);")
  && z142.includes("border-radius:calc(var(--r-knopf) + var(--mxd-b)) / var(--r-knopf);background-color:var(--grund);background-clip:padding-box;")   // 2c (C, rejet de f513) : le rayon 13 = le jeton --r-knopf
  && !/border-radius:[^;]*\d+px/.test(z142)
  && !/background:/.test(z142);
/** .today : la couleur seule, jamais le raccourci qui remet le clip. */
const heute = (z) => z === ".maapp .mx-day.today{background-color:var(--mx-nacht);color:var(--nacht-dunst)}";

describe("MA-DESIGN-2b · Heute, jours de la semaine : cellule entière ≥ 44 (9nzm ①)", () => {
  it("les 4 lignes du jeton, sur place, en jetons", () => {
    expect(regel(L[140], L[141])).toBe(true);
    // mutant (2c) : le 13px brut remis à la place du jeton → rouge
    expect(regel(L[140], L[141].replace("calc(var(--r-knopf) + var(--mxd-b)) / var(--r-knopf)", "calc(13px + var(--mxd-b)) / 13px"))).toBe(false);
    expect(heute(L[145])).toBe(true);
    expect(L[142]).toMatch(/^\.maapp \.mx-day b\{/); expect(L[143]).toMatch(/^\.maapp \.mx-day i\{/);
    // ce qui a été ajouté ne porte aucune taille brute (le reste de la ligne est celui de la coque)
    const neu = L[140].replace(/\} \/\*[\s\S]*$/, "") + L[141].slice(0, L[141].indexOf("display:flex")).replace(/^\.maapp \.mx-day\{/, "");
    expect(neu).not.toMatch(/\d+px/);
  });
  it("sonde : avant 21 rouges, après 0 à 320/360/390/430, pastilles d'avant ; mutant gap:6px rouge", () => {
    const v = json("ma-heute-woche-tage-vorher.json"); const n = json("ma-heute-woche-tage.json"); const m = json("ma-heute-woche-tage-mutant.json");
    expect(v.rot).toBe(21);
    expect(n.rot).toBe(0); expect(Object.keys(n.tailles)).toEqual(["320x568", "360x740", "390x844", "430x932"]);
    for (const [k, t] of Object.entries(n.tailles)) {
      expect(Math.min(...t.zellen), k).toBeGreaterThanOrEqual(43.5);
      // la pastille ne change pas — sauf sous ~330 px, réduite pour rester dans la carte (écran − 32 − 6 × 44)
      const w = +k.split("x")[0];
      expect(Math.abs(t.pillen[0] - Math.min(v.tailles[k].pillen[0], w - 32 - 6 * 44)), k).toBeLessThan(0.6);
      expect(Math.min(...t.luecken), k).toBeGreaterThan(0);                              // J1 : écart PEINT entre voisines
    }
    expect(m.mutant).toBe(true); expect(m.rot).toBeGreaterThan(0);
  });
  it("J1 : ce qui est peint — clip padding-box, écart > 0, dans la carte ; raccourci remis et coque 5225 → rouges", () => {
    const n = json("ma-heute-woche-tage.json");
    for (const t of Object.values(n.tailles)) expect(t.R.filter((r) => ["clip", "kleben", "ueber-karte"].includes(r.art))).toEqual([]);
    for (const f of ["ma-heute-woche-tage-kurz-mutant.json", "ma-heute-woche-tage-5225.json"]) {
      const m = json(f); expect(m.mutant, f).toBe(true);
      for (const [k, t] of Object.entries(m.tailles)) {
        expect(t.R.some((r) => r.art === "clip"), `${f} ${k}`).toBe(true);
        expect(Math.max(...t.luecken), `${f} ${k}`).toBeLessThanOrEqual(0);
      }
    }
    expect(heute(".maapp .mx-day.today{background:var(--mx-nacht);color:var(--nacht-dunst)}")).toBe(false);
  });
  it("mutants de source → rouge", () => {
    expect(regel(L[140].replace("gap:0;", "gap:6px;"), L[141])).toBe(false);
    expect(regel(L[140], L[141].replace("min-width:var(--mx-ziel);", ""))).toBe(false);
    expect(regel(L[140], L[141].replace("border:solid transparent;", ""))).toBe(false);
    expect(regel(L[140], L[141].replace("background-color:var(--grund);background-clip:padding-box;", "background-clip:padding-box;background:var(--grund);"))).toBe(false);
  });
});
