// ============================================================
//  BANC · LE « tt.mm.jjjj » NE DOIT PLUS EXISTER DANS LA MAISON.
//
//  Wortlaut 04.09.2026 : « quand on veut mettre la date dans l'app, le
//  tt.mm.jjjj je trouve ça trop bizarre — rends ça plus premium et plus
//  harmonieux partout où il y a des dates ».
//
//  Ce gabarit n'est écrit nulle part : c'est Chrome qui le peint dans un
//  champ de date nu. On ne peut donc pas le chercher dans les
//  sources — on cherche CE QUI LE PRODUIT : l'input de date nu. Tant
//  qu'il en reste UN, il reste un écran où l'ouvrier lit « tt.mm.jjjj ».
//
//  Trois exigences, et elles tiennent ensemble :
//    ① le champ neuf montre une date allemande soignée, jour de semaine
//      en tête, et « Datum wählen » quand il est vide ;
//    ② l'input NATIF survit dessous — value, min/max, required, name,
//      disabled, et surtout `onChange` qui rend `e.target.value` en ISO :
//      84 appelants en dépendent, aucun n'a été réécrit ;
//    ③ CHAÎNE — plus un seul champ de date NU dans src/**/*.jsx en
//      dehors du champ lui-même.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import DatumFeld from "../components/DatumFeld.jsx";

const SRC = path.resolve(process.cwd(), "src");

function jsxDateien(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return jsxDateien(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

const rendre = (props) => renderToStaticMarkup(createElement(DatumFeld, props));
// Ce que le calque écrit, lu à travers le rendu — le composant n'exporte
// pas son formateur (react-refresh), et c'est le rendu qui fait foi.
const anzeige = (value) => {
  const m = /<span class="datum-anzeige" aria-hidden="true">([^<]*)</.exec(rendre({ value }));
  return m ? m[1] : null;
};

// ------------------------------------------------------------
//  ① CE QUE L'ŒIL LIT
// ------------------------------------------------------------
describe("① le calque remplace le gabarit du navigateur", () => {
  it("vide : la classe `leer` et l'invitation traduisible, jamais « tt.mm.jjjj »", () => {
    const html = rendre({ value: "", onChange: () => {} });
    expect(html, "le wrapper doit porter la marque du champ vide")
      .toMatch(/class="[^"]*\bdatum-feld\b[^"]*\bleer\b/);
    expect(html).toContain("Datum wählen");
    expect(html).not.toContain("tt.mm.jjjj");
  });

  it("rempli : jour de la semaine puis la date, et plus de classe `leer`", () => {
    const html = rendre({ value: "2026-09-04", onChange: () => {} });
    expect(html).toContain("04.09.2026");
    // « Fr., 04.09.2026 » — le jour de semaine précède la date. On ne fige
    // pas l'abréviation (elle suit la langue active), on exige sa présence.
    expect(html, "le jour de la semaine doit précéder la date")
      .toMatch(/>[^<>]*[A-Za-zÀ-ÿ]{2}[^<>]*04\.09\.2026/);
    expect(html).not.toContain("tt.mm.jjjj");
    expect(html).not.toMatch(/\bleer\b/);
  });

  it("le 1er du mois ne recule pas d'un jour (ISO lue en local, pas en UTC)", () => {
    expect(anzeige("2026-09-01")).toContain("01.09.2026");
    expect(anzeige("2026-01-01")).toContain("01.01.2026");
  });

  it("une valeur illisible retombe sur l'invitation au lieu d'un « Invalid Date »", () => {
    for (const mauvais of ["", "kein-datum", "2026-13-40"])
      expect(anzeige(mauvais)).toBe("Datum wählen");
  });

  it("désactivé : la classe `aus`, et l'input natif l'est aussi", () => {
    const html = rendre({ value: "2026-09-04", disabled: true, onChange: () => {} });
    expect(html).toMatch(/class="[^"]*\baus\b/);
    expect(html).toContain("disabled");
  });

  it("la classe de l'appelant reste sur le wrapper — `inp`, `inp cell`, `inp mini`", () => {
    for (const k of ["inp", "inp cell", "inp mini", "inp zr-date"]) {
      const html = rendre({ value: "", className: k, onChange: () => {} });
      const m = /<span class="([^"]*)"/.exec(html);
      expect(m, "le wrapper est un <span> (un label imbriqué serait invalide) qui porte la classe reçue").toBeTruthy();
      for (const t of k.split(" ")) expect(m[1].split(" ")).toContain(t);
      expect(m[1].split(" ")).toContain("datum-feld");
    }
  });

  it("le calque et l'icône sont invisibles pour le lecteur d'écran", () => {
    const html = rendre({ value: "2026-09-04", onChange: () => {} });
    expect(html).toMatch(/<span class="datum-anzeige" aria-hidden="true">/);
    expect(html).toMatch(/<span class="datum-icon" aria-hidden="true">/);
  });
});

// ------------------------------------------------------------
//  ② L'INPUT NATIF SURVIT — LE CONTRAT DES 84 APPELANTS
// ------------------------------------------------------------
describe("② rien du champ natif n'est perdu", () => {
  it("l'input reste un `type=date` et porte value/min/max/required/name/id", () => {
    const html = rendre({
      value: "2026-09-04", onChange: () => {},
      min: "2026-01-01", max: "2026-12-31", required: true,
      name: "vonDatum", id: "von-datum", title: "Zeitraum von",
    });
    expect(html).toContain('type="date"');
    expect(html).toContain('value="2026-09-04"');
    expect(html).toContain('min="2026-01-01"');
    expect(html).toContain('max="2026-12-31"');
    expect(html).toContain("required");
    expect(html).toContain('name="vonDatum"');
    expect(html).toContain('id="von-datum"');
    expect(html).toContain('title="Zeitraum von"');
  });

  it("un appelant non contrôlé (`defaultValue`) voit quand même sa date", () => {
    const html = rendre({ defaultValue: "2026-09-04" });
    expect(html).toContain("04.09.2026");
    expect(html).not.toMatch(/\bleer\b/);
  });

  it("`onChange` remonte `e.target.value` TEL QUEL — l'ISO, pas l'affichage", () => {
    // Le rendu statique ne clique pas : on juge le code du composant, qui est
    // ce que 84 appelants lisent. `setGesehen` mémorise pour le calque, puis
    // l'événement d'ORIGINE repart intact vers l'appelant.
    const code = fs.readFileSync(path.join(SRC, "components", "DatumFeld.jsx"), "utf8");
    expect(code, "l'input natif doit porter le onChange")
      .toMatch(/onChange=\{\(e\)\s*=>\s*\{[^}]*onChange\(e\)/);
    expect(code, "l'événement doit repartir entier, sans être reconstruit")
      .toContain("onChange(e)");
    expect(code, "aucune conversion de la valeur avant de la rendre à l'appelant")
      .not.toMatch(/onChange\((?!e\))/);
  });
});

// ------------------------------------------------------------
//  ③ CHAÎNE — PLUS UN SEUL INPUT DE DATE NU
// ------------------------------------------------------------
describe("③ chaîne : aucun écran ne rend plus un input de date nu", () => {
  it("`<input type=\"date\"` n'existe plus hors de DatumFeld.jsx", () => {
    const coupables = [];
    for (const f of jsxDateien(SRC)) {
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      if (rel === "components/DatumFeld.jsx") continue;
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/<input\b[^>]*type="date"/g)) {
        const ligne = src.slice(0, m.index).split("\n").length;
        coupables.push(`${rel}:${ligne}`);
      }
    }
    expect(coupables,
      "chacun de ces écrans affiche encore « tt.mm.jjjj » à l'ouvrier")
      .toEqual([]);
  });

  it("chaque écran qui rend <DatumFeld> l'importe vraiment", () => {
    const fehlend = [];
    for (const f of jsxDateien(SRC)) {
      // 04.09 (18 h 50) : un BANC qui cite « <DatumFeld » dans une regex n'est pas un écran
      // (agenten-format-kosten.test.jsx a fait rougir cette loi sans qu'aucun écran ne plante).
      if (/[\\/]__tests__[\\/]/.test(f)) continue;
      const src = fs.readFileSync(f, "utf8");
      if (!/<DatumFeld[\s/>]/.test(src)) continue;
      if (!/import\s+DatumFeld\s+from\s+["'][^"']*DatumFeld\.jsx["']/.test(src))
        fehlend.push(path.relative(SRC, f).replace(/\\/g, "/"));
    }
    expect(fehlend, "un composant non importé fait planter l'écran au rendu").toEqual([]);
  });
});
