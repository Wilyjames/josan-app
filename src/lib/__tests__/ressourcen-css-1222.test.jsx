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
  // Le module « Mein digitaler Zwilling » (nav:zwilling_modul_1224, production du 24.12., COORD2) a complété la même
  // bande après nous. Ses lignes sont nommées mot pour mot : toute autre ligne nouvelle reste refusée.
  const ZWILLING_MODUL_1224 = [
    "const KURZ = Object.freeze({ kraftstoff: \"KS\", fuhrpark: \"FP\", unterkunft: \"UK\", fahrgemeinschaft: \"FG\", planung: \"DI\", protokoll: \"PA\", material: \"MA\", lohn: \"LG\", statistik: \"CO\", koordination: \"KO\", kommunikation: \"KM\", qualitaet: \"QM\", projekt: \"PJ\", assistenz: \"AS\", leistungsnachweise: \"LN\", system: \"VS\", personal: \"PE\", zwilling: \"DZ\" });",
    "export default function ZentraleBand({ view, nav, go, konto = null, mb = undefined, teil = null }) { hfTexteMelden(konto ? undefined : view);   // hotfix 14.12 : clé hotfix:texte_1214 (AUS : rien)",
    "  if (mb === undefined && !konto && ZWILLING_VUEN.includes(view) && zwillingModulAn()) return <ZentraleBandZwilling view={view} nav={nav} go={go} />;",
    "  const z0 = konto ? kontoBand(konto) : (zentraleBand(view, nav) || (mb && mb.zentrale) || null); const z = z0 && teil ? { ...z0, glieder: modulGlieder(z0.glieder, teil, go, durch) } : z0 && mb ? { ...z0, glieder: [...bandGlieder(mb), ...(z0.glieder || []).filter((g) => g.view !== view)] } : z0;   // n°1055 : sous AN, les Bereiche annoncés par l'écran deviennent les pastilles (modèle Personal)",
    "          <button key={g.schluessel || g.view} type=\"button\" className={\"zentrale-glied\" + (g.an ? \" an\" : \"\")} aria-current={g.an ? \"page\" : undefined} ref={g.an ? zeigeAktiv : undefined} title={g.unter ? tt(g.unter) : undefined}",
    "            data-anker={`zentrale.${z.id}.${g.schluessel || g.view}`} onClick={(ev) => { if (konto) { zumAbschnitt(ev.currentTarget, g.titel); return; } if (g.waehle) { g.waehle(); return; } if (!g.an && typeof go === \"function\") go(g.view); }}>",
  ];
  const EINGEFUEGT_1224 = 1;   // une seule est ajoutée (l'aiguillage vers ZentraleBandZwilling), les autres complètent
  it("ZentraleBand.jsx : le montage complète deux lignes, n'en ajoute ni n'en retire (contre la prod h86)", () => {
    const zeilen = execFileSync("git", ["diff", "-U0", "a638160e5ba", "--", "src/modules/gemeinsam/ZentraleBand.jsx"], { cwd: WURZEL, encoding: "utf8" }).split("\n");
    const plus = zeilen.filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
    const moins = zeilen.filter((l) => l.startsWith("-") && !l.startsWith("---"));
    if (!plus.length && !moins.length) return;   // déjà en prod
    const montage = plus.filter((l) => l.includes("ressourcenStil"));
    expect(montage.length).toBeLessThanOrEqual(2);
    expect(plus.filter((l) => !montage.includes(l))).toEqual(ZWILLING_MODUL_1224);
    expect(plus.length - EINGEFUEGT_1224).toBe(moins.length);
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
