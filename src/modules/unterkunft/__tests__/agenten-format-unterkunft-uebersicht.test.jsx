// ============================================================
//  04.09.2026 · FORMATAGE — « UNTERKUNFT ▸ ÜBERSICHT : LES DASHBOARDS
//  DOIVENT ÊTRE MIEUX FORMATÉS, AINSI QUE LES TEXTES » (le propriétaire, 17 h 20).
//
//  Mesuré en production, capture du 04.09 à 17 h 20 :
//
//    « 1/14 · 13 frei7.14 % genutzt · 92.86 % leer (heute) »
//        ↑ trois tailles, une seule ligne, aucune espace entre le jeton et
//          la lecture grise — et un POINT décimal là où toute la maison,
//          « 2300,00 € » compris, met une virgule (`prozent`).
//    « 2300,00 €76,67 € pro Mitarbeiter und Nacht »
//        ↑ le montant et sa sous-ligne soudés.
//    « ZUSAMMENLEGEN?  P-TEST51-TEILBELEGT: 1/4 · P-TEST49-Unterkunft: 0/4
//      — 1 Mitarbeiter passen in P-TEST49-Unterkunft (spart 1000,00 €/Monat) »
//        ↑ 150 à 200 caractères sur UNE ligne, qui sort du cadre à droite.
//
//  Ce banc ne garde pas une jolie apparence : il garde les RÈGLES de la
//  maison sur cet écran-là, celles qui rendent la faute impossible à
//  refaire —
//    (a) tout décimal visible sort en virgule allemande ;
//    (b) le grand chiffre et sa sous-ligne sont DEUX éléments, jamais un ;
//    (c) les familles de classes existantes portent la mise en page ;
//    (d) le JSX ne pose ni taille en px ni couleur en dur ;
//    (e) une ligne d'alerte = chip (colonne fixe) · nom en gras · détail
//        qui replie · valeur à droite en tabular.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";

const SOURCE = fs.readFileSync(path.resolve(process.cwd(),
  "src/modules/unterkunft/components/UnterkunftUebersicht.jsx"), "utf8");

/** La source débarrassée de ses commentaires : ils PARLENT des couleurs et
 *  des tailles qu'on a chassées (« un `#B06A22` que la palette a relevé »),
 *  et une regex naïve les prendrait pour la faute qu'ils racontent. */
const CODE = SOURCE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");

// Deux maisons voisines : l'une à peine occupée (1 tête sur 14 → 7,14 %
// d'occupation, le chiffre exact de la capture), l'autre entièrement vide.
// Elles donnent d'un coup les cinq familles de lignes et les quatre tuiles.
const H1 = { id: "fmt-h1", name: "FORMAT-HAUS-EINS", plaetze: 14, status: "Aktiv",
  baustelle: "FMT-BAU", adresse: "Bahnhofstr. 1, 30159 Hannover",
  vertragsBeginn: "2026-01-01",
  belegungen: [{ maId: "m1", name: "Mann Eins", von: "2026-01-01", bis: "" }] };
const H2 = { id: "fmt-h2", name: "FORMAT-HAUS-ZWEI", plaetze: 14, status: "Aktiv",
  baustelle: "FMT-BAU", adresse: "Bahnhofstr. 5, 30159 Hannover",
  vertragsBeginn: "2026-01-01", belegungen: [] };
const vertrag = (id, unterkunftId, betrag) => ({ id, unterkunftId, betrag,
  partner: "FMT-Vermieter", von: "2026-01-01", bis: "", nebenkosten: 0, status: "Aktiv" });
const VERTRAEGE = [vertrag("v1", "fmt-h1", 2300), vertrag("v2", "fmt-h2", 800)];
const ZAHLUNGEN = [{ id: "fmt-z1", unterkunftId: "fmt-h1", monat: "2026-08",
  faelligAm: "2026-08-05", betragSoll: 2300, betragIst: 0 }];

const schirm = (props = {}) => renderToStaticMarkup(createElement(UnterkunftUebersicht, {
  unterkuenfte: [H1, H2], zuordnungen: [], vertraege: VERTRAEGE,
  zahlungen: ZAHLUNGEN, regeln: {}, baustellen: ["FMT-BAU"],
  // `geladen: false` : on regarde la MISE EN PAGE, pas la cloche — le
  // balayage des notifications ne doit pas se mêler de ce banc-ci.
  geladen: false, oeffneHaus: () => {}, ...props }));

/** Le contenu de chaque grand chiffre `.kv`, tel qu'il est rendu. */
const grandsChiffres = (html) => [...html.matchAll(/<div class="kv[^"]*"[^>]*>([^<]*)<\/div>/g)]
  .map((m) => m[1]);

describe("format · Unterkunft ▸ Übersicht — (a) les décimales parlent allemand", () => {
  it("le pourcentage d'occupation sort par `prozent()` : virgule, jamais point", () => {
    const html = schirm();
    expect(html, "la sous-ligne d'occupation n'est pas rendue").toMatch(/genutzt/);
    expect(html, "1 tête sur 28 places = 3,6 %").toMatch(/3,6 % genutzt/);
    expect(html, "et son complément").toMatch(/96,4 % leer \(heute\)/);
    expect(html, "le point décimal de la capture (« 7.14 % ») est de retour")
      .not.toMatch(/\d\.\d+\s*%/);
  });

  it("les montants restent en euro allemand, à côté des pourcentages", () => {
    const html = schirm();
    expect(html, "2300 + 800").toMatch(/3\.100,00 €/);
    expect(html, "un montant à point décimal").not.toMatch(/\d\.\d{2}\s*€/);
  });
});

describe("format · Unterkunft ▸ Übersicht — (b) un chiffre-clé = SA ligne", () => {
  it("le grand chiffre est seul dans `.kv`, la sous-ligne EN DESSOUS dans `.fns`", () => {
    const html = schirm();
    expect(html, "le grand chiffre n'a pas sa propre boîte")
      // 01.10.2026 · clause 311 — les ancres du module sont posées sur ces
      // boîtes-là (`unterkunft.uebersicht.kennzahl.*`). Le motif accepte donc
      // les attributs : ce qu'il vérifie est que le chiffre est SEUL dans sa
      // boîte, pas qu'aucun attribut ne l'accompagne.
      .toMatch(/<div class="kv"[^>]*>1\/28<\/div>/);
    expect(html, "la sous-ligne n'est pas un élément distinct")
      .toMatch(/<div class="fns kpi-sub">3,6 % genutzt/);
    expect(html, "le loyer du mois et son « pro Mitarbeiter und Nacht » soudés")
      .toMatch(/<div class="kv"[^>]*>3\.100,00 €<\/div><div class="fns kpi-sub">/);
  });

  it("aucun grand chiffre ne porte sa phrase avec lui (le collage de la capture)", () => {
    const kv = grandsChiffres(schirm());
    expect(kv.length, "les quatre tuiles ont un grand chiffre").toBe(4);
    for (const v of kv) {
      expect(v, `« ${v} » recolle une phrase au grand chiffre`)
        .not.toMatch(/genutzt|leer \(heute\)|pro Mitarbeiter|frei|abgelaufen/);
      expect(v.length, `« ${v} » est une phrase, pas un chiffre`).toBeLessThanOrEqual(14);
    }
  });

  it("« frei », « geplant », « über Kapazität » sont des JETONS, pas la phrase", () => {
    const html = schirm();
    expect(html).toMatch(/<div class="kpi-chips">[\s\S]*?<span class="wchip slate">27 frei<\/span>/);
  });

  it("un montant trop long prend `.kv.long` — `.kv` ne se coupe pas, il déborderait", () => {
    const html = schirm({ vertraege: [vertrag("v1", "fmt-h1", 1234567.89)] });
    expect(html, "1.234.567,89 € tiendrait sous le bord de la tuile")
      .toMatch(/<div class="kv long"[^>]*>1\.234\.567,89 €<\/div>/);
    expect(schirm(), "un montant court garde la grande taille")
      .toMatch(/<div class="kv"[^>]*>3\.100,00 €<\/div>/);
  });
});

describe("format · Unterkunft ▸ Übersicht — (c) les familles de la maison", () => {
  it("les tuiles et les sections emploient les classes existantes", () => {
    const html = schirm();
    for (const klasse of ["kpis", "kpi", "ka", "kpi-row", "lbl", "kv", "kpi-chips",
      "fns kpi-sub", "sec", "sec-h", "sec-n", "sec-t", "sec-b", "hint",
      "drow", "w150", "grow", "mono b", "wchip"])
      expect(html, `la classe « ${klasse} » a disparu de l'écran`)
        .toMatch(new RegExp(`class="[^"]*${klasse.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  });

  it("le jeton d'économie du titre reste dans le `.sec-h`, jamais dans la liste", () => {
    expect(schirm()).toMatch(/<span class="sec-t"[^>]*>OPTIMIERUNG \(3\)<\/span><span class="grow"><\/span><span class="wchip green">bis zu 2\.300,00 €\/Monat<\/span>/);
  });

  it("le texte d'aide de la section est un `.hint`", () => {
    expect(schirm()).toMatch(/<div class="hint">Vorschläge, keine Entscheidungen/);
  });
});

describe("format · Unterkunft ▸ Übersicht — (d) ni px ni couleur dans le JSX", () => {
  it("aucune taille de police posée à la main : l'échelle passe par les classes", () => {
    expect(CODE, "une taille de police écrite dans le JSX").not.toMatch(/fontSize/);
    expect(CODE, "une taille en px hors de la grille").not.toMatch(/\d+px/);
  });

  it("aucune couleur en dur : les six `#RRGGBB` du JSX passent par `C`", () => {
    expect(CODE, "une couleur écrite à la main").not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(CODE, "la palette n'est pas lue").toMatch(/import \{ C \} from "\.\.\/\.\.\/\.\.\/styles\.js"/);
    for (const nom of ["C.blue", "C.red", "C.green", "C.amber"])
      expect(CODE, `${nom} n'est pas employé`).toContain(nom);
  });

  it("`prozent` est importé et appelé — l'écran ne fabrique plus « x % » à la main", () => {
    expect(CODE).toMatch(/import \{ euro, prozent \} from "\.\.\/\.\.\/\.\.\/lib\/format\.js"/);
    expect(CODE).toMatch(/prozent\(belegungHeute\.genutzt\)/);
    expect(CODE).toMatch(/prozent\(belegungHeute\.leerstand\)/);
  });
});

describe("format · Unterkunft ▸ Übersicht — (e) une ligne d'alerte, trois colonnes", () => {
  // 04.11.2026 · AUD-D12-005 : le mois de l'échéance s'affiche MM.JJJJ (PROMPT §5.3).
  it("chip en colonne fixe · nom en gras · détail qui replie · valeur à droite", () => {
    const html = schirm();
    expect(html, "la ligne d'échéance n'a pas ses trois colonnes").toMatch(
      /<span class="w150"><span class="wchip red">Überfällig<\/span><\/span><span class="grow"><b>FORMAT-HAUS-EINS<\/b> <span class="fns">08.2026<\/span><\/span><span class="mono b">2.300,00 € offen<\/span>/);
  });

  it("l'économie quitte la phrase et devient la valeur de droite, en tabular", () => {
    const html = schirm();
    expect(html, "« (spart 2.300,00 €/Monat) » est resté dans le détail")
      .not.toMatch(/\(spart /);
    expect(html, "la proposition de regroupement n'a pas sa valeur à droite")
      .toMatch(/<span class="fns">1\/14 · FORMAT-HAUS-ZWEI: 0\/14 — 1 Mitarbeiter passen in FORMAT-HAUS-ZWEI<\/span><\/span><span class="mono b">2\.300,00 €\/Monat<\/span>/);
  });

  it("le nom ne se lit pas deux fois : il a sa colonne, il quitte le détail", () => {
    const html = schirm();
    // Le détail ne REPREND jamais le nom que la colonne en gras vient de
    // dire. (Il peut nommer une AUTRE maison — « … passen in HAUS-ZWEI » est
    // le fait même de la proposition ; c'est le doublon qu'on chasse.)
    expect(html, "l'ancien « Nom: phrase » de la capture")
      .not.toMatch(/<span class="fns">FORMAT-HAUS-/);
    expect(html, "le nom en gras suivi du même nom dans le détail")
      .not.toMatch(/<b>(FORMAT-HAUS-\w+)<\/b> <span class="fns">\1/);
    expect(html, "le détail de la maison vide a perdu sa phrase")
      .toMatch(/<b>FORMAT-HAUS-ZWEI<\/b> <span class="fns">leer — 800,00 €\/Monat für niemanden<\/span>/);
  });

  it("CHAQUE ligne d'alerte porte son chip en colonne fixe — aucune oubliée", () => {
    const html = schirm();
    const lignes = (html.match(/class="drow/g) || []).length;
    const chips = (html.match(/<span class="w150"><span class="wchip /g) || []).length;
    expect(lignes, "l'écran de démonstration ne rend aucune ligne").toBeGreaterThan(4);
    expect(chips, "une ligne d'alerte sans sa colonne de chip").toBe(lignes);
  });

  it("le détail replie : plus aucune phrase d'alerte hors d'un `.grow`", () => {
    // La règle L1 : rien ne déborde. `.drow .grow{min-width:0}` ne peut agir
    // que si le texte EST dans le `.grow` — la capture montrait la phrase
    // entière posée là, sans nom détaché ni valeur sortie.
    expect(CODE, "une ligne rend encore la phrase brute d'une règle")
      .not.toMatch(/className="grow">\{[a-z]\.text\}/);
    expect(CODE, "les huit familles gardent leur porte")
      .toMatch(/\{\.\.\.drowProps\(/);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
