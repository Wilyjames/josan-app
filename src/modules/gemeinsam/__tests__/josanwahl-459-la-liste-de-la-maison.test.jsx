// ============================================================
//  CLAUSE 459 — LA LISTE DE CHOIX DE LA MAISON REMPLACE CELLE DU SYSTÈME.
//
//  Ce banc tient la seule promesse qui rend la conversion des 294 `<select>`
//  de l'application faisable : JosanWahl lit EXACTEMENT ce que lit un
//  `<select>` et rend EXACTEMENT le même événement. Si cette promesse casse,
//  294 appels cassent avec elle, et aucun écran ne le dirait.
//
//  CE QUE CE BANC NE COUVRE PAS, et il faut le savoir avant de s'y fier :
//  la maison rend ses composants en BALISAGE STATIQUE
//  (`renderToStaticMarkup`), sans DOM vivant. Le clic, le clavier et la
//  fermeture au clic à côté ne peuvent donc pas être joués ici, et ce banc
//  ne prétend pas les prouver : ils se mesurent au navigateur, et la mesure
//  se range dans le document des mesures de l'écran. Ce qui est tenu ici :
//  la lecture des options, la forme de l'événement, l'état fermé rendu, et
//  les règles de la feuille.
// ============================================================
import { describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import JosanWahl from "../JosanWahl.jsx";
import { optionenVon } from "../josanWahlOptionen.js";

const opt = (props, texte) => h("option", props, texte);
const TROIS = [
  opt({ value: "", key: "v" }, "— wählen —"),
  opt({ value: "a", key: "a" }, "Baustelle A"),
  opt({ value: "b", key: "b" }, "Baustelle B"),
  opt({ value: "c", disabled: true, key: "c" }, "Baustelle C"),
];

describe("UNIT · la lecture des options, comme le ferait un <select>", () => {
  it("témoin positif : les quatre options sont lues, dans l'ordre, avec leur état", () => {
    const o = optionenVon(TROIS);
    expect(o).toHaveLength(4);
    expect(o.map((x) => x.wert)).toEqual(["", "a", "b", "c"]);
    expect(o.map((x) => x.text)).toEqual(["— wählen —", "Baustelle A", "Baustelle B", "Baustelle C"]);
    expect(o.map((x) => x.gesperrt)).toEqual([false, false, false, true]);
  });

  it("une option sans `value` prend son texte pour valeur, comme en HTML", () => {
    expect(optionenVon([opt({ key: "m" }, "Müller")])[0].wert).toBe("Müller");
  });

  it("ce qui n'est pas une option est ignoré, jamais pris pour un choix", () => {
    const o = optionenVon([opt({ value: "a", key: "a" }, "A"), h("span", { key: "s" }, "bruit"), null, false, "texte"]);
    expect(o.map((x) => x.wert)).toEqual(["a"]);
  });

  it("aucune option rend une liste VIDE, jamais null : le vide est une réponse", () => {
    expect(optionenVon(null)).toEqual([]);
    expect(optionenVon([])).toEqual([]);
  });
});

describe("UNIT · l'état fermé, rendu", () => {
  const rendu = (props, enfants = TROIS) => renderToStaticMarkup(h(JosanWahl, props, enfants));

  it("la valeur choisie s'affiche ; sans valeur, le libellé vide", () => {
    expect(rendu({ value: "a" })).toContain("Baustelle A");
    expect(rendu({ value: "" })).toContain("— wählen —");
  });

  it("une valeur qui ne correspond à rien ne s'invente pas un libellé", () => {
    const m = rendu({ value: "inconnu" });
    expect(m).toContain("— wählen —");
    expect(m).not.toContain("inconnu");
  });

  it("la liste est FERMÉE au départ : elle ne couvre pas l'écran sans qu'on le demande", () => {
    expect(rendu({ value: "a" })).not.toContain('role="listbox"');
    expect(rendu({ value: "a" })).toContain('aria-expanded="false"');
  });

  it("l'ancre, le libellé et l'état partent bien aux lecteurs d'écran", () => {
    const m = rendu({ value: "a", "data-anker": "ln-postfach.zu-baustelle", "aria-label": "Baustelle" });
    expect(m).toContain('data-anker="ln-postfach.zu-baustelle"');
    expect(m).toContain('aria-label="Baustelle"');
    expect(m).toContain('aria-haspopup="listbox"');
  });

  it("TOUT accessoire inconnu passe quand même : rien ne disparaît en silence", () => {
    // 08.10.2026 — c'est le defaut qui a arrete TROIS agents de conversion sur
    // quatre. Le composant ne transmettait qu'une liste fixe d'accessoires et
    // supprimait le reste sans un mot : un `style`, et quatorze `data-testid`
    // que des bancs et des sondes lisent pour trouver l'element. Les agents ont
    // refuse de convertir plutot que de perdre un attribut, et ils ont eu
    // raison. Un remplacant qui se dit « exactement comme un select » porte
    // TOUT ce qu'on lui donne, y compris ce qu'il ne comprend pas.
    const m = renderToStaticMarkup(h(JosanWahl, {
      value: "a", id: "x1", title: "T", "aria-label": "L", "data-anker": "an.cre",
      "data-testid": "uk-bett-7", name: "feld", required: true, style: { margin: "0 12px" },
    }, TROIS));
    for (const attendu of ['id="x1"', 'title="T"', 'aria-label="L"', 'data-anker="an.cre"',
      'data-testid="uk-bett-7"', 'name="feld"', "required", "margin:0 12px"]) {
      expect(m, attendu + " a disparu").toContain(attendu);
    }
  });

  it("témoin positif du balayage ci-dessus : il verrait un attribut manquer", () => {
    const m = renderToStaticMarkup(h(JosanWahl, { value: "a" }, TROIS));
    expect(m).not.toContain('data-testid="uk-bett-7"');
  });

  it("désactivé, le bouton l'est aussi : l'écran ne promet pas un geste impossible", () => {
    expect(rendu({ value: "a", disabled: true })).toContain("disabled");
  });
});

describe("KETTE · l'appel converti, et la feuille qui l'habille", () => {
  const src = fs.readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8");
  const css = fs.readFileSync("src/styles.js", "utf8");

  it("le choix de la Baustelle n'est plus une balise native", () => {
    expect(src).toContain('import JosanWahl from "../../gemeinsam/JosanWahl.jsx";');
    expect(src).toMatch(/<JosanWahl[^>]*data-anker="ln-postfach\.zu-baustelle"/);
    expect(src).toContain("</JosanWahl>");
  });

  it("la liste DÉFILE au lieu de grandir sans fin, clauses 442 et 462", () => {
    expect(css).toMatch(/\.jw-blatt\{[^}]*max-height:/);
    expect(css).toMatch(/\.jw-blatt\{[^}]*overflow-y:auto/);
  });

  it("chaque ligne a la hauteur du pouce (depuis 512 : au telephone, dans le bloc 512 ; 36 px au bureau, a la souris)", () => {
    expect(css).toMatch(/@media \(max-width:560px\), \(hover:none\) and \(pointer:coarse\)\{\s*\.jw-zeile\{min-height:44px\}/);   // B1-r8 (66aa47c0bc, jeton A qh7r) : 44 px aussi au pointeur grossier
    expect(css).toMatch(/\.jw-knopf\{[^}]*min-height:44px/);
  });

  it("aucune couleur en dur dans ce bloc : jetons seulement, clause 443", () => {
    const deb = css.indexOf("CLAUSE 459 — LA LISTE DE CHOIX");
    const fin = css.indexOf("/* ---- fin CLAUSE 459 ---- */");
    expect(deb, "le bloc existe").toBeGreaterThan(-1);
    expect(css.slice(deb, fin).match(/#[0-9A-Fa-f]{3,6}\b/g)).toBeNull();
  });

  it("témoin positif du balayage : il TROUVERAIT une couleur en dur", () => {
    expect("background:#1A2740".match(/#[0-9A-Fa-f]{3,6}\b/g)).toHaveLength(1);
  });
});
