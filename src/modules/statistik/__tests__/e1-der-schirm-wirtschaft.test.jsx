// ============================================================
//  BANC DU RENDU — §E1, L'ÉCRAN WIRTSCHAFT (30.09.2026).
//
//  CE QU'IL MESURE, ET CE QU'IL NE PRÉTEND PAS MESURER. Il rend l'écran par
//  `react-dom/server` et relit le MARQUAGE : les ancres stables du registre
//  F7, l'ORDRE des blocs (la complétude avant le verdict — c'est une règle
//  de l'update 9, pas une préférence), et le fait que les trois niveaux
//  d'Erlös portent trois chiffres différents.
//
//  Il ne prétend pas juger une couleur calculée ni une hauteur : « un banc
//  n'est pas un navigateur ». Ce qu'il peut juger de la charte 4B, il le
//  juge sur la SOURCE de la feuille : le bloc nommé existe, il ne pose
//  aucune couleur en dur, il n'ajoute aucun !important, et le téléphone y a
//  le dernier mot.
//
//  Clauses prouvées : Wortlaut 219 (update 9), 228 (rendu premium et
//  responsive), 249 (aucune saisie ne refuse lettre par lettre).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import Wirtschaft from "../components/Wirtschaft.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const STYLES = readFileSync(join(ICI, "..", "..", "..", "styles.js"), "utf8");
const SCHIRM = readFileSync(join(ICI, "..", "components", "Wirtschaft.jsx"), "utf8");

/** Un monde inventé : une Baustelle en perte dont la facture n'est pas
 *  rentrée, et trois voisines saines pour servir de référence. */
const ZEILEN = [
  { baustelle: "BAU-NORD", kunde: "DB", tage: 10, anzahl: 20,
    erloes: 9000, kosten: 20000, gewinn: -11000, marge: -122.2,
    defizit: true, erloesFehlt: false, pauschalUmlage: 4000, kategorien: [] },
  { baustelle: "BAU-SUED", kunde: "DB", tage: 30, anzahl: 60,
    erloes: 40000, kosten: 30000, gewinn: 10000, marge: 25,
    defizit: false, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] },
  { baustelle: "BAU-OST", kunde: "DB", tage: 25, anzahl: 50,
    erloes: 33000, kosten: 25000, gewinn: 8000, marge: 24.2,
    defizit: false, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] },
  { baustelle: "BAU-WEST", kunde: "DB", tage: 20, anzahl: 40,
    erloes: 27000, kosten: 20000, gewinn: 7000, marge: 25.9,
    defizit: false, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] },
];

const CTX = {
  rentab: {
    geld: { forderungen: [{ nr: "RE-901", baustelle: "BAU-NORD", offen: 2500, von: "2026-09-05" }] },
    res: { zeilen: ZEILEN, ankerKey: "2026-09", summe: {}, basis: {} },
  },
  toast: () => {}, drole: "statistiker", schreibRechte: null, periode: "monat",
  st: { alleKosten: [
    { id: "KP-1", kategorie: "unterkunft", baustelle: "BAU-NORD", betrag: 960,
      datum: "2026-09-14", bezeichnung: "Hotel Rheinblick", quelle: "unterkunft", quelleId: "U-77" },
    { id: "KP-2", kategorie: "fremdleistung", baustelle: "BAU-NORD", betrag: 960,
      datum: "2026-09-14", bezeichnung: "Hotel Rheinblick", quelle: "rechnung", quelleId: "RE-880" },
  ] },
};

const rendre = () => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}><Wirtschaft ctx={CTX} /></QueryClientProvider>,
);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker", drole: "statistiker" });
  queryClient.clear();
});

describe("§E1 — les ancres du registre F7", () => {
  it("chaque bloc de l'écran porte son ancre stable", () => {
    const html = rendre();
    for (const anker of [
      "wirtschaft.schirm", "wirtschaft.kopf", "wirtschaft.baustelle-wahl",
      "wirtschaft.vollstaendigkeit", "wirtschaft.urteil",
      "wirtschaft.erloes", "wirtschaft.erloes.fakturiert",
      "wirtschaft.erloes.eingegangen", "wirtschaft.erloes.erbracht",
      "wirtschaft.kosten", "wirtschaft.beitraege", "wirtschaft.vergleich",
      "wirtschaft.vergleich.nenner", "wirtschaft.reihen", "wirtschaft.reihen.achse",
      "wirtschaft.budget", "wirtschaft.simulator", "wirtschaft.simulator.rechnen",
      "wirtschaft.befunde", "wirtschaft.befund.form", "wirtschaft.befund.titel",
      "wirtschaft.befund.besitzer", "wirtschaft.befund.frist",
      "wirtschaft.befund.nachweis", "wirtschaft.befund.ursache",
      "wirtschaft.aktionen", "wirtschaft.befund.anlegen",
    ]) expect(html, anker).toContain(`data-anker="${anker}"`);
  });
});

describe("§E1 — la complétude parle AVANT le verdict (update 9)", () => {
  it("le bloc de complétude est rendu plus haut que le verdict", () => {
    const html = rendre();
    const iVoll = html.indexOf('data-anker="wirtschaft.vollstaendigkeit"');
    const iUrteil = html.indexOf('data-anker="wirtschaft.urteil"');
    expect(iVoll).toBeGreaterThan(-1);
    expect(iUrteil).toBeGreaterThan(iVoll);
  });

  it("une facture ouverte et une part pauschale retirent le mot « bestätigt »", () => {
    const html = rendre();
    expect(html).toContain('data-urteil="defizit_vermutet"');
    expect(html).not.toContain('data-urteil="defizit_bestaetigt"');
    expect(html).toContain("wis-voll-unzureichend");
  });

  it("chaque lacune est nommée avec sa nature", () => {
    const html = rendre();
    expect(html).toContain('data-anker="wirtschaft.luecke"');
    expect(html).toContain('data-luecke-art="nicht_zugeordnet"');
  });

  // 01.10.2026 · WORTLAUT 318, « corrige » — LA MÊME PHRASE NE SE DIT PAS DEUX
  //  FOIS SUR LE MÊME ÉCRAN.
  //
  //  MESURÉ AU NAVIGATEUR avant le correctif : la phrase des coûts seulement
  //  répartis était rendue DEUX fois — une fois dans la bande des manques, une
  //  fois recopiée dans le verdict avec son montant. Au téléphone cela coûtait
  //  trois lignes sur les sept de la boîte du verdict.
  //
  //  CE POINT COMPTE DANS LE TEXTE DE LA PAGE, et pas dans la source : c'est
  //  le lecteur qui voyait double, pas le fichier.
  it("la phrase d'une lacune n'est rendue qu'UNE fois : la bande la porte, le verdict y renvoie", () => {
    const html = rendre();
    const texte = html.replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ");
    const bande = html.slice(html.indexOf('data-anker="wirtschaft.vollstaendigkeit"'),
      html.indexOf('data-anker="wirtschaft.urteil"'));
    const urteil = html.slice(html.indexOf('data-anker="wirtschaft.urteil"'));
    //  CE QU'ON COMPTE EST LA PHRASE, ET PAS LE MONTANT. Mesuré au navigateur
    //  sur le monde de démonstration : le montant d'une lacune revient six
    //  fois sur l'écran, et les cinq autres fois disent autre chose — une
    //  ligne de coût, la comparaison au médian, la part de la répartition.
    //  Bannir un nombre n'était pas l'ordre ; ne pas réciter deux fois la même
    //  phrase l'était.
    const phrase = "nur pauschal umgelegt, nicht direkt zugeordnet";
    expect(bande, "la bande des manques doit porter la phrase de la lacune").toContain(phrase);
    const fois = (texte.match(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
    expect(fois, `la phrase de la lacune est rendue ${fois} fois au lieu d'une`).toBe(1);
    expect(urteil, "le verdict ne récite plus la phrase de la bande")
      .not.toContain("nur pauschal umgelegt");
    expect(urteil, "mais il y renvoie, et il dit toujours la condition")
      .toContain("bestätigtes Defizit");
  });
});

describe("§E1 — les trois niveaux, et le libellé réparé", () => {
  it("les trois cartes sont là, et « fakturiert » n'est pas l'encaissé", () => {
    const html = rendre();
    // fakturiert = 9 000 encaissés + 2 500 ouverts ; eingegangen = 9 000.
    expect(html).toContain("11.500,00 €");
    expect(html).toContain("9.000,00 €");
    expect(html).toContain('data-anker="wirtschaft.erloes.fakturiert"');
    expect(html).toContain('data-anker="wirtschaft.erloes.eingegangen"');
  });

  it("chaque chiffre offre la descente vers ses actes", () => {
    const html = rendre();
    expect(html).toContain('data-anker="wirtschaft.erloes.fakturiert.herkunft-schalter"');
    expect(html).toContain('data-anker="wirtschaft.erloes.eingegangen.herkunft-schalter"');
  });
});

describe("§E1 — le doublon d'hôtel remonte, et le scénario annonce son contrat", () => {
  it("les deux positions identiques deviennent un contributeur nommé", () => {
    const html = rendre();
    expect(html).toContain('data-anker="wirtschaft.beitrag"');
    expect(html).toContain("BAU-NORD");
  });

  it("l'écran écrit, au-dessus du simulateur, que rien n'est comptabilisé", () => {
    const html = rendre();
    expect(html).toContain('data-anker="wirtschaft.simulator.hinweis"');
    const i = html.indexOf('data-anker="wirtschaft.simulator.hinweis"');
    const j = html.indexOf('data-anker="wirtschaft.simulator.rechnen"');
    expect(j).toBeGreaterThan(i);
  });
});

describe("§E1 — tout refus dit pourquoi (règle de la maison)", () => {
  it("le bouton « Befund anlegen » est désactivé ET porte son motif", () => {
    const html = rendre();
    const i = html.indexOf('data-anker="wirtschaft.befund.anlegen"');
    const bout = html.slice(Math.max(0, i - 400), i + 200);
    expect(bout).toContain("disabled");
    expect(bout).toMatch(/title="[^"]{4,}"/);
  });

  it("aucun title vide ne subsiste sur un élément qui peut refuser", () => {
    // `title={cond ? tt("…") : ""}` est la forme de la maison : un title
    // VIDE est légitime quand il n'y a rien à refuser, mais la source ne
    // doit jamais écrire un refus sans texte.
    expect(SCHIRM).not.toMatch(/disabled=\{[^}]*\}\s*[^>]*title=""/);
  });
});

describe("§E1 — clause 249 : aucune saisie ne refuse lettre par lettre", () => {
  it("les champs de texte du formulaire sont des GeduldigesFeld", () => {
    expect(SCHIRM).toContain("import GeduldigesFeld");
    expect(SCHIRM).toMatch(/<GeduldigesFeld[\s\S]*ankerName="wirtschaft\.befund\.titel"/);
    expect(SCHIRM).toMatch(/<GeduldigesFeld[\s\S]*ankerName="wirtschaft\.befund\.nachweis"/);
  });

  it("le simulateur garde ses chiffres en texte et ne calcule qu'au bouton", () => {
    expect(SCHIRM).toContain("const rechnen = () =>");
    expect(SCHIRM).not.toMatch(/onChange=\{[^}]*szenarioRechnen/);
  });
});

describe("§E1 — clause 228 et charte 4B : la feuille", () => {
  const bloc = (() => {
    const marke = STYLES.indexOf("== ANKER-E1-WIRTSCHAFT ==");
    // On remonte au DEBUT du commentaire d'en-tete : coupe en plein milieu,
    // le bloc n'aurait plus son ouverture et un retrait de commentaires le
    // laisserait entier — un faux vert de plus.
    const a = marke > -1 ? STYLES.lastIndexOf("/*", marke) : -1;
    const b = STYLES.indexOf("---- fin ANKER-E1-WIRTSCHAFT ----");
    return a > -1 && b > a ? STYLES.slice(a, b) : "";
  })();

  it("le bloc nommé existe et est délimité", () => {
    expect(bloc.length).toBeGreaterThan(1000);
  });

  it("aucune couleur en dur : ni hexadécimal, ni rgb(), ni hsl()", () => {
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc).not.toMatch(/\brgba?\(/);
    expect(bloc).not.toMatch(/\bhsla?\(/);
  });

  it("aucun !important neuf — le plafond de 105 ne monte pas", () => {
    // On juge les REGLES, pas les commentaires : le bloc explique justement
    // qu'il n'en ajoute aucun, et le mot y figure donc en toutes lettres.
    const ohneKommentar = bloc.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(ohneKommentar).not.toContain("!important");
    // Le plafond de la charte 4B se compte HORS COMMENTAIRES, exactement
    // comme le fait src/__tests__/p0.design-premium.test.js : un plafond
    // compte des declarations, pas des phrases qui parlent d'elles.
    const alleOhneKommentar = STYLES.replace(/\/\*[\s\S]*?\*\//g, "");
    const alle = (alleOhneKommentar.match(/!important/g) || []).length;
    expect(alle).toBeLessThanOrEqual(105);
  });

  it("le téléphone a le dernier mot : une colonne sous 430 px", () => {
    const tel = bloc.slice(bloc.indexOf("@media(max-width:430px)"));
    expect(tel).toContain("grid-template-columns:1fr");
    expect(tel).toContain("--sicher-unten");
  });

  it("aucune cible sous 44 px : les boutons citent le jeton --tap", () => {
    expect(bloc).toContain(".wis-knopf{min-height:var(--tap)}");
    expect(bloc).toContain(".wis-mehr{align-self:flex-start;min-height:var(--tap)");
  });

  it("le tableau défile dans son cadre, jamais la page", () => {
    expect(bloc).toContain(".wis-tabelle-halt{overflow-x:auto");
  });

  it("le mouvement se coupe pour qui le demande", () => {
    expect(bloc).toContain("@media(prefers-reduced-motion:reduce)");
  });

  it("l'accent grave est interdit dans ce gabarit — et il n'y en a pas", () => {
    expect(bloc.includes(String.fromCharCode(96))).toBe(false);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
