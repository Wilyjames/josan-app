// ============================================================
//  C2-LAGE-DESKTOP (21.12.2026, compte 2) — banc de css:v2_lage_desktop_1221.
//  ① AUS (clé absente, « aus », « AN », true, « an␠ », vide, lecteur qui lève) : heuteBueroDazu rend EXACTEMENT le HTML de
//    la prod 7ddc0be2d0 (HeuteBuero.jsx de la prod, lu par git, rendu côte à côte), pour chefin, master, einsatzleiter ;
//    lageDesktopStilDazu() → null ;
//  ② AN : une seule feuille <style data-v2-lage-desktop>, AVANT la ligne Josan, dans l'accueil des trois profils ; les
//    autres profils : rien (heuteBueroDazu rend l'élément tel quel) ;
//  ③ la feuille : toute règle ciblée sur l'ancre de la page (lage.schirm) ; aucune unité px hors 1px ; aucune liste
//    déroulante ; mise en page seulement ≥ 64rem (le téléphone ne reçoit que les deux règles « une seule fois ») ;
//  ④ contre-épreuves : une règle non ciblée, un px, une feuille rendue AUS — chacune rouge.
//  La page réelle (coque, menu, toutes les clés AN de la prod, monde de banc PGlite) est mesurée par lage-desktop-1221-app.mjs
//  (captures docs/captures/lage-desktop-1221/).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_LAGE_DESKTOP, lageDesktopAn, lageDesktopStilDazu, DESKTOP_CSS, V2_LAGE_DESKTOP_ORDRE, lageOrdreAn, ORDRE_CSS } from "../desktop1221.jsx";
import { heuteBueroDazu } from "../../heuteBuero/HeuteBuero.jsx";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../../../../..");
// la copie de la prod va dans un dossier __tests__ (les gardes qui parcourent src/modules/v2 sautent __tests__ : pas de course)
const PROD_PFAD = join(WURZEL, "src/modules/v2/ansicht/heuteBuero/__tests__/HeuteBuero__prod_1221.jsx");
const BASIS = { "concept:v2_heute_buero_1219": "an", "concept:v2_echte_daten_1217": "an" };
let karte = { ...BASIS };
const setzen = (eigen, ordre) => { karte = { ...BASIS }; if (eigen !== undefined) karte[V2_LAGE_DESKTOP] = eigen; if (ordre !== undefined) karte[V2_LAGE_DESKTOP_ORDRE] = ordre; };
let prodDazu;
// 23.12. (308135888ed, voulu, en production) : au démarrage « werden geladen … » au lieu de « nicht gelesen ». Ces quatre mots, et eux seuls, sont posés sur la copie d'avant C2-LAGE-DESKTOP.
const LADEPHASE = [
  ['import { useMemo } from "react";', 'import { useMemo } from "react"; import { useLadephase } from "../../../../lib/ladephase.js";'],
  ["schichten = null, antraege = null }) {\n  const teile = heuteBueroTeile({ schichten, antraege });", "schichten = null, antraege = null, laedt = false }) {\n  const teile = heuteBueroTeile({ schichten, antraege, laedt });"],
  ["const heute = heuteIso();", "const heute = heuteIso(), laedt = useLadephase();"],
  ["antraege={antraege} />;", "antraege={antraege} laedt={laedt} />;"],
  ["<b>Josan</b>: {teile.map", "<b>Wily</b>: {teile.map"],   // WILY-1224 (ordre du Chef, 24.12.) : le nom de l'assistant
];

beforeAll(async () => {
  let quelle = execFileSync("git", ["show", "7ddc0be2d0:src/modules/v2/ansicht/heuteBuero/HeuteBuero.jsx"], { cwd: WURZEL, encoding: "utf8" });
  for (const [alt, neu] of LADEPHASE) { expect(quelle.split(alt).length - 1, alt).toBe(1); quelle = quelle.replace(alt, () => neu); }
  writeFileSync(PROD_PFAD, quelle.replace(/from "(\.{1,2}\/)/g, (_, a) => `from "${a === "./" ? "../" : "../" + a}`));
  prodDazu = (await import(/* @vite-ignore */ PROD_PFAD)).heuteBueroDazu;
  schalterLeserSetzen(() => karte);
});
afterAll(() => { if (existsSync(PROD_PFAD)) unlinkSync(PROD_PFAD); schalterLeserSetzen(null); });
afterEach(() => setzen(undefined));

const EL = h("div", { "data-anker": "zwilling.leitstand" }, "Leitstand (erfunden)");
const PROFILE = ["chefin", "master", "einsatzleiter"];

describe("① AUS : à l'octet de la prod", () => {
  for (const wert of [undefined, "aus", "AN", true, "an ", ""]) {
    it(`clé = ${JSON.stringify(wert)} → HTML identique à la prod, lageDesktopStilDazu() null`, () => {
      setzen(wert, wert);
      expect(lageDesktopAn()).toBe(false);
      expect(lageOrdreAn()).toBe(false);
      expect(lageDesktopStilDazu()).toBe(null);
      for (const p of PROFILE) expect(renderToStaticMarkup(heuteBueroDazu(p, EL))).toBe(renderToStaticMarkup(prodDazu(p, EL)));
    });
  }
  it("lecteur qui lève → AUS", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    try { expect(lageDesktopAn()).toBe(false); expect(lageDesktopStilDazu()).toBe(null); } finally { schalterLeserSetzen(() => karte); }
  });
  it("heute_buero AUS : l'élément tel quel (même objet), clé du lot AN ou non", () => {
    karte = { [V2_LAGE_DESKTOP]: "an" };
    expect(heuteBueroDazu("chefin", EL)).toBe(EL);
  });
});

describe("② AN : une feuille avant la ligne Wily, profils Leitung seulement", () => {
  it("chefin, master, einsatzleiter : <style data-v2-lage-desktop> en premier, puis Wily, puis l'élément", () => {
    setzen("an");
    for (const p of PROFILE) {
      const html = renderToStaticMarkup(heuteBueroDazu(p, EL));
      expect(html.startsWith("<style data-v2-lage-desktop=\"\">")).toBe(true);
      expect(html.match(/<style/g).length).toBe(1);
      const ohne = html.replace(/^<style[^>]*>[\s\S]*?<\/style>/, "");
      expect(ohne).toBe(renderToStaticMarkup(prodDazu(p, EL)));
    }
  });
  it("autres profils : rien (l'élément tel quel)", () => {
    setzen("an");
    for (const p of ["verwaltung", "lohn", "mitarbeiter", "fuhrpark"]) expect(heuteBueroDazu(p, EL)).toBe(EL);
  });
});

// ---------- la feuille ----------
function regeln(css) {
  const out = []; let tiefe = 0, kopf = "", medien = [];
  for (const z of css.replace(/\n/g, "")) {
    if (z === "{") { const k = kopf.trim(); if (k.startsWith("@")) medien.push(k); else out.push({ sel: k, medien: [...medien] }); kopf = ""; tiefe++; }
    else if (z === "}") { tiefe--; if (medien.length > tiefe) medien.pop(); kopf = ""; }
    else if (!out.length || kopf || z !== ";") kopf += z;
  }
  return out.filter((r) => r.sel && !/^[a-z-]+\s*:/.test(r.sel));
}
const geteilt = (sel) => { const t = []; let d = 0, s = ""; for (const c of sel) { if (c === "(") d++; if (c === ")") d--; if (c === "," && !d) { t.push(s); s = ""; } else s += c; } t.push(s); return t.map((x) => x.trim()); };
function pruefen(css) {
  const fehler = [];
  for (const r of regeln(css)) for (const s of geteilt(r.sel)) if (!s.startsWith(':is([data-anker="lage.schirm"],[data-anker="lage.rest"])')) fehler.push("nicht gezielt: " + s);
  const px = (css.match(/(?<![\w-])\d*\.?\d+px/g) || []).filter((x) => x !== "1px");
  if (px.length) fehler.push("px: " + px.join(","));
  if (/<select|select\s*\{/i.test(css)) fehler.push("select");
  return fehler;
}

describe("②bis css:v2_lage_desktop_ordre_1221 (clé à part)", () => {
  it("ordre seul AN : une seule feuille <style data-v2-lage-ordre>, puis l'arbre de la prod", () => {
    setzen(undefined, "an");
    for (const p of PROFILE) {
      const html = renderToStaticMarkup(heuteBueroDazu(p, EL));
      expect(html.startsWith("<style data-v2-lage-ordre=\"\">")).toBe(true);
      expect(html.match(/<style/g).length).toBe(1);
      expect(html.replace(/^<style[^>]*>[\s\S]*?<\/style>/, "")).toBe(renderToStaticMarkup(prodDazu(p, EL)));
    }
  });
  it("les deux AN : grille puis ordre, deux feuilles", () => {
    setzen("an", "an");
    const html = renderToStaticMarkup(heuteBueroDazu("chefin", EL));
    expect([...html.matchAll(/<style (data-[a-z0-9-]+)/g)].map((m) => m[1])).toEqual(["data-v2-lage-desktop", "data-v2-lage-ordre"]);
  });
  it("la feuille de la grille ne contient plus aucun `order` ; celle de l'ordre n'a que des `order`, au bureau seulement", () => {
    expect(DESKTOP_CSS).not.toMatch(/[{;]order:/);
    expect(pruefen(ORDRE_CSS)).toEqual([]);
    for (const r of regeln(ORDRE_CSS)) expect(r.medien.join(" ")).toMatch(/min-width:\s*64rem/);
    for (const m of ORDRE_CSS.matchAll(/\{([^{}]*)\}/g)) expect(m[1]).toMatch(/^order:-?\d$/);
  });
});

describe("③ la feuille", () => {
  it("toute règle ciblée sur lage.schirm, aucun px hors 1px, aucune liste déroulante", () => { expect(pruefen(DESKTOP_CSS)).toEqual([]); });
  it("hors média : seulement les deux règles « une seule fois » (Umfang, Kette) — le téléphone ne bouge pas autrement", () => {
    const ohne = regeln(DESKTOP_CSS).filter((r) => !r.medien.length);
    expect(ohne.length).toBe(3);   // 23.12 : la règle Umfang en deux temps (le bloc pose --v2l-umfang, le texte la lit) — sous un :has(), « + span » visait toute la page
    expect(ohne[0].sel).toContain(".v2l-umfang"); expect(ohne[1].sel).toContain("[data-v2l-stand]+span");
    expect(ohne[2].sel).toContain("zwilling.leitstand.kette");
    for (const r of regeln(DESKTOP_CSS).filter((x) => x.medien.length)) expect(r.medien.join(" ")).toMatch(/min-width:\s*(64|90)rem/);
  });
  it("tailles des titres par les jetons de l'app (var(--fs-*)) seulement", () => {
    for (const m of DESKTOP_CSS.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
  });
});

describe("④ contre-épreuves", () => {
  it("une règle non ciblée → rouge", () => { expect(pruefen(DESKTOP_CSS + ".zp-titel{font-size:var(--fs-xl)}").length).toBe(1); });
  it("un px → rouge", () => { expect(pruefen(DESKTOP_CSS.replace("max-width:78rem", "max-width:1200px")).length).toBe(1); });
  it("une feuille rendue AUS → le HTML diffère de la prod", () => {
    setzen(undefined);
    const faux = renderToStaticMarkup(h("div", null, h("style", null, DESKTOP_CSS), heuteBueroDazu("chefin", EL)));
    expect(faux).not.toBe(renderToStaticMarkup(h("div", null, prodDazu("chefin", EL))));
  });
});
