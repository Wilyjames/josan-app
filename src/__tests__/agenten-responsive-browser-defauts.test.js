import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const styles = read("../styles.js");
const fuhrpark = read("../modules/fuhrpark/components/FuhrparkBereich.jsx");
const verwaltung = read("../modules/verwaltung/components/VerwaltungBereich.jsx");
const durchfuehrung = read("../modules/durchfuehrung/components/PraesenzKontrolle.jsx");

describe("responsive browser defects", () => {
  it("keeps scrollable list cards at their natural height", () => {
    expect(styles).toContain(".kf-liste>.kf-item{flex:0 0 auto}");
  });

  it("keeps confirmation content and accommodation dates inside mobile cards", () => {
    expect(styles).toContain(".ub-main{flex:1 1 100%;width:100%}");
    expect(styles).toContain(".ub-btns{width:100%}");
    expect(styles).toContain(".uk-bereich .tbl.tbl-karten td>.datum-feld.inp{width:auto;max-width:none;min-width:0;flex:1 1 0}");
  });

  it("uses dedicated mobile layouts for the vehicle inbox and trips", () => {
    const postfachStart = fuhrpark.indexOf("function PostfachTab");
    const postfachEnd = fuhrpark.indexOf("function ", postfachStart + 20);
    const postfach = fuhrpark.slice(postfachStart, postfachEnd);

    expect(postfach).toContain('className="kf-liste fp-postfach-liste"');
    expect(postfach).toContain('className="kf-item-h fp-postfach-kopf"');
    expect(styles).toContain(".fp-postfach-kopf>.fp-einst-btn{grid-column:1/-1;width:100%");

    expect(fuhrpark).toContain('className="fp-fahrt-strecke"');
    expect(fuhrpark).toContain('className="fp-fahrt-route"');
    expect(styles).toContain(".fp-fahrt-strecke>.kf-chip{flex:0 0 auto}");
    expect(styles).toContain(".fp-fahrt-strecke{align-items:flex-start;flex-direction:column}");
  });

  it("removes the nested cost scroller and preserves full site names", () => {
    expect(verwaltung).toContain('className="sec kos-bereich"');
    expect(verwaltung).toContain('className="kf-liste"');
    expect(verwaltung).toContain('className="kf-liste kos-vpf-liste"');
    expect(styles).toContain(".kos-bereich>.sec-b>.kf-liste{max-height:none;overflow:visible;padding-right:0}");
    // 13.09.2026 : « anywhere » est devenu « break-word » ici comme partout où
    // la règle porte des MOTS. Le but de ce contrôle — un nom de chantier long
    // revient à la ligne au lieu de déborder — est tenu à l'identique ; ce qui
    // disparaît, c'est la permission d'écraser la boîte à un caractère de large.
    expect(styles).toContain(".kos-vpf-n{flex:1;min-width:0;font-weight:800;overflow-wrap:break-word}");
    expect(styles).toContain(".kos-vpf-z{display:grid;grid-template-columns:minmax(0,1fr)");
  });

  it("summarizes uncovered shifts instead of rendering one giant sentence", () => {
    expect(durchfuehrung).toContain('<details className="hint pkx-unbesetzt"');
    expect(durchfuehrung).toContain("onToggle={(e) => setUnbesetztOffen(e.currentTarget.open)}");
    expect(durchfuehrung).toContain('className="pkx-unbesetzt-liste"');
    expect(durchfuehrung).toContain('className="pkx-unbesetzt-z"');
    expect(durchfuehrung).not.toContain("unbesetzt.map((u) =>");
    expect(styles).toContain(".pkx-unbesetzt-liste{display:grid;");
    expect(styles).toContain("max-height:280px;overflow:auto");
  });
});
