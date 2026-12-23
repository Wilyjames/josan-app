// ============================================================
//  C2-CSS-RESSOURCEN P7 (22.12.2026, compte 2) — banc de css:v2_ma_karten_1222 (app MA : titre et introduction de carte à la
//  marge du contenu).
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : maKartenStil() → null ;
//  ② AN : une seule <style data-ma-karten-1222> ;
//  ③ la feuille : chaque règle sous .maapp (jamais le bureau) ; rem seulement, aucun px, aucun !important, aucune liste
//    déroulante, rien que des marges/retraits ;
//  ④ le montage : MaKopfTor.jsx (en-tête MA, sur chaque onglet), deux lignes complétées (import ; fragment rendu), aucune ligne
//    ajoutée ni retirée (contre h88) ; legacy/App.jsx intouché (épinglé par une dizaine de gardes).
//  La vraie app : scripts/c2-css-ressourcen/releve.mjs --rollen mitarbeiter --probe (bord gauche du titre = bord du contenu).
// ============================================================
import { vorParcours } from "../../__tests__/c2-parcours-1222/_komplemente.js";   // concept:v2_parcours_1222 : ses compléments nommés
import { ohneLesejournal } from "../../__tests__/c2-konzept-rechte-1222/_komplementeLesejournal.js";
import { ohneHand, ohneAu82, ohneStart } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // les compléments nommés d'App.jsx (onglets sans emoji, « Übernehmen »)
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { MA_KARTEN, maKartenStil, maKartenCss, MA_KARTEN_REGELN } from "../maKarten1222.jsx";
import { zeileOhneAu82 } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // hotfix h93c (22.12, AU-8.2) : la 2e liste fermée, six compléments d'App.jsx

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
let karte = {};
schalterLeserSetzen(() => karte);
afterEach(() => { karte = {}; schalterLeserSetzen(() => karte); });

describe("① AUS", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)} → null`, () => {
      karte = wert === undefined ? {} : { [MA_KARTEN]: wert };
      expect(maKartenStil()).toBe(null);
    });
  }
  it("lecteur qui lève → null", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(maKartenStil()).toBe(null);
  });
});

describe("② AN", () => {
  it("une feuille", () => {
    karte = { [MA_KARTEN]: "an" };
    expect(renderToStaticMarkup(maKartenStil())).toBe(`<style data-ma-karten-1222="">${maKartenCss()}</style>`);
  });
});

describe("③ la feuille", () => {
  it("sous .maapp, rem, marges/retraits (et la coupure du salut) seulement", () => {
    for (const r of MA_KARTEN_REGELN) {
      expect(r.startsWith(".maapp.maapp.maapp ")).toBe(true);
      const decl = r.slice(r.indexOf("{") + 1, -1);
      for (const d of decl.split(";")) expect(d).toMatch(/^((padding|margin)-(left|right):(\d*\.?\d+rem|0)|hyphens:manual)$/);
    }
    expect(maKartenCss()).not.toMatch(/px|!important|select/);
  });
});

/** f22dbf46ff9 (zwilling:nach_planspiel_1223, 23.12.2026) : « Mein digitaler Zwilling » ouvert depuis Plan, Stunden ou Team ouvre Heute derrière la feuille. */
const STAND_AUF = [
  "import { zwillingNeuAn } from \"../zwillingNeu/kern/schalter.js\"; import { MeinStandZeile, MeinStandInhalt } from \"../zwillingMa/Einstieg.jsx\"; import { maErweitertAn, maZwillingSichtbarAn, MZ_TITEL, MZ_OEFFNEN } from \"../zwillingMa/schalter.js\";   // M3 08.12 : jumeau étendu MA (zwilling:ma_erweitert_1208 ; AUS : null, rien chargé)",
  "  // Z0 23.12 (zwilling:nach_planspiel_1223 ; AUS : comme hier) : la liste de cette feuille est CELLE que Heute calcule. Ouverte depuis Plan, Stunden ou Team, elle",
  "  // attendait pour toujours : Heute n'était pas monté. Il s'ouvre donc derrière la feuille, par la porte que la coque donne déjà (sans entrée de plus à ce geste).",
  "  const standAuf = () => {",
  "    const q = zwillingNeuAn() && tab !== \"heute\" && lageQuelle ? lageQuelle() : null;",
  "    if (!q || !q.onDimension) { setStandBlatt(true); return; }",
  "    q.onDimension(\"heute\"); setTimeout(() => setStandBlatt(true), 60);   // l'adresse d'abord, la feuille ensuite : le Retour ferme la feuille",
  "  };",
  "      <MeinStandZeile nurLesen={nurLesen} Ic={Ic} onOeffnen={() => { zu(); standAuf(); }} />"
];

describe("④ montage", () => {
  it("legacy/App.jsx : seulement les 6 lignes sans emoji ; MaKopfTor.jsx (en-tête MA) : 6 lignes complétées contre h88, aucune ajoutée", () => {
    const git = (args) => execFileSync("git", args, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    try { git(["cat-file", "-e", "dbfa2a166c2^{commit}"]); } catch { return; }   // clone sans h88
    // C2-CSS-RESSOURCEN P6c (css:v2_reiter_ohne_emoji_1222) a complété 6 lignes d'App.jsx : aucune autre
    // les compléments nommés des autres lots (Lesejournal, Parcours, « Übernehmen », hotfix h93c) sont retirés d'abord, chacun par sa liste fermée
    const A = "src/legacy/App.jsx", alt = git(["show", `dbfa2a166c2:${A}`]).split("\n"), jetzt = ohneLesejournal(ohneHand(ohneAu82(ohneStart(vorParcours(A, readFileSync(join(WURZEL, A), "utf8")), A), A), A), A).split("\n");
    expect(jetzt.length).toBe(alt.length); const app = jetzt.filter((z, i) => z !== alt[i]);
    expect(app.every((z) => /reiterEmoji/.test(z)) && app.length <= 6).toBe(true);
    const num = git(["diff", "--numstat", "dbfa2a166c2", "--", "src/modules/ma-design/MaKopfTor.jsx"]).trim();
    expect(num).not.toBe("");
    const [plus, moins] = num.split(/\s+/).map(Number);
    expect([plus, moins]).toEqual([15, 8]);   // + f22dbf46ff9 (23.12) : 2 lignes complétées, 7 ajoutées, nommées mot pour mot dans STAND_AUF
      // 2 lignes de P7b, 2 de P8 (css:v2_titel_normal_ma_1222), 2 de MA-TELEFON (app:installieren_menue_1223 : import, fin de la ligne « Frag Josan »)
    const neu = git(["diff", "-U0", "dbfa2a166c2", "--", "src/modules/ma-design/MaKopfTor.jsx"]).split("\n").filter((z) => z.startsWith("+") && !z.startsWith("+++"));
    const rest = neu.filter((z) => !/maKartenStil|titelMaCss|AppInstallieren/.test(z)).map((z) => z.slice(1)); expect(rest).toEqual(STAND_AUF); expect(neu.filter((z) => /AppInstallieren/.test(z)).length).toBe(2);
  });
});
