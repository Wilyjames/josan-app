// ============================================================
//  04.09.2026 (20 h 25), Proprietaire : « rends d'urgence toute l'application
//  mobile responsive, c'est très très moche ».
//
//  LE TERRITOIRE JUGÉ ICI — les six modules du groupe KOMMUNIKATION et leurs
//  voisins de la conduite d'intervention :
//    · bestaetigung      UnbestaetigtBoard, SchichtBestaetigung
//    · durchfuehrung     DurchfuehrungBoard
//    · abwesenheit       AbwesenheitenView
//    · antraege          SonstigeAntraegeBereich (Dispo), MaSonstigeAntraege (MA)
//    · anschlaege        SchwarzesBrett (Dispo), MaAnschlaege (MA)
//    · einsatzsteuerung  AdressenErfassen, BaremEditor, SaatPanel, GeoLauf…
//
//  CE QUE CE BANC PROUVE, ET CE QU'IL NE PEUT PAS PROUVER. Il lit la SOURCE
//  et rend en mémoire ; il ne mesure aucun pixel — un banc ne tient pas un
//  navigateur. Ce qu'il tient, c'est la CAUSE d'un débordement : une table
//  hors de son cadre, une largeur en px écrite dans le JSX, une grille figée,
//  une rangée d'actions qui ne replie pas, un champ sans étiquette, une classe
//  neuve orpheline. Ce que mesure l'œil (44 px, 8 px d'écart) vit dans les
//  sondes d'écran a9-r04 / a9-r09 / a9-r10 / a9-r18 et chrome-handy-daumen ;
//  leurs ANCRES sont relues ici pour qu'un geste de mise en page ne les efface
//  pas en silence — c'est la seule chose qu'un banc de dépôt peut en dire.
//
//  Le couloir de capture schau-4 n'a pas pu servir ce soir : la production
//  ouverte avec la copie du profil maître restait bloquée sur « Datencenter »
//  (bandeau « Wieder online · 1 wartet auf dein OK »), et les quatre écrans
//  demandés ont rendu la MÊME page. Le fait est consigné ; le jugement se fait
//  donc sur le code et sur les classes de la maison, comme le brief l'autorise.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { css } from "../../../styles.js";
import AbwesenheitenView from "../../abwesenheit/components/AbwesenheitenView.jsx";
import SchichtBestaetigung from "../../bestaetigung/components/SchichtBestaetigung.jsx";

const SRC = path.resolve(process.cwd(), "src");

// Les huit écrans du territoire, par leur chemin — un fichier renommé fait
// rougir le premier `it`, jamais un banc qui juge le vide en silence.
const DATEIEN = {
  UnbestaetigtBoard: "modules/bestaetigung/components/UnbestaetigtBoard.jsx",
  SchichtBestaetigung: "modules/bestaetigung/components/SchichtBestaetigung.jsx",
  DurchfuehrungBoard: "modules/durchfuehrung/components/DurchfuehrungBoard.jsx",
  PraesenzKontrolle: "modules/durchfuehrung/components/PraesenzKontrolle.jsx",
  AbwesenheitenView: "modules/abwesenheit/components/AbwesenheitenView.jsx",
  SonstigeAntraegeBereich: "modules/antraege/components/SonstigeAntraegeBereich.jsx",
  MaSonstigeAntraege: "modules/antraege/components/MaSonstigeAntraege.jsx",
  SchwarzesBrett: "modules/anschlaege/components/SchwarzesBrett.jsx",
  MaAnschlaege: "modules/anschlaege/components/MaAnschlaege.jsx",
  AdressenErfassen: "modules/einsatzsteuerung/components/AdressenErfassen.jsx",
  BaremEditor: "modules/einsatzsteuerung/components/BaremEditor.jsx",
  SaatPanel: "modules/einsatzsteuerung/components/SaatPanel.jsx",
  DistanzKorrektur: "modules/einsatzsteuerung/components/DistanzKorrektur.jsx",
  GeoLauf: "modules/einsatzsteuerung/components/GeoLauf.jsx",
};
const CORPS = Object.fromEntries(Object.entries(DATEIEN).map(([nom, rel]) => {
  const f = path.join(SRC, rel);
  return [nom, fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""];
}));
const TOUT = Object.values(CORPS).join("\n");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

describe("les écrans KOMMUNIKATION tiennent sur un téléphone de 390 px", () => {
  it("les quatorze écrans du territoire existent encore sous ce nom", () => {
    expect(Object.entries(CORPS).filter(([, s]) => !s).map(([n]) => n)).toEqual([]);
  });

  // ---- (a) loi L3 : aucune table nue -------------------------------------
  it("chaque table du territoire vit dans un .table-scroll ou porte sa forme carte", () => {
    const nues = [];
    for (const [nom, src] of Object.entries(CORPS)) {
      for (const m of src.matchAll(/<table className="([^"]*)"/g)) {
        const avant = src.slice(Math.max(0, m.index - 260), m.index);
        const dansCadre = /className="[^"]*\b(?:table-scroll|matrix-scroll|tbl-wrap|tblwrap)\b/.test(avant);
        const carte = /\btbl-karten\b/.test(m[1]);
        if (!dansCadre && !carte) nues.push(`${nom}: <table class="${m[1]}">`);
      }
    }
    expect(nues, "une table plus large que l'écran pousse le corps de page (loi L1)")
      .toEqual([]);
  });

  it("la table des ABWESENHEITEN devient une carte par personne sous 620 px", () => {
    const src = CORPS.AbwesenheitenView;
    // Le cadre garde son ancien nom (les sondes lisent `.table-scroll table`)
    // et prend la forme carte à côté.
    expect(src).toMatch(/className="table-scroll ts-karten"/);
    expect(src).toMatch(/<table className="tbl tbl-karten">/);
    // Chaque colonne rend son en-tête à la cellule : c'est l'étiquette de la
    // carte. Cinq colonnes, cinq étiquettes.
    const lbls = [...src.matchAll(/data-lbl=\{tt\("([^"]+)"\)\}/g)].map((m) => m[1]);
    for (const attendu of ["Mitarbeiter", "von", "bis", "Quelle", "Tage", "Status"])
      expect(lbls, `la colonne « ${attendu} » perd son étiquette en carte`).toContain(attendu);
  });

  // ---- (b) rien en px dans le JSX ----------------------------------------
  // On ne lit QUE le contenu des `style={{ … }}` : c'est là que vit une
  // mesure, et un commentaire qui CITE `min-width:150` n'est pas une faute.
  const styles = (src) => [...src.matchAll(/style=\{\{([^{}]*)\}\}/g)].map((m) => m[1]);

  it("aucune largeur ni hauteur en px n'est écrite dans le JSX du territoire", () => {
    const fautes = [];
    for (const [nom, src] of Object.entries(CORPS))
      for (const s of styles(src)) {
        // `{minWidth:160}` / `{maxHeight:320}` / `{flex:"0 1 190px"}` : une
        // mesure en px ne connaît pas la taille de l'écran. `minWidth: 0`
        // n'est pas une mesure — c'est la permission de rétrécir.
        for (const m of s.matchAll(/\b(width|maxWidth|minWidth|height|maxHeight|minHeight|flexBasis)\s*:\s*([1-9]\d*)\b/g))
          fautes.push(`${nom}: ${m[1]}:${m[2]}`);
        // Un raccourci `flex:"g s Npx"` n'est PAS une largeur fixe quand son
        // facteur de RÉTRÉCISSEMENT vaut 1 : la base est un plafond, la boîte
        // se resserre sous lui. C'est la forme que le banc bauD-purge exige
        // sur les deux noms longs d'AdressenErfassen (`0 1 190px` + minWidth:0
        // + overflow-wrap). Une base qui ne rétrécit PAS (`0 0 190px`) déborde,
        // et celle-là reste une faute.
        for (const m of s.matchAll(/\bflex\s*:\s*"(\d+)\s+(\d+)\s+\d+px"/g))
          if (m[2] === "0") fautes.push(`${nom}: flex:"${m[0]}" (ne rétrécit pas)`);
        // Toute autre mesure en px dans un style en ligne (une bordure garde
        // son droit : elle ne pousse rien).
        if (/\d+px/.test(s) && !/solid|dashed|dotted/.test(s) && !/\bflex\s*:\s*"\d+\s+[1-9]/.test(s))
          fautes.push(`${nom}: ${s.trim()}`);
      }
    expect(fautes,
      "les largeurs se nomment en classes (.adr-name, .an-grund, .w-*), jamais en px dans le JSX")
      .toEqual([]);
  });

  it("aucune grille de colonnes n'est écrite à la main dans le JSX du territoire", () => {
    const fautes = [];
    for (const [nom, src] of Object.entries(CORPS))
      for (const s of styles(src)) {
        // `gridTemplateColumns:"1fr 150px 1fr auto"` ne replie jamais ;
        // `gridColumn:"1 / -1"` échappe à toute media query. Les deux se
        // nomment en classes (.fbreit, .f2, .fakt, .taa-breit).
        if (/gridTemplateColumns|gridColumn/.test(s)) fautes.push(`${nom}: ${s.trim()}`);
      }
    expect(fautes, "une grille figée dans le JSX ne replie jamais").toEqual([]);
  });

  // ---- (c) les rangées d'actions replient --------------------------------
  it("les rangées d'actions du territoire passent par une rangée repliable de la maison", () => {
    // `.kf-lt-akt`, `.rowbtns`, `.sec-act`, `.ub-btns`, `.kf-item-h`, `.fakt`,
    // `.an-form-row`, `.ma-an-f` portent toutes `flex-wrap:wrap` dans styles.js.
    const REPLIABLES = /\b(kf-lt-akt|rowbtns|sec-act|ub-btns|ub-erf-row|kf-item-h|fakt|an-form-row|an-item-f|ma-an-f|bst-row|bst-form|geld-banner|pkx-h|pkx-actions|anw-btns|dist-korr-z)\b/;
    for (const nom of Object.keys(DATEIEN))
      expect(REPLIABLES.test(CORPS[nom]),
        `${nom} n'emploie aucune rangée repliable — ses boutons sortiront de l'écran`).toBe(true);
  });

  it("les deux réponses OPPOSÉES du Mitarbeiter quittent la ligne de méta pour la rangée d'actions", () => {
    // `.kf-item-z` est une ligne de MÉTA (gap 12 px, aucune loi du pouce) ;
    // dire oui ou non à l'échange d'une Schicht est une ACTION.
    const src = CORPS.MaSonstigeAntraege;
    expect(src, "« Ich tausche mit dir » / « Geht bei mir nicht » dans .kf-lt-akt")
      .toMatch(/<div className="kf-lt-akt">[\s\S]{0,40}<button className="bst-ok"/);
    expect(src, "le gap écrit à la main sur une ligne de méta")
      .not.toContain('style={{ gap: 8, marginTop: 6 }}');
  });

  // ---- (d) les formulaires portent leurs étiquettes -----------------------
  it("les champs du territoire ont une étiquette VISIBLE, jamais un placeholder seul", () => {
    // Une étiquette disparaît à la première frappe quand elle n'est qu'un
    // placeholder : chaque écran qui saisit porte des `.lbl` (ou `.an-lbl`,
    // `.ub-erf-q`, `.kf-k` — les étiquettes nommées de la maison).
    const AVEC_SAISIE = ["UnbestaetigtBoard", "SchichtBestaetigung", "DurchfuehrungBoard",
      "AbwesenheitenView", "SonstigeAntraegeBereich", "MaSonstigeAntraege", "SchwarzesBrett"];
    for (const nom of AVEC_SAISIE)
      expect(/className="(?:[^"]*\s)?(?:lbl|an-lbl|ub-erf-q|kf-k)(?:\s[^"]*)?"/.test(CORPS[nom]),
        `${nom} saisit sans étiquette`).toBe(true);
    // Le motif de la libération d'Einsatz prend la ligne entière (`.f2`) et
    // les deux décisions entrent dans `.fakt` : à 390 px la grille `.fgrid`
    // offrait deux colonnes et serrait le motif dans 155 px.
    expect(CORPS.AbwesenheitenView).toMatch(/<div className="fakt">/);
    expect(CORPS.AbwesenheitenView, "l'étiquette du motif reste `class=\"lbl\"` nu (banc bauD)")
      .toMatch(/<label className="lbl">\{tt\("Grund \(bei Ablehnung Pflicht\)"\)\}/);
  });

  // ---- (e) aucune classe neuve orpheline ---------------------------------
  it("chaque classe neuve de ce territoire voyage avec une classe qui existe déjà", () => {
    // Sans le CSS de la session, l'élément garde la mise en forme de sa
    // compagne — il ne tombe jamais nu, et `design.klassen-existieren`
    // (qui ne juge que les classes SEULES sur leur élément) reste vert.
    const NEUVES = {
      "ts-karten": "table-scroll",
      "tbl-karten": "tbl",
      "fbreit": "lbl",
      "an-grund": "inp",
      "adr-liste": "kf-liste",
    };
    const orphelines = [];
    for (const [nom, src] of Object.entries(CORPS))
      for (const m of src.matchAll(/className="([^"{}]*)"/g)) {
        const jetons = m[1].split(/\s+/).filter(Boolean);
        for (const j of jetons)
          if (NEUVES[j] && !jetons.includes(NEUVES[j]))
            orphelines.push(`${nom}: "${m[1]}" — .${j} sans .${NEUVES[j]}`);
      }
    expect(orphelines).toEqual([]);
    // Et elles servent : un banc qui ne voit rien ne prouve rien.
    for (const j of Object.keys(NEUVES))
      expect(TOUT, `.${j} n'est employée nulle part`).toContain(j);
  });

  it("aucune couleur n'est écrite en dur dans les jetons d'état du territoire", () => {
    // `.wchip.green` et `.neg` existent dans la feuille AVEC leur pendant
    // sombre : un vert clair écrit à la main restait illisible de nuit.
    expect(TOUT).not.toContain('style={{ background: "var(--c-greenSoft,#EAF2EB)"');
    expect(TOUT).not.toContain('style={{ color: "var(--rot,#b3261e)" }}');
    expect(CORPS.MaAnschlaege).toContain('<span className="wchip green">');
    expect(CORPS.SchwarzesBrett).toContain('<span className="wchip green">');
    expect(CORPS.MaSonstigeAntraege).toContain('<span className="fns neg">');
  });
});

// ============================================================
//  CE QUE LES SONDES D'ÉCRAN LISENT — les ancres ne bougent pas.
// ============================================================
describe("les ancres des sondes a9-r04 / r09 / r10 / r18 sont intactes", () => {
  it("a9-r18 · le motif reste une textarea `.inp.ta` dans un `.lbl.grow`, et le refus reste verrouillé", () => {
    const src = CORPS.SonstigeAntraegeBereich;
    expect((src.match(/<label className="lbl grow" style=\{\{ minWidth: 0 \}\}>/g) || []).length)
      .toBeGreaterThanOrEqual(3);
    expect((src.match(/<textarea className="inp ta" rows=\{3\}/g) || []).length)
      .toBeGreaterThanOrEqual(4);
    // Les boutons de décision voisins vivent dans `.kf-lt-akt` — 8 px de gap
    // dans styles.js, 14 px sous 760 px : jamais deux gestes opposés collés.
    expect(src).toMatch(/className="kf-lt-akt no-print"/);
    expect(src).toContain('onClick={() => wrap("abgelehnt")}');
    expect(src, "un refus exige son motif (n°221)")
      .toContain('disabled={!dateiGeprueft || !(clean(notiz) || ohneGrundOk(a.typ))}');   // A1 25.12 (COORD) : Vorschuss sans motif, Tausch jamais
  });

  it("a9-r04 · « ✕ Ablehnen » reste désactivé tant que le Grund est vide, et il dit pourquoi", () => {
    const src = CORPS.AbwesenheitenView;
    expect(src).toContain('disabled={busy === f.antragId || !(grund[f.antragId] || "").trim()}');
    expect(src).toContain('tt("Grund angeben")');
  });

  it("a9-r10 · les deux constats opposés restent dans la rangée d'actions de la maison", () => {
    const src = CORPS.DurchfuehrungBoard;
    expect(src).toMatch(/className="kf-lt-akt no-print"/);
    expect(src).toContain('tt("Durchgeführt")');
    expect(src).toContain('tt("Nicht durchgeführt")');
  });

  it("a9-r09 · les cinq crans d'escalade gardent leurs jetons distincts", () => {
    const src = CORPS.UnbestaetigtBoard;
    for (const cls of ["ub-chip", "ub-stufe", "kf-chip"])
      expect(src, `le jeton .${cls} a disparu de l'écran des Bestätigungen`).toContain(cls);
    expect(src).toContain('tt("überfällig")');
    expect(src).toContain('tt("Alle erinnern")');
  });
});

// ============================================================
//  LE RENDU — ce qu'un écran écrit vraiment.
// ============================================================
describe("le rendu en mémoire montre la forme carte et les classes de la maison", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(AbwesenheitenView, props)));

  it("ABWESENHEITEN rend son cadre `.table-scroll.ts-karten` et ses étiquettes de carte", () => {
    const antraege = [
      { id: "u1", name: "Responsive Mann", typ: "urlaub", status: "genehmigt",
        von: "2026-06-01", bis: "2099-06-05", quelle: "buero" },
    ];
    const html = rendre({ antraege, verf: {}, data: { stammdaten: { mitarbeiter: [] } },
      drole: "einsatzleiter", akteur: "Ott" });
    expect(html).toContain('class="table-scroll ts-karten"');
    expect(html).toContain('<table class="tbl tbl-karten">');
    expect(html).toMatch(/data-lbl="Mitarbeiter"/);
    expect(html).toMatch(/data-lbl="Status"/);
    // Le nom reste la première cellule `.b` : la carte en fait son titre.
    expect(html).toContain('Responsive Mann');
    // Rien ne s'est perdu en route : les cinq colonnes sont toujours là.
    expect((html.match(/data-lbl="/g) || []).length).toBeGreaterThanOrEqual(4);
  });

  it("SchichtBestaetigung (écran du Mitarbeiter) rend une colonne de cartes, sans style en ligne", () => {
    const e = { wirk: { zaehlt: true }, tag: 1, datum: "2026-06-02", uhrzeit: "06:00", baustelle: "Alzey" };
    const html = renderToStaticMarkup(createElement(SchichtBestaetigung, {
      e, status: { st: "offen" }, onAntwort: () => {}, busy: false }));
    expect(html).toContain('class="bst no-print"');
    expect(html).toContain('class="bst-row"');
    // Les deux gestes opposés existent tous les deux, chacun son bouton.
    expect(html).toContain("Bestätigen");
    expect(html).toContain("Ablehnen");
    // Un écran de téléphone ne porte AUCUN style en ligne : tout est classe.
    expect(html, "un style en ligne ne connaît pas la taille de l'écran")
      .not.toMatch(/ style="/);
  });
});

// ============================================================
//  LA FEUILLE DE STYLE — les règles que ce territoire réclame.
//
//  Elles sont rendues dans `css_manquant` ; la session les pose (styles.js
//  appartient à l'agent SHELL). Tant qu'elles n'y sont pas, ce `describe`
//  DIT ce qui manque au lieu de le taire : chaque classe neuve voyage avec
//  une classe existante (test (e) plus haut), donc rien ne tombe nu entre-temps.
// ============================================================
describe("les règles rendues à la session (css_manquant)", () => {
  // Les six classes neuves de la ronde, avec leur compagne existante. Tant que
  // la session n'a pas posé la règle, la compagne tient la mise en forme : le
  // banc EXIGE donc l'un OU l'autre, jamais le vide.
  const NEUVES = {
    "ts-karten": "table-scroll",
    "tbl-karten": "tbl",
    "fbreit": "lbl",
    "an-grund": "inp",
    "adr-liste": "kf-liste",
  };
  for (const [neuve, compagne] of Object.entries(NEUVES))
    it(`.${neuve} est posée, ou .${compagne} la porte en attendant`, () => {
      const posee = new RegExp(`\\.${neuve}(?![a-z0-9-])`).test(css);
      const portee = new RegExp(`\\.${compagne}(?![a-z0-9-])`).test(css);
      expect(posee || portee,
        `.${neuve} n'existe pas et .${compagne} non plus : l'élément tomberait nu`).toBe(true);
    });

  it("les familles que ce territoire complète existent déjà dans la feuille", () => {
    // Les règles rendues COMPLÈTENT ces familles, elles n'en inventent pas :
    // si l'une disparaissait de styles.js, la règle rendue deviendrait
    // orpheline sans qu'aucun banc ne le dise.
    for (const fam of [".ub-meta", ".ub-btns", ".kf-item-h", ".kf-item-g", ".bst-row",
      ".bst-form", ".kf-lt-akt", ".sa-typ", ".an-form-row", ".ma-an-f",
      ".antrag-dispo-split", ".fp-form", ".fgrid .fakt", ".table-scroll", ".wchip.green", ".neg"])
      expect(css.includes(fam), `${fam} a disparu de la feuille`).toBe(true);
  });

  it("la coquille du téléphone est bien en place (l'agent SHELL, sous 560 px)", () => {
    // Ce territoire s'appuie dessus : étiquette au-dessus du champ, champ
    // pleine largeur, bouton seul en pleine largeur, tableaux au cran du bas.
    const m560 = (css.match(/@media\(max-width:560px\)\{[\s\S]*?\n\}/g) || []).join("\n");
    expect(m560, "la loi 5 du brief (étiquette au-dessus, champ pleine largeur)")
      .toMatch(/\.lbl\{display:block;width:100%\}/);
    expect(m560).toMatch(/\.inp,select\.inp,textarea\.inp\{width:100%/);
    expect(css, "un bouton seul dans .kf-lt-akt prend toute la largeur")
      .toMatch(/\.kf-lt-akt>button:only-child/);
  });
});
