// ma-v22-k4 k4-2 · Plan P2 : la carte v22 — feuille injectée, réversible, rien de caché.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_PLAN_V22_KARTE_CSS as CSS } from "../styles/maPlanV22Karte.js";
import { stilEinsetzen } from "../lib/maPlanV22Karte.js";

describe("MA-Plan v22 · P2 (carte)", () => {
  it("tout sous .maapp, sous 1100 px", () => {
    expect(CSS.trim().startsWith("@media (max-width:1099px){")).toBe(true);
    expect(CSS.split("\n").filter((l) => /^\s+\./.test(l) && !l.trim().startsWith(".maapp")).length).toBe(0);
  });
  it("la colonne de date à gauche, les cartes à droite, un jour d'absence (sans carte) intact", () => {
    expect(CSS).toContain(".mday:has(>.mcard){display:grid;grid-template-columns:52px minmax(0,1fr)");
    expect(CSS).toContain(">.mday-h{grid-column:1;grid-row:1;");
    expect(CSS).toContain(">.mcard{grid-column:2}");
  });
  it("repliée, la carte MONTRE Fahrzeug, collègues et Treffpunkt ; « keins » (sans voiture) reste vide", () => {
    expect(CSS).toContain(".mcard.mc-zu>:is(.mc-fahrzeug,.mc-kollegen,.tp-zeile){display:flex}");
    expect(CSS).toContain(".mcard.mc-zu>.mc-fahrzeug.keins{display:none}");
  });
  it("le nom du jour reste dans le DOM (font-size:0), « HEUTE » garde sa taille ; rien d'autre n'est caché", () => {
    expect(CSS).toContain(".mday-name{font-size:0;");
    expect(CSS).toContain(".today-dot{font-size:var(--fs-3xs)}");
    expect((CSS.match(/display:none/g) || []).length).toBe(1);   // seulement « Fahrzeug : keins » (déjà vide, rien à dire)
    expect(CSS).not.toMatch(/visibility:\s*hidden/);
  });
  it("les trois réponses brechen um (kein Überdecken in der schmaleren Karte)", () => {
    expect(CSS).toContain("grid-template-columns:repeat(auto-fit,minmax(min(100%,92px),1fr))");
  });
  it("P3 : le bandeau Uhrzeit geändert est bleu info, sans débordement", () => {
    expect(CSS).toContain('.bst-band[data-anker="bestaetigung.uhrzeit-geaendert"]{background:color-mix(in srgb,var(--st-info,var(--akzent)) 12%');
    expect(CSS).toContain("overflow-wrap:anywhere");
  });
  it("pose unique ; main.jsx l'importe (retirer = la carte de P1)", () => {
    const e = []; const doc = { head: { appendChild: (x) => e.push(x) }, getElementById: (id) => e.find((x) => x.id === id) || null, createElement: () => ({ id: "", textContent: "" }) };
    expect(stilEinsetzen(doc)).toBe(true); expect(stilEinsetzen(doc)).toBe(false);
    expect(e[0].id).toBe("ma-plan-v22-karte");
    expect(readFileSync(new URL("../main.jsx", import.meta.url), "utf8")).toContain('import "./lib/maPlanV22Karte.js"');
  });
});

describe("P3 mcAuf (jeton 7oz9)", () => {
  it("offen/geändert ouverts par défaut, sans ligne ajoutée", () => {
    const s = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    expect(s.split("\n").length).toBe(22521);   // 22520 lignes + fin de fichier
    expect(s).not.toContain("??isToday");
    expect((s.match(/isToday\|\|bst\.st==="offen"\|\|bst\.st==="geaendert"/g) || []).length).toBe(5);
  });
});
