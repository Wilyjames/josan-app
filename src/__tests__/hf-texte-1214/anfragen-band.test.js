// ============================================================
//  HF-TEXTE (14.12.2026) — Dispoteam › Anfragen à 390, clé hotfix:texte_1214 (retour DOK, captures AUTO-KOMM).
//  L'étiquette de bande (« Dringend », « Diese Woche », en capitales) se coupait en « DRIN-/GEND » : le <b> rétrécissait devant
//  le sous-titre et héritait hyphens:auto ; la bande partait à 12 de l'écran quand les lignes commencent à 20.
//  Sous la clé (html[data-hf-texte-1214], posé par hfTexte1214.js) : l'étiquette ne se coupe pas, tient sur une ligne,
//  la bande s'aligne sur --km-rand, le sous-titre passe dessous s'il le faut.
//  AUS : la feuille de l'écran (kommRahmen.css) et AnfragenTeam.jsx sont ceux d'hier ; chaque règle neuve est sous la clé.
//  Mesure navigateur (harnais 390, clair et sombre) : AUS « Dringend » = 2 lignes, AN = 1 ligne, texte à 20 du bord de la bande.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const HF = lies("src/modules/gemeinsam/hfTexte1214.css").replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = [...HF.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({ sel: m[1].trim(), decl: m[2].replace(/\s+/g, " ").trim() }));
const band = regeln.filter((r) => r.sel.includes(".km-anf-band"));
const fuer = (teil) => band.filter((r) => r.sel.split(",").some((s) => s.trim().endsWith(teil)));

describe("Anfragen · l'étiquette de bande tient sur une ligne (hotfix:texte_1214)", () => {
  it("l'étiquette <b> : ni césure, ni retour à la ligne, ne rétrécit pas", () => {
    const d = fuer(".km-anf-band > b").map((r) => r.decl).join(";");
    expect(d).toMatch(/white-space:\s*nowrap/);
    expect(d).toMatch(/hyphens:\s*none/);
    expect(d).toMatch(/flex:\s*none/);
  });
  it("la bande tient dans le retrait des lignes (--km-rand) et laisse passer le sous-titre dessous", () => {
    const d = fuer(".km-anf-band").map((r) => r.decl).join(";");
    expect(d).toMatch(/padding-inline:\s*var\(--km-rand/);
    expect(d).toMatch(/flex-wrap:\s*wrap/);
    expect(fuer(".km-anf-band > span").map((r) => r.decl).join(";")).toMatch(/min-width:\s*0/);
  });
  it("AUS : chaque règle neuve est sous html[data-hf-texte-1214] ; ni px (sauf 1px) ni #000", () => {
    expect(band.length).toBeGreaterThan(0);
    for (const r of band) {
      for (const s of r.sel.split(",")) expect(s.trim(), r.sel).toMatch(/^html\[data-hf-texte-1214\] /);
      expect(r.decl.replace(/\b1px\b/g, ""), r.sel).not.toMatch(/\dpx/);
      expect(r.decl, r.sel).not.toMatch(/#000\b/);
    }
  });
  it("AUS : la feuille de l'écran garde ses règles de bande d'hier, mot pour mot", () => {
    const K = lies("src/modules/dispoteam/komm/kommRahmen.css");
    expect(K).toContain("#komm-maquette.teamapp .km-anf-band{display:flex;align-items:baseline;gap:var(--sp-2);padding:var(--sp-3) var(--sp-3) var(--sp-1);font-size:var(--fs-sm,.82rem)}");
    expect(K).toContain("#komm-maquette.teamapp .km-anf-band b{font-weight:750;letter-spacing:.04em;text-transform:uppercase;font-size:var(--fs-xs,.72rem)}");
    expect(lies("src/modules/dispoteam/komm/AnfragenTeam.jsx")).toContain('<div className={"km-anf-band " + g.id} data-anker={"team.anfragen.band." + g.id}><b>{tt(g.titel)}</b><small>{g.zeilen.length}</small><span>');
  });
});
