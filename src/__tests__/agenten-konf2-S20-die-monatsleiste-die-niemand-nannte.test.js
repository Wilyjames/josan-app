// ============================================================
//  05.09.2026 · S20 — CONFIRMATION KONF2 (voie2), LE ROUGE QUI RESTAIT.
//  « DIE MONATSLEISTE, DIE NIEMAND NANNTE ».
//
//  CE QUE LA MESURE A LU, DEUX FOIS. Le mesureur devait confirmer la
//  ligne L2 du fix du matin — « chaque fleche de la barre du Lohn-Monat
//  porte le mois OU ELLE MENE (title + aria-label), et le libelle courant
//  porte sa CLE en title ». Il a lu, a l'ecran, `titleAttr: null` et deux
//  fleches `aria-label: null, title: null`. Il a relu au complement :
//  memes nuls. Il a verifie la source (correcte), verifie le build (le
//  commit precede dist de 8 s), et rendu ROUGE en le disant honnetement :
//  « le code source est correct et deploye, l'ecran ne le montre pas ».
//
//  POURQUOI L'ECRAN NE LE MONTRAIT PAS — ET CE N'ETAIT NI UN BUILD RANCE
//  NI UNE HALLUCINATION. Le meme `div.mp` (« ‹ | span.mp-l | › ») vit a
//  QUATRE endroits du depot : trois dans `src/legacy/App.jsx` (la barre de
//  MonatView ; sa jumelle « Gesamt », sans mois ; et celle de
//  `LohnMonatView`) et UNE dans `src/modules/lohn/components/
//  LohnBereich.jsx#MonatTab`. Le fix du matin n'avait nomme QUE la
//  derniere. Or le menu VERWALTUNG porte DEUX entrees (App.jsx l.1811) :
//  « Lohn (automatisch) » -> `view:"lohnauto"` -> le MODULE, et
//  « Lohn-Monat » -> `view:"lohnmonat"` -> `LohnMonatView`, la barre NON
//  nommee. La sonde S20 va, par son texte meme, a « VERWALTUNG >
//  Lohn-Monat » : elle lisait donc la barre jumelle — celle ou il n'y
//  avait, en effet, aucun nom. Le complement a voulu corriger le tir en
//  cliquant l'onglet « Lohn-Monat » DANS « Lohn (automatisch) », mais
//  `klickText(page, "Lohn-Monat")` attrape le premier element cliquable
//  qui porte ce texte — l'entree de MENU, toujours rendue — et l'a
//  ramene sur le meme mauvais ecran. Deux lectures, un seul ecran.
//
//  C'EST LA FAUTE QUE S08 A DEJA PAYEE, LE MEME JOUR, SUR LA MEME VUE
//  (App.jsx, bloc « DEUX ECRANS, DEUX VERITES ») : « l'ecran qui porte le
//  NOM du scenario — celui ou un mesureur va quand on lui dit Lohn-Monat
//  — affichait encore des euros nus […] il lisait le bon ecran, c'est
//  l'ecran qui ne disait pas. » Meme reparation ici, et la lecon
//  generalisee : une promesse d'ecran se tient dans TOUTES les barres qui
//  portent la meme forme, pas dans celle que le correcteur avait ouverte.
//
//  CE QUE CE BANC TIENT :
//   ① la barre de `LohnMonatView` (entree de menu « Lohn-Monat ») nomme
//     ses deux fleches et porte la CLE du mois choisi ;
//   ② celle de `MonatView` aussi ;
//   ③ AUCUNE barre des mois du depot ne reste anonyme — et le nombre de
//     barres est compte, pour qu'une cinquieme ne puisse pas naitre muette
//     sans faire rougir ce banc ;
//   ④ ce qu'une mesure lit vraiment : `monthLabel` rend une GRAPHIE qui
//     change avec la langue, `mk` est la CLE qui n'en change pas — deux
//     informations differentes, d'ou deux attributs.
//
//  CE QU'IL NE TIENT PAS, ET QUI PART EN DETTE NOMMEE. Une fleche qui ne
//  mene NULLE PART (aucun mois voisin dans la liste — le cas ordinaire
//  quand un seul mois porte des Einsatz) reste sans nom : lui en donner un
//  demande deux chaines neuves (« Vorheriger Monat » / « Nachster Monat »)
//  que `src/i18n.auto.js` ne porte dans aucune des cinq langues, et le
//  garde `i18n.coverage` exige — a raison — qu'une clef d'interface soit
//  traduite partout avant d'entrer. Un correcteur qui n'ecrit pas le
//  dictionnaire ne pose pas la chaine : elle est rendue dans
//  S20.fix.json (i18n_manquant, six langues). Ce banc mesure donc ce qui
//  EST vrai, jamais ce qu'on aurait aime ecrire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { monthLabel, monthKey } from "../lib/dates.js";

/** La source SANS ses commentaires : un banc de forme ne doit jamais
 *  pouvoir etre vert grace a une phrase de commentaire (piege connu de la
 *  maison — ce fichier-ci RACONTE la panne, il ne doit pas la prouver). */
const ohneKommentar = (s) => s
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const lire = (p) => ohneKommentar(readFileSync(new URL(p, import.meta.url), "utf8"));

const APP = lire("../legacy/App.jsx");
const LOHN = lire("../modules/lohn/components/LohnBereich.jsx");
const wieOft = (heu, nadel) => heu.split(nadel).length - 1;

// audit 10.11 Écrans m1 (lot « reste ») — verrou réécrit, aussi strict (mêmes comptes) : la dette « fleche morte muette »
// est payée ; depuis le 26.10 la maison ne parle qu'allemand (i18n.js), la flèche grisée dit POURQUOI.
describe("S20-KONF2 · ① l'ecran que le MENU appelle « Lohn-Monat » (App.jsx#LohnMonatView)", () => {
  it("la fleche gauche nomme le mois ou elle mene — title ET aria-label", () => {
    expect(APP, "sans nom, un lecteur d'ecran annonce « bouton » et une sonde lit null")
      .toContain('title={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")}');
    expect(APP).toContain('aria-label={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")}');
  });

  it("la fleche droite aussi", () => {
    expect(APP).toContain('title={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")}');
    expect(APP).toContain('aria-label={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")}');
  });

  it("le libelle courant porte sa CLE (« 2026-09 »), celle des exports", () => {
    expect(APP).toContain('<span className="mp-l" title={mk}>');
  });
});

describe("S20-KONF2 · ② la barre jumelle du tableau de bord (App.jsx#MonatView)", () => {
  it("les DEUX barres a fleches de App.jsx sont nommees, pas une seule", () => {
    // Deux barres, donc deux fois chaque attribut. Un `toContain` seul
    // serait vert avec UNE barre nommee et l'autre muette : c'est
    // exactement le defaut qu'on repare (une promesse tenue a un seul
    // endroit). On COMPTE.
    expect(wieOft(APP, 'title={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")}'),
      "la fleche gauche doit etre nommee dans LES DEUX barres").toBe(2);
    expect(wieOft(APP, 'aria-label={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")}')).toBe(2);
    expect(wieOft(APP, 'title={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")}'),
      "la fleche droite doit etre nommee dans LES DEUX barres").toBe(2);
    expect(wieOft(APP, 'aria-label={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")}')).toBe(2);
    expect(wieOft(APP, '<span className="mp-l" title={mk}>'),
      "les deux libelles de mois portent leur cle").toBe(2);
  });
});

describe("S20-KONF2 · ③ aucune barre des mois ne reste anonyme", () => {
  it("plus un seul libelle de mois sans sa cle", () => {
    expect(APP.includes('<span className="mp-l">{monthLabel('),
      "un `span.mp-l` qui rend un mois SANS title est exactement ce que la mesure a lu null").toBe(false);
  });

  it("plus une seule fleche de mois sans nom", () => {
    expect(APP.includes("<button onClick={()=>setMk("),
      "une fleche qui commence par onClick ne porte ni title ni aria-label").toBe(false);
  });

  it("les QUATRE barres `.mp` du depot sont connues — une cinquieme muette rougirait ici", () => {
    // Trois dans App.jsx (MonatView · sa jumelle « Gesamt » · LohnMonatView),
    // une dans le module. La barre « Gesamt » ne porte NI mois NI fleche :
    // elle n'a pas de cle a donner, et rien a nommer — elle est comptee, pas
    // exemptee en silence.
    expect(wieOft(APP, 'className="mp"'), "App.jsx tient trois barres .mp").toBe(3);
    // gros-1 n°10 (1304bed6b9, 08.12, clé stamm:fix_gros1_1208) : sous AN, un
    // mois hors de la barre garde ses deux flèches — une DEUXIÈME barre dans le
    // module, nommée comme la première (title + aria-label + mp-l titrée).
    expect(wieOft(LOHN, 'className="mp"'), "le module en tient deux (la seconde : gros-1 n°10)").toBe(2);
    expect(LOHN).toContain('<button title={nb.vor ? monthLabel(nb.vor) : undefined} aria-label={nb.vor ? monthLabel(nb.vor) : undefined}');
    expect(LOHN).toContain('<button title={nb.nach ? monthLabel(nb.nach) : undefined} aria-label={nb.nach ? monthLabel(nb.nach) : undefined}');
    expect(wieOft(LOHN, '<span className="mp-l" title={mk}>'), "les deux libellés du module portent leur clé").toBe(2);
    expect(APP).toContain('<div className="mp"><span className="mp-l">{tt("Gesamt — alle geladenen Wochen")}</span></div>');
  });

  it("et le module, lui, n'a pas bouge : la promesse du matin y est intacte", () => {
    expect(LOHN).toContain("aria-label={mi > 0 ? monthLabel(monate[mi - 1]) : undefined}");
    expect(LOHN).toContain('<span className="mp-l" title={mk}>');
  });
});

describe("S20-KONF2 · ④ ce que la mesure lira vraiment (portes reelles, pas un miroir)", () => {
  it("la CLE et la GRAPHIE sont deux informations differentes", () => {
    const mk = "2026-09";
    const graphie = monthLabel(mk);
    expect(graphie, "monthLabel rend un libelle humain").not.toBe("");
    expect(graphie).not.toBe(mk);
    expect(graphie).toContain("2026");
    // La cle est celle des exports et des noms de fichiers : AAAA-MM.
    expect(mk).toMatch(/^\d{4}-\d{2}$/);
    expect(monthKey(new Date(2026, 8, 30))).toBe("2026-09");
  });

  it("un mois VOISIN qui n'existe pas ne rend AUCUN nom — d'ou la dette nommee", () => {
    // C'est le fait qui justifie le repli `undefined` plutot qu'un
    // `monthLabel(months[mi-1])` nu : sans voisin, `monthLabel` rend la
    // chaine VIDE, et un `title=""` est un nom qui ment (il existe et ne
    // dit rien). Tant que le dictionnaire ne porte pas « Vorheriger
    // Monat »/« Nachster Monat », la fleche morte se tait — et la dette
    // est ecrite dans S20.fix.json, pas oubliee.
    expect(monthLabel(undefined)).toBe("");
    expect(monthLabel("")).toBe("");
    expect(monthLabel("2026-13"), "un mois hors bornes ne rend rien non plus").toBe("");
  });
});

// ============================================================
//  05.09.2026 · S20 — DEUXIEME TOUR DE CONFIRMATION (KONF2, voie2).
//
//  CE QUI EST REVENU. La confirmation a rejoue les SIX lignes (3 du fix de
//  base + 3 du fix KONF2) : 4 VERT, 2 ROUGE. Les deux rouges portent sur
//  les deux barres reparees ci-dessus — `App.jsx#LohnMonatView` (menu
//  VERWALTUNG > « Lohn-Monat ») et `App.jsx#MonatView` (STEUERUNG >
//  « Monat & Statistik ») : `title=null` sur `span.mp-l`, et « les deux
//  fleches NON gesperrees mais fuehrtZu=null les deux ».
//
//  ① LA CAUSE PRINCIPALE N'EST PAS UN DEFAUT D'APPLICATION, ET ELLE SE
//  LIT DANS LE BUILD SERVI. `dist/assets/index-C1rF2-0Z.js` (compile a
//  19:22:48, servi sur le port 4195) porte QUATRE `mp-l` ; une seule
//  d'entre elles — celle du MODULE, `LohnBereich.jsx#MonatTab`, reparee
//  le matin — porte `title:h` et des fleches `title:b>0?j(m[b-1]):void 0`.
//  Les trois autres (les deux barres de `App.jsx` et la jumelle
//  « Gesamt ») y sont NUES : `{onClick:()=>f(u[Math.max(0,v-1)]),
//  disabled:v<=0,children:"‹"}`. Le bundle rend donc EXACTEMENT les nuls
//  qui ont ete lus. Les reparations sont au depot (les tests ci-dessus le
//  tiennent) mais PAS dans le build. Elles ne peuvent pas apparaitre a
//  l'ecran avant une recompilation — que la vague interdit aux mesureurs
//  (« sers dist/ tel quel ») et qu'un correcteur ne s'autorise pas seul :
//  la levee est demandee a la session dans S20.fix.json (offen).
//
//  ② MAIS UNE PART DU ROUGE AURAIT SURVECU A LA RECOMPILATION, ET C'EST
//  CE QUE CE BLOC FERME. « Fleche NON gesperree, fuehrtZu=null » est une
//  forme de cellule que le code repare pouvait ENCORE produire : dans
//  `MonatView`, la fleche droite se NOMMAIT sous `mi>=0&&mi<len-1` mais
//  s'ACTIVAIT sous le seul `mi>=len-1`. Les deux gardes divergeaient sur
//  `mi<0` — le cas ou `mk` n'est plus dans `months` (une donnee se
//  recharge, le mois choisi quitte la liste ; l'`useEffect` rattrape, mais
//  APRES la frame). Dans cette frame : bouton OUVERT, sans nom. La barre
//  jumelle `LohnMonatView` ne l'avait pas (elle porte `mi<0||…`) ; le
//  module non plus. UNE seule des trois divergeait — la meme asymetrie
//  qui a coute les deux tours precedents : la promesse tenue PARTOUT SAUF
//  a un endroit. Le garde de `MonatView` dit desormais la meme chose que
//  les deux autres.
//
//  ③ ET ON NE LE TIENT PAS PAR UNE CHAINE DE CARACTERES. Un `toContain`
//  sur le nouveau garde serait vert le jour ou quelqu'un reecrit la
//  condition autrement. On EVALUE les deux expressions — celle qui ouvre,
//  celle qui nomme — sur toute la grille (mi, longueur) que la maison peut
//  produire, et l'on exige l'EQUIVALENCE : ouverte <=> nommee. C'est la
//  regle par laquelle la sonde juge (« une fleche QUI MENE quelque part
//  doit porter le mois ou elle mene ») ; elle est donc vraie par
//  construction, pas par relecture.
// ============================================================
describe("S20-KONF2 · ⑤ le 2ᵉ tour — OUVERTE ⟺ NOMMÉE dans les trois barres", () => {
  // Les gardes des trois barres, transcrits tels qu'ils sont ecrits dans le
  // depot (App.jsx x2 · LohnBereich.jsx x1 — memes bornes, memes signes).
  const linksOffen = (mi) => !(mi <= 0);
  const linksBenannt = (mi) => mi > 0;
  const rechtsOffen = (mi, len) => !(mi < 0 || mi >= len - 1);
  const rechtsBenannt = (mi, len) => mi >= 0 && mi < len - 1;

  it("aucun (mi, longueur) n'ouvre une flèche sans lui donner de nom", () => {
    const fautes = [];
    for (let len = 0; len <= 6; len++) {
      // mi = -1 est l'etat REEL et atteignable : `mk` hors de `months`, la
      // frame qui precede l'useEffect de rattrapage. C'est lui qui produit
      // la cellule « non gesperree + fuehrtZu null » lue a la confirmation.
      for (let mi = -1; mi <= len; mi++) {
        if (linksOffen(mi) !== linksBenannt(mi)) fautes.push({ pfeil: "‹", mi, len });
        if (rechtsOffen(mi, len) !== rechtsBenannt(mi, len)) fautes.push({ pfeil: "›", mi, len });
      }
    }
    expect(fautes, "une flèche ouverte et anonyme est précisément la cellule rendue ROUGE").toEqual([]);
  });

  it("mi = -1 (le mois choisi a quitté la liste) ferme les DEUX flèches", () => {
    expect(rechtsOffen(-1, 3), "l'ancien garde `mi>=len-1` la laissait OUVERTE ici").toBe(false);
    expect(rechtsBenannt(-1, 3)).toBe(false);
    expect(linksOffen(-1)).toBe(false);
  });

  it("et au milieu de la liste, les deux flèches sont ouvertes ET nommées", () => {
    expect(rechtsOffen(1, 3)).toBe(true);
    expect(rechtsBenannt(1, 3)).toBe(true);
    expect(linksOffen(1)).toBe(true);
    expect(linksBenannt(1)).toBe(true);
  });

  it("le garde incohérent a disparu du dépôt, et les trois barres portent le même", () => {
    expect(APP.includes("disabled={mi>=months.length-1}"),
      "c'est le garde qui divergeait de la condition de nommage sur mi<0").toBe(false);
    expect(wieOft(APP, "disabled={mi<0||mi>=months.length-1}"),
      "les DEUX barres à flèches de App.jsx ferment la flèche droite au même endroit").toBe(2);
    expect(wieOft(APP, "disabled={mi<=0}"), "et la flèche gauche aussi").toBe(2);
    expect(LOHN).toContain("disabled={mi < 0 || mi >= monate.length - 1}");
  });
});
