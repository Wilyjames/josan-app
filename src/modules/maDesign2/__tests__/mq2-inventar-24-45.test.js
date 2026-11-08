// ============================================================
//  08.11 · MA-DESIGN-2c — inventaire premium (coord/uebergabe, FINITIONS-PREMIUM.md), Plan :
//   n°24 (feuille LN, Plan.jsx:744/760) : la tuile d'en-tête et « Datei wählen & hochladen » portent des icônes au
//        trait (document, trombone), plus 📄 / 📎 ; le libellé tient sur une ligne (nowrap) à 390 ;
//   n°45 (colonne détail, Plan.jsx:683) : « Neu bestätigen » / « Bestätigen » avec l'icône ✓ (dk-plan.png) ; la note
//        dit le NOM de la fonction (« Als Helfer bekommst du… »), pas le code (« Als 200 HELFER … ») ;
//   sonde ma-ln-blatt : champs DatumFeld ≥ 44, aucune émoticône, libellé entier sur une ligne, erreur bis<von visible ;
//   mutants : émoticône remise, ✓ retiré, retour au code → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { funktionsName, funktionsCode, funktionAnzeige } from "../../../lib/funktionen.js";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const LN = (src) => { const a = src.indexOf("function LnBlatt("); return src.slice(a, src.indexOf("\n}\n", a)); };
const TUILE = '<span className="mx-tic mx-q-ok">{DOK}</span>';
const DATEI = '>{KLAMMER}<span className="mx-q-einzeilig">{tt("Datei wählen & hochladen")}</span></button>';
const OK_KNOPF = 'onClick={() => antworte(e, "bestaetigt")}>{OK}{bst.st === "geaendert" ? tt("Neu bestätigen") : tt("Bestätigen")}</button>';
const ROLLE = "{tt(\"Als\")} {funktionsName(funktionsCode(e.funktion)) || funktionAnzeige(e.funktion, e.zweitfunktion).split(\" · \").pop()} {tt(\"bekommst du";
const n24 = (src) => LN(src).includes('<div className="mx-sh-f mx-q-stapel">') && LN(src).includes(TUILE) && LN(src).includes(DATEI) && !/📄|📎/.test(LN(src))
  && /const DOK = <I[ >]/.test(src) && /const KLAMMER = <I[ >]/.test(src);
const n45 = (src) => src.includes(OK_KNOPF) && src.includes(ROLLE);
const DUNKEL_PRI = 'html[data-theme="dark"] .maapp .mx-q-blatt .mx-sh-f .mx-btn.pri{background:var(--akzent);color:var(--auf-akzent)}';
const dunkelPri = (css) => css.includes(DUNKEL_PRI);
const einzeilig = (css) => /\.maapp \.mx-q-einzeilig\{[^}]*white-space:nowrap/.test(css) && !/\.maapp \.mx-q-einzeilig\{[^}]*text-overflow:ellipsis/.test(css)
  && /\.maapp \.mx-sh-f\.mx-q-stapel\{flex-direction:column-reverse\}/.test(css);   // entière : pile, jamais coupée

describe("MA-DESIGN-2c · inventaire n°24 et n°45 (Plan)", () => {
  it("n°24 : icônes au trait dans la feuille LN, libellé sur une ligne", () => {
    expect(n24(PLAN)).toBe(true);
    expect(einzeilig(MQ2_CSS)).toBe(true);
  });
  it("n°45 : ✓ sur le bouton de confirmation ; la note nomme la fonction", () => {
    expect(n45(PLAN)).toBe(true);
    expect(funktionsName(funktionsCode("200 HELFER"))).toBe("Helfer");
    expect(funktionAnzeige("200 HELFER", "").split(" · ").pop()).toBe("200 HELFER");   // ce que la note disait avant
  });
  it("n°4 + n°24, sonde navigateur (ma-ln-blatt, clair/sombre 320/390/1440) : 0 ; le mutant (pied non empilé) rouge", () => {
    const j = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
    const ok = j("ma-ln-blatt.json"); const mu = j("ma-ln-blatt-mutant.json");
    expect(Object.keys(ok.tailles)).toEqual(["hell-320", "hell-390", "hell-1440", "dunkel-320", "dunkel-390", "dunkel-1440"]);
    expect(ok.mutant).toBe(false); expect(ok.rot).toBe(0);
    expect(mu.mutant).toBe(true);
    for (const k of ["hell-320", "hell-390", "dunkel-320", "dunkel-390"]) expect(mu.tailles[k].map((r) => r.art), k).toContain("zeile");
  });
  it("C (css2 pdan) : en sombre, le bouton principal des feuilles prend l'or (fond ≥ 3:1, texte ≥ 4,5:1, sonde « kontrast »)", () => {
    expect(dunkelPri(MQ2_CSS)).toBe(true);
    expect(dunkelPri(MQ2_CSS.replace(DUNKEL_PRI, ""))).toBe(false);   // mutant : la règle retirée → rouge
  });
  it("mutants → rouge", () => {
    expect(n24(PLAN.replace(TUILE, '<span className="mx-tic mx-q-ok"><Emo z="📄" /></span>'))).toBe(false);
    expect(n24(PLAN.replace(DATEI, '><Emo z="📎" /> {tt("Datei wählen & hochladen")}</button>'))).toBe(false);
    expect(n45(PLAN.replace(OK_KNOPF, OK_KNOPF.replace(">{OK}{", ">{")))).toBe(false);
    expect(n45(PLAN.replace(ROLLE, "{tt(\"Als\")} {funktionAnzeige(e.funktion, e.zweitfunktion).split(\" · \").pop()} {tt(\"bekommst du"))).toBe(false);
    expect(einzeilig(MQ2_CSS.replace(/(\.maapp \.mx-q-einzeilig\{[^}]*)white-space:nowrap/, "$1"))).toBe(false);
  });
});
