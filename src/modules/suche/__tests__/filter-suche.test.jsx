// 09.11.2026 · SUCHE-MODULE (reprise, choix « a » de A) — le filtre au dessin de la barre.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import FilterSuche from "../FilterSuche.jsx";

describe("SUCHE-MODULE · <FilterSuche>", () => {
  it("la barre de la maison : loupe, champ nommé, valeur tenue par l'écran", () => {
    const h = renderToStaticMarkup(<FilterSuche wert="" setzen={() => {}} label="Suche" platzhalter="Titel oder Beschreibung …" />);
    expect(h).toContain('class="fsearch-bar"');
    expect(h).toContain('class="fsearch-ic"');
    expect(h).toContain('aria-label="Suche"');
    expect(h).not.toContain("fsearch-x");
  });
  it("une valeur → le « × » pour vider", () => {
    expect(renderToStaticMarkup(<FilterSuche wert="abc" setzen={() => {}} />)).toContain("fsearch-x");
  });
  it("Alle Aufgaben garde son filtre (fSuche) et prend la barre", () => {
    const T = fs.readFileSync(path.resolve("src/modules/koordination/components/TeamleiterBereich.jsx"), "utf8");
    expect(T).toContain("wert={fSuche} setzen={setFSuche}");
    expect(T).not.toContain('placeholder={tt("Titel oder Beschreibung …")}\n                value={fSuche}');
  });
  it("Baustellen-Postfach garde son filtre (suche) et prend la barre", () => {
    const P = fs.readFileSync(path.resolve("src/modules/dateien/components/BaustellenPostfach.jsx"), "utf8");
    expect(P).toContain("wert={suche} setzen={setSuche}");
    expect(P).not.toContain('<input className="inp search" value={suche}');
  });
  it("le focus se voit sur la barre, pas en second anneau dans le champ", () => {
    const S = fs.readFileSync(path.resolve("src/styles.js"), "utf8");
    expect(S).toContain(".fsearch-bar:focus-within,.tbl tr[tabindex]:focus-visible,");
    expect(S).not.toMatch(/\.fsearch-bar input:focus-visible\s*[,{][^}]*outline:2px/);
    expect(S).toContain(".fsearch-bar input{flex:1;border:none;background:transparent;font-size:var(--fs-lg);color:${C.ink};outline:none;");
  });
  it("Datencenter, DokumentWaehler et Wochen-Übersicht gardent leur filtre et prennent la barre", () => {
    const lies = (f) => fs.readFileSync(path.resolve(f), "utf8");
    expect(lies("src/modules/datencenter/components/DatencenterView.jsx")).toContain("wert={dz.suche}\n              setzen={dz.setSuche}");
    expect(lies("src/modules/datencenter/components/DokumentWaehler.jsx")).toContain("wert={q}\n              setzen={setQ}");
    expect(lies("src/legacy/App.jsx")).toContain('<div className="plan-toolbar"><FilterSuche label={tt("Mitarbeiter suchen")} platzhalter={tt("Mitarbeiter suchen …")} wert={q} setzen={setQ}/>');
    expect(lies("src/styles.js")).toContain(".dz-leiste>.fsearch-bar{flex:1 1 100%;max-width:100%}");
  });
});
