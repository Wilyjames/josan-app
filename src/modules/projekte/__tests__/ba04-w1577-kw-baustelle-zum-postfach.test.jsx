// m1/ba-04-chantier-1111 (11.11.2026) — AUDIT MÉTIER, Wortlaut docs/ANFORDERUNGEN-WORTLAUT.md:1575-1577 :
//  « ÜBERSICHT OPTIMISÉE … tableau par PÉRIODE … une KW dépliée montre ses Baustellen avec lien vers le
//  Postfach existant. » Obtenu : la KW dépliée montrait ses Baustellen en TEXTE, sans lien (statut INCOMPLET).
//  Attendu : chaque Baustelle porte un bouton qui ouvre le Baustellen-Postfach (vue `postfach`) sur SA clé
//  `<KW>|<Kasten>` (la clé que le Postfach connaît déjà, App.jsx l.12196 `baustelleKey`).
//  Banc de COMPORTEMENT : le onClick est pris tel qu'écrit dans la source et exécuté.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

describe("W:1577 · la Baustelle d'une KW dépliée mène au Postfach", () => {
  it("le bouton existe sur la ligne de Baustelle et pose la cible `postfach` = clé du Kasten", () => {
    const i = SRC.indexOf('className="pj-bst"');
    expect(i).toBeGreaterThan(0);
    const zeile = SRC.slice(i, SRC.indexOf("</tr>", i));
    const m = zeile.match(/data-anker="projekte\.kw-postfach"[^>]*onClick=\{(\(\) => .*?\))\}><LinienIcon name="inbox"/);   // 04.12 (M11, PROJEKT-FORMAT-1204, M3 : « pas d'emoji, icônes du design system ») : l'emoji devient l'icône au trait de la maison
    expect(m, "bouton « Postfach » absent de la ligne de Baustelle").toBeTruthy();
    const gerufen = [];
    new Function("zuSchirm", "bst", `return (${m[1]});`)((v, k, o) => { gerufen.push([v, k, o]); }, { key: "09.11-15.11.26|3" })();
    expect(gerufen).toEqual([["postfach", "09.11-15.11.26|3", { aktuelleView: "projekte" }]]);
  });
});
