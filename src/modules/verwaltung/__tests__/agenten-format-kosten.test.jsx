// ============================================================
//  04.09.2026, 17 h 30 — BANC DE FORMATAGE · TERRITOIRE « KOSTEN »
//  (VerwaltungBereich.jsx, section 4).
//
//  CE QUE LE PROPRIÉTAIRE A MESURÉ À L'ŒIL : « KOSTEN (7) doit être mieux formaté,
//  c'est grossier. »
//
//  CE QUE LA LECTURE DU CODE A MESURÉ, avant :
//   · SEPT mesures en px écrites à la main dans le JSX
//     (`style={{margin:"12px 0"}}`, `marginTop:10`, `gap:6`, `margin:0` sur
//     deux `.lbl`, l'ellipsis du nom de Baustelle en style inline) — la maison
//     a des classes pour chacune de ces sept.
//   · le récap par catégorie donnait le grand chiffre SANS sous-ligne :
//     « Gesamt / 1599,75 € » et rien pour dire ce que ce chiffre pèse.
//   · la table des positions ne portait AUCUN pied : six colonnes de montants
//     que le lecteur additionnait de tête, alors que le total était déjà
//     calculé trois lignes plus haut (`kostenSumme`).
//   · les montants de la table étaient à droite mais SANS chiffres tabulaires
//     (`.tnum`) : « 1234,50 » et « 365,25 » ne s'alignaient pas colonne à
//     colonne, ce qui est exactement l'effet « grossier ».
//   · `<button className="btn ok">+</button>` — le modificateur `.ok` n'est
//     défini QUE sous `.stk` (styles.js l.2636) : hors du Statistiker il ne
//     décore rien. Le seul bouton de la section à ne pas porter la famille
//     `.btn-ghost.sm` des cinq autres.
//   · les deux gestes de ligne (✎ / 🗑) n'avaient pas de `title` : deux
//     idéogrammes muets pour le lecteur et pour le lecteur d'écran.
//
//  CE QUE LE BANC PROUVE — par RENDU RÉEL (le cache TanStack est semé, donc
//  l'écran rend de vraies lignes) et par lecture de source pour ce qu'un
//  rendu ne montre pas (l'absence de px / de couleur en dur).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { euro, prozent } from "../../../lib/format.js";
import { kostenSumme } from "../logic.js";
import VerwaltungBereich from "../components/VerwaltungBereich.jsx";

const SRC = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

// Le territoire, découpé au couteau : de l'en-tête « 4) KOSTEN » au titre de
// la section suivante. Les regex de px/couleur ne jugent QUE ces lignes-là.
const KOSTEN_QUELLE = SRC.slice(
  SRC.indexOf("//  4) KOSTEN"),
  SRC.indexOf("//  5) MEDIZINISCHE UNTERLAGEN"),
);

// Les commentaires CITENT les défauts corrigés (« style={{margin:…}} », des
// px, des couleurs) : un banc qui les lirait condamnerait sa propre leçon.
// On juge le CODE — modèle `ohneKommentare` des bancs n°215 / n°218.
const KOSTEN_CODE = KOSTEN_QUELLE
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");

const POSITIONEN = [
  { id: "k1", kategorie: "steuern", kategorieFrei: "", bezeichnung: "Kfz-Steuer 2026",
    betrag: 1234.5, datum: "2026-03-14", baustelle: "", fahrzeugId: "", mitarbeiterId: "",
    verteilungsregel: "pro_kopf_tag" },
  { id: "k2", kategorie: "verpflegung", kategorieFrei: "", bezeichnung: "Verpflegung Nordbau",
    betrag: 365.25, datum: "2026-04-02", baustelle: "Nordbau", fahrzeugId: "", mitarbeiterId: "",
    verteilungsregel: "direkt" },
];
const SUMME = kostenSumme(POSITIONEN); // 1.599,75 €

const VERWALTUNG_LEER = {
  dokumentTypen: [], maDokumente: [], schulungen: [], urlaubKonto: {}, maFunktionen: {},
  medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [],
  schulungenPapierkorb: [], dokumentTypenPapierkorb: [],
  psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [],
  uebertragVerfallGebucht: {},
};

function rendre({ positionen = POSITIONEN, papierkorb = [], baustellen = ["Nordbau"] } = {}) {
  queryClient.setQueryData(["verwaltung", "uebersicht"],
    { ...VERWALTUNG_LEER, kostenPositionen: positionen, kostenPapierkorb: papierkorb });
  queryClient.setQueryData(["fuhrpark", "uebersicht"],
    { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });
  return renderToStaticMarkup(
    createElement(QueryClientProvider, { client: queryClient },
      createElement(VerwaltungBereich, {
        view: "kosten", mitarbeiter: [], toast: () => {}, akteur: "Verwaltung",
        baustellen, drole: "verwaltung",
      })));
}

beforeAll(() => { setActiveLang("de"); });

// ------------------------------------------------------------
describe("(a) tout chiffre décimal sort en virgule allemande", () => {
  it("les montants du récap, des lignes et du pied : « 1.599,75 € », jamais « 1599.75 »", () => {
    const html = rendre();
    expect(euro(SUMME)).toBe("1.599,75 €");
    expect(html).toContain("1.599,75 €");
    expect(html).toContain("1.234,50 €");
    expect(html).toContain("365,25 €");
    // La preuve NÉGATIVE : aucun montant à point décimal n'a fui le formateur.
    expect(html).not.toMatch(/\d+\.\d{2}\s*€/);
  });

  it("la part de chaque catégorie passe par `prozent` — « 77,2 % », pas « 77.17 » ni « 77.1683 »", () => {
    const html = rendre();
    expect(prozent((1234.5 / SUMME) * 100)).toBe("77,2 %");
    expect(html).toContain("77,2 %");
    expect(html).toContain("22,8 %");
    expect(html).not.toMatch(/\d+\.\d+\s*%/);
  });

  it("la date passe par `dateLabel` (helper `tag`) — jamais l'ISO nu", () => {
    const html = rendre();
    expect(html).toContain("14.03.26");
    expect(html).not.toContain("2026-03-14");
  });
});

// ------------------------------------------------------------
describe("(b) le grand chiffre et sa sous-ligne sont dans DEUX éléments distincts", () => {
  it("tuile Gesamt : étiquette `.lbl`, puis `<b class=\"tnum\">`, puis la sous-ligne `.fns`", () => {
    const html = rendre();
    // Trois enfants, dans cet ordre, à l'intérieur de la même tuile.
    expect(html).toMatch(
      /<div class="kf-lt-b frei"><span class="lbl">Gesamt<\/span><b class="tnum">1.599,75 €<\/b><span class="fns">2 [^<]*<\/span><\/div>/);
  });

  it("tuile de catégorie : le chiffre ne partage JAMAIS sa ligne avec sa part", () => {
    const html = rendre();
    expect(html).toMatch(/<b class="tnum">1\.234,50 €<\/b><span class="fns">77,2 %/);
    // et le grand chiffre n'est pas collé au pourcentage dans un seul nœud
    expect(html).not.toMatch(/1\.234,50 € *· *77,2 %/);
  });

  it("le nombre d'entrées est une sous-ligne `.fns`, pas un morceau du grand chiffre", () => {
    const html = rendre();
    expect((html.match(/class="fns"/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

// ------------------------------------------------------------
describe("(c) les classes de la maison — aucune invention là où une famille existe", () => {
  const html = () => rendre();

  it("le corps de la section coule dans un `.kf-liste` (colonne + gouttière), pas dans des marges en px", () => {
    expect(html()).toContain('<div class="sec-b"><div class="kf-liste">');
  });

  it("le récap est en `.kf-lt-betraege` / `.kf-lt-b`, la tuile Gesamt en `.frei`", () => {
    expect(html()).toContain('class="kf-lt-betraege kos-summen"');
    expect(html()).toContain('class="kf-lt-b frei"');
  });

  it("la table vit dans `.table-scroll` et porte `.tbl` (loi L1 : rien ne déborde)", () => {
    // 05.09.2026, ronde premium (territoire « verwaltung & documents ») — la
    // règle de FORME que ce banc porte est INCHANGÉE : le cadre à défilement
    // existe toujours, la table porte toujours `.tbl`. S'y ajoute ce que
    // le propriétaire a demandé le 05.09 pour TOUT tableau de l'app — la forme CARTE
    // sous 620 px (`ts-karten` + `tbl-karten`, une étiquette `data-lbl` par
    // cellule) : six colonnes dont deux montants ne tenaient pas dans 360 px.
    // Le banc exige donc les trois classes ensemble, plutôt que de laisser
    // partir la moitié de sa règle.
    expect(html()).toContain('<div class="table-scroll ts-karten"><table class="tbl tbl-karten vw-tbl">');
  });

  it("le formulaire garde ses étiquettes `.lbl` VISIBLES et ses champs `.inp`", () => {
    // Le formulaire n'est ouvert que par un clic : sa forme se lit à la source.
    expect(KOSTEN_CODE).toContain('<label className="lbl">{tt("Betrag (€)")} *');
    expect(KOSTEN_CODE).toContain('className="inp w-betrag kos-betrag"');
    expect(KOSTEN_CODE).toContain('<DatumFeld className="inp"');
    // 22.10 (SIM5, X05-MISSING-REASON, sections sœurs) : le « Speichern » de ce
    // formulaire porte une garde depuis que la section demande à `torWache`
    // avant d'offrir le geste — `{!wacheFehler && <button className="btn-prim…`.
    // La loi de cette clause ne bouge pas d'un mot : la rangée d'actions
    // COMMENCE par le bouton primaire. Seule la ponctuation cède, juste assez
    // pour une garde de plus et pas plus — `[^<\n]` interdit d'enjamber une
    // balise ET de changer de ligne, donc une rangée qui mettrait un
    // `btn-ghost` en tête, ou qui n'aurait plus de `btn-prim` du tout, rougit
    // encore ici. Même desserrage que la clause ⑩ du rezept P6, même raison.
    expect(KOSTEN_CODE).toMatch(/<div className="kf-lt-akt">\s*\n\s*[^<\n]{0,40}<button className="btn-prim/);
  });

  it("les textes d'aide sont en `.hint` — trois dans la section", () => {
    expect((KOSTEN_CODE.match(/className="hint"/g) || []).length).toBeGreaterThanOrEqual(3);
  });

  it("le bouton « + » de la Verpflegung porte la MÊME famille que les cinq autres boutons de la section", () => {
    const styles = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
    // Le modificateur `.ok` n'existe que sous `.stk` : dans la Verwaltung il ne
    // décorait rien. Témoin explicite, pour que la leçon reste lisible.
    expect(styles).toMatch(/\.stk \.btn\.ok\{/);
    expect(styles, "`.ok` n'est PAS défini hors du Statistiker").not.toMatch(/^\.btn\.ok\{/m);
    expect(KOSTEN_CODE).not.toContain('className="btn ok"');
    expect(KOSTEN_CODE).toContain('<button className="btn-ghost sm" title={tt("Speichern")}');
    // les six boutons de la section sont de deux familles seulement :
    // `.btn-ghost.sm` (gestes secondaires) et `.btn-prim` (l'enregistrement).
    const classes = [...KOSTEN_QUELLE.matchAll(/<button className="([^"]+)"/g)].map((m) => m[1]);
    for (const c of classes)
      expect(c, `famille inconnue : « ${c} »`).toMatch(/^(btn-ghost sm|btn-prim|linkbtn)/);
  });
});

// ------------------------------------------------------------
describe("(d) aucune taille en px, aucune couleur en dur dans le JSX du territoire", () => {
  it("plus un seul `style={{…}}` dans la section KOSTEN (il y en avait sept)", () => {
    const restes = KOSTEN_CODE.match(/style=\{\{[^}]*\}\}/g) || [];
    expect(restes, `mesures en dur restantes : ${restes.join(" | ")}`).toEqual([]);
  });

  it("aucune taille de police ni couleur littérale", () => {
    expect(KOSTEN_CODE).not.toMatch(/fontSize/);
    expect(KOSTEN_CODE).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(KOSTEN_CODE).not.toMatch(/\b\d+px\b/);
  });

  it("aucun `toFixed` nu : les chiffres sortent tous par format.js", () => {
    expect(KOSTEN_CODE).not.toMatch(/toFixed\(/);
    expect(KOSTEN_CODE).toMatch(/\beuro\(/);
    expect(KOSTEN_CODE).toMatch(/\bprozent\(/);
  });
});

// ------------------------------------------------------------
describe("(e) la structure des lignes — chip à gauche, texte qui replie, valeur à droite", () => {
  it("chaque ligne de la table ouvre par la catégorie EN CHIP et ferme par le montant `.r .b .tnum`", () => {
    const html = rendre();
    // 05.09.2026, premium — chaque cellule porte en plus son étiquette
    // `data-lbl` : c'est elle qui NOMME la valeur quand la ligne devient une
    // carte sous 620 px. Le chip et le montant `.r .b .tnum` n'ont pas bougé.
    expect(html).toMatch(/<td data-lbl="Kategorie"><span class="kf-chip grau">Steuern &amp; Versicherung \(Kfz\)<\/span><\/td>/);
    expect(html).toMatch(/<td class="r b tnum" data-lbl="Betrag">1\.234,50 €<\/td>/);
  });

  it("la colonne Zuordnung replie au lieu de déborder (`.kos-zuord`)", () => {
    const html = rendre();
    expect(html).toContain('class="kos-zuord"');
    expect(html).toContain("Nordbau");
  });

  it("la date de ligne porte sa classe de colonne (nowrap + tabulaire)", () => {
    expect(rendre()).toContain('<td class="kos-datum" data-lbl="Datum">14.03.26</td>');
  });

  it("la table a un PIED qui porte le total, en gras (`.b`) et aligné à droite", () => {
    const html = rendre();
    expect(html).toContain('<tr class="kos-sum">');
    expect(html).toMatch(/<tr class="kos-sum">.*<td class="r b tnum">1\.599,75 €<\/td>/s);
    // et le total du pied est CELUI du récap — un seul fait, deux lectures.
    expect((html.match(/1\.599,75 €/g) || []).length).toBe(2);
  });

  // ------------------------------------------------------------
  //  06.09.2026 · ORDRE DE LE PROPRIÉTAIRE (03 h 35) — « le tableau des Kosten, les
  //  textes sont trop grossiers ». Deux mesures de plus sur CE tableau, qui
  //  ne relâchent rien de ce qui précède.
  // ------------------------------------------------------------
  it("le pied s'aligne colonne par colonne : autant de cellules que l'en-tête, et rien sous « Datum »", () => {
    const html = rendre();
    const kopf = (html.match(/<thead>[\s\S]*?<\/thead>/) || [""])[0];
    const fuss = (html.match(/<tfoot>[\s\S]*?<\/tfoot>/) || [""])[0];
    const nKopf = (kopf.match(/<th\b/g) || []).length;
    expect(nKopf, "l'en-tête doit compter ses colonnes").toBe(7);
    expect((fuss.match(/<td\b/g) || []).length, "pied et en-tête n'ont pas le même nombre de cellules")
      .toBe(nKopf);
    // Le compte des écritures tombait dans la CINQUIÈME cellule — sous
    // « Datum ». Il est maintenant en deuxième, sous « Bezeichnung ».
    const zellen = fuss.match(/<td\b[^>]*>([\s\S]*?)<\/td>/g) || [];
    expect(zellen[1], "le compte a quitté la colonne Bezeichnung").toContain("Einträge");
    expect(zellen[4], "un compte d'écritures reste sous la colonne Datum").not.toContain("Einträge");
  });

  it("une ligne ne porte qu'UN seul gras, et c'est le montant", () => {
    const html = rendre();
    const zeile = (html.match(/<tr><td data-lbl="Kategorie">[\s\S]*?<\/tr>/) || [""])[0];
    expect(zeile, "la ligne de test doit exister").not.toBe("");
    const gras = (zeile.match(/<td[^>]*class="[^"]*\bb\b[^"]*"/g) || []);
    expect(gras.length, `plus d'un gras sur la ligne : ${gras.join(" | ")}`).toBe(1);
    expect(gras[0], "et le gras est celui du montant").toContain("r b tnum");
    // l'intitulé est redescendu au corps de texte
    expect(zeile).toContain('<td data-lbl="Bezeichnung">');
  });

  it("les deux gestes de ligne se nomment (✎ / 🗑 ne sont plus muets)", () => {
    const html = rendre();
    expect(html).toContain('<span class="kos-tab-akt">');
    expect(html).toMatch(/title="Bearbeiten"[^>]*>✎/);
    expect(html).toMatch(/title="Entfernen"[^>]*>🗑/);
  });

  it("la ligne Verpflegung : nom tronqué avec son `title`, montant en chip, champ `.w-betrag`", () => {
    const html = rendre();
    expect(html).toContain('<div class="kos-vpf-z">');
    expect(html).toContain('<b title="Nordbau" class="kos-vpf-n">Nordbau</b>');
    expect(html).toContain('<span class="kf-chip gruen tnum">365,25 €</span>');
    expect(html).toMatch(/class="inp w-betrag"[^>]*aria-label="Betrag \(€\)"/);
  });

  it("liste vide : un état vide ÉCRIT, pas un tableau à en-têtes orphelines", () => {
    const html = rendre({ positionen: [], baustellen: [] });
    // 05.09.2026, premium — le mot est le MÊME (même clef tt) ; ce qui change,
    // c'est sa forme : `.empty` (cadre pointillé, icône, respiration) au lieu
    // d'une phrase posée seule au milieu du blanc. Et toujours AUCUNE table.
    expect(html).not.toContain("<table");
    expect(html).toContain('class="empty vw-leer"');
    expect(html).toContain("Noch keine Kostenpositionen.");
  });
});

// ------------------------------------------------------------
describe("le formatage n'a RIEN changé au métier", () => {
  it("le mot du n°218 est intact dans le rameau Mitarbeiter de la table", () => {
    expect(KOSTEN_QUELLE).toMatch(/p\.mitarbeiterId \+ " · " \+ tt\("nicht mehr vorhanden"\)/);
  });

  it("les portes d'écriture sont les mêmes : kostenSpeichern / kostenLoeschen / kostenWiederherstellen", () => {
    expect(KOSTEN_QUELLE).toContain("vw.kostenSpeichern(");
    expect(KOSTEN_QUELLE).toContain("vw.kostenLoeschen(id,", { grund: "Banc: geprüfte Löschung" });
    expect(KOSTEN_QUELLE).toContain("vw.kostenWiederherstellen({ id: p.id");
  });

  it("tout texte visible passe par tt() — le français ne rend pas l'allemand", () => {
    setActiveLang("fr");
    const fr = rendre();
    expect(fr).not.toContain("Noch keine Kostenpositionen.");
    expect(fr, "les montants, eux, restent en virgule allemande (maison Josan)").toContain("1.599,75 €");
    setActiveLang("de");
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
