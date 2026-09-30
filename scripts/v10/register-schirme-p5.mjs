// ============================================================
//  30.09.2026 · P5 (clause 232, point F7) — LA SECONDE SOURCE S'ÉTEND.
//
//  Le registre des 191 pages est bâti sur le jumeau HTML du 05.09 : ses 469
//  blocs sont figés, et aucun écran né après ne peut y entrer. Z4 a posé la
//  seconde source le 29.09 (`src/diagnose/schirme-nach-abbildung.json`) avec
//  deux écrans. Les phases P, C bis et S en ont livré douze de plus.
//
//  POURQUOI UN GÉNÉRATEUR ET PAS UNE SAISIE. Les ancres et les recettes
//  existent déjà, DÉCLARÉES et mesurées dans le dépôt :
//    · `src/modules/phasec/anker.js` — les 101 ancres et les sept recettes
//      des écrans de la phase C, que le banc de P2 croise dans trois sens ;
//    · `src/modules/einsatzsteuerung/nachweisAnker.js` — les ancres fixes du
//      panneau documentaire de S1.
//  Les recopier à la main en ferait une SECONDE vérité, qui diverge au
//  premier renommage. Ce script les LIT et écrit le registre ; ce qu'il
//  ajoute de sa main, ce sont les portes (par où l'on ouvre) et les écrans
//  que ces deux fichiers ne portent pas.
//
//  IL NE JUGE RIEN. Le banc `src/__tests__/schirme-nach-abbildung.test.js`
//  reste seul juge : il vérifie que CHAQUE ancre citée est vraiment posée
//  dans le fichier qu'elle nomme, et il porte son témoin positif.
//
//  Usage : node scripts/v10/register-schirme-p5.mjs
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { PHASEC_SCHIRME_ANKER } from "../../src/modules/phasec/anker.js";
import { NACHWEIS_ANKER } from "../../src/modules/einsatzsteuerung/nachweisAnker.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const ZIEL = join(RACINE, "src", "diagnose", "schirme-nach-abbildung.json");

const PHASEC = "src/modules/phasec/PhaseCSchirme.jsx";

/** Les portes, par écran de la phase C : par où on l'ouvre, et ce que l'hôte
 *  pose pour qu'une recette sache qu'il s'est ouvert. */
const TUEREN = {
  Akte: [{
    weg: "PLANUNG > Wochenplan > cellule d'un jour > « Schicht-Details » > « Akte »",
    sicht: "plan", wirt: PHASEC, anker: ["phasec.voile", "phasec.panel"],
  }],
  "Dokument-Ansicht": [{
    weg: "Akte > un document, ou DATEN > Datencenter > un document",
    sicht: "datencenter", wirt: PHASEC, anker: ["phasec.voile", "phasec.panel"],
  }],
  "Baustellen-Checkliste": [{
    weg: "Akte > « Checkliste », ou Schicht-Detail > « Baustellen-Checkliste »",
    sicht: "plan", wirt: PHASEC, anker: ["phasec.anr-wahl", "phasec.anr-waehlen"],
  }],
  "Kontrolle vorbereiten": [{
    weg: "Akte > « Kontrolle vorbereiten », ou Schicht-Detail > « Baustellenkontrolle »",
    sicht: "plan", wirt: PHASEC, anker: ["phasec.leer", "phasec.leer-schliessen"],
  }],
  "LNW-Vorbereitung (onglet)": [{
    weg: "PLANUNG > Leistungsnachweise > onglet « LNW-Vorbereitung »",
    sicht: "ln", wirt: "src/modules/ln/components/LnManagementView.jsx",
    anker: ["ln.lnw-vorbereitung"],
  }],
  "Kunden (onglet des Stammdaten)": [{
    weg: "VERWALTUNG > Stammdaten > section « KUNDEN — LNW-TYP, ROLLENCODES, PERIODIZITÄT »",
    sicht: "stamm", wirt: "src/legacy/App.jsx", anker: ["stammdaten.kunden"],
  }],
};

const PROFILE = {
  Akte: ["einsatzleiter", "teamleiter", "lnb", "verwaltung", "chefin", "master"],
  "Dokument-Ansicht": ["einsatzleiter", "lnb", "verwaltung", "chefin", "master"],
  "Baustellen-Checkliste": ["einsatzleiter", "teamleiter", "lnb", "chefin", "master"],
  "Kontrolle vorbereiten": ["mitarbeiter", "einsatzleiter", "teamleiter", "lnb",
    "verwaltung", "lohn", "material", "fuhrpark", "kraftstoff", "unterkunft",
    "fahrgemeinschaft", "statistiker", "projektmanager", "chefin", "master"],
  "LNW-Vorbereitung (onglet)": ["lnb", "verwaltung", "chefin", "master"],
  "Kunden (onglet des Stammdaten)": ["verwaltung", "chefin", "master"],
};

const ID = {
  Akte: "akte",
  "Dokument-Ansicht": "dokument-ansicht",
  "Baustellen-Checkliste": "baustellen-checkliste",
  "Kontrolle vorbereiten": "kontrolle-vorbereiten",
  "LNW-Vorbereitung (onglet)": "lnw-vorbereitung",
  "Kunden (onglet des Stammdaten)": "kunden",
};

/** Les phrases de recette qui ne NOMMENT aucune ancre. Elles disent une règle
 *  vraie (« un champ vide affiche zu ergänzen »), mais une recette qui ne vise
 *  rien ne se joue pas : le joueur ne saurait pas où regarder. On nomme donc
 *  la zone dont la phrase parle — on ne la devine pas, on l'écrit. */
const ZIELANKER = {
  "kunden-r4": "kunden.fiche",
};

/** Une recette du registre, à partir des phrases que l'agent a livrées : le
 *  geste ET ce qui doit se lire vivent dans la même phrase, on les range dans
 *  les deux moitiés que le banc exige. */
const rezeptVon = (id, phrases) => phrases.map((p, i) => {
  const rid = `${id}-r${i + 1}`;
  const ziel = ZIELANKER[rid];
  const satz = ziel ? `Dans ${ziel} : ${p}` : p;
  return {
    id: rid,
    titel: satz.split(/\s[:—]\s/)[0].slice(0, 90),
    gesten: [satz],
    lesen: [satz],
  };
});

const schirme = [];
for (const s of PHASEC_SCHIRME_ANKER) {
  if (!TUEREN[s.schirm]) continue;          // l'hôte lui-même n'est pas un écran
  const id = ID[s.schirm];
  schirme.push({
    id,
    titel: s.schirm,
    geboren: "2026-09-29",
    klausel: "219 (concept, section 5), 228 (le rendu est une exigence), 232 (ancres et recette)",
    phase: "C · C5 (les écrans), P2 (les ancres), P5 (l'intégration)",
    datei: s.datei,
    profile: PROFILE[s.schirm],
    tueren: TUEREN[s.schirm],
    // TOUTES les ancres déclarées, y compris celles d'une ligne répétée et
    // celles qui ne paraissent qu'après un geste : toutes sont écrites EN
    // CLAIR dans le fichier de l'écran, et c'est ce que le banc vérifie. En
    // garder une partie ferait un registre plus court que la réalité, donc
    // une recette qui vise une ancre « inconnue » alors qu'elle existe.
    anker: s.eintraege.map((e) => e.anker),
    ankerGabarit: [],
    rezepte: rezeptVon(id, s.rezept),
  });
}

// ------------------------------------------------------------
//  Les trois écrans que `anker.js` ne porte pas : ils viennent des lots P1
//  (le rendu premium) et S1 (le panneau documentaire).
// ------------------------------------------------------------
const P1_IMPORT = [
  "import-vorschau", "import-vorschau.kopf", "import-vorschau.summe",
  "import-vorschau.unbekannt", "import-vorschau.doppelt", "import-vorschau.fuss",
  "import-vorschau.laedt", "import-vorschau.ungelesen", "import-vorschau.leer",
  "import-vorschau.fuss.bestaetigen", "import-vorschau.fuss.abbrechen",
];
const P1_SD = [
  "schicht-detail", "schicht-detail.kopf", "schicht-detail.phasec",
  "schicht-detail.badges", "schicht-detail.kontakte", "schicht-detail.hinweise",
  "schicht-detail.eigentum", "schicht-detail.einweisung", "schicht-detail.arbeit",
  "schicht-detail.bemerkungen", "schicht-detail.kopf.schliessen",
  "schicht-detail.phasec.checkliste", "schicht-detail.phasec.kontrolle",
  // `sd-nachweis` N'EST PAS ici : c'est la PORTE du panneau documentaire,
  // déclarée comme telle sur l'écran `nachweis-panel`. Une ancre dit une
  // chose ou l'autre, jamais les deux (banc : « une ancre d'écran ne sert
  // jamais aussi d'ancre de porte »).
];

schirme.push({
  id: "import-vorschau",
  titel: "Import-Vorschau — les quatre états d'une lecture de classeur",
  geboren: "2026-09-29",
  klausel: "223 (l'import dépose), 228 (le rendu), 232 (ancres et recette)",
  phase: "B4 (l'écran), P1 (le rendu et les quatre états), P5 (l'intégration)",
  datei: "src/modules/einsatzsteuerung/components/ImportVorschau.jsx",
  profile: ["einsatzleiter", "teamleiter", "chefin", "master"],
  tueren: [{
    weg: "PLANUNG > Wochenplan > « Excel laden » > un classeur à la grammaire de la Dispo",
    sicht: "plan", wirt: "src/legacy/App.jsx", anker: ["plan.import-vorschau"],
  }],
  anker: P1_IMPORT,
  ankerGabarit: [],
  rezepte: [
    {
      id: "iv-r1",
      titel: "Les quatre états, un par écran",
      gesten: ["Ouvrir import-vorschau avec fehler rempli, puis laedt, puis ergebnis nul, puis ergebnis vide."],
      lesen: ["import-vorschau.fehler SEUL, puis import-vorschau.laedt, puis import-vorschau.ungelesen, puis import-vorschau.leer ; aucune des trois premières ne prononce « enthalten keine einzige Zelle »."],
    },
    {
      id: "iv-r2",
      titel: "La porte refuse et dit pourquoi",
      gesten: ["Dans les trois premiers états, viser import-vorschau.fuss.bestaetigen."],
      lesen: ["import-vorschau.fuss.bestaetigen est désactivé et son title porte le MÊME motif que import-vorschau.fuss.warnung."],
    },
    {
      id: "iv-r3",
      titel: "Les comptes s'alignent à droite",
      gesten: ["Lire import-vorschau.summe après une lecture réussie."],
      lesen: ["import-vorschau.summe rend quatre colonnes de nombres à droite en chiffres tabulaires, première colonne à gauche, ligne de total en gras."],
    },
  ],
});

schirme.push({
  id: "schicht-detail",
  titel: "Schicht-Detail — le panneau plein d'une cellule du Wochenplan",
  geboren: "2026-09-29",
  klausel: "219 (update 2), 228 (le rendu), 231 (la source de tous les documents), 232",
  phase: "B4 (l'écran), P1 (le rendu et les ancres), S1 (le Nachweis), P5 (l'intégration)",
  datei: "src/modules/einsatzsteuerung/components/SchichtDetail.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "chefin", "master"],
  tueren: [{
    weg: "PLANUNG > Wochenplan > cellule d'un jour > « Schicht-Details »",
    sicht: "plan", wirt: "src/legacy/App.jsx",
    anker: ["plan.schicht-detail", "wochenplan.zelle.zusatz.detail"],
  }],
  anker: P1_SD,
  ankerGabarit: [],
  rezepte: [
    {
      id: "sd-r1",
      titel: "Ouvrir le panneau depuis une cellule",
      gesten: ["Cliquer wochenplan.zelle.zusatz.detail sur une cellule du Wochenplan."],
      lesen: ["schicht-detail.kopf porte le jour et le nom du Kasten ; schicht-detail.badges montre une pastille par famille renseignée ; sous 430 px la section porte « sd sd-telefon » et aucun défilement horizontal n'apparaît."],
    },
    {
      id: "sd-r2",
      titel: "Une consigne critique porte sa pastille",
      gesten: ["Cliquer schicht-detail.hinweise.neu.kritisch, saisir un texte, cliquer schicht-detail.hinweise.hinzufuegen."],
      lesen: ["La ligne porte la pastille rouge « Kritisch » ; sans texte le bouton est désactivé et son title dit « Ein Hinweis braucht einen Text. »"],
    },
    {
      id: "sd-r3",
      titel: "Sans chantier, les deux portes de la phase C refusent ET disent pourquoi",
      gesten: ["Ouvrir le panneau d'un Kasten sans Baustelle, viser schicht-detail.phasec.checkliste et schicht-detail.phasec.kontrolle."],
      lesen: ["Les deux sont désactivés et leur title dit « Ohne Baustelle lässt sich der Schirm nicht öffnen. »"],
    },
    {
      id: "sd-r4",
      titel: "Le panneau documentaire paraît quand il est câblé",
      gesten: ["Ouvrir schicht-detail d'un Kasten dont le jour porte au moins une personne."],
      lesen: ["La section « Nachweis dieser Schicht » existe sous schicht-detail.arbeit ; sans personne elle n'existe pas du tout — un panneau à moitié câblé annoncerait « rien à remplir »."],
    },
  ],
});

schirme.push({
  id: "nachweis-panel",
  titel: "Nachweis dieser Schicht — le panneau documentaire (source de tous les documents)",
  geboren: "2026-09-29",
  klausel: "230 (les trois manuels), 231 (le Schicht-Detail est la source), 232",
  phase: "S · S1 (le modèle et l'écran), L1 (le moteur), P5 (les deux portes d'écriture)",
  datei: "src/modules/einsatzsteuerung/components/NachweisPanel.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "chefin", "master"],
  tueren: [{
    weg: "Schicht-Detail > section « Nachweis dieser Schicht »",
    sicht: "plan", wirt: "src/modules/einsatzsteuerung/components/SchichtDetail.jsx",
    anker: ["sd-nachweis"],
  }],
  anker: [...NACHWEIS_ANKER],
  ankerGabarit: [],
  rezepte: [
    {
      id: "nw-r1",
      titel: "Le statut du matériel en séjour",
      gesten: ["Sur nw-material-neu, poser Sh2 ×2 du 15 au 20 en séjour, puis nw-material-add."],
      lesen: ["nw-material-tbl porte la pastille « Vorhaltung » le 17 (« Aufbau » le 15, « Abbau » le 20) ; nw-vorschau-bemerkung porte « 2 x Sh2, Vorhaltung »."],
    },
    {
      id: "nw-r2",
      titel: "La colonne InfraGO est GSM-R, et GSM-R n'entre pas dans la remarque",
      gesten: ["Poser la Vorlage InfraGO, commander Sh2 ×2, EG ×2, FA 1 × 350 m et GSM-R ×1."],
      lesen: ["nw-vorschau-tbl porte les en-têtes « GSM-R | EG | Sh2 » et rien d'autre ; nw-vorschau-bemerkung porte « 2 x Sh2, 2 x EG, 1 x FA 350 m, Vorhaltung » sans GSM-R ; aucune section ne montre « Bündelmaßnahme »."],
    },
    {
      id: "nw-r3",
      titel: "Le refus dit son motif",
      gesten: ["Ouvrir nw-material-neu sans rien saisir, viser nw-material-add."],
      lesen: ["nw-material-add est désactivé et son title dit « Ohne Material und ohne Menge gibt es nichts zu speichern »."],
    },
    {
      id: "nw-r4",
      titel: "Ce qui manque ne se tait pas",
      gesten: ["Ouvrir nw sur un Kasten sans Vorlage, sans Kunde et sans période de matériel."],
      lesen: ["nw-vorschau-hinweis liste les manques avec leur phrase ; la colonne « Pause » dit « nicht gemessen » et non « 0 » ; chaque champ vide dit « zu ergänzen » et jamais un tiret."],
    },
  ],
});

// ------------------------------------------------------------
//  Les trois zones livrées DANS `src/legacy/App.jsx` : elles n'ont pas de
//  fichier à elles, et elles le disent en écrivant le même fichier des deux
//  côtés (voir le banc, « un écran peut vivre dans son propre hôte »).
// ------------------------------------------------------------
schirme.push({
  id: "wochenplan-zelle-zusatz",
  titel: "Wochenplan — la bande du Zusatz d'une cellule",
  geboren: "2026-09-30",
  klausel: "219 (update 2), 228 (le rendu), 232 (ancres et recette)",
  phase: "P · P1 (les règles), P5 (les ancres et le retrait du style en ligne)",
  datei: "src/legacy/App.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "chefin", "master"],
  tueren: [{
    weg: "PLANUNG > Wochenplan > une cellule de jour",
    sicht: "plan", wirt: "src/legacy/App.jsx", anker: ["wochenplan.zelle.zusatz"],
  }],
  anker: ["wochenplan.zelle.zusatz.leer"],
  ankerGabarit: [],
  rezepte: [{
    id: "wp-r1",
    titel: "La bande se replie au pouce et le lien descend",
    gesten: ["À 375 px, lire wochenplan.zelle.zusatz sur une cellule renseignée, puis sur une cellule vide."],
    lesen: ["La bande porte six pastilles au plus (data-badge) et le lien wochenplan.zelle.zusatz.detail prend toute la largeur avec au moins 44 px ; sur une cellule vide, wochenplan.zelle.zusatz.leer prend sa ligne et dit ce qui reste ouvert."],
  }],
});

schirme.push({
  id: "wochenplan-material",
  titel: "Wochenplan — la table de Material d'un jour",
  geboren: "2026-09-30",
  klausel: "220 (update 15), 228 (le rendu), 232",
  phase: "P · P1 (la mesure), P5 (les classes num et les ancres)",
  datei: "src/legacy/App.jsx",
  profile: ["einsatzleiter", "teamleiter", "material", "chefin", "master"],
  tueren: [{
    weg: "PLANUNG > Wochenplan > une cellule de jour > section « Material »",
    sicht: "plan", wirt: "src/legacy/App.jsx", anker: ["wochenplan.material"],
  }],
  anker: ["wochenplan.material.zeile", "wochenplan.material.name",
    "wochenplan.material.menge", "wochenplan.material.einheit", "wochenplan.material.box",
    "wochenplan.material.status", "wochenplan.material.standort",
    "wochenplan.material.loeschen", "wochenplan.material.hinzufuegen"],
  ankerGabarit: [],
  rezepte: [{
    id: "ma-r1",
    titel: "Menge, Einheit et Box s'alignent à droite ; hors ATWS la Box reste VIDE",
    gesten: ["Poser une ligne de matériel qui n'est pas un ATWS dans wochenplan.material, puis un ATWS."],
    lesen: ["Les en-têtes Menge, Einheit et Box et leurs cellules sont à droite en chiffres tabulaires ; wochenplan.material.box n'existe pas hors ATWS — jamais un zéro grisé."],
  }],
});

schirme.push({
  id: "stammdaten-kombinationen",
  titel: "Stammdaten — les Kombinationen (un code propre pour une paire)",
  geboren: "2026-09-30",
  klausel: "219 (update 1), 223, 228 (le rendu), 232",
  phase: "P · P1 (la mesure), P5 (la colonne num et les ancres)",
  datei: "src/legacy/App.jsx",
  profile: ["verwaltung", "chefin", "master"],
  tueren: [{
    weg: "VERWALTUNG > Stammdaten > section « KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR »",
    sicht: "stamm", wirt: "src/legacy/App.jsx", anker: ["stammdaten.kombinationen"],
  }],
  anker: ["stammdaten.kombinationen.zeile", "stammdaten.kombinationen.code",
    "stammdaten.kombinationen.kuerzel", "stammdaten.kombinationen.erste",
    "stammdaten.kombinationen.zweite", "stammdaten.kombinationen.aktiv",
    "stammdaten.kombinationen.gueltigab", "stammdaten.kombinationen.verdikt",
    "stammdaten.kombinationen.entfernen", "stammdaten.kombinationen.hinzufuegen"],
  ankerGabarit: [],
  rezepte: [{
    id: "ko-r1",
    titel: "Le code s'aligne à droite, et une collision se lit dans sa pastille",
    gesten: ["Dans stammdaten.kombinationen, saisir un code déjà tenu par une fonction maison."],
    lesen: ["stammdaten.kombinationen.code est aligné à droite en chiffres tabulaires ; stammdaten.kombinationen.verdikt porte une pastille rouge avec le motif en toutes lettres, et la fonction existante n'est pas touchée."],
  }],
});

// ------------------------------------------------------------
//  ÉCRITURE — les deux écrans de Z4 restent en tête, intacts.
// ------------------------------------------------------------
const alt = JSON.parse(readFileSync(ZIEL, "utf8"));
const neuIds = new Set(schirme.map((s) => s.id));
const neu = {
  ...alt,
  erzeugtAm: "2026-09-30",
  quelle: "src/__tests__/schirme-nach-abbildung.test.js · écrit par scripts/v10/register-schirme-p5.mjs",
  gemeinsameWirtAnker: ["phasec.voile", "phasec.panel"],
  schirme: [...alt.schirme.filter((s) => !neuIds.has(s.id)), ...schirme],
};
writeFileSync(ZIEL, JSON.stringify(neu, null, 1) + "\n", "utf8");
console.log(`${neu.schirme.length} écrans au registre (${alt.schirme.length} avant), `
  + `${neu.schirme.reduce((n, s) => n + (s.anker || []).length, 0)} ancres d'écran, `
  + `${neu.schirme.reduce((n, s) => n + (s.rezepte || []).length, 0)} recettes.`);
