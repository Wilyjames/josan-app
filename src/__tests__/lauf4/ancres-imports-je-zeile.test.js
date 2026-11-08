// ============================================================
//  r363.6 · K1-BAU-3636-B (31.10.2026) — LA TABLE DES ANCRES LIT CHAQUE
//  IMPORT D'UNE LIGNE.
//
//  Constat (Koordinator #43 6546322549, Nr. 10 `lauf4/ecran-verbot`) : le
//  train r363.6 a régénéré ANCRES-PAR-VUE-LAUF-4.json (`liens.mjs --ancres`,
//  b8d8d3f9a) et 59 ancres que le code porte ont disparu, dont toute la vue
//  `unbest` (`bestaetigung.rueck-verwerfen`, UnbestaetigtBoard.jsx:834).
//  Cause : la carte des écrans lit les instructions de premier niveau PAR
//  LIGNE ; App.jsx:225 et :409 portent plusieurs `import` sur une ligne
//  (zeilenneutral), et seul le premier était lié. LageSchirm, JosanKnopf,
//  SchichtBestaetigung, UnbestaetigtBoard… n'avaient plus de vue.
//
//  Ce banc garde la correction (option `importsJeZeile`, que `--ancres`
//  allume) et le fait que sans l'option rien ne change pour les autres
//  relevés.
//
//  FEHLER 143 (K1-BAU-ANKER, 01.11.2026) : App rend plusieurs composants
//  sous `screen==="ma"` (UnterschriftNachgesendetHinweis, App.jsx:3150,
//  importé, avant <MA>). L'outil prenait le premier comme racine MA et
//  toutes les vues `ma:*` tombaient (① rouge). ④ garde le choix de la
//  racine sur un dépôt synthétique : importé d'abord, puis un composant
//  local avec un seul onglet, puis le vrai MA avec ses onglets.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ancresBerechnen, ANCRES_OPTS } from "../../../scripts/v10/lauf4/liens.mjs";
import { ankrenImCode } from "../../../scripts/v10/lauf4/ecran/ankren-im-code.mjs";

const BEISPIELE = [
  ["unbest", "bestaetigung.rueck-verwerfen"],
  ["unbest", "bestaetigung.rueck-validieren"],
  ["lage", "lage.schirm"],
  ["ma:plan", "bestaetigung.zeile"],
];

describe("r363.6 · la table des ancres lit chaque import d'une ligne", () => {
  it("① avec l'option de --ancres, les écrans importés en 2e position sur une ligne ont leur vue", async () => {
    expect(ANCRES_OPTS.importsJeZeile).toBe(true);
    const { parVue } = await ancresBerechnen();
    for (const [vue, anker] of BEISPIELE)
      expect(parVue.get(vue)?.has(anker), `${vue} porte ${anker}`).toBe(true);
  }, 240000);

  it("② sans l'option, la carte d'avant est inchangée (les autres relevés ne bougent pas)", async () => {
    const { parVue } = await ancresBerechnen(undefined, {});
    // 05.11.2026 : la vue unbest rend aussi le WeekPicker d'App.jsx, qui porte
    // depuis la pose des ancres « einsatzleiter-plan-semaine-naviguer » ; l'ancien
    // relevé voit donc la vue par ce composant local. Ce qu'il ne voyait pas, et
    // ne voit toujours pas, ce sont les ancres d'UnbestaetigtBoard (import en 2e position).
    for (const [, anker] of BEISPIELE.filter(([v]) => v === "unbest"))
      expect(parVue.get("unbest")?.has(anker) || false, `l'ancien relevé ne voyait pas ${anker}`).toBe(false);
  }, 240000);

  it("③ la table posée porte ces ancres (elle a été régénérée avec l'option)", () => {
    const t = ankrenImCode();
    expect(t.da).toBe(true);
    for (const [, anker] of BEISPIELE) expect(t.ancres.has(anker), anker).toBe(true);
  });

  it("④ FEHLER 143 : la racine MA est le composant sous screen===\"ma\" qui porte les onglets, pas le premier", async () => {
    const racine = mkdtempSync(join(tmpdir(), "anker-ma-wurzel-"));
    try {
      const datei = (rel, text) => { mkdirSync(join(racine, rel, ".."), { recursive: true }); writeFileSync(join(racine, rel), text); };
      datei("src/lib/roles.js", "export const DISPO_ALLOW = {};\n");
      datei("src/main.jsx", 'import App from "./legacy/App.jsx";\nexport default App;\n');
      datei("src/components/Hinweis.jsx", 'export default function Hinweis(){ return <div data-anker="hinweis.zeile">x</div>; }\n');
      datei("src/legacy/App.jsx", [
        'import Hinweis from "../components/Hinweis.jsx";',
        'function Leer({tab}){ return <div>{tab==="x"&&<span>leer</span>}</div>; }',
        "function MA({tab}){",
        "  return <div>",
        '    {tab==="plan"&&<div data-anker="plan.zeile">p</div>}',
        '    {tab==="heute"&&<div data-anker="heute.zeile">h</div>}',
        "  </div>;",
        "}",
        "export default function App({screen,view}){",
        "  return <div>",
        '    {screen==="ma"&&<Hinweis/>}',
        '    {screen==="ma"&&<Leer tab="x"/>}',
        '    {screen==="dispo"&&<div>{view==="lage"&&<div data-anker="lage.schirm">l</div>}</div>}',
        '    {screen==="ma"&&<MA tab="plan"/>}',
        "  </div>;",
        "}",
        "",
      ].join("\n"));
      const { parVue } = await ancresBerechnen(racine, ANCRES_OPTS);
      expect(parVue.get("ma:plan")?.has("plan.zeile"), "ma:plan porte plan.zeile").toBe(true);
      expect(parVue.get("ma:heute")?.has("heute.zeile"), "ma:heute porte heute.zeile").toBe(true);
      expect(parVue.has("ma:x"), "le composant local à un seul onglet n'est pas la racine MA").toBe(false);
    } finally {
      rmSync(racine, { recursive: true, force: true });
    }
  }, 240000);
});
