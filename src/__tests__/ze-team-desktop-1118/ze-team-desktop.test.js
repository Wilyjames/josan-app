// 18.11.2026 · M3.css — ui:ze_team_desktop : AUS = aucun attribut ; la feuille ne vise que [data-zed], en desktop
// (@media ≥ 1024 / @container de la carte), sans px brut. Mutants : une règle hors [data-zed] ou un px brut → ROUGE.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("../../data/backendFlag.js", () => ({ schalterAn: (k) => globalThis.__ZED_KARTE__?.[k] === "an" }));
const { ZE_TEAM_DESKTOP, zeTeamDesktopAn, zeTeamDesktopAttribute } = await import("../../modules/zeitbefund/zeTeamDesktop.js");

const CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/zeitbefund/zeTeamDesktop.css"), "utf8");
const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const pxBrut = (s) => ohneKommentar(s).replace(/@(?:media|container)[^{]*\{/g, "@cond{").match(/(?<![\w-])\d*\.?\d+px/g) || [];
/** Coupe une liste de sélecteurs aux virgules de premier niveau (pas celles de :is(…)). */
const teile = (k) => { const r = []; let t = 0, cur = ""; for (const c of k) { if (c === "(") t++; if (c === ")") t--; if (c === "," && t === 0) { r.push(cur); cur = ""; } else cur += c; } r.push(cur); return r; };
/** Chaque sélecteur de règle (hors @-conditions) porte [data-zed] ; et toute règle est dans une @media ≥ 1024 ou une @container zed. */
function fautes(s) {
  const t = ohneKommentar(s); const out = []; let kopf = ""; const stapel = [];
  for (const ch of t) {
    if (ch === "{") { const k = kopf.trim(); stapel.push(k); if (!k.startsWith("@")) { if (!stapel.slice(0, -1).some((x) => /@media \(min-width: 1024px\)|@container zed/.test(x))) out.push("hors desktop : " + k); for (const sel of teile(k)) if (!sel.includes("[data-zed]")) out.push("sans [data-zed] : " + sel.trim()); } kopf = ""; }
    else if (ch === "}") { stapel.pop(); kopf = ""; }
    else if (ch === ";") kopf = "";
    else kopf += ch;
  }
  return out;
}

describe("ui:ze_team_desktop", () => {
  it("clé neuve, AUS par défaut : aucun attribut", () => {
    expect(ZE_TEAM_DESKTOP).toBe("ui:ze_team_desktop");
    globalThis.__ZED_KARTE__ = {};
    expect(zeTeamDesktopAn()).toBe(false);
    expect(zeTeamDesktopAttribute()).toEqual({});
    globalThis.__ZED_KARTE__ = { "ui:ze_team_desktop": "ein" };
    expect(zeTeamDesktopAttribute()).toEqual({});
  });
  it("AN : data-zed", () => {
    globalThis.__ZED_KARTE__ = { "ui:ze_team_desktop": "an" };
    expect(zeTeamDesktopAttribute()).toEqual({ "data-zed": "" });
  });
  it("la feuille : seulement [data-zed], seulement desktop, aucun px brut", () => {
    expect(fautes(CSS)).toEqual([]);
    expect(pxBrut(CSS)).toEqual([]);
  });
  it("mutants → ROUGE", () => {
    expect(fautes(CSS + "\n@media (min-width: 1024px) { .maapp .ze-akt { gap: 0 } }").length).toBeGreaterThan(0);
    expect(fautes(CSS + "\n.maapp [data-zed] .ze { gap: 0 }").length).toBeGreaterThan(0);
    expect(pxBrut(CSS + "\n@container zed (min-width: 520px) { [data-zed] .ze { gap: 8px } }")).toEqual(["8px"]);
  });
});
