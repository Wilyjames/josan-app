// ============================================================
//  LAUF 3 · `feldSetzen` ET LES DEUX FORMES (08.10.2026).
//  Source jugée : scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs
//  (`alsHauswahl`, `feldSetzen`, `feldWaehlen`, `feldGrund`).
//
//  POURQUOI CE BANC EXISTE. `feldSetzen` est appelé par 45 sondes de la
//  campagne. Depuis la clause 459, deux choses y cassaient :
//   ① `.wp select` et `select.k2-in.st-sel` ne trouvent plus rien — la
//     fonction rendait « champ absent » pour un champ présent ;
//   ② quand le sélecteur trouvait QUAND MÊME le bouton de la JosanWahl, la
//     branche `HTMLInputElement` posait une propriété `value` sur un
//     `<button>` et la fonction rendait TRUE. Un oui pour un geste qui n'a
//     rien fait : c'est ce témoin-là que ce banc tient d'abord.
//
//  LE TROISIÈME DANGER, et il est subtil : `.wp select` reçoit l'INDEX de la
//  semaine comme valeur (`value={i}`, App.jsx l.3341). Sur une JosanWahl, les
//  libellés sont « KW 41 · 05.10-11.10.26 » et la valeur n'existe pas dans le
//  DOM. Un « contient » sur « 3 » attraperait « KW 43 ». La fonction REFUSE
//  donc tout ce qui n'est pas un libellé EXACT, et le dit.
// ============================================================
import { describe, test, expect } from "vitest";
import { alsHauswahl, feldSetzen, feldWaehlen, feldGrund } from
  "../../../scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs";
import { atelier, nativSelect, hauswahl, Elt } from "./hauswahl-doublure-dom.js";

const WOCHEN = [
  { wert: "0", text: "KW 40 · 28.09-04.10.26" },
  { wert: "1", text: "KW 41 · 05.10-11.10.26" },
  { wert: "2", text: "KW 42 · 12.10-18.10.26" },
  { wert: "3", text: "KW 43 · 19.10-25.10.26" },
];

/** La barre `.wp` de l'app : deux boutons de flèche et la liste au milieu. */
const wochenleiste = (form) => {
  const wp = new Elt("div", { class: "wp" });
  const zurueck = new Elt("button");
  zurueck.eigenText = "‹";
  const vor = new Elt("button");
  vor.eigenText = "›";
  if (form === "nativ") {
    const s = nativSelect({ anker: "", optionen: WOCHEN, wert: "1" });
    wp.anfuegen(zurueck, s, vor);
    return { wp, liste: s, knopf: null };
  }
  const h = hauswahl({ anker: "", optionen: WOCHEN, wert: "1", ohneAnker: true, ariaControls: "w-blatt" });
  wp.anfuegen(zurueck, h.hülle, vor);
  return { wp, liste: h.knopf, spanne: h.spanne };
};

// ------------------------------------------------------------
//  ① LA TRADUCTION DU SÉLECTEUR — pure, donc jugée pour elle-même.
// ------------------------------------------------------------
describe("① `alsHauswahl` traduit un sélecteur de balise en sélecteur de la maison", () => {
  test("témoin POSITIF — une balise nue devient le BOUTON", () => {
    expect(alsHauswahl(".wp select")).toBe(".wp .jw-knopf");
    expect(alsHauswahl("select")).toBe(".jw-knopf");
  });

  test("témoin POSITIF — les CLASSES suivent l'enveloppe, le reste suit le bouton", () => {
    // JosanWahl pose `className` sur `.jw` et tout le reste sur `.jw-knopf` :
    // mettre les classes sur le bouton ne trouverait rien.
    expect(alsHauswahl("select.k2-in.st-sel")).toBe(".jw.k2-in.st-sel > .jw-knopf");
    expect(alsHauswahl('select[data-anker="kge-art"]')).toBe('.jw-knopf[data-anker="kge-art"]');
    expect(alsHauswahl("select.inp#mois")).toBe(".jw.inp > .jw-knopf#mois");
  });

  test("témoin POSITIF — une liste de sélecteurs se traduit entière", () => {
    expect(alsHauswahl(".sec select, .modal select.inp"))
      .toBe(".sec .jw-knopf, .modal .jw.inp > .jw-knopf");
  });

  test("témoin NÉGATIF — rien à traduire rend NULL, et non le sélecteur d'origine", () => {
    for (const s of ["input.inp", ".jw-knopf", "#mois", 'textarea[name="x"]', ""]) {
      expect(alsHauswahl(s)).toBe(null);
    }
  });

  test("témoin NÉGATIF — un mot qui CONTIENT « select » n'est pas la balise `select`", () => {
    expect(alsHauswahl(".selected")).toBe(null);
    expect(alsHauswahl("div.select-wrap")).toBe(null);
  });
});

// ------------------------------------------------------------
//  ② LE GESTE, PAR LE SÉLECTEUR D'HIER.
// ------------------------------------------------------------
describe("② `feldSetzen` sert les deux formes et garde son contrat à trois valeurs", () => {
  test("témoin POSITIF — un <select> natif se pose comme avant, par sa VALEUR", async () => {
    const w = wochenleiste("nativ");
    const { page } = atelier([w.wp]);
    expect(await feldSetzen(page, ".wp select", "3")).toBe(true);
    expect(w.liste.value).toBe("3");
    expect(w.liste.getroffen).toContain("event:change");
  });

  test("témoin POSITIF — une JosanWahl est trouvée MALGRÉ le sélecteur d'hier, par son LIBELLÉ", async () => {
    const w = wochenleiste("hauswahl");
    const { page } = atelier([w.wp]);
    expect(await feldSetzen(page, ".wp select", "KW 43 · 19.10-25.10.26")).toBe(true);
    expect(w.spanne.textContent).toBe("KW 43 · 19.10-25.10.26");
    expect(feldGrund(".wp select")).toBe(null);
  });

  test("LE TÉMOIN QUI COMPTE — un INDEX posé sur une JosanWahl est REFUSÉ, jamais la semaine voisine", async () => {
    const w = wochenleiste("hauswahl");
    const { page } = atelier([w.wp]);
    // L'ancien appel des sondes : feldSetzen(page, ".wp select", String(i)).
    const r = await feldSetzen(page, ".wp select", "3");
    expect(r).toBe("option-absente");
    // « 3 » est DANS « KW 43 » : un « contient » aurait cliqué KW 43 et rendu
    // true. Rien n'a été choisi, et la semaine affichée n'a pas bougé.
    expect(w.spanne.textContent).toBe("KW 41 · 05.10-11.10.26");
    const grund = feldGrund(".wp select");
    expect(grund).toMatch(/JosanWahl \(clause 459\)/);
    expect(grund).toMatch(/la VALEUR d'une option n'existe pas dans le DOM/);
    expect(grund).toMatch(/feldWaehlen/);
    expect(grund).toMatch(/KW 43 · 19\.10-25\.10\.26/);
  });

  test("LE SECOND TÉMOIN QUI COMPTE — un bouton de la maison n'est JAMAIS rempli par un setter", async () => {
    // Le sélecteur trouve le bouton lui-même (une classe de la maison) : avant,
    // la branche HTMLInputElement posait `value` sur un <button> et rendait true.
    const h = hauswahl({ anker: "kge-art", optionen: WOCHEN, wert: "" });
    const { page } = atelier([h.hülle]);
    const r = await feldSetzen(page, ".jw-knopf", "KW 42 · 12.10-18.10.26");
    expect(r).toBe(true);
    expect(h.spanne.textContent).toBe("KW 42 · 12.10-18.10.26");
    // Et aucune propriété `value` n'a été posée sur le bouton.
    expect(h.knopf.value).toBe(undefined);
  });

  test("témoin NÉGATIF — un <select> natif sans cette valeur rend « option-absente » et dit ses options", async () => {
    const w = wochenleiste("nativ");
    const { page } = atelier([w.wp]);
    expect(await feldSetzen(page, ".wp select", "9")).toBe("option-absente");
    expect(feldGrund(".wp select")).toMatch(/KW 40 · 28\.09-04\.10\.26/);
  });

  test("témoin NÉGATIF — un champ vraiment absent rend false, et le motif ne parle pas de JosanWahl à tort", async () => {
    const { page } = atelier([new Elt("div", { class: "sec" })]);
    expect(await feldSetzen(page, ".wp select", "1")).toBe(false);
    expect(feldGrund(".wp select")).toMatch(/aucun élément \.wp \.jw-knopf/);
  });

  test("témoin NÉGATIF — un sélecteur sans `select` et sans liste de la maison rend false, avec son motif", async () => {
    const { page } = atelier([new Elt("div", { class: "sec" })]);
    expect(await feldSetzen(page, "input.inp", "7")).toBe(false);
    expect(feldGrund("input.inp")).toMatch(/ne nomme pas de <select> à traduire/);
  });

  test("un vrai champ de texte garde exactement le geste d'avant", async () => {
    const champ = new Elt("input", { class: "inp" });
    champ.value = "";
    const { page } = atelier([champ]);
    expect(await feldSetzen(page, "input.inp", "07:30")).toBe(true);
    expect(champ.getroffen).toContain("event:input");
    expect(champ.getroffen).toContain("event:change");
  });
});

// ------------------------------------------------------------
//  ③ LE GESTE NOMMÉ, pour le code neuf.
// ------------------------------------------------------------
describe("③ `feldWaehlen` rend le verdict entier, et le RANG vaut sous les deux formes", () => {
  test("témoin POSITIF — le rang 3 pose la même semaine sur les deux formes", async () => {
    const a = wochenleiste("nativ");
    const x = atelier([a.wp]);
    const rn = await feldWaehlen(x.page, ".wp select", 3);
    expect(rn.ok).toBe(true);
    expect(rn.art).toBe("nativ");
    expect(rn.text).toBe("KW 43 · 19.10-25.10.26");

    const b = wochenleiste("hauswahl");
    const y = atelier([b.wp]);
    const rh = await feldWaehlen(y.page, ".wp select", 3);
    expect(rh.ok).toBe(true);
    expect(rh.art).toBe("hauswahl");
    expect(rh.text).toBe("KW 43 · 19.10-25.10.26");
    expect(b.spanne.textContent).toBe("KW 43 · 19.10-25.10.26");
  });

  test("témoin NÉGATIF — un rang hors liste dit les DEUX tentatives, celle du sélecteur et celle de sa traduction", async () => {
    const b = wochenleiste("hauswahl");
    const { page } = atelier([b.wp]);
    const r = await feldWaehlen(page, ".wp select", 9);
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/ni « \.wp select »/);
    expect(r.grund).toMatch(/ni sa forme de la maison « \.wp \.jw-knopf »/);
    expect(b.spanne.textContent).toBe("KW 41 · 05.10-11.10.26");
  });
});
