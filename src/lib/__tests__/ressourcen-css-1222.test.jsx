// ============================================================
//  C2-CSS-RESSOURCEN (22.12.2026, compte 2) — banc pur des clés css:v2_<modul>_1222 (Kraftstoff, Unterkunft, Material).
//  ① AUS (absente, « aus », « AN », true, « an␠ », vide, lecteur qui lève) : ressourcenStil(view) → null, pour chaque vue ;
//  ② AN : une seule <style>, sur la vue de son module seulement (une clé n'agit jamais sur un autre module) ;
//  ③ la feuille : chaque règle commence par la racine doublée de son module ; aucune unité px hors 1px, aucun !important,
//    aucune liste déroulante, aucune taille de police hors jetons var(--fs-*) ; aucun nœud, aucun texte ;
//    les blocs d'autres clés (bande Zwilling, Josan) ne sont pas visés ;
//  ④ le montage : la bande de la Zentrale (ZentraleBand.jsx) pose ressourcenStil(view) sur des lignes existantes (aucune
//    ligne ajoutée ni retirée) ; AUS, la bande rend le même HTML que sans le montage.
//  La vraie app : scripts/c2-css-ressourcen/releve.mjs et le banc Chromium ressourcen-css-1222-chromium.test.js.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { PAKETE, ressourcenStil, ressourcenCss, regelnFuer } from "../ressourcenCss1222.jsx";
import ZentraleBand from "../../modules/gemeinsam/ZentraleBand.jsx";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
let karte = {};
schalterLeserSetzen(() => karte);
afterEach(() => { karte = {}; schalterLeserSetzen(() => karte); });
const VIEWS = ["fuel", "unterkunft", "material", "plan", "lage", "fuhrpark", "ln"];

describe("① AUS", () => {
  for (const wert of [undefined, "aus", "AN", true, "an ", ""]) {
    it(`clé = ${JSON.stringify(wert)} → null sur chaque vue`, () => {
      karte = wert === undefined ? {} : Object.fromEntries(PAKETE.map((p) => [p.schluessel, wert]));
      for (const v of VIEWS) { expect(ressourcenStil(v)).toBe(null); expect(ressourcenCss(v)).toBe(""); }
    });
  }
  it("lecteur qui lève → null", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    for (const v of VIEWS) expect(ressourcenStil(v)).toBe(null);
  });
});

describe("② AN : sa vue seulement", () => {
  for (const p of PAKETE) {
    it(`${p.schluessel} → une <style> sur ${p.view}, rien ailleurs`, () => {
      karte = { [p.schluessel]: "an" };
      expect(renderToStaticMarkup(ressourcenStil(p.view))).toBe(`<style data-ressourcen-1222="${p.view}">${regelnFuer(p).join("\n")}</style>`);
      for (const v of VIEWS.filter((x) => x !== p.view)) expect(ressourcenStil(v)).toBe(null);
    });
  }
  it("les clés : css:…_1222, une vue chacune, sans doublon", () => {
    for (const p of PAKETE) expect(p.schluessel).toMatch(/^css:v2_[a-z]+_1222$/);
    expect(new Set(PAKETE.map((p) => p.view)).size).toBe(PAKETE.length);
    expect(new Set(PAKETE.map((p) => p.schluessel)).size).toBe(PAKETE.length);
  });
});

describe("③ la feuille", () => {
  for (const p of PAKETE) {
    const regeln = regelnFuer(p);
    const css = regeln.join("\n");
    it(`${p.modul} : portée = racine doublée`, () => {
      for (const r0 of regeln) {
        const r = r0.startsWith("@media") ? r0.slice(r0.indexOf("{") + 1) : r0;
        const sel = r.slice(0, r.indexOf("{"));
        for (const teil of sel.split(/,(?![^()]*\))/)) expect(teil.trim().startsWith(p.wurzel + p.wurzel)).toBe(true);
      }
    });
    it(`${p.modul} : jetons, unités, rien d'interdit`, () => {
      expect(css.replace(/(?<![\d.])1px/g, "")).not.toMatch(/\d+(\.\d+)?px/);
      expect(css).not.toMatch(/!important|select|content:|display:none|visibility/);
      for (const m of css.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
    });
    it(`${p.modul} : les blocs d'autres clés ne sont pas visés`, () => {
      expect(css).not.toMatch(/zvh|zp-|jd-band|zwilling|v2e/);
    });
  }
});

describe("④ montage : la bande de la Zentrale", () => {
  it("ZentraleBand.jsx : lignes complétées, aucune ajoutée ni retirée (contre la prod h86)", () => {
    const num = execFileSync("git", ["diff", "--numstat", "a638160e5ba", "--", "src/modules/gemeinsam/ZentraleBand.jsx"], { cwd: WURZEL, encoding: "utf8" }).trim();
    if (!num) return;   // déjà en prod
    const [plus, moins] = num.split(/\s+/).map(Number);
    // 24.12 (cdc3c068865, ordre du Chef : le module « Mein digitaler Zwilling ») : une seule ligne de plus, reconnue mot pour mot ; toutes les autres complétées
    const modul = execFileSync("git", ["diff", "-U0", "a638160e5ba", "--", "src/modules/gemeinsam/ZentraleBand.jsx"], { cwd: WURZEL, encoding: "utf8" }).split("\n")
      .filter((z) => z === "+  if (mb === undefined && !konto && ZWILLING_VUEN.includes(view) && zwillingModulAn()) return <ZentraleBandZwilling view={view} nav={nav} go={go} />;").length;
    expect(modul).toBeLessThanOrEqual(1);
    expect(plus - modul).toBe(moins);
    expect(plus - modul).toBeLessThanOrEqual(modul ? 7 : 3);
  });
  for (const p of PAKETE) {
    it(`${p.view} : AUS sans <style>, AN avec une seule`, () => {
      const html = () => renderToStaticMarkup(<ZentraleBand view={p.view} go={() => {}} />);
      karte = {};
      const aus = html();
      expect(aus).not.toMatch(/data-ressourcen-1222/);
      karte = { [p.schluessel]: "an" };
      const anH = html();
      if (!aus) { expect(anH).toBe(""); return; }   // la vue n'a pas de bande ici (rendu serveur sans nav)
      expect(anH.match(/<style data-ressourcen-1222/g) || []).toHaveLength(1);
      expect(anH.replace(/<style data-ressourcen-1222[^>]*>[\s\S]*?<\/style>/, "")).toBe(aus);
    });
  }
});
