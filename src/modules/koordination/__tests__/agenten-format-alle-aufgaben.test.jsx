// ============================================================
//  RONDE « FORMATAGE » · 04.09.2026 (18 h 15 / 18 h 20) — LE PROPRIÉTAIRE, écran
//  master : « 📋 ALLE AUFGABEN — ALLE ABTEILUNGEN : redesign, c'est
//  grossier », puis « là où il y a les dates, il y a trop d'espace — c'est
//  trop large et grossier ».
//
//  CE QUI ÉTAIT MESURÉ. L'écran empilait quatre compteurs dans une barre
//  `.kf-lt-betraege` posée par des marges écrites à la main, six filtres NUS
//  (des `select` sans étiquette, plafonnés par `style={{maxWidth: 200}}`),
//  deux `DatumFeld` collés à un tiret dans un `<label class="fns">` — et,
//  pour chaque Abteilung, une SECTION entière dont chaque tâche était une
//  CARTE de six étages. Rien ne disait la hiérarchie ; les dates prenaient la
//  largeur d'un champ de texte.
//
//  CE QUE CE BANC TIENT. Les cinq lois de la maison sur cet écran :
//   ① l'en-tête `.sec-h` : icône, titre, UN jeton de compte, actions en
//      `.sec-act` ;
//   ② la barre de filtres : une rangée `.taa-filter`, chaque champ avec son
//      `.lbl` VISIBLE et une largeur nommée — les dates en `.w-datum` ;
//   ③ les quatre tuiles KPI `.kpis > .kpi` — étiquette `.kl`, chiffre `.kv`,
//      sous-ligne `.fns.kpi-sub` dans TROIS éléments distincts, la sous-ligne
//      en pourcentage allemand (virgule), et la tuile ouvrable au clavier ;
//   ④ un bloc `.kf-item` par Abteilung, et DANS le bloc une `.drow` par
//      tâche : jeton d'état `.w150.dchip`, titre gras, sous-ligne `.fns` qui
//      porte la date COMPACTE — jamais une colonne de grille pour elle ;
//   ⑤ aucune taille en px, aucune couleur en dur, aucun `style=` de mise en
//      page dans le territoire ; et la logique n'a pas bougé (mêmes appels
//      `ko.*`, mêmes `frage()`, `startRolle` toujours lu).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { AlleAufgaben } from "../components/TeamleiterBereich.jsx";

const lis = (rel) => readFileSync(
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "utf8");
const TL = lis("../components/TeamleiterBereich.jsx");
const CSS = lis("../../../styles.js");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

// ------------------------------------------------------------
//  LE TERRITOIRE — de `AlleAufgaben` à la fin de son composant, plus les
//  deux pièces qu'il est SEUL à monter (le formulaire et la ligne). Le reste
//  du fichier (KoordCockpit, ZieleTab, UeberwachungTab, Berichte) appartient
//  à d'autres bancs : on ne le juge pas ici.
// ------------------------------------------------------------
const TERRITOIRE = (() => {
  const i = TL.indexOf("const LEER_TODO =");
  const j = TL.indexOf("//  ③ Ziele");
  expect(i, "LEER_TODO introuvable").toBeGreaterThan(0);
  expect(j, "la fin du territoire (③ Ziele) est introuvable").toBeGreaterThan(i);
  return TL.slice(i, j);
})();

/** Le territoire SANS ses commentaires — un audit de px ou de couleur juge le
 *  code rendu à l'écran, pas la phrase qui raconte la faute d'hier.
 *
 *  On ne coupe QUE les deux formes réelles : le commentaire JSX (accolade
 *  obligatoire devant l'étoile) et la ligne double-barre. Un ouvrant d'étoile
 *  NU ferait perdre la moitié du fichier au premier
 *  `accept="image(barre)(étoile),application/pdf"` — la faute que ce banc a
 *  commise avant de la corriger. */
const CODE = TERRITOIRE
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");

// Trois jours d'écart : une tâche en retard, une à venir, une close.
const GESTERN = new Date(Date.now() - 3 * 86400000).toISOString();
const MORGEN = new Date(Date.now() + 3 * 86400000).toISOString();
const TODOS = [
  { id: "t1", titel: "Reifen prüfen", besitzerRolle: "fuhrpark", status: "offen",
    quelle: "zugewiesen", zugewiesenVon: "teamleiter", prioritaet: "kritisch",
    deadline: GESTERN, besitzerName: "Anna Weber" },
  { id: "t2", titel: "Tankbelege nachreichen", besitzerRolle: "kraftstoff",
    status: "in_arbeit", quelle: "selbst", prioritaet: "wichtig", deadline: MORGEN },
  { id: "t3", titel: "Inventur abschließen", besitzerRolle: "material",
    status: "erledigt", quelle: "auto_vorschlag", prioritaet: "info" },
];
const KO = {
  todos: TODOS,
  todoSpeichern: async () => {}, todoStatus: async () => {},
  todoLoeschen: async () => {}, todoNachricht: async () => {},
  todoPruefungAufheben: async () => {},
};

// `renderToStaticMarkup` sépare deux enfants texte voisins par `<!-- -->` :
// c'est un artefact du moteur, pas un fait d'écran. On le retire pour juger
// ce que l'œil lit.
const rendre = (props = {}, todos = TODOS) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: queryClient },
  createElement(AlleAufgaben, { ko: { ...KO, todos }, toast: null, akteur: "teamleiter", ...props })))
  .replace(/<!-- -->/g, "");

// ------------------------------------------------------------
//  ① L'EN-TÊTE
// ------------------------------------------------------------
describe("ALLE AUFGABEN · l'en-tête de la maison", () => {
  it("icône `.sec-n`, titre `.sec-t`, jeton de compte `.kf-chip`", () => {
    const html = rendre();
    expect(html).toContain('<span class="sec-n"><span class="sec-ic" aria-hidden="true"><svg class="linien-icon');
    expect(html).toContain('<span class="sec-t">ALLE AUFGABEN — ALLE ABTEILUNGEN</span>');
    // « 2 offen · 1 überfällig » : deux ouvertes (offen + in_arbeit), une en retard.
    expect(html).toMatch(/class="kf-chip rot">2 offen · 1 überfällig</);
  });

  it("les actions vivent dans `.sec-act`, plus dans une marge écrite à la main", () => {
    const html = rendre();
    expect(html).toContain('class="sec-act taa-kopf-akt no-print"');
    expect(html).toContain("Aufgabe zuweisen");
    expect(TERRITOIRE, "la marge `0 12px` de l'ancien bouton d'en-tête")
      .not.toContain('style={{ margin: "0 12px" }}');
    expect(TERRITOIRE, "la barre `.kf-lt-betraege` et ses marges en dur ont disparu")
      .not.toContain("kf-lt-betraege");
  });

  it("le bouton « Filter zurücksetzen » n'apparaît QUE si un filtre est posé", () => {
    expect(rendre()).not.toContain("Filter zurücksetzen");
    expect(rendre({ startRolle: "fuhrpark" }), "startRolle EST un filtre posé")
      .toContain("Filter zurücksetzen");
  });
});

// ------------------------------------------------------------
//  ② LA BARRE DE FILTRES — une rangée, des étiquettes, des dates étroites
// ------------------------------------------------------------
describe("ALLE AUFGABEN · les filtres, étiquetés et serrés", () => {
  it("une seule rangée `.taa-filter`, chaque champ dans un `.taa-f`", () => {
    const html = rendre();
    expect(html).toContain('class="taa-filter no-print"');
    expect((html.match(/class="taa-f(?: |")/g) || []).length,
      "six champs nommés + trois dates = neuf").toBeGreaterThanOrEqual(9);
  });

  it("les six étiquettes de le propriétaire sont VISIBLES (`.lbl`), pas des placeholders", () => {
    const html = rendre();
    for (const l of ["Abteilung", "Status", "Quelle", "Priorität", "Mitarbeiter", "Suche"]) {
      expect(html, `l'étiquette « ${l} » manque`).toContain(`<span class="lbl">${l}</span>`);
    }
  });

  it("les champs portent `.inp.sm` et une largeur NOMMÉE — aucun `maxWidth` en px", () => {
    expect(rendre()).toContain('class="inp sm w-kurz"');
    expect(rendre()).toContain('class="inp sm w-text"');
    for (const px of [200, 160, 130, 180]) {
      expect(CODE, `un plafond de ${px} px reste dans le territoire`)
        .not.toContain(`maxWidth: ${px}`);
    }
  });

  it("18 h 20 · une DATE a la largeur d'une date : `.w-datum`, jamais 100 %", () => {
    const html = rendre();
    // DatumFeld pose sa classe sur le wrapper `.datum-feld`.
    expect((html.match(/class="datum-feld inp w-datum/g) || []).length,
      "Frist von, Frist bis, erstellt ab").toBe(3);
    expect(TERRITOIRE, "plus un seul DatumFeld sans largeur nommée")
      .not.toMatch(/<DatumFeld className="inp"/);
    // La règle elle-même est rendue dans `css_manquant` (styles.js ne
    // s'édite pas depuis un territoire) ; la maison a déjà le patron voisin.
    expect(CSS, "le patron de la largeur nommée d'un champ de date")
      .toMatch(/\.inp\.w-monat\{width:calc\(12ch \+ 44px\)\}/);
  });

  it("les deux dates de Frist ne sont plus collées par un tiret dans un `.fns`", () => {
    expect(TERRITOIRE).not.toMatch(/\{tt\("Frist"\)\} <DatumFeld/);
    expect(rendre()).toContain('<span class="lbl">Frist von</span>');
    expect(rendre()).toContain('<span class="lbl">Frist bis</span>');
  });
});

// ------------------------------------------------------------
//  ③ LES TUILES KPI
// ------------------------------------------------------------
describe("ALLE AUFGABEN · les quatre tuiles de tête", () => {
  it("`.kpis > .kpi` — étiquette, chiffre et sous-ligne dans TROIS éléments", () => {
    const html = rendre();
    expect(html).toContain('class="kpis taa-kpis"');
    expect((html.match(/class="kpi taa-kpi klickbar/g) || []).length,
      "offen · überfällig · kritisch · erledigt").toBe(4);
    expect(html).toContain('<div class="kl">offen</div><div class="kv">2</div>');
    expect(html, "le grand chiffre et sa sous-ligne ne partagent jamais un élément")
      .toMatch(/<div class="kv">2<\/div><div class="fns kpi-sub">/);
  });

  it("la sous-ligne parle allemand — la virgule décimale de `prozent`", () => {
    const html = rendre();
    // 2 ouvertes sur 3 = 66,7 % ; 1 sur 3 = 33,3 %.
    expect(html, "un pourcentage à point décimal n'est pas allemand").toContain("66,7 %");
    expect(html).toContain("33,3 %");
    expect(html, "« 66.7 % » serait la faute du n°90").not.toContain("66.7");
  });

  it("la tuile POSE un filtre — au clic ET au clavier (`klickbar`)", () => {
    const html = rendre();
    const i = html.indexOf('class="kpi taa-kpi klickbar');
    const ouverture = html.slice(i, html.indexOf(">", i));
    expect(ouverture).toContain('role="button"');
    expect(ouverture).toContain('tabindex="0"');
    expect(TERRITOIRE, "la forme unique de la maison, pas un onClick nu")
      .toContain("{...klickbar(() => kpiSchalten(k))}");
    expect(TERRITOIRE, "11.11.2026 (mod-koordination 12, TRANCHÉ) : überfällig ne pose plus « Frist bis = heute », il lit `istUeberfaellig` (nurUeberfaellige)")
      .toMatch(/feld: "status"[\s\S]{0,400}feld: "ueberfaellig"[\s\S]{0,400}feld: "prioritaet"[\s\S]*nurUeberfaellige\(/);
  });
});

// ------------------------------------------------------------
//  ④ LES BLOCS D'ABTEILUNG ET LEURS LIGNES
// ------------------------------------------------------------
describe("ALLE AUFGABEN · une Abteilung = un bloc, une tâche = une ligne", () => {
  it("chaque Abteilung est un `.kf-item` avec icône, nom et jetons de compte", () => {
    const html = rendre();
    expect(html).toContain('class="kf-liste taa-gruppen"');
    expect((html.match(/class="kf-item taa-gruppe /g) || []).length,
      "fuhrpark, kraftstoff, material").toBe(3);
    expect(html, "l'icône d'Abteilung (abteilungIc)").toContain('class="taa-gruppe-ic" aria-hidden="true">🚐');
    expect(html).toContain('<span class="kf-chip grau">1 Aufgaben</span>');
    expect(html, "fuhrpark traîne : jeton rouge").toContain('<span class="kf-chip rot">1 überfällig</span>');
    expect(html, "material a tout fait : jeton vert").toContain('<span class="kf-chip gruen">alle erledigt</span>');
    expect(TERRITOIRE, "plus une SECTION entière par Abteilung")
      .not.toMatch(/<section className="sec" key=\{g\.rolle\}>/);
  });

  it("la tâche est une `.drow` : jeton d'état à largeur fixe, titre, sous-ligne", () => {
    const html = rendre();
    expect((html.match(/class="drow taa-row"/g) || []).length, "trois tâches").toBe(3);
    expect(html, "le jeton d'état, patron de Fahrgemeinschaft")
      .toContain('<span class="w150 dchip"><span class="wchip amber">offen</span></span>');
    expect(html, "in Bearbeitung = bleu, par statusInfo — jamais une couleur écrite ici")
      .toContain('<span class="wchip blue">in Bearbeitung</span>');
    expect(html).toContain('<b class="taa-t">📌 Reifen prüfen</b>');
    expect(html).toContain('class="fns drow-sub"');
  });

  it("18 h 20 · la date vit DANS la sous-ligne, compacte, via `dateLabel`", () => {
    const html = rendre();
    const i = html.indexOf('class="fns drow-sub"', html.indexOf("Reifen prüfen"));
    const sous = html.slice(i, html.indexOf("</span>", i));
    expect(sous, "quelle · date · personne · priorité, séparés par ·").toContain(" · ");
    expect(sous, "la date est dans la sous-ligne").toContain("📅");
    expect(sous).toContain("Anna Weber");
    expect(sous).toContain("Kritisch");
    // Aucune date ne prend une colonne dans la LIGNE d'une tâche.
    const ligne = TERRITOIRE.slice(TERRITOIRE.indexOf('"drow taa-row"'),
      TERRITOIRE.indexOf('"drow taa-row"') + 900);
    expect(ligne, "aucun DatumFeld dans la ligne d'une tâche").not.toContain("DatumFeld");
    expect(ligne, "aucune colonne de grille écrite pour la date").not.toMatch(/gridTemplate|w150 [^"]*datum/);
    expect(TERRITOIRE, "l'ancienne rangée `.kf-item-z` (gap 12 px) n'encadre plus la date")
      .not.toMatch(/kf-item-z">\s*[\r\n]+\s*<span>\{q\.ic\}/);
  });

  it("une deadline dépassée se lit en JETON rouge « überfällig », jamais en couleur", () => {
    const html = rendre();
    expect(html).toContain('<span class="kf-chip rot">⏰ überfällig</span>');
    expect(TERRITOIRE, "pas d'encre écrite à la main pour dire le retard")
      .not.toMatch(/color:\s*"#/);
  });

  it("les actions restent celles d'avant, dans `.kf-lt-akt`", () => {
    const html = rendre();
    expect(html).toContain('class="kf-lt-akt taa-akt no-print"');
    for (const b of ["In Bearbeitung", "Blockiert", "Erledigt", "Stornieren", "Kommentare", "Anhang"]) {
      expect(html, `le bouton « ${b} » a disparu`).toContain(b);
    }
    expect(TERRITOIRE, "le flexWrap/gap écrit à la main sur .kf-lt-akt")
      .not.toContain('style={{ flexWrap: "wrap", gap: 6 }}');
  });

  // 05.09.2026 — MÊME RÈGLE, MEILLEURE SURFACE. Le banc exigeait la phrase
  // dans un `.hint` ; la langue de design premium (§7, « les six états »)
  // donne à l'état VIDE sa propre surface : `.empty` — bord 1,5 px tireté,
  // icône estompée, texte centré — et `.hint` redevient ce qu'il est, un
  // texte d'aide. La règle que ce banc porte ne bouge pas d'un pouce : une
  // liste vide dit une PHRASE, jamais un tableau orphelin. Seul le nom de
  // la surface change, et le MOT est inchangé.
  it("une liste vide dit une PHRASE en `.empty` — jamais un tableau orphelin", () => {
    const vide = rendre({}, []);
    expect(vide).toContain('<div class="empty">');
    expect(vide).toContain("Keine Aufgaben.");
    expect(vide, "aucun bloc d'Abteilung sans contenu").not.toContain("taa-gruppen");
    // Filtre posé mais rien qui passe : la phrase dit quoi faire.
    const rien = rendre({ startRolle: "lohn" });
    expect(rien).toContain("Filter zurücksetzen, um alles zu sehen");
  });
});

// ------------------------------------------------------------
//  ⑤ LES LOIS DE LA MAISON, ET LA LOGIQUE INCHANGÉE
// ------------------------------------------------------------
describe("ALLE AUFGABEN · les lois du territoire", () => {
  it("aucune taille en px, aucune couleur en dur dans le JSX du territoire", () => {
    const px = CODE.match(/(?:fontSize|maxWidth|minWidth|width|height|margin\w*|padding\w*|gap|top|left|right|bottom)\s*:\s*(?:\d+\b|"\d+px)/g) || [];
    expect(px, `mesures en px écrites à la main : ${px.join(", ")}`).toHaveLength(0);
    const farben = CODE.match(/#[0-9A-Fa-f]{3,8}\b|rgba?\(/g) || [];
    expect(farben, `couleurs en dur : ${farben.join(", ")}`).toHaveLength(0);
    expect(CODE.match(/style=\{\{/g) || [],
      "plus aucun style de mise en page écrit à la main").toHaveLength(0);
  });

  it("les chiffres passent par format.js et les dates par dateLabel", () => {
    // 29.09.2026 (D3) — `euro` a quitté cette ligne d'import, et c'est le
    // signe d'un défaut réparé, pas d'une règle affaiblie : le seul appel
    // d'`euro` de ce fichier vivait dans `lesenText`, le corps de la boîte de
    // confirmation qui servait de lecteur de Bericht. Le lecteur unique
    // (`BerichtLeser.jsx`) formate ses Kennzahlen par `euro`, chez lui. La
    // règle mesurée ici ne bouge pas : les chiffres de CET écran passent par
    // format.js, et aucun `toFixed` nu n'y entre.
    expect(TL).toContain('import { clean, prozent } from "../../../lib/format.js";');
    expect(CODE, "prozent, pas toFixed").toContain("prozent(");
    expect(CODE, "toFixed nu interdit").not.toContain("toFixed(");
    expect(CODE, "la date d'une ligne passe par tagLbl → dateLabel").toContain("tagLbl(t.deadline)");
  });

  it("le filtre `startRolle` pré-posé par l'Überwachung est INTACT (audit C-16)", () => {
    expect(TL).toContain('const [fRolle, setFRolle] = useState(startRolle || "");');
    expect(TL).toContain("<AlleAufgaben ko={ko} toast={toast} akteur={akteur} startRolle={todosRolle} />");
    const html = rendre({ startRolle: "fuhrpark" });
    expect(html, "l'écran s'ouvre filtré : une seule Abteilung")
      .toContain('class="kf-item taa-gruppe ');
    expect((html.match(/class="kf-item taa-gruppe /g) || []).length).toBe(1);
  });

  it("aucun appel de repository n'a été ajouté ni retiré", () => {
    const appels = (TERRITOIRE.match(/\bko\.[a-zA-Z]+\(/g) || []).sort();
    expect(appels).toEqual([
      "ko.todoLoeschen(", "ko.todoNachricht(", "ko.todoPruefungAufheben(",
      "ko.todoSpeichern(", "ko.todoSpeichern(", "ko.todoSpeichern(", "ko.todoStatus(",
    ]);
  });

  it("les deux `frage()` du territoire gardent leur texte au mot près", () => {
    expect(TERRITOIRE).toContain('titel: tt("Aufgabe stornieren?")');
    expect(TERRITOIRE).toContain('titel: tt("Endabnahme dieser Aufgabe aufheben?")');
    expect(TERRITOIRE).toContain('okLabel: tt("Ja, stornieren")');
    expect(TERRITOIRE).toContain('okLabel: tt("Ja, Prüfung aufheben")');
    expect(TERRITOIRE, "le motif d'Endabnahme garde sa largeur nommée (banc bauD)")
      .toContain('className="inp sm w-text" aria-label={tt("Begründung")}');
  });

  it("tout texte visible passe par tt()", () => {
    const nus = CODE.match(/>\s*[A-ZÄÖÜ][a-zäöüß]{3,}[^<>{}]*</g) || [];
    expect(nus, `texte non traduit : ${nus.join(" | ")}`).toHaveLength(0);
  });
});
