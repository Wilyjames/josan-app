// ============================================================
//  WORTLAUT 249 — AUCUNE SAISIE NE REFUSE LETTRE PAR LETTRE.
//
//  « quand on veut ecrire un nom au spalte abgerechnet als ca met directement
//  l erreur.. au lieu d attendre que l on finisse d ecrirele nom et que ca
//  propose le dit nom sur sa liste deroulante.. » (29.09.2026, Proprietaire, CEO,
//  capture du Wochenplan KW 40 : cinq refus « f / r / a / r / r kann nicht
//  eingeplant werden — Kein Mitarbeiter mit diesem Namen » pendant la frappe)
//  « et il ya bcp derreur de ce genre dans le planning et dans tout l
//  app..ces erreurs doivent etre toutes corriger » (29.09.2026, Proprietaire, CEO)
//
//  LE MÉCANISME DU DÉFAUT : un champ CONTRÔLÉ dont le `onChange` passe par une
//  porte (droit, verrou du mois, catalogue, format) qui refuse et `return`
//  AVANT d'écrire. La valeur affichée revient à celle du magasin — la lettre
//  disparaît — et le message part à CHAQUE touche.
//
//  CE BANC A DEUX ÉTAGES.
//
//  UNIT — les pièces, une par une : le lecteur de source juge la FORME sans se
//  tromper de champ ; les portes pures jugent une valeur COMPLÈTE et se taisent
//  devant un préfixe ; la liste propose pendant la frappe.
//
//  KETTE — la frappe entière : taper « Fabian » lettre après lettre ne produit
//  ni jugement, ni message, ni écriture ; la valeur se pose UNE fois à la
//  sortie du champ ; une valeur refusée donne UN refus, motivé, et le texte
//  reste à l'écran.
//
//  ET LE RELEVÉ : le lecteur passe sur `src/legacy/App.jsx`, sur tous les
//  `src/modules/**/*.jsx` et sur `src/components/**/*.jsx`, et la liste des
//  saisies qui crient doit être vide — à l'exception d'une liste blanche
//  NOMMÉE, chaque entrée avec sa raison. Une liste blanche muette ne prouve
//  rien (n°450 : un inconnu ne se montre pas comme un fait).
//
//  UN BANC N'EST PAS UN NAVIGATEUR. Il lit la source et joue une mécanique
//  pure ; il ne dit jamais qu'un écran va bien. La position, la couleur et le
//  toast réel se mesurent à l'écran, par une recette.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GeduldigesFeld from "../components/GeduldigesFeld.jsx";
import { css } from "../styles.js";

import { felderLesen, schreiendeFelder, zeileText, kommentareTilgen, refusiertVorDemSchreiben, definitionen } from "../lib/eingabePorten.js";
import { zahlUrteil, zahlWert, katalogUrteil, istPraefix } from "../lib/eingabeUrteil.js";
import { feldStart, feldSchritt, tippfolge } from "../lib/geduldigesFeld.js";
import { vorschlaegeFiltern, istVollstaendigeWahl } from "../lib/feldVorschlaege.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "..", "..");

// ------------------------------------------------------------
//  LA LISTE BLANCHE — VIDE DEPUIS LE 30.09.2026.
//
//  Elle a existé, et elle disait vrai : le 30.09 au matin, dix-sept saisies
//  de `src/legacy/App.jsx` criaient encore, chacune nommée ici avec sa porte
//  et sa raison, parce que W6 ne touche pas au monolithe réservé aux
//  intégrateurs. W5 a posé les dix-sept remplacements du rapport W6 (§3) :
//    · cinq par `NamensWahl` (clause 241 ③) — « gemeldet als », « abgerechnet
//      als », Kunde, Material, Einheit : la cellule ne reçoit plus que des
//      valeurs RÉSOLUES, le refus vit SOUS le champ ;
//    · douze par `GeduldigesFeld` (clause 249) — l'adresse du chantier, les
//      sept champs du jour, les trois nombres du matériel, « Urlaub/J. ».
//  Les portes n'ont pas faibli : `monatSperrt`, `matSperrt` et `upd` refusent
//  exactement ce qu'elles refusaient. Ce sont leurs JUMELLES PURES
//  (`monatUrteil`, `matUrteil`, `zahlUrteil`) que les champs interrogent —
//  même condition, sans le toast, et au commit seulement.
//
//  LE BANC AFFIRME DÉSORMAIS SANS EXCEPTION : aucune saisie de l'app ne crie.
//  Si cette liste devait se remplir de nouveau, une entrée exigerait la même
//  chose qu'avant — un fichier, une porte, une raison écrite de plus de
//  quarante caractères — et elle ne pourrait nommer qu'App.jsx. Hors du
//  monolithe, un champ qui crie se corrige ; il ne s'inscrit pas.
// ------------------------------------------------------------
const WEISSE_LISTE = [];

/** Le fichier est-il couvert par la liste blanche, et par quelle entrée ? */
function weissGelistet(f) {
  return WEISSE_LISTE.find((w) => w.datei === f.datei && (f.porten || []).some((p) => p.name === w.porte)) || null;
}

function jsxDateien(unter) {
  const out = [];
  const lauf = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(p); }
      else if (e.name.endsWith(".jsx")) out.push(p);
    }
  };
  lauf(unter);
  return out;
}

const ALLE_QUELLEN = [
  path.join(WURZEL, "src", "legacy", "App.jsx"),
  ...jsxDateien(path.join(WURZEL, "src", "modules")),
  ...jsxDateien(path.join(WURZEL, "src", "components")),
];

const RELEVE = ALLE_QUELLEN.flatMap((f) =>
  felderLesen(readFileSync(f, "utf8"), path.relative(WURZEL, f).replace(/\\/g, "/")));

// ============================================================
//  UNIT ① — LE LECTEUR DE SOURCE NE SE TROMPE PAS DE CHAMP
// ============================================================
describe("UNIT ① — le lecteur de source (Wortlaut 249)", () => {
  it("efface les commentaires SANS bouger un indice : une apostrophe française ne décale plus la lecture", () => {
    const src = "const a = 1; // l'Urlaub n'a pas de fin\nconst b = \"//pas un commentaire\";";
    const ohne = kommentareTilgen(src);
    expect(ohne.length).toBe(src.length);
    expect(ohne.split("\n").length).toBe(src.split("\n").length);
    expect(ohne).toContain("const a = 1;");
    expect(ohne).not.toContain("Urlaub");
    // une chaîne qui CONTIENT « // » reste intacte : ce n'est pas un commentaire
    expect(ohne).toContain("//pas un commentaire");
  });

  it("retient la définition la PLUS PROCHE au-dessus du champ (deux `upd` dans un fichier)", () => {
    const src = [
      "function A(){ const upd=(v)=>{ toast('non'); return; };",
      "  return <input value={x} onChange={e=>upd(e.target.value)}/>; }",
      "function B(){ const upd=(v)=>{ setX(v); };",
      "  return <input value={y} onChange={e=>upd(e.target.value)}/>; }",
    ].join("\n");
    const defs = definitionen(src, "upd");
    expect(defs).toHaveLength(2);
    const felder = felderLesen(src, "essai.jsx").filter((f) => f.komponente === "input");
    expect(felder).toHaveLength(2);
    expect(felder[0].urteil).toBe("crie lettre par lettre");
    expect(felder[1].urteil).toBe("attend");
  });

  it("un `return` placé APRÈS l'écriture n'est pas un refus", () => {
    expect(refusiertVorDemSchreiben("{ if(!a) return; setX(v); }")).toBe(true);
    expect(refusiertVorDemSchreiben("{ setX(v); if(!a) return; }")).toBe(false);
    expect(refusiertVorDemSchreiben("{ setX(v); return n; }")).toBe(false);
  });

  it("un `select`, une case et un champ de date ne peuvent pas refuser « pendant la frappe » : il n'y a pas de frappe", () => {
    const src = [
      "function C(){ const g=(v)=>{ toast('non'); return; };",
      "  return <div>",
      "    <select value={a} onChange={e=>g(e.target.value)}><option/></select>",
      "    <input type=\"checkbox\" checked={b} onChange={e=>g(e.target.checked)}/>",
      "    <input type=\"date\" value={c} onChange={e=>g(e.target.value)}/>",
      "    <input type=\"text\" value={d} onChange={e=>g(e.target.value)}/>",
      "  </div>; }",
    ].join("\n");
    const f = felderLesen(src, "essai.jsx");
    expect(f.filter((x) => x.urteil === "crie lettre par lettre")).toHaveLength(1);
    expect(f.find((x) => x.urteil === "crie lettre par lettre").typ).toBe("text");
  });

  it("un `onChange` qui ÉCRIT d'abord et propose ensuite attend (la forme saine des adresses du Kraftstoff)", () => {
    const src = [
      "function D(){ const patch=(o)=>{ setZ(o); };",
      "  const tippen=(t)=>{ if(t.length<4) return; suchen(t); };",
      "  return <input value={a} onChange={e=>{ patch({a:e.target.value}); tippen(e.target.value); }}/>; }",
    ].join("\n");
    const f = felderLesen(src, "essai.jsx").find((x) => x.komponente === "input");
    expect(f.urteil).toBe("attend");
  });

  it("un champ qui garde le texte mais dont la porte TOASTE crie quand même : une bulle par lettre", () => {
    const src = [
      "function E(){ const g=(v)=>{ toast('gespeichert'); setX(v); };",
      "  return <StabilesFeld value={a} onChange={e=>g(e.target.value)}/>; }",
    ].join("\n");
    const f = felderLesen(src, "essai.jsx").find((x) => x.komponente === "StabilesFeld");
    expect(f.urteil).toBe("crie lettre par lettre");
  });
});

// ============================================================
//  UNIT ② — LES PORTES JUGENT UNE VALEUR COMPLÈTE, PAS UN PRÉFIXE
// ============================================================
describe("UNIT ② — les portes pures (Wortlaut 249)", () => {
  const KATALOG = ["Muster Nord", "Musterbahn Süd", "Alzey Ost"];

  it("le catalogue refuse ce qui n'y est pas — la porte n'a PAS faibli", () => {
    expect(katalogUrteil("Muster Nord", KATALOG)).toBe("");
    expect(katalogUrteil("Zzz", KATALOG)).toBe("Nicht im Katalog");
    expect(katalogUrteil("Zzz", KATALOG, { motiv: "Kein Kunde mit diesem Namen" }))
      .toBe("Kein Kunde mit diesem Namen");
  });

  it("un préfixe d'une valeur connue est un mot en train de naître, pas une valeur", () => {
    for (const p of ["M", "Mu", "Mus", "Muster", "Muster N"]) expect(istPraefix(p, KATALOG)).toBe(true);
    // la valeur ENTIÈRE n'est plus un préfixe : elle existe, la porte peut juger
    expect(istPraefix("Muster Nord", KATALOG)).toBe(false);
    expect(istPraefix("Zzz", KATALOG)).toBe(false);
    expect(istPraefix("", KATALOG)).toBe(false);
  });

  it("un champ vidé reste VIDE — jamais un zéro que personne n'a tapé", () => {
    expect(zahlWert("")).toBe("");
    expect(zahlWert("   ")).toBe("");
    expect(zahlWert("40")).toBe(40);
    expect(zahlWert("37,5")).toBe(37.5);
    // le piège d'origine : `+""` vaut 0 en JavaScript
    expect(Number("")).toBe(0);
    expect(zahlWert("")).not.toBe(0);
  });

  it("le nombre est jugé sur sa borne, avec son motif", () => {
    expect(zahlUrteil("40", { min: 0, max: 168 })).toBe("");
    expect(zahlUrteil("", { min: 0, max: 168 })).toBe("");
    expect(zahlUrteil("-1", { min: 0, max: 168, motiv: "Bitte eine Zahl eingeben — Stunden pro Woche" }))
      .toBe("Bitte eine Zahl eingeben — Stunden pro Woche");
    expect(zahlUrteil("999", { min: 0, max: 168 })).toBe("Bitte eine Zahl eingeben");
    expect(zahlUrteil("vier", { min: 0 })).toBe("Bitte eine Zahl eingeben");
  });

  it("la liste PROPOSE pendant la frappe : ce qui commence d'abord, ce qui contient ensuite", () => {
    const noms = ["Hoffmann", "Mannheim", "Alzey"];
    expect(vorschlaegeFiltern(noms, "mann")).toEqual(["Mannheim", "Hoffmann"]);
    expect(vorschlaegeFiltern(noms, "")).toEqual(noms);
    expect(istVollstaendigeWahl(noms, "hoffmann")).toBe(true);
    expect(istVollstaendigeWahl(noms, "hoff")).toBe(false);
  });
});

// ============================================================
//  KETTE — LA FRAPPE ENTIÈRE, LETTRE APRÈS LETTRE
//
//  Fixtures inventées : « Fabian Mustermann » et « Alzey Nord » n'existent
//  nulle part. Aucune donnée personnelle n'entre dans un banc.
// ============================================================
describe("KETTE — taper un nom entier (Wortlaut 249)", () => {
  const NAMEN = ["Fabian Mustermann", "Fatima Beispiel", "Alzey Nord"];
  const porte = (v) => katalogUrteil(v, NAMEN, { motiv: "Kein Mitarbeiter mit diesem Namen" });

  it("une valeur VALIDE tapée lettre par lettre : zéro refus pendant la frappe, la valeur posée UNE fois au commit", () => {
    const { zustand, waehrendDerFrappe } = tippfolge("", "Fabian Mustermann", { pruefen: porte });
    // pendant la frappe : la porte ne s'est jamais prononcée
    expect(waehrendDerFrappe.urteile).toBe(0);
    expect(waehrendDerFrappe.meldungen).toBe(0);
    expect(waehrendDerFrappe.schreibungen).toBe(0);
    // au commit : un seul jugement, une seule écriture, aucun message
    expect(zustand.urteile).toBe(1);
    expect(zustand.schreibungen).toEqual(["Fabian Mustermann"]);
    expect(zustand.meldungen).toEqual([]);
    expect(zustand.refus).toBe("");
    expect(zustand.text).toBe("Fabian Mustermann");
  });

  it("le cas mesuré du 29.09 : « Fabian » ne produit plus CINQ refus — il n'en produit aucun", () => {
    const { waehrendDerFrappe } = tippfolge("", "Fabian", { pruefen: porte });
    expect(waehrendDerFrappe.meldungen).toBe(0);   // la capture KW 40 en comptait cinq
  });

  it("une valeur INVALIDE : UN seul refus, avec son motif, et le texte tapé RESTE à l'écran", () => {
    const { zustand, waehrendDerFrappe } = tippfolge("", "Zzz", { pruefen: porte });
    expect(waehrendDerFrappe.meldungen).toBe(0);
    expect(zustand.meldungen).toEqual([{ art: "refus", motiv: "Kein Mitarbeiter mit diesem Namen" }]);
    expect(zustand.refus).toBe("Kein Mitarbeiter mit diesem Namen");
    // LA PORTE N'A PAS FAIBLI : rien n'est écrit
    expect(zustand.schreibungen).toEqual([]);
    // LE TEXTE RESTE : la lettre ne disparaît plus
    expect(zustand.text).toBe("Zzz");
  });

  it("le refus ne se répète pas : reprendre la frappe l'efface, le commit suivant le redit une fois", () => {
    let z = feldStart("");
    z = feldSchritt(z, { art: "tippen", text: "Zzz" }, { pruefen: porte });
    z = feldSchritt(z, { art: "verlassen" }, { pruefen: porte });
    expect(z.refus).toBe("Kein Mitarbeiter mit diesem Namen");
    z = feldSchritt(z, { art: "tippen", text: "Zzzz" }, { pruefen: porte });
    expect(z.refus).toBe("");                       // la frappe reprend, le mur tombe
    z = feldSchritt(z, { art: "verlassen" }, { pruefen: porte });
    expect(z.meldungen).toHaveLength(2);            // deux commits, deux refus — jamais un par touche
    expect(z.urteile).toBe(2);
  });

  it("le CHOIX DANS LA LISTE juge tout de suite : la proposition retenue est une valeur, pas un préfixe", () => {
    const opt = { pruefen: porte, vorschlaege: NAMEN };
    let z = feldStart("");
    z = feldSchritt(z, { art: "tippen", text: "Fra" }, opt);
    expect(z.urteile).toBe(0);                      // un préfixe ne se juge pas
    z = feldSchritt(z, { art: "tippen", text: "Fabian Mustermann" }, opt);
    expect(z.urteile).toBe(1);                      // le choix dans la liste, lui, se juge
    expect(z.schreibungen).toEqual(["Fabian Mustermann"]);
  });

  it("la touche Entrée vaut la sortie du champ ; Escape rend la valeur du magasin", () => {
    const opt = { pruefen: porte };
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatima Beispiel" }, opt);
    z = feldSchritt(z, { art: "enter" }, opt);
    expect(z.schreibungen).toEqual(["Fatima Beispiel"]);

    let e = feldStart("Alzey Nord");
    e = feldSchritt(e, { art: "tippen", text: "Fatim" }, opt);
    e = feldSchritt(e, { art: "escape" }, opt);
    expect(e.text).toBe("Alzey Nord");
    expect(e.schreibungen).toEqual([]);
    expect(e.urteile).toBe(0);
  });

  it("un champ qu'on traverse sans rien changer ne juge rien et n'écrit rien", () => {
    const opt = { pruefen: porte };
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "verlassen" }, opt);
    expect(z.urteile).toBe(0);
    expect(z.schreibungen).toEqual([]);
    expect(z.meldungen).toEqual([]);
  });

  it("la valeur d'un collègue arrive hors frappe et n'écrase JAMAIS la frappe en cours (règle du 24.07)", () => {
    const opt = { pruefen: porte };
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fati" }, opt);
    z = feldSchritt(z, { art: "aussen", wert: "Fabian Mustermann", hatFokus: true }, opt);
    expect(z.text).toBe("Fati");                    // la frappe est intouchable
    z = feldSchritt(z, { art: "aussen", wert: "Fabian Mustermann", hatFokus: false }, opt);
    expect(z.text).toBe("Fabian Mustermann");       // hors frappe, le magasin a raison
  });
});

// ============================================================
//  LE CHAMP RENDU — CE QUE L'ÉCRAN PORTE VRAIMENT
//
//  Pas de DOM ici : le rendu est une CHAÎNE (`renderToStaticMarkup`), comme
//  partout dans cette suite. Ce n'est donc pas une quittance de comportement —
//  un banc n'est pas un navigateur. C'est la preuve que la forme part bien à
//  l'écran : l'ancre, le motif du refus, la liste des propositions.
// ============================================================
describe("LE CHAMP RENDU — GeduldigesFeld (Wortlaut 249)", () => {
  it("porte son ancre, son titre d'attente et sa liste de propositions", () => {
    const html = renderToStaticMarkup(createElement(GeduldigesFeld, {
      value: "", vorschlaege: ["Fabian Mustermann", "Alzey Nord"], ankerName: "essai-249",
      pruefen: () => "", onCommit: () => {},
    }));
    expect(html).toContain('data-anker="essai-249"');
    expect(html).toContain("<datalist");
    expect(html).toContain("Fabian Mustermann");
    expect(html).toContain("title=");            // le champ dit QUAND il jugera
  });

  it("un refus venu du dehors s'écrit SOUS le champ, avec son motif — pas dans une bulle", () => {
    const html = renderToStaticMarkup(createElement(GeduldigesFeld, {
      value: "Zzz", refusAussen: "Kein Mitarbeiter mit diesem Namen",
      pruefen: () => "", onCommit: () => {},
    }));
    expect(html).toContain("gf-refus");
    expect(html).toContain("Kein Mitarbeiter mit diesem Namen");
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-invalid="true"');
    // le texte tapé reste à l'écran, à côté de la raison
    expect(html).toContain('value="Zzz"');
  });

  it("ses deux classes existent dans styles.js, sans couleur en dur ni !important (charte 4B)", () => {
    // La feuille RENDUE porte des valeurs (`#A2332F`) : elles viennent des
    // jetons de la maison. La charte 4B porte sur la SOURCE — c'est là qu'une
    // couleur écrite à la main échappe au thème et au mode sombre.
    expect(css).toContain(".gf{");
    expect(css).toContain(".gf-refus{");
    const quelle = readFileSync(path.join(WURZEL, "src", "styles.js"), "utf8");
    const von = quelle.indexOf(".gf{display:block");
    expect(von).toBeGreaterThan(0);
    const bloc = quelle.slice(von, quelle.indexOf("@media (max-width:430px){.gf-refus", von) + 80);
    expect(bloc).not.toMatch(/!important/);
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc).not.toMatch(/\brgba?\(/);
    // les couleurs viennent des jetons, donc le mode sombre suit sans rien de plus
    expect(bloc).toContain("${C.red}");
    expect(bloc).toContain("${C.redSoft}");
  });
});

// ============================================================
//  LE RELEVÉ — PLUS AUCUNE SAISIE NE CRIE
// ============================================================
describe("LE RELEVÉ — toute l'app, lue à la source (Wortlaut 249)", () => {
  it("le relevé a bien lu l'app : des centaines de champs, dont ceux qui reçoivent une frappe", () => {
    expect(RELEVE.length).toBeGreaterThan(500);
    expect(RELEVE.filter((f) => f.getippt).length).toBeGreaterThan(300);
    // le cas mesuré est bien dans le champ de lecture
    expect(RELEVE.some((f) => f.datei === "src/legacy/App.jsx")).toBe(true);
    expect(RELEVE.some((f) => f.datei.startsWith("src/modules/"))).toBe(true);
  });

  it("AUCUN module et AUCUN composant ne crie — la liste est vide", () => {
    const schreien = schreiendeFelder(RELEVE)
      .filter((f) => f.datei.startsWith("src/modules/") || f.datei.startsWith("src/components/"));
    expect(schreien.map(zeileText)).toEqual([]);
  });

  it("les seules saisies qui crient encore sont NOMMÉES dans la liste blanche, avec leur raison", () => {
    const schreien = schreiendeFelder(RELEVE);
    const ohneGrund = schreien.filter((f) => !weissGelistet(f));
    expect(ohneGrund.map(zeileText)).toEqual([]);
    // la liste blanche PARLE : chaque entrée dit son fichier, sa porte et pourquoi
    for (const w of WEISSE_LISTE) {
      expect(w.datei).toBe("src/legacy/App.jsx");
      expect(w.porte.length).toBeGreaterThan(0);
      expect(w.grund.length).toBeGreaterThan(40);
    }
  });

  it("la liste blanche ne couvre QUE le monolithe réservé aux intégrateurs", () => {
    // Hors d'App.jsx, un champ qui crie se corrige — il ne s'inscrit pas ici.
    expect(WEISSE_LISTE.every((w) => w.datei === "src/legacy/App.jsx")).toBe(true);
  });

  // ============================================================
  //  30.09.2026 · W5 — LA CLAUSE SANS EXCEPTION.
  //
  //  Tant que la liste blanche portait cinq entrées, le banc disait « ce qui
  //  crie est nommé » — une phrase vraie, et qui n'était PAS la clause 249.
  //  Proprietaire a dit « ces erreurs doivent etre toutes corriger ». Les dix-sept
  //  saisies d'App.jsx sont remplacées ; la liste est vide, et la clause peut
  //  enfin s'écrire telle qu'elle a été dite.
  //
  //  Les deux moitiés sont mesurées SÉPARÉMENT, et c'est volontaire : une
  //  liste blanche vide qu'on aurait vidée sans corriger passerait le premier
  //  contrôle (« ce qui crie est nommé ») et échouerait ici. Vider la liste
  //  n'est pas une réponse, c'est une question de plus.
  // ============================================================
  it("AUCUNE saisie de l'app ne crie — sans exception, sans liste blanche", () => {
    expect(WEISSE_LISTE, "la liste blanche est vide depuis le 30.09").toEqual([]);
    expect(schreiendeFelder(RELEVE).map(zeileText),
      "une saisie qui refuse lettre par lettre : la clause 249 la nomme, elle ne la tolère plus").toEqual([]);
  });

  it("le monolithe lui-même est mesuré, et il est muet", () => {
    // Le témoin qui empêche le contrôle du dessus de passer par vacuité : si
    // le relevé cessait de lire App.jsx, « aucune ne crie » serait vrai et
    // ne prouverait rien [[la-sonde-change-le-monde]].
    const app = RELEVE.filter((f) => f.datei === "src/legacy/App.jsx");
    // MOBIL-B (30.11.2026) : cinq montants d'App.jsx sont passés à ZahlFeld (hors SAISIE_TAGS) — le monolithe
    // garde 100 saisies relevées ; le témoin de non-vacuité reste bien au-dessus de zéro.
    expect(app.length, "le relevé lit bien le monolithe").toBeGreaterThan(90);
    expect(app.filter((f) => f.getippt).length, "et ses champs à frappe").toBeGreaterThan(50);
    expect(schreiendeFelder(app).map(zeileText)).toEqual([]);
  });

  it("les trois champs libres des Kundenstammdaten attendent maintenant la fin du mot", () => {
    const kst = RELEVE.filter((f) => f.datei.endsWith("KundenStammdaten.jsx") && f.getippt);
    expect(kst.length).toBeGreaterThanOrEqual(3);
    expect(kst.every((f) => f.urteil.startsWith("attend"))).toBe(true);
    // et ils le font par la forme saine : jugement au commit, pas à la frappe
    expect(kst.filter((f) => f.komponente === "GeduldigesFeld" && f.urteil === "attend (jugement au commit)").length)
      .toBeGreaterThanOrEqual(3);
  });

  it("le champ « Ziel-Wochenstunden » du Lohn n'écrit plus au serveur à chaque touche", () => {
    const lohn = RELEVE.filter((f) => f.datei.endsWith("lohn/components/LohnBereich.jsx") && f.getippt);
    expect(lohn.every((f) => f.urteil.startsWith("attend"))).toBe(true);
    expect(lohn.some((f) => f.komponente === "GeduldigesFeld" && f.urteil === "attend (jugement au commit)")).toBe(true);
  });
});
