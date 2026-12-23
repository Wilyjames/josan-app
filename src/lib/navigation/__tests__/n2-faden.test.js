// ============================================================
//  CLAUSE 407, LOT N2 — LE FIL D'ARIANE. (Concept §3.2 ; clause 417 : 6A.)
//
//  Étage 1 : les morceaux viennent du menu, mot pour mot (le fil ne renomme
//  rien, n°60), le dernier est l'endroit où l'on est, et un écran que le
//  menu ne nomme pas n'a pas de groupe inventé. Étage 2 : la coque monte
//  le fil sous la barre du haut, la feuille ne peint qu'avec des jetons, et
//  le téléphone replie la liste sur le parent.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { fadenBauen, fadenEltern, kwText } from "../faden.js";
import { css } from "../../../styles.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

const NAVG = [
  ["SMART", [["lage", "Lage", "🧭"]]],
  ["PLANUNG", [["plan", "Wochenplan", "📅"], ["ln", "Leistungsnachweise (LN)", "📄"]]],
];

describe("N2 · étage 1 : les morceaux du fil", () => {
  it("Gruppe › Schirm › Woche › Sache, et seul le dernier est « ici »", () => {
    const t = fadenBauen({ navg: NAVG, view: "plan", woche: "KW 41", sache: { art: "kasten", text: "Rheinbrücke" } });
    expect(t.map((x) => x.art)).toEqual(["gruppe", "schirm", "woche", "sache"]);
    expect(t.map((x) => x.text)).toEqual(["PLANUNG", "Wochenplan", "KW 41", "Rheinbrücke"]);
    expect(t.map((x) => x.hier)).toEqual([false, false, false, true]);
    expect(fadenEltern(t).text).toBe("KW 41");
  });

  it("le nom de l'écran est celui que le menu affiche, sans la parenthèse", () => {
    const t = fadenBauen({ navg: NAVG, view: "ln" });
    expect(t[1].text).toBe("Leistungsnachweise");
    expect(t[1].hier).toBe(true);
  });

  it("un écran que le menu ne nomme pas n'a pas de fil (aucun groupe inventé)", () => {
    // TÉMOIN : un fil qui inventerait « ALLGEMEIN » pour un écran hors menu
    // ferait croire à un groupe que le menu n'a pas.
    expect(fadenBauen({ navg: NAVG, view: "konto" })).toEqual([]);
    expect(fadenBauen({ navg: NAVG, view: "" })).toEqual([]);
  });

  it("une chose sans nom n'entre pas dans le fil", () => {
    const t = fadenBauen({ navg: NAVG, view: "plan", woche: "KW 41", sache: { art: "kasten", text: "  " } });
    expect(t.map((x) => x.art)).toEqual(["gruppe", "schirm", "woche"]);
  });

  it("la semaine se dit en KW, avec le mot traduit par l'appelant", () => {
    expect(kwText("2026-10-05T00:00:00.000Z")).toBe("KW 41");
    expect(kwText("2026-10-05T00:00:00.000Z", "Wk")).toBe("Wk 41");
    expect(kwText(null)).toBe("");
  });
});

describe("N2 · étage 2 : la coque, la feuille, les langues", () => {
  const APP = lire("legacy/App.jsx");
  const FADEN = lire("modules/navigation/NavFaden.jsx");

  // 23.12 : la ligne « Du vertrittst heute … » (VertretungStreifen, rollen:vertretung_menue_1223, AUS : rien) se met entre la barre et le fil
  it("la coque monte le fil juste sous la barre du haut, sur les mots du menu", () => {
    // 23.12 (C2-EINSTELLEN K3, rollen:vertretung_menue_1223 AUS : rien) : le bandeau « Vertretung » peut tenir entre la barre et le fil
    expect(APP).toMatch(/<\/header>\s*\{\/\*[^*]*\*\/\}\s*(?:<VertretungStreifen [^\n]*?\/>)?<NavFaden teile=\{navFaden\} onTeil=\{fadenGeste\} onLink=\{linkKopieren\} nav=\{NAV\}(\s+favorit=\{istFavorit\(merk,ortPfad\)\} onFavorit=\{favoritGeste\})?\s*\/>/);
    expect(APP).toMatch(/fadenBauen\(\{navg:NAVG,view,/);
  });

  it("remonter d'un niveau referme la chose ouverte et passe par `go`", () => {
    expect(APP).toMatch(/objektSchliessen\(null\);\s*if\(t\.art==="schirm"&&t\.wert!==view\)go\(t\.wert\);/);
  });

  it("l'endroit courant est annoncé, le fil est nommé, le parent existe au téléphone", () => {
    expect(FADEN).toMatch(/aria-current="page"/);
    expect(FADEN).toMatch(/aria-label=\{tt\("Brotkrumen"\)\}/);
    expect(FADEN).toMatch(/data-anker="nav\.faden-zurueck"/);
  });

  it("la feuille ne peint qu'avec des jetons, et replie la liste au téléphone", () => {
    const bloc = css.slice(css.indexOf("/* ---- LE FIL D ARIANE"), css.indexOf("/* ---- fin LE FIL D ARIANE ---- */"));
    expect(bloc.length).toBeGreaterThan(200);
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    expect(bloc).not.toMatch(/!important/);
    expect(bloc).not.toMatch(/font-size:\s*\d/);
    expect(bloc).toMatch(/@media screen and \(max-width:640px\)\{[\s\S]*?\.nav-faden-liste\{display:none\}/);
  });

  });
