// K3 · fin-telefon (jetons App.jsx 17403/17493 et styles.js:3604, accordés par la coordination).
// Erlös je Baustelle (Finanzen) : au bureau la liste reste telle quelle (enveloppe sans boîte, display:contents),
// au téléphone elle défile dans une boîte de 62vh au lieu d allonger la page sans fin.
// Monat : sous 420 px les tuiles chiffres restent à deux par rangée (la coque les forçait en une colonne).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REFONTE_CONTROLLING_CSS } from "../styles/refonte/controlling.js";

const racine = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const app = readFileSync(resolve(racine, "src/legacy/App.jsx"), "utf8").split("\n");
const styles = readFileSync(resolve(racine, "src/styles.js"), "utf8").split("\n");

/** Les règles de premier niveau (hors @media) et celles d un @media donné, lues à la main. */
function regeln(css) {
  const out = [];
  let i = 0, media = null, tiefe = 0, start = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === "{") {
      const kopf = css.slice(start, i).trim();
      if (kopf.startsWith("@media")) { media = kopf; tiefe = 1; start = i + 1; }
      else { const sel = kopf; const zu = css.indexOf("}", i); out.push({ media: tiefe ? media : null, sel, body: css.slice(i + 1, zu) }); i = zu; start = i + 1; }
    } else if (ch === "}") { if (tiefe) { tiefe = 0; media = null; } start = i + 1; }
    i++;
  }
  return out;
}

const rs = regeln(REFONTE_CONTROLLING_CSS);

describe("K3 fin-telefon · Finanzen, Erlös je Baustelle", () => {
  // audit 10.11 Écrans m9 (lot « reste ») — verrou réécrit, aussi strict : la liste passe par la recherche (rowsB.filter(bstTrifft)).
  const anf = app.findIndex((l) => l.includes("{rowsB.filter(bstTrifft).map(r=>{const kastenNr="));
  const ende = app.findIndex((l, n) => n > anf && l.includes("{!rowsB.length&&<Empty>"));

  it("① la liste des chantiers est enveloppée par .fin-bst-liste, ouverte avant le map et fermée juste après", () => {
    expect(anf).toBeGreaterThan(0);
    expect(app[anf]).toMatch(/<div className="fin-bst-liste">\{rowsB\.filter\(bstTrifft\)\.map\(r=>\{/);
    expect(app[ende - 1].trim()).toBe("</div>);})}</div>");
  });

  const fuer = (r) => r.sel.split(",").map((s) => s.trim()).includes(".co-finanzen .fin-bst-liste");

  it("② au bureau l enveloppe ne change rien : display:contents, hors de tout @media", () => {
    const r = rs.filter((x) => !x.media && fuer(x));
    expect(r.length).toBe(1);
    expect(r[0].body.replace(/\s/g, "")).toBe("display:contents");
  });

  it("③ au téléphone (≤620 px) la liste défile dans une boîte de 62vh", () => {
    const r = rs.filter((x) => x.media && /max-width:\s*620px/.test(x.media) && fuer(x));
    expect(r.length).toBe(1);
    const b = r[0].body.replace(/\s/g, "");
    expect(b).toContain("display:block");
    expect(b).toContain("max-height:62vh");
    expect(b).toContain("overflow-y:auto");
    expect(b).toContain("overscroll-behavior:auto");
  });
});

describe("K3 fin-telefon · Monat sous 420 px", () => {
  const n = styles.findIndex((l) => l.startsWith("@media(max-width:420px){.kpis"));
  const regel = n >= 0 ? styles[n].slice(0, styles[n].indexOf("}}") + 2) : "";

  it("④ la règle une colonne de la coque exclut les tuiles de Monat (enfant direct de .co-monat), le Datencenter garde son exclusion", () => {
    expect(n).toBeGreaterThan(0);
    const sels = regel.slice(regel.indexOf("{") + 1, regel.lastIndexOf("{")).split(",").map((s) => s.trim());
    expect(sels).toEqual([".kpis:not(.dz-kpis):not(.big)", ":not(.co-monat)>.kpis.big"]);
  });

  it("⑤ même nombre de !important dans la règle (un seul)", () => {
    expect((regel.match(/!important/g) || []).length).toBe(1);
  });

  it("⑥ sous 540 px Monat reste à deux par rangée par la règle existante de la coque", () => {
    const zwei = styles.find((l) => /^\s*\.kpis,\.kpis\.big\{grid-template-columns:1fr 1fr!important\}/.test(l));
    expect(zwei).toBeTruthy();
    const monat = rs.filter((x) => x.media && /max-width:\s*640px/.test(x.media) && x.sel.split(",").map((s) => s.trim()).includes(".co-monat .kpis"));
    expect(monat.length).toBe(1);
    expect(monat[0].body).toContain("repeat(2,minmax(0,1fr))");
  });
});
