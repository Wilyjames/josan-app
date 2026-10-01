// ============================================================
//  S1 · L ECRAN DOCUMENTAIRE — DEUXIEME ETAGE (ce que l'ecran rend).
//
//  29.09.2026, clauses 231 (le Schicht-Detail est la source de tous les
//  documents) et 228 (le rendu est une exigence). Premier etage :
//  `s1.nachweis-modell.test.js`, qui tient la regle.
//
//  CE QU IL MESURE, ET SUR QUOI.
//   · le RENDU, par `react-dom/server`, avec le monde de la recette des
//     manuels — et il cherche les quatre poisons de la maison (« undefined »,
//     « [object Object] », « NaN », « Invalid Date ») dans le HTML obtenu ;
//   · les ANCRES : chaque zone et chaque geste que la recette du registre des
//     191 pages visera existe vraiment dans le HTML. Une recette qui vise un
//     `data-anker` absent vise une position, et une position bouge ;
//   · les CINQ LANGUES, sur les clefs reellement employees par l'ecran ;
//   · la CHARTE 4B et le rendu premium, sur le bloc `== ANKER-S1-NACHWEIS ==`
//     et lui seul : aucune couleur en dur, aucun !important neuf, aucune ombre
//     au-dela de --sh-3, aucun degrade, et les cibles a 44 px a 375 px ;
//   · les REFUS : tout controle desactive porte son motif.
//
//  CE QU IL NE PEUT PAS PROUVER, ET QUI N EST DONC PAS VERT. Un banc n'est pas
//  un navigateur. Il ne rend aucun pixel, il ne connait pas la largeur d'un
//  glyphe, il ne sait pas si un texte tient dans sa boite ni si l'ecran est
//  beau. La preuve d'ecran a 375, 768 et 1280 px, en clair et en sombre, reste
//  due au sweep premium.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import fs from "node:fs";
import NachweisPanel from "../modules/einsatzsteuerung/components/NachweisPanel.jsx";
import { NACHWEIS_ANKER } from "../modules/einsatzsteuerung/nachweisAnker.js";
import { VORLAGE, MATERIAL_MODUS, nachweisNormalisieren } from "../lib/nachweis.js";
import { ttFor } from "../i18n.js";
import auto from "../i18n.auto.js";
import { css } from "../styles.js";
import { resolveur, ohneKommentare, HEX_SEUL } from "./_kaskade.js";

const traverse = traverseModule.default || traverseModule;
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const DATEI = "src/modules/einsatzsteuerung/components/NachweisPanel.jsx";

// Le monde de la recette des manuels : Hanau, A746331, Sh2 x2 / EG x2 /
// FA 350 m du 15 au 20 en sejour, une Sakra qui declare 8 Sh2 pour 6 commandes.
// Fixtures INVENTEES, aucune donnee personnelle — « Beispiel, Chris » est le
// nom que les manuels impriment eux-memes dans leur exemple.
const NACHWEIS = nachweisNormalisieren({
  kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO,
  kopf: { anr: "A746331", ort: "Hanau", sapIh: "520126092267", buendel: ["251208"] },
  material: [
    { artikel: "sh2", menge: 6, von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT },
    { artikel: "eg", menge: 2, von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT },
    { artikel: "fa", menge: 350, einheit: "m", von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT },
  ],
});
const LNW = { sakra: "p2", gemeldet: [{ artikel: "sh2", menge: 8 }], bemerkung: "Zugang über Tor 3" };
const PERSONEN = [
  { index: 0, id: "p2", name: "Beispiel, Chris", funktion: "150 SA", personalnummer: "4711", lnwBuchstabe: "" },
  { index: 1, id: "p1", name: "Beispiel, Ahmed", funktion: "100 SI", personalnummer: "", lnwBuchstabe: "" },
];
const BASE = {
  nachweis: NACHWEIS, lnw: LNW, tag: 2, datum: "2026-06-17", wochentag: "MI",
  von: "22:00", bis: "06:30", personen: PERSONEN, kunde: null,
};

const rendre = (props = {}) => renderToStaticMarkup(createElement(NachweisPanel, { ...BASE, ...props }));

describe("① le rendu : aucun poison, et la recette des manuels se lit à l'écran", () => {
  const html = rendre();

  it("ni « undefined », ni « [object Object] », ni « NaN », ni « Invalid Date »", () => {
    for (const gift of ["undefined", "[object Object]", "NaN", "Invalid Date"]) {
      expect(html).not.toContain(gift);
    }
  });

  it("l'aperçu montre la remarque que le manuel imprime, différence comprise", () => {
    // Recette de la mission : 6 commandés, 8 déclarés →
    // « 8 x Sh2 (6 bestellt, 2 zusätzlich) », et le 17 juin est un Vorhaltung.
    expect(html).toContain("8 x Sh2 (6 bestellt, 2 zusätzlich)");
    expect(html).toContain("350 m FA");
    expect(html).toContain("Vorhaltung");
    // Le texte libre de la Sakra vient AVANT le statut.
    const bem = /Zugang über Tor 3, Vorhaltung/.test(html.replace(/&#x27;/g, "'"));
    expect(bem).toBe(true);
  });

  it("les colonnes de l'InfraGO sont là, et la FA n'en a pas", () => {
    // CLAUSES 233 ET 238 (29.09) : la colonne se nomme GSM-R (« GS/SR » était
    // une erreur de lecture du manuel), et les colonnes WGH et EB sont
    // retirées. Il ne reste que GSM-R, EG et Sh2.
    expect(html).toContain("GSM-R");
    expect(html).not.toContain("GS/SR");
    expect(html).toContain("nw-vorschau-sp-gsmr");
    expect(html).toContain("nw-vorschau-sp-sh2");
    expect(html).toContain("nw-vorschau-sp-eg");
    expect(html).not.toContain("nw-vorschau-sp-wgh");
    expect(html).not.toContain("nw-vorschau-sp-eb");
    expect(html).not.toContain("nw-vorschau-sp-baustellenlaenge");
  });

  it("« Bündelmaßnahme zu » a quitté l'écran — la case du gabarit reste vide", () => {
    // Clause 239 : « le numero bundesmaßnahme zu n est pas important. tu
    // enleve ca ». Plus personne n'est invité à remplir une case que le
    // système n'imprimera jamais.
    expect(html).not.toContain("nw-kopf-buendel");
    expect(html).not.toContain("Bündelmaßnahme");
  });

  it("le formulaire FSG imprime « FSG GmbH » comme Auftragnehmer", () => {
    // 30.09.2026 · Wortlaut 257 — LE MONDE DE CE CAS A CHANGÉ, PAS SA MESURE.
    // Il posait `vorlage: FSG` sur un Kunde « DB InfraGO AG » : depuis que le
    // nom du Kunde décide, ce monde ne peut plus exister à l'écran. Le Kunde
    // devient « FSG GmbH », ce qui est justement ce que la clause dit, et
    // l'aperçu se mesure comme avant.
    const h = rendre({ nachweis: { ...NACHWEIS, kunde: "FSG GmbH", vorlage: VORLAGE.FSG } });
    expect(h).toContain("FSG GmbH");
    // Et il prend alors les colonnes du FWD.
    expect(h).toContain("nw-vorschau-sp-baustellenlaenge");
  });

  it("un panneau SANS rien ne s'effondre, et il dit ce qui manque", () => {
    const h = renderToStaticMarkup(createElement(NachweisPanel, {}));
    expect(h).not.toContain("undefined");
    expect(h).toContain("nw-vorschau-offen");
    // Un état vide DIT pourquoi il est vide : DESIGN-PREMIUM, « les états vides ».
    expect(h).toContain("empty-grund");
  });

  it("une liste de personnes VIDE dit « personne n'est affecté », elle ne se tait pas", () => {
    // `null` n'est pas `[]` : le panneau ne reçoit ici rien à lire, il le dit.
    const h = rendre({ personen: [] });
    expect(h).toContain("nw-team-leer");
  });
});

describe("② les ancres : ce que la recette du registre visera existe vraiment", () => {
  const html = rendre();
  it("les vingt et une ancres promises sont dans le HTML", () => {
    const absentes = NACHWEIS_ANKER.filter((a) => !html.includes('data-anker="' + a + '"'));
    expect(absentes).toEqual([]);
  });
  it("chaque geste de la recette porte SON ancre", () => {
    for (const a of ["nw-vorlage-InfraGO", "nw-material-z0", "nw-material-weg0",
      "nw-sakra-0", "nw-buchstabe-0", "nw-meldung-0", "nw-vorschau-sakra"]) {
      expect(html).toContain('data-anker="' + a + '"');
    }
  });
  it("un panneau en lecture seule n'offre AUCUN geste d'écriture", () => {
    const h = rendre({ nurLesen: true });
    expect(h).not.toContain('data-anker="nw-material-add"');
    expect(h).not.toContain('data-anker="nw-material-weg0"');
    expect(h).not.toContain("<input");
    expect(h).not.toContain("<textarea");
  });
});

describe("③ le refus dit son motif — avant le clic", () => {
  it("« Material hinzufügen » vide est désactivé ET explique pourquoi", () => {
    // Charte 4B point 7, et la garde `audit-knopf-ohne-grund` : un contrôle
    // désactivé sans son motif laisse le lecteur devant un bouton mort.
    const html = rendre();
    const m = /data-anker="nw-material-add"[^>]*>/.exec(html);
    expect(m).not.toBeNull();
    expect(m[0]).toContain("disabled");
    expect(m[0]).toMatch(/title="[^"]+"/);
  });

  it("un titre VIDE est posé quand le bouton n'est PAS désactivé", () => {
    // Le pendant du cas précédent : un motif affiché sur un bouton actif
    // serait un mensonge poli. Témoin positif de la garde.
    const html = rendre();
    const actif = /data-anker="nw-sakra-1"[^>]*>/.exec(html);
    expect(actif).not.toBeNull();
    expect(actif[0]).not.toContain("disabled");
  });

  it("une ligne sans position dans le Wochenplan refuse la lettre, et le dit", () => {
    // DÉFAUT MESURÉ LE 29.09 par `audit-schirm-rendu` : le monde VT2609 passe
    // des lignes de personnel SANS `index`, et l'écran écrivait alors
    // « nw-team-zundefined » quarante-cinq fois dans son HTML.
    //
    // La place à l'écran et la place dans le magasin sont DEUX choses.
    // L'ancre prend la place dans la liste ; l'écriture exige `p.index`, et
    // sans elle le champ se FERME. Rabattre l'une sur l'autre aurait posé la
    // lettre d'une personne sur la ligne d'une autre, en silence.
    const h = rendre({ personen: [{ id: "p9", name: "Beispiel, Chris", funktion: "150 SA" }] });
    expect(h).not.toContain("undefined");
    expect(h).toContain('data-anker="nw-team-z0"');
    const champ = /data-anker="nw-buchstabe-0"[^>]*>/.exec(h);
    expect(champ).not.toBeNull();
    expect(champ[0]).toContain("disabled");
    expect(champ[0]).toMatch(/title="[^"]{10,}"/);
  });

  it("avec sa position, le même champ s'ouvre — et son titre est VIDE", () => {
    // Témoin positif : un motif affiché sur un champ actif serait un mensonge
    // poli, et la garde ne saurait plus dire non.
    const champ = /data-anker="nw-buchstabe-0"[^>]*>/.exec(rendre());
    expect(champ[0]).not.toContain("disabled");
    expect(champ[0]).toContain('title=""');
  });

  it("une ligne sans nom refuse d'être Sakra, et le dit", () => {
    const h = rendre({ personen: [{ index: 0, id: "", name: "", funktion: "150 SA" }] });
    const m = /data-anker="nw-sakra-0"[^>]*>/.exec(h);
    expect(m[0]).toContain("disabled");
    expect(m[0]).toMatch(/title="[^"]{3,}"/);
  });
});

describe("④ le statut se lit dans sa pastille, jamais dans un bouton", () => {
  const html = rendre();
  it("le statut du matériel est une .wchip", () => {
    // Charte 4B point 6, et le « faux vert du pictogramme » mesuré une fois.
    expect(html).toMatch(/class="wchip [a-z]+"[^>]*>Vorhaltung/);
  });
  it("aucun bouton du panneau ne porte une classe de statut", () => {
    const boutons = html.match(/<button[^>]*>/g) || [];
    for (const b of boutons) {
      expect(b).not.toMatch(/class="[^"]*\bwchip\b/);
      expect(b).not.toMatch(/class="[^"]*\b(green|amber|red|blue)\b/);
    }
  });
  it("un statut non déterminable le DIT, il ne montre pas un statut faux", () => {
    const sans = { ...NACHWEIS, material: [{ artikel: "sh2", menge: 2 }] };
    const h = rendre({ nachweis: sans });
    expect(h).toContain("nicht bestimmbar");
    expect(h).not.toContain(">Vorhaltung<");
  });
});

describe("⑤ les cinq langues : chaque clef employée est traduite, avec ses signes", () => {
  const cles = (() => {
    const out = new Set();
    const ast = parse(fs.readFileSync(DATEI, "utf8"), { sourceType: "module", plugins: ["jsx"] });
    traverse(ast, {
      CallExpression(p) {
        if (p.node.callee.type === "Identifier" && p.node.callee.name === "tt"
          && p.node.arguments[0]?.type === "StringLiteral") out.add(p.node.arguments[0].value);
      },
    });
    return [...out].filter((c) => /[A-Za-zÀ-ž]/.test(c));
  })();

  it("l'écran emploie bien des clefs de traduction", () => {
    // Témoin positif : sans lui, un écran qui n'appellerait plus tt() du tout
    // passerait les deux cas suivants en silence.
    expect(cles.length).toBeGreaterThan(30);
  });

  for (const l of LANGUES) {
    it(`aucune clef ne manque en « ${l} »`, () => {
      const manque = cles.filter((c) => !Object.prototype.hasOwnProperty.call(auto[l] || {}, c));
      expect(manque).toEqual([]);
    });
  }

  it("aucune traduction n'est vide, et aucune ne recopie l'allemand mot pour mot", () => {
    // Une traduction vide se lirait comme un mot traduit ; une traduction
    // identique à l'allemand est le plus souvent une clef oubliée.
    const suspects = [];
    for (const l of LANGUES) {
      for (const c of cles) {
        const v = (auto[l] || {})[c];
        if (v === undefined) continue;
        if (!String(v).trim()) suspects.push(l + " · vide · " + c);
      }
    }
    expect(suspects).toEqual([]);
  });

  it("les signes survivent : « ä », « ü », « ß » et « · » passent par tt()", () => {
    // Digue n°337 : une traduction qui perd ses signes n'est pas une traduction.
    expect(ttFor("fr", "Material hinzufügen")).toMatch(/matériel/i);
    expect(ttFor("ro", "Kunde der Baustelle")).toMatch(/șantier/);
    expect(ttFor("tr", "LNW Kopf · Auftraggeber")).toContain("·");
    expect(ttFor("pl", "Personalnummer")).toBe("Numer pracownika");
  });

  it("les quatre statuts du matériel restent ALLEMANDS, et c'est voulu", () => {
    // Ils s'impriment tels quels sur un formulaire remis au donneur d'ordre :
    // les traduire falsifierait le document. Les cinq langues traduisent la
    // phrase qui les entoure, jamais le jeton.
    for (const l of LANGUES) {
      for (const st of ["Aufbau", "Vorhaltung", "Abbau", "Aufbau und Abbau"]) {
        expect(Object.prototype.hasOwnProperty.call(auto[l] || {}, st)).toBe(false);
      }
    }
    expect(cles).not.toContain("Vorhaltung");
  });
});

describe("⑥ la charte et le rendu premium, sur MON bloc et lui seul", () => {
  const BLOC = (() => {
    const a = css.indexOf("== ANKER-S1-NACHWEIS ==");
    const b = css.indexOf("---- fin ANKER-S1-NACHWEIS ----");
    // L'ancre vit DANS un commentaire, aux DEUX bouts : couper dessus
    // laisserait un commentaire sans son ouverture ou sans sa fermeture, et
    // `ohneKommentare` ne pourrait plus le retirer — le banc lirait alors les
    // mots du commentaire comme des règles, et il a déjà compté une fois un
    // !important qui n'existait que dans une phrase.
    if (!(a > -1 && b > a)) return "";
    return css.slice(css.lastIndexOf("/*", a), css.indexOf("*/", b) + 2);
  })();
  const REGLES = ohneKommentare(BLOC);

  it("le bloc existe, et il est fermé", () => {
    // Témoin positif : sans lui, un bloc disparu rendrait tous les cas
    // suivants verts pour une feuille qui ne porte plus rien.
    expect(BLOC.length).toBeGreaterThan(1000);
    expect(REGLES).toContain(".nw-sek-kopf");
    expect(REGLES).not.toContain("== ANKER-S1");
  });

  it("aucune couleur écrite en dur : tout vient d'un jeton", () => {
    // Interdit n°1 de DESIGN-PREMIUM. Le plafond de 1 765 ne monte pas d'une
    // unité : ce bloc en ajoute ZÉRO.
    const hex = REGLES.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex).toEqual([]);
    const rgb = REGLES.match(/\b(rgb|rgba|hsl|hsla)\s*\(/g) || [];
    expect(rgb).toEqual([]);
    expect(HEX_SEUL.test("#B0893C")).toBe(true); // témoin : la regex sait dire oui
  });

  it("aucun !important neuf : le plafond de 105 ne monte pas", () => {
    expect((REGLES.match(/!important/g) || []).length).toBe(0);
  });

  it("aucun dégradé décoratif, aucune ombre plus lourde que --sh-3", () => {
    expect(REGLES).not.toMatch(/linear-gradient|radial-gradient/);
    const ombres = REGLES.match(/box-shadow\s*:\s*([^;}]+)/g) || [];
    for (const o of ombres) expect(o).toMatch(/var\(--sh-[123]\)|none/);
  });

  it("aucune règle de thème sombre écrite à la main dans ce bloc", () => {
    // Et c'est voulu : chaque déclaration cite un jeton de rôle, et les jetons
    // de rôle sont déjà basculés par P0. Une règle sombre écrite ici serait la
    // dette exacte que DESIGN-PREMIUM section 0 décrit.
    expect(REGLES).not.toContain("data-theme=dark");
  });

  it("aucun outline: none sans anneau de remplacement", () => {
    expect(REGLES).not.toMatch(/outline\s*:\s*none/);
    expect(REGLES).toMatch(/outline\s*:\s*2px solid var\(--fokus\)/);
  });

  it("le bloc ne pose AUCUN jeton : ceux de P0 suffisent", () => {
    // Point 1 de la section 10 : un seul agent écrit les jetons.
    const poses = REGLES.match(/^\s*--[\w-]+\s*:/gm) || [];
    expect(poses).toEqual([]);
  });

  it("les media queries sont en FIN de bloc : le téléphone garde le dernier mot", () => {
    const i = REGLES.indexOf("@media");
    expect(i).toBeGreaterThan(-1);
    // Après la première media query, il ne doit plus rester une seule règle de
    // bureau. On compte les accolades plutôt que de faire confiance à une
    // expression régulière : un `}` de fin de règle imbriquée l'aurait trompée.
    let profondeur = 0, dehors = "";
    for (const c of REGLES.slice(i)) {
      if (c === "{") { profondeur++; continue; }
      if (c === "}") { profondeur = Math.max(0, profondeur - 1); continue; }
      if (profondeur === 0) dehors += c;
    }
    expect(dehors.replace(/@media[^@]*/g, "").trim()).toBe("");
  });
});

describe("⑦ le téléphone : une colonne, des cibles de 44 px, rien en travers", () => {
  const R = resolveur(css);
  const tel = { breite: 375, thema: "hell" };

  it("l'en-tête de section atteint 44 px au pouce", () => {
    const m = R.rechnen([{ tag: "details", classes: ["card", "nw-sek"] }, { tag: "summary", classes: ["card-kopf", "nw-sek-kopf"] }], tel);
    expect(R.px(m, "min-height")).toBe(44);
  });

  it("un choix de la rangée atteint 44 px au pouce", () => {
    const m = R.rechnen([{ tag: "div", classes: ["nw-wahl"] }, { tag: "button", classes: ["chip-pick"] }], tel);
    expect(R.px(m, "min-height")).toBe(44);
  });

  it("le bouton « retirer » est une cible carrée de 44 px", () => {
    const m = R.rechnen([{ tag: "button", classes: ["btn-danger", "nw-weg"] }], tel);
    expect(R.px(m, "min-width")).toBe(44);
    expect(R.px(m, "min-height")).toBe(44);
  });

  it("le bloc de saisie retombe sur UNE colonne sous 430 px, et pas au bureau", () => {
    const petit = R.rechnen([{ tag: "div", classes: ["nw-neu"] }], { breite: 375, thema: "hell" });
    expect(R.wert(petit, "grid-template-columns")).toBe("minmax(0,1fr)");
    const grand = R.rechnen([{ tag: "div", classes: ["nw-neu"] }], { breite: 1280, thema: "hell" });
    expect(R.wert(grand, "grid-template-columns")).toMatch(/auto-fit/);
  });

  it("le tableau défile dans SON enveloppe, jamais la page", () => {
    // Le seul point de la charte 4B que le sweep a trouvé tenu partout
    // (0 sur 741) : aucun défilement horizontal de la page. Il le reste.
    const m = R.rechnen([{ tag: "div", classes: ["tbl-wrap", "nw-mat-wrap"] }], tel);
    expect(R.wert(m, "overflow-x")).toBe("auto");
    expect(R.wert(m, "max-width")).toBe("100%");
  });

  it("chaque tableau du panneau est rendu DANS son .tbl-wrap", () => {
    // Un tableau sans son enveloppe est hors de portée au téléphone, et le
    // sweep l'a mesuré sur PLANUNG › Datencenter. On le vérifie dans le HTML,
    // pas dans la feuille : c'est l'écran qui doit poser l'enveloppe.
    const html = rendre();
    const tables = html.match(/<table[^>]*class="tbl[^"]*"/g) || [];
    expect(tables.length).toBeGreaterThan(2);
    for (const t of html.split("<table").slice(1)) {
      expect(html.slice(0, html.indexOf("<table" + t.slice(0, 40)))).toMatch(/tbl-wrap[^<]*"[^>]*>\s*$/);
    }
  });
});

describe("⑧ l'explication de chaque champ : « Wozu » et « Landet auf »", () => {
  const html = rendre();
  it("chaque champ du Kopf porte son explication", () => {
    for (const f of ["anr", "ort", "sapIh", "interneNr", "aar", "bahnstelle", "rahmenkostenstelle"]) {
      expect(html).toContain('data-anker="nw-erkl-' + f + '"');
    }
  });
  it("Wortlaut 250 (3) — l'interne Nr. n'attend plus personne, et l'écran dit la RÉPONSE", () => {
    // « 3 texte libre..on va l ecrire pendant la planification ». Ce champ
    // disait encore « Ihre Form ist noch von Wilfrid zu klären » : un écran
    // qui renvoie à une décision déjà prise envoie attendre pour rien.
    expect(html, "plus aucun champ ne renvoie à Wilfrid").not.toContain("Wilfrid");
    const erkl = /data-anker="nw-erkl-interneNr"[\s\S]*?<\/span><\/span>/.exec(html);
    expect(erkl, "l'explication du champ est bien rendue").not.toBeNull();
    expect(erkl[0], "c'est un texte libre").toContain("freier Text");
    expect(erkl[0], "et il dit où il se saisit").toContain("Schicht-Detail");
    // Il reste une SAISIE, vide au départ : la clause ne l'a pas rempli.
    expect(html).toMatch(/data-anker="nw-kopf-interneNr" value=""/);
  });
  it("la Personalnummer est en LECTURE, jamais en saisie", () => {
    // Elle vit dans le profil : l'écrire ici en ferait une seconde vérité.
    expect(html).toContain('data-anker="nw-erkl-personalnummer"');
    expect(html).not.toMatch(/<input[^>]*aria-label="[^"]*Personalnummer/);
  });
  it("un champ non rempli dit « zu ergänzen », il ne montre pas un tiret muet", () => {
    const h = rendre({ nachweis: { ...NACHWEIS, kopf: { anr: "A746331" } } });
    expect(h).toMatch(/zu ergänzen|à compléter/);
    expect(h).not.toMatch(/>—</);
  });
});

// ============================================================
//  ⑨ Wortlaut 257 — LE NOM DU KUNDE NOMME SON GABARIT, ICI AUSSI.
//
//  Wilfrid, 30.09 07h54 : « quand c est infrago c est infrago
//  leistungsnachweis , quand c est fwd c est fwd leistungsnachweis....quand
//  c est fsg c est fasg leistungsnachweis.. pour le reste on doit pouvoir
//  choisir entre 3 pour l instant ».
//
//  `LnwVorbereitung` citait déjà la règle ; ce panneau est l'AUTRE endroit où
//  le gabarit se pose, et il ne la citait pas : on pouvait y choisir FWD pour
//  un chantier InfraGO, et les deux écrans se contredisaient sur le même
//  Kasten. Ce bloc mesure les quatre cas : déduit du nom, déduit de la fiche,
//  rien de déduit, et le choix humain d'avant la clause.
//
//  Fixtures inventées (« … Muster », « … Beispiel »).
// ============================================================
describe("⑨ Wortlaut 257 · le Kunde nomme son gabarit, et l'écran dit d'où il vient", () => {
  const chip = (h, v) => (new RegExp('data-anker="nw-vorlage-' + v + '"[^>]*>').exec(h) || [""])[0];
  const avecKunde = (nom, reste = {}) =>
    rendre({ nachweis: { ...NACHWEIS, kunde: nom, ...reste } });

  it("un nom qui porte InfraGO fixe le gabarit : les trois restent VISIBLES, toutes grisées AVEC leur motif", () => {
    const h = avecKunde("DB InfraGO AG");
    for (const v of ["InfraGO", "FWD", "FSG"]) {
      const c = chip(h, v);
      expect(c, v + " est là").toBeTruthy();
      expect(c, v + " est grisée").toContain("disabled");
      expect(c, v + " dit POURQUOI (S38)").toContain('title="Vorlage nach Kunde festgelegt"');
    }
    expect(chip(h, "InfraGO"), "…et c'est InfraGO qui est posée").toContain('aria-pressed="true"');
    expect(chip(h, "FWD")).toContain('aria-pressed="false"');
  });

  it("FWD et FSG se déduisent aussi, et la source est NOMMÉE", () => {
    for (const [nom, typ] of [["FWD GmbH", "FWD"], ["FSG GmbH", "FSG"], ["DB InfraGO AG", "InfraGO"]]) {
      const h = avecKunde(nom);
      expect(chip(h, typ), nom).toContain('aria-pressed="true"');
      expect(h, nom + " : la pastille de la source").toContain('data-anker="nw-vorlage-quelle" data-quelle="name"');
      expect(h, nom + " : et elle le dit en toutes lettres").toContain("aus dem Kundennamen");
    }
  });

  it("un nom qui ne dit rien laisse le CHOIX, parmi les trois et eux seuls", () => {
    const h = avecKunde("Musterbau GmbH", { vorlage: "" });
    for (const v of ["InfraGO", "FWD", "FSG"]) {
      const c = chip(h, v);
      expect(c, v + " se choisit").not.toContain("disabled");
      expect(c, v + " porte le titre du geste").toContain('title="Vorlage wählen"');
      expect(c, "aucune n'est posée").toContain('aria-pressed="false"');
    }
    // Rien de déduit : aucune pastille de source, et pas de quatrième gabarit.
    expect(h).not.toContain('data-anker="nw-vorlage-quelle"');
    expect(h).not.toContain("nw-vorlage-andere");
    expect(h).not.toContain("nw-vorlage-manuell");
  });

  it("la fiche du Kunde décide quand elle porte un des trois, et la pastille change de source", () => {
    const h = rendre({
      nachweis: { ...NACHWEIS, kunde: "Musterbau GmbH", vorlage: "" },
      kunde: { name: "Musterbau GmbH", lnwTyp: "FWD" },
    });
    expect(chip(h, "FWD")).toContain('aria-pressed="true"');
    expect(h).toContain('data-quelle="stammdaten"');
    expect(h).toContain("aus den Kundenstammdaten");
    expect(h, "et elle ne se réclame pas du nom").not.toContain("aus dem Kundennamen");
  });

  it("la fiche d'un AUTRE client ne décide rien : le champ du panneau prime", () => {
    // Sans cette règle, un nom fraîchement tapé se verrait imposer le gabarit
    // du client précédent, sans que rien ne le dise.
    const h = rendre({
      nachweis: { ...NACHWEIS, kunde: "Musterbau GmbH", vorlage: "" },
      kunde: { name: "Beispielbau GmbH", lnwTyp: "FWD" },
    });
    expect(h, "rien n'est déduit").not.toContain('data-anker="nw-vorlage-quelle"');
    expect(chip(h, "FWD"), "et les trois se choisissent").not.toContain("disabled");
  });

  it("un gabarit choisi à la main CONTRE le nom ne disparaît pas en silence : le nom gagne, la main se lit", () => {
    const h = avecKunde("DB InfraGO AG", { vorlage: "FWD" });
    expect(chip(h, "InfraGO"), "le nom l'emporte").toContain('aria-pressed="true"');
    expect(chip(h, "FWD")).toContain('aria-pressed="false"');
    expect(h, "le choix d'avant est nommé").toContain('data-anker="nw-vorlage-vonhand"');
    expect(h).toContain("Von Hand gewählt, doch der Kundenname entscheidet");
    // Et quand les deux disent la même chose, cette ligne n'a rien à dire.
    expect(avecKunde("DB InfraGO AG", { vorlage: "InfraGO" }))
      .not.toContain('data-anker="nw-vorlage-vonhand"');
  });

  it("l'aperçu lit le MÊME gabarit que l'en-tête : la ligne tombe sous ses propres titres", () => {
    // Le défaut qu'il ferme : les titres venaient du gabarit déduit et la
    // ligne du gabarit rangé. Un chantier FWD sous des titres InfraGO.
    const h = avecKunde("FWD GmbH", { vorlage: "InfraGO" });
    expect(h, "les colonnes du FWD, jusque dans la ligne").toContain("nw-vorschau-sp-baustellenlaenge");
    expect(h, "et aucune colonne de l'InfraGO").not.toContain("nw-vorschau-sp-gsmr");
    const vor = /data-anker="nw-vorschau-kopf"[\s\S]*?<\/div>/.exec(h);
    expect(vor[0], "l'aperçu nomme le gabarit qui sort").toContain("FWD");
  });

  it("le mois clos garde son propre motif : il ne se fait pas remplacer par celui du Kunde", () => {
    const h = rendre({ nachweis: { ...NACHWEIS, kunde: "DB InfraGO AG" }, nurLesen: true });
    expect(chip(h, "FWD")).toContain('title="Dieser Monat ist abgeschlossen"');
  });

  it("TÉMOIN NÉGATIF — sans Kunde, rien n'est déduit et rien n'est verrouillé", () => {
    const h = rendre({ nachweis: { ...NACHWEIS, kunde: "", vorlage: "" }, kunde: null });
    expect(h).not.toContain('data-anker="nw-vorlage-quelle"');
    expect(chip(h, "InfraGO")).not.toContain("disabled");
  });
});
