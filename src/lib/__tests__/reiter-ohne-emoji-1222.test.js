// ============================================================
//  C2-CSS-RESSOURCEN P6 (22.12.2026, compte 2) — banc de css:v2_reiter_ohne_emoji_1222 (onglets intérieurs sans emoji).
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : reiterEmoji(e) === e ; AN : "" ;
//  ② les sites : dans les 4 fichiers, chaque emoji d'onglet .seg2 passe par reiterEmoji("… ") ; remettre l'emoji nu à la place
//    de l'appel redonne le fichier de la prod h88 à l'octet (hors la ligne d'import complétée) : AUS rend les mêmes nœuds ;
//  ③ plus aucun emoji nu en tête d'un onglet .seg2 de ces fichiers (dans les vues Kraftstoff / Material de legacy/App.jsx).
// ============================================================
import { vorParcours } from "../../__tests__/c2-parcours-1222/_komplemente.js";   // concept:v2_parcours_1222 : ses compléments nommés
import { ohneHand, ohneStart } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // PLAN 22.12 : les deux compléments nommés de « Übernehmen »
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { reiterEmoji, REITER_OHNE_EMOJI, _ohneEmojiZuruecksetzen } from "../ohneEmoji1222.js";
import { ohneLesejournal } from "../../__tests__/c2-konzept-rechte-1222/_komplementeLesejournal.js";
import { ohneAu82 } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // hotfix h93c (22.12, AU-8.2) : la 2e liste fermée, six compléments d'App.jsx

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _ohneEmojiZuruecksetzen(); };
afterEach(() => setzen({}));
const BASIS = "dbfa2a166c2";   // prod h88
const SITES = { "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": 10, "src/modules/kraftstoff/components/KraftstoffBereich.jsx": 1,
  "src/modules/unterkunft/components/UnterkunftBereich.jsx": 9, "src/legacy/App.jsx": 7 };
const E = "[\\u{1F300}-\\u{1FAFF}\\u2600-\\u27BF\\u2190-\\u21FF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2696]\\uFE0F?";

describe("① la clé", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`AUS (${JSON.stringify(wert)}) : l'emoji tel quel`, () => {
      setzen(wert === undefined ? {} : { [REITER_OHNE_EMOJI]: wert });
      expect(reiterEmoji("📥 ")).toBe("📥 ");
    });
  }
  it("lecteur qui lève → tel quel", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _ohneEmojiZuruecksetzen();
    expect(reiterEmoji("🧭 ")).toBe("🧭 ");
  });
  it("AN : rien", () => { setzen({ [REITER_OHNE_EMOJI]: "an" }); expect(reiterEmoji("📥 ")).toBe(""); });
  it("AUS : un bouton rend le même HTML qu'avec l'emoji écrit nu", () => {
    const tt = (s) => s;
    const alt = renderToStaticMarkup(createElement("button", null, "📥 ", tt("Postfach")));
    expect(renderToStaticMarkup(createElement("button", null, reiterEmoji("📥 "), tt("Postfach")))).toBe(alt);
    setzen({ [REITER_OHNE_EMOJI]: "an" });
    expect(renderToStaticMarkup(createElement("button", null, reiterEmoji("📥 "), tt("Postfach")))).toBe("<button>Postfach</button>");
  });
});

describe("② les sites : l'emoji d'hier, rien d'autre", () => {
  for (const [f, n] of Object.entries(SITES)) {
    it(`${f} : ${n} onglet(s), retour à h88 à l'octet`, () => {
      const jetzt = readFileSync(join(WURZEL, f), "utf8");
      expect((jetzt.match(/\{reiterEmoji\("/g) || []).length).toBe(n);
      let basis;
      try { basis = execFileSync("git", ["show", `${BASIS}:${f}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }); }
      catch { return; }   // clone superficiel sans h88 : la contre-épreuve n'est pas jouable
      const zurueck = ohneAu82(ohneHand(ohneStart(jetzt, f), f), f).replace(/\{reiterEmoji\("([^"]*)"\)\}/g, "$1").replace(/ import \{ reiterEmoji \} from "[^"]*ohneEmoji1222\.js";/, "");
      expect(ohneLesejournal(vorParcours(f, zurueck), f)).toBe(basis);   // concept:v2_lesejournal_1222 : ses quatre compléments nommés
    });
  }
});

describe("③ plus d'emoji nu en tête d'un onglet .seg2", () => {
  it("dans les 4 fichiers", () => {
    for (const f of Object.keys(SITES)) {
      const s = readFileSync(join(WURZEL, f), "utf8");
      for (const m of s.matchAll(/className=\{?["`][^"`]*\bseg2\b/g)) {
        const ln = s.slice(0, m.index).split("\n").length;
        if (f.endsWith("App.jsx") && !(ln >= 14983 && ln < 15960)) continue;
        const blk = s.slice(m.index, m.index + 6000); const ende = blk.indexOf("</div>");
        expect(new RegExp(`>\\s*${E}\\s+\\{tt\\(`, "u").test(blk.slice(0, ende > 0 ? ende : 3000)), `${f}:${ln}`).toBe(false);
      }
    }
  });
});
