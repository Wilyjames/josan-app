// ============================================================
//  V10 · UN MOT NE SE COUPE PAS EN DEUX.
//
//  13.09.2026, ordre de le propriétaire : « corrige également tous les endroits qui ont
//  ce genre de défaut dans l'app », capture à l'appui — la matrice
//  « ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN », où la pastille de blocage
//  s'affichait « GESPERR / T FÜR / BÜP ».
//
//  LA MAISON L'AVAIT DÉJÀ PAYÉ DEUX FOIS, et deux fois elle a posé une rustine
//  LOCALE au lieu de traiter la racine :
//    · « NI / CHT / IM / BEST / AN / D » dans la colonne Material du plan,
//      corrigé en élargissant la colonne (min-width:46px) ;
//    · la pastille de covoiturage coupée entre son pictogramme et sa lettre,
//      corrigée en forçant white-space:nowrap sur .wchip.fg.
//  Chaque colonne étroite neuve recréait le défaut, parce que la cause vivait
//  ailleurs : .wchip portait overflow-wrap:anywhere.
//
//  CE QUE FAIT VRAIMENT « anywhere », ET POURQUOI C'EST LUI LE COUPABLE. Il
//  n'autorise pas seulement la coupure de secours : il rend la largeur
//  MINIMALE de la boîte égale à UN CARACTÈRE. N'importe quelle colonne étroite
//  peut donc l'écraser à une lettre par ligne, même quand la place existait.
//  « break-word » autorise la même coupure de secours mais garde la largeur
//  minimale du PLUS LONG MOT : la colonne doit lui laisser cette place, et le
//  mot reste entier.
//
//  ⚠ CE BANC LIT LA FEUILLE CONSTRUITE, PAS LE TEXTE DU FICHIER, et c'est une
//  correction payée le jour même. La première version parcourait
//  `src/styles.js` comme si c'était du CSS. Or c'est un GABARIT : les accolades
//  d'un ${C.body} cassent toute lecture naïve, et quinze règles vivant au
//  voisinage d'une interpolation restaient invisibles — dont .uk-fakten>span et
//  .sec-t. Un garde qui ne voit pas ce qui part en production ne garde rien.
//
//  CE QUE CE BANC TIENT. Aucune règle portant des MOTS n'emploie « anywhere ».
//  Les douze qui le gardent portent toutes un jeton insécable — un nom de
//  fichier, une route, un identifiant QR, un journal à chasse fixe — pour
//  lesquels couper n'importe où est la seule issue, et l'interdire ferait
//  déborder. Cette liste est NOMMÉE : une treizième devra se justifier ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

/** Les règles de la feuille CONSTRUITE, sélecteur normalisé + déclarations. */
function regles() {
  const out = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    // Un commentaire de bloc peut ENJAMBER une accolade fermante : sa queue
    // reste alors collée devant le sélecteur suivant. On coupe donc aussi tout
    // ce qui précède une fin de commentaire — sans quoi « .dg-log » se lit
    // comme une phrase, et le garde compare des chaînes qui n'existent pas.
    const sel = m[1]
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/^[\s\S]*\*\//, "")
      .replace(/\s+/g, " ")
      .trim();
    if (sel) out.push({ sel, decl: m[2] });
  }
  return out;
}

/** LES DOUZE QUI GARDENT LE DROIT DE COUPER PARTOUT, et ce qu'elles portent. */
const JETONS_INSECABLES = {
  ".datei-mini-hinweis>b": "le nom du fichier déposé",
  ".fp-fahrt-route": "une route de trajet",
  ".ma-mat-history-doc": "le nom d'un document de matériel",
  ".lohn-feld-datei .filebtn>span": "le nom du fichier joint à la paie",
  ".mat-verf .mat-qr-karte>div>b": "un identifiant de QR",
  ".dg-log": "un journal de diagnostic",
  ".dg-mono": "des données à chasse fixe",
  ".chat-datei": "le nom d'un fichier de discussion",
  ".vlf-wer-m": "l'adresse technique de l'auteur",
  ".vlf-liste .vlf-wandel": "avant → après, des données",
  ".dok-meta b": "le nom du fichier produit",
  ".dok-meta>span": "la ligne qui porte ce nom de fichier",
  // 30.09.2026 · D5, LA TREIZIÈME, ET ELLE SE JUSTIFIE ICI comme le demande
  // l'en-tête. `.d4-mono` (bloc ANKER-D4-SICHTEN) ne porte AUCUN mot : elle
  // porte la `sid` d'une Schicht et la source de la preuve d'un fait de la
  // file — des identifiants à chasse fixe, exactement la matière de
  // `.dg-mono`. Les SEPT autres règles arrivées avec les phases D2 et D3
  // portaient, elles, du texte de lecture (un titre de rapport, ses
  // paragraphes, le texte d'une tâche) : elles sont passées à « break-word »
  // dans le même commit, parce que c'est la règle et non l'exception.
  ".d4-mono": "une sid de Schicht et la source d'une preuve",
  // 30.09.2026 · phases E et F (clause 219). Cinq de plus, et elles se
  // justifient ici : chacune porte un JETON, jamais un mot. Les six autres
  // règles arrivées avec elles (titres, notes, libellés, lignes de versions :
  // .kge-serie-titel, .kge-notiz, .lnd-versionen li, .wis-beleg-label,
  // .wis-rang-t, .wis-befund-kopf b) portaient du texte de lecture et sont
  // passées à « break-word » dans le même commit.
  ".lnd-mono": "les identifiants à chasse fixe du LN-Dossier (E3 : Nummer, sid, Version)",
  ".wis-beleg-id": "l'identifiant d'une pièce de la Wirtschaft (E1 : Rechnung, Zahlung, Kosten)",
  ".wis-formel": "la formule d'un calcul de la Wirtschaft (E1), écrite en symboles",
  ".wis-stufe-zahl": "un montant à chiffres tabulaires (E1), jamais un mot",
  ".uke-formel": "la formule d'une décision de logement (F2 : « 4000 km × 0,30 €/km »)",
  // 01.10.2026 · clause 311 (fenêtre 4, bornée par la fenêtre 1). Le nom d'un
  // FICHIER du Datencenter, sous 620 px : un identifiant, jamais un mot de la
  // langue. La règle est bornée à `.dz-tabelle` ; écrite sur `.tbl td.b` seul,
  // elle aurait pris la première cellule de tous les tableaux, noms de
  // personnes compris.
  ".dz-tabelle .tbl td.b": "le nom d'un fichier du Datencenter",
};

describe("aucune règle de mots ne coupe n'importe où", () => {
  it("la feuille se construit et se lit", () => {
    expect(typeof css).toBe("string");
    expect(css.length).toBeGreaterThan(400_000);
    expect(regles().length).toBeGreaterThan(2000);
  });

  it("les seules règles en « anywhere » sont les douze qui portent un jeton insécable", () => {
    const trouvees = regles()
      .filter((r) => /overflow-wrap\s*:\s*anywhere/.test(r.decl))
      .map((r) => r.sel);
    expect([...new Set(trouvees)].sort()).toEqual(Object.keys(JETONS_INSECABLES).sort());
  });

  it("aucune règle n'emploie word-break:break-all — il coupe même là où « anywhere » s'abstient", () => {
    const fautives = regles().filter((r) => /word-break\s*:\s*break-all/.test(r.decl)).map((r) => r.sel);
    expect(fautives).toEqual([]);
  });
});

describe("les pastilles de statut", () => {
  /** Ce sont des jetons de STATUT, faits de mots : celle de la capture en
   *  était une. */
  const PASTILLES = [".wchip", ".kf-chip", ".bst-pill", ".ub-chip", ".tagfn", ".nc-akt"];

  const declsDe = (sel) => regles()
    .filter((r) => r.sel.split(",").some((x) => {
      const t = x.trim();
      return t === sel || t.startsWith(sel + ".") || t.startsWith(sel + ":");
    }))
    .map((r) => r.decl);

  it("existent bien dans la feuille — sinon ce banc ne garderait rien", () => {
    for (const sel of PASTILLES) expect(declsDe(sel).length, sel).toBeGreaterThan(0);
  });

  it("gardent une coupure de SECOURS : un libellé plus long que sa boîte ne déborde pas", () => {
    // break-word reste nécessaire : sans lui, un libellé sans espace sortirait
    // de sa pastille. On exige la bonne valeur, pas l'absence de règle.
    expect(declsDe(".wchip").join(" ")).toMatch(/overflow-wrap\s*:\s*break-word/);
  });
});
