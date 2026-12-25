// ============================================================
//  C2-NEU-UNTEN (21.12.2026, compte 2) — banc de css:v2_lage_ordre_mobil_1221 (Chef : « Sur le téléphone, pourquoi la Lage
//  ne commence pas par Kette der Stunde ? »).
//  ① AUS (absente, « aus », « AN », true, « an␠ », vide, lecteur qui lève) : aucune feuille de plus ; lageDesktopStilDazu()
//    rend ce qu'il rendait avec les deux clés d'avant seules (à l'octet) ;
//  ② AN : une feuille <style data-v2-lage-ordre-mobil>, après celles des deux autres clés ; seule, elle suffit ;
//  ③ la feuille : les MÊMES règles d'ordre que ORDRE_CSS, mais sans largeur (390 compris) ; sous 64rem, la page et le
//    bloc premium du Leitstand en colonne flex (sans cela `order` n'agit pas) ; aucun overflow (pas de second défilement) ;
//    toute règle ciblée sur lage.schirm ; aucun px hors 1px ; aucune liste déroulante ;
//  ④ contre-épreuves.
//  La vraie app (coque, toutes les clés de prod AN, monde PGlite inventé) : scripts/c2-neu-unten/bank.mjs.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_LAGE_ORDRE_MOBIL, lageOrdreMobilAn, lageDesktopStilDazu, ORDRE_CSS, ORDRE_MOBIL_CSS, V2_LAGE_DESKTOP, V2_LAGE_DESKTOP_ORDRE } from "../desktop1221.jsx";

let karte = {};
schalterLeserSetzen(() => karte);
afterEach(() => { karte = {}; schalterLeserSetzen(() => karte); });
const html = () => { const x = lageDesktopStilDazu(); return x === null ? null : renderToStaticMarkup(x); };

describe("① AUS : rien de plus", () => {
  for (const wert of [undefined, "aus", "AN", true, "an ", ""]) {
    it(`clé = ${JSON.stringify(wert)} → pas de feuille mobile ; les autres clés rendent comme avant`, () => {
      for (const basis of [{}, { [V2_LAGE_DESKTOP]: "an" }, { [V2_LAGE_DESKTOP_ORDRE]: "an" }, { [V2_LAGE_DESKTOP]: "an", [V2_LAGE_DESKTOP_ORDRE]: "an" }]) {
        karte = { ...basis }; const vorher = html();
        karte = { ...basis }; if (wert !== undefined) karte[V2_LAGE_ORDRE_MOBIL] = wert;
        expect(lageOrdreMobilAn()).toBe(false);
        expect(html()).toBe(vorher);
        if (vorher !== null) expect(vorher).not.toContain("data-v2-lage-ordre-mobil");
      }
      karte = {}; expect(lageDesktopStilDazu()).toBe(null);
    });
  }
  it("lecteur qui lève → AUS", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(lageOrdreMobilAn()).toBe(false);
    expect(lageDesktopStilDazu()).toBe(null);
  });
});

describe("② AN", () => {
  it("seule : une feuille <style data-v2-lage-ordre-mobil>", () => {
    karte = { [V2_LAGE_ORDRE_MOBIL]: "an" };
    expect(html()).toBe(`<style data-v2-lage-ordre-mobil="">${ORDRE_MOBIL_CSS}</style>`);
  });
  it("les trois : grille, ordre bureau, ordre partout — dans cet ordre", () => {
    karte = { [V2_LAGE_DESKTOP]: "an", [V2_LAGE_DESKTOP_ORDRE]: "an", [V2_LAGE_ORDRE_MOBIL]: "an" };
    expect([...html().matchAll(/<style (data-[a-z0-9-]+)/g)].map((m) => m[1])).toEqual(["data-v2-lage-desktop", "data-v2-lage-ordre", "data-v2-lage-ordre-mobil"]);
  });
});

const ohneMedia = (css) => css.replace(/@media[^{]*\{([\s\S]*?)\n\}/g, "").trim();
describe("③ la feuille", () => {
  it("les règles d'ordre de ORDRE_CSS, hors de toute largeur", () => {
    const desk = ORDRE_CSS.replace(/^\s*@media[^{]*\{|\}\s*$/g, "").trim().split("\n");
    const frei = ohneMedia(ORDRE_MOBIL_CSS).split("\n");
    expect(frei).toEqual(desk);
    expect(desk.length).toBe(9);   // 25.12. : la tête du Leitstand (choix de la semaine) juste après la Kette, plus jamais en fin de bloc
    const rang = (x) => Number(/order:(-?\d)/.exec(desk.find((z) => z.includes(x) && !z.includes('"lage.rest"] [')))[1]);
    expect(rang("leitstand.kette")).toBeLessThan(rang("leitstand.held")); expect(rang("leitstand.held")).toBeLessThan(rang("woche-nachspielen")); expect(rang("woche-nachspielen")).toBeLessThan(rang("zls-kacheln"));
    for (const z of frei) expect(z).toMatch(/\{order:-?\d\}$/);
  });
  it("sous 64rem : page et bloc premium en colonne flex ; rien d'autre", () => {
    const m = /@media not all and \(min-width:64rem\)\{\n([\s\S]*?)\n\}/.exec(ORDRE_MOBIL_CSS);
    expect(m).not.toBe(null);
    for (const z of m[1].split("\n")) expect(z).toMatch(/^:is\(\[data-anker="lage\.schirm"\],\[data-anker="lage\.rest"\]\)[^{]*\{display:flex;flex-direction:column\}$/);
  });
  it("ciblée, sans px hors 1px, sans overflow, sans select", () => {
    for (const z of ORDRE_MOBIL_CSS.split("\n").filter((x) => x.includes("{") && !x.startsWith("@"))) for (const s of z.slice(0, z.indexOf("{")).split(/,(?![^(]*\))/)) expect(s.trim().startsWith(':is([data-anker="lage.schirm"],[data-anker="lage.rest"])')).toBe(true);
    expect((ORDRE_MOBIL_CSS.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(ORDRE_MOBIL_CSS).not.toMatch(/overflow|select/);
  });
});

describe("④ contre-épreuves", () => {
  it("la feuille du bureau seule ne range pas le téléphone (règles toutes sous min-width:64rem)", () => {
    expect(ohneMedia(ORDRE_CSS)).toBe("");
  });
  it("une feuille mobile rendue AUS se verrait", () => {
    karte = { [V2_LAGE_ORDRE_MOBIL]: "an" }; const an = html();
    karte = {}; expect(an).not.toBe(html());
  });
});
