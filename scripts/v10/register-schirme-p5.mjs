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
// 01.10.2026 · S1 (Wortlaut 274) — les ancres de la lecture « Deckung » viennent
// de LEUR source, comme les deux listes au-dessus. Une troisième copie ici
// divergerait au premier renommage.
import { PFLICHTEN_ANKER, PFLICHTEN_WIRT_ANKER } from "../../src/modules/pflichten/anker.js";
// 01.10.2026 · S7 — les ancres de « Machbarkeit prüfen », de leur source.
import { MACHBARKEIT_ANKER, MACHBARKEIT_ANKER_GABARIT, MACHBARKEIT_WIRT_ANKER } from "../../src/lib/zwilling/anker.js";
// 01.10.2026 · clause 311 — les ancres du module Unterkunft viennent de LEUR
// source. La liste de l'écran de la décision était recopiée ici et avait pris
// du retard : 27 ancres promises pendant que l'écran en peignait 58, donc des
// prises invisibles aux recettes. Une copie finit toujours par retarder.
import { UNTERKUNFT_ENTSCHEIDUNG_ANKER, UNTERKUNFT_UEBERSICHT_ANKER,
  UNTERKUNFT_HAEUSER_ANKER } from "../../src/modules/unterkunft/anker.js";
// 01.10.2026 · K2 : les ancres du panneau du Nachweis-Paket, de LEUR source.
import { DC_PAKET_ANKER, DC_PAKET_BAUTEIL, DC_PAKET_TOR, DC_BLICK_ANKER } from "../../src/modules/datencenter/anker.js";
// 01.10.2026 · S6 (Wortlaut 268 et 274) — les ancres de la carte « Erfahrung »
// viennent de LEUR source, comme celles de la « Deckung ».
import { ERFAHRUNG_ANKER, ERFAHRUNG_WIRT_ANKER } from "../../src/modules/erfahrung/anker.js";
// 07.10.2026 · SMART v2, lot B (clauses 380 à 388) — les ancres de la Lage, de
// leur source, comme les listes au-dessus.
import { SMART_ANKER } from "../../src/modules/smart/anker.js";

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

/**
 *  30.09.2026 · Wortlaut 258, 260 et 263 — LES ANCRES QUE `anker.js` NE PORTE
 *  PAS, ET POURQUOI ELLES ENTRENT ICI.
 *
 *  `src/modules/phasec/anker.js` est le registre du banc P2, et ce banc juge
 *  par un RENDU STATIQUE des passes de la phase C : une ancre qu'il déclare
 *  doit être peinte par ce rendu (ou nommée derrière le geste qui la dévoile).
 *  Trois vagues ont depuis posé des prises que ce rendu n'atteint pas, parce
 *  qu'elles dépendent de ce que l'HÔTE câble et de CE QUE PORTE le document :
 *  l'aperçu du vrai PDF (258), le pad de signature par zone (260) et le retour
 *  du LN signé au Leistungsnachweis-Manager (263 ⑥). Les déclarer dans
 *  `anker.js` sans geste qui les dévoile rendrait le banc P2 rouge sur une
 *  vérité — et lui inventer un `durch` serait un mensonge.
 *
 *  ELLES EXISTENT POURTANT, EN CLAIR, dans le fichier de leur écran, et c'est
 *  exactement la force que CETTE seconde source demande et vérifie. Les
 *  laisser dehors ferait un registre plus court que l'écran : une recette qui
 *  vise « dokument.zurueck-an-manager » le lirait comme une ancre inconnue.
 *  Le premier registre n'est pas affaibli — il n'est pas touché ; le second
 *  s'étend.
 *
 *  `dokument.bearbeiten` N'EST PAS DANS CETTE LISTE : c'est la PORTE de
 *  l'écran `lnw-bearbeiten`, et « une ancre d'écran ne sert jamais aussi
 *  d'ancre de porte ».
 */
const ZUSATZ_ANKER = {
  "Dokument-Ansicht": [
    // Wortlaut 258 — le vrai PDF, vu avant d'être téléchargé.
    "dokument.pdf-ansehen", "dokument.pdf-ansicht",
    "dokument.pdf-ansicht.herunterladen", "dokument.pdf-ansicht.schliessen",
    // Wortlaut 260 — la signature d'une zone, sur l'appareil.
    "dokument.unterschrift-oeffnen", "dokument.unterschrift-pad",
    "dokument.unterschrift-speichern", "dokument.unterschrift-abbrechen",
    // Wortlaut 263 ⑥ — le LN signé revient au Leistungsnachweis-Manager.
    "dokument.zurueck-an-manager",
    // 01.10.2026 · concept LN digital, palier 2 « Tenir le dossier de
    // confiance ». LES SEPT ANCRES DE CE PALIER NE SONT PAS ICI, et ce n'est
    // pas un oubli. `src/modules/phasec/anker.js` les déclare déjà (l. 185 à
    // 192) avec leur type et leur phrase ; les répéter ici les faisait entrer
    // DEUX FOIS au registre, et le contrôle « aucune ancre d'écran n'est citée
    // deux fois » rougissait sur sept d'entre elles. Cette table ne porte que
    // les ancres que la source primaire ignore.
  ],
};

/** Les phrases de recette que les vagues 258, 260 et 263 ajoutent à un écran
 *  déjà inscrit : une recette ne se joue que si elle vise une ancre, et les
 *  ancres ci-dessus n'en avaient aucune. */
const ZUSATZ_REZEPT = {
  "Dokument-Ansicht": [
    "Cliquer dokument.pdf-ansehen : dokument.pdf-ansicht paraît avec les pages peintes du VRAI PDF, et dokument.pdf-ansicht.herunterladen descend CETTE pièce-là, pas une seconde fabriquée après coup (Wortlaut 258).",
    "Sur un Leistungsnachweis InfraGO reçu, ouvrir dokument.unterschrift-oeffnen de la zone SAKRA, tracer dans dokument.unterschrift-pad, puis dokument.unterschrift-speichern : la zone porte le nom et l'heure ; une zone qui n'est pas la sienne reste fermée AVEC son motif (Wortlaut 260).",
    "Sur ce même document, avant toute signature, dokument.zurueck-an-manager est grisé ET son title dit « Ohne Unterschrift geht nichts an den Leistungsnachweis-Manager zurück. » ; après la signature, le cliquer renvoie le PDF signé et la cloche part chez chaque profil qui tient la vue « ln » (Wortlaut 263 ⑥).",
    // Wortlaut 473, lot H2 : premisse corrigee. Decision de le propriétaire du 02.10.2026 (« des que le LN-Manager freigeben, ca doit etre considere comme complet », vertrauen.js freigabePflichtPruefen) : une Pflichtangabe ouverte ne refuse plus la liberation.
    "Sur un Leistungsnachweis dont une Pflichtangabe manque, dokument.freigeben reste actif (décision de le propriétaire du 02.10 : la libération du LN-Manager vaut complétude) ; le cliquer pose « Bereit zur Unterschrift » dans sa pastille, avec le nom de qui a libéré et l'heure, et la Pflichtangabe reste nommée « Noch zu ergänzen » (concept LN digital §3.3).",
    // 01.10.2026 — même correction que la recette r9 : on nomme l'ancre
    // d'ÉCRAN qu'on observe, pas l'ancre de porte du bouton.
    "Puis changer une cellule par le bouton de correction : dans dokument.kopf la pastille « Bereit zur Unterschrift » DISPARAÎT, et le Verlauf porte « Freigabe zur Unterschrift zurückgenommen » (§3.3).",
    "dokument.synthese porte quatre lignes au-dessus de l'aperçu — Pflichtangaben manquantes, lignes sans fonction du vordruck, écarts signalés par le terrain, signatures exigées par la vorlage — et dokument.dimensionen les résume en une phrase (« Kunde unterschrieben — interne Kontrolle fehlt ») avec les cinq dimensions et la prochaine action utile (§3.1, §5).",
    "dokument.umlauf montre les QUATRE faits séparés ; celui qui n'a pas été observé porte « nicht beobachtet », et le partage dit « angefragt », jamais « zugestellt » (§3.4).",
    "Dans la rangée d'envoi, dokument.sammelverantwortlicher propose la Sakra de chaque Schicht et les profils habilités, sans présélection ; sans candidat admissible, il montre « Zuständige Person fehlt » et renvoie au papier (§3.4).",
    "Sur un Leistungsnachweis reçu, dokument.korrektur-anfordern exige un motif, pose la demande SANS toucher une cellule, et dokument.korrekturanfragen la montre avec son auteur, son heure et son motif (§3.2, §3.5).",
  ],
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

/** Ce que la table ajoute pour CET écran, ou rien. Une clé absente est un
 *  fait ; une clé mal orthographiée reste une liste vide, et le banc du
 *  registre le dit alors par l'ancre qu'il ne retrouve pas. */
const plus = (tabelle, schirm) =>
  (Object.prototype.hasOwnProperty.call(tabelle, schirm) ? tabelle[schirm] : []);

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
    // Les deux tables ci-dessus sont écrites À LA MAIN dans ce fichier : une
    // clé absente veut dire « cet écran n'a rien en plus », un fait connu et
    // non une mesure manquante. On le dit par `hasOwnProperty` plutôt que par
    // un `|| []`, qui, lui, avalerait aussi une faute de frappe.
    anker: [...s.eintraege.map((e) => e.anker), ...plus(ZUSATZ_ANKER, s.schirm)],
    ankerGabarit: [],
    rezepte: rezeptVon(id, [...s.rezept, ...plus(ZUSATZ_REZEPT, s.schirm)]),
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
    // 13.10.2026 — `wochenplan.karte` est la case du raster, le premier lien de
    // la chaine : un div à data-anker et role="button" (App.jsx:6651), posé par
    // l'HÔTE et non par cet écran. La mesure de la porte 3 ouvre par elle.
    anker: ["wochenplan.karte", "plan.schicht-detail", "wochenplan.zelle.zusatz.detail"],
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
  // 13.10.2026 — POURQUOI LA CASE DU RASTER N'EST PAS UNE PORTE DE CET ÉCRAN.
  // La mesure de la porte 3 ouvre `nachweis-panel` par `wochenplan.karte`, et
  // je l'ai essayé : le banc refuse, et il a raison. Une porte doit être chez
  // l'hôte qui MONTE l'écran, et `src/legacy/App.jsx` ne monte ni
  // <NachweisPanel> ni une de ses pièces : c'est SchichtDetail.jsx qui le
  // monte, sous `sd-nachweis`. La case du raster est un lien du CHEMIN, pas
  // la porte : elle vit dans `weg`, pas dans `anker`. À la fenêtre de la
  // doctrine : pour cet écran, c'est la mesure qui doit nommer `sd-nachweis`.
  anker: [...NACHWEIS_ANKER],
  ankerGabarit: [],
  rezepte: [
    {
      id: "nw-r1",
      titel: "Le statut du matériel en séjour",
      // 01.10.2026 · Wortlaut 293 : le matériel se planifie au Baustellenkasten,
      // le panneau le LIT (`materialAusPlan`).
      gesten: ["Dans le Baustellenkasten, planifier Sh2 ×2 sur les six jours du 15 au 20, puis ouvrir le Schicht-Detail du 17."],
      lesen: ["nw-material-tbl porte la pastille « Vorhaltung » le 17 (« Aufbau » le 15, « Abbau » le 20) ; nw-vorschau-bemerkung porte « 2 x Sh2, Vorhaltung »."],
    },
    {
      id: "nw-r2",
      titel: "La colonne InfraGO est GSM-R, et GSM-R n'entre pas dans la remarque",
      gesten: ["Au Schicht-Detail, choisir le Kunde InfraGO (kasten-auftrag.kunde.InfraGO) ; dans le Baustellenkasten, planifier Sh2 ×2, EG ×2, FA 1 × 350 m et GSM-R ×1."],
      lesen: ["nw-vorschau-tbl porte les en-têtes « GSM-R | EG | Sh2 » et rien d'autre ; nw-vorschau-bemerkung porte « 2 x Sh2, 2 x EG, 1 x FA 350 m, Vorhaltung » sans GSM-R ; aucune section ne montre « Bündelmaßnahme »."],
    },
    {
      id: "nw-r3",
      titel: "Rien ne se ressaisit : le panneau lit le Kasten",
      gesten: ["Ouvrir nw sur un Kasten dont le plan porte du matériel, un Kunde et une A-Nummer."],
      lesen: ["nw-kasten porte le Kunde (InfraGO, FWD, FSG ou Sonstiges), l'A-Nummer du jour et les numéros du donneur d'ordre, saisissables ; chaque ligne de nw-material-tbl dit « aus dem Plan » et n'a pas de ✕ ; aucun formulaire de matériel n'existe dans le panneau."],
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
    // 13.10.2026 — la case du raster d'abord, la bande Material dedans.
    sicht: "plan", wirt: "src/legacy/App.jsx", anker: ["wochenplan.karte", "wochenplan.material"],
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

// ============================================================
//  30.09.2026 · P5 (clause 232, F7) — LES QUATRE ÉCRANS DE LA PHASE D.
//
//  D5 les a livrés le 30.09 avec leurs ancres et leurs recettes, et son
//  rapport dit ce qu'il n'a pas fait : « LE REGISTRE DES 191 PAGES N'EST PAS
//  ÉCRIT … c'est un geste à faire d'un seul mouvement, et pas au milieu d'une
//  intégration ». C'est ce mouvement-ci.
//
//  CE QUI MANQUAIT POUR LES INSCRIRE : une PORTE avec une ancre. Les quatre
//  écrans avaient leurs ancres à l'intérieur ; l'endroit d'où on les ouvre
//  n'en avait aucune, et le registre refuse une porte que nulle recette ne
//  peut viser. Quatre attributs ont été posés pour cela, un par porte —
//  `menue-oeffnen`, `mobbar-platz`, `ma-tabbar`, `gf-bericht-leser` — et
//  aucun ne change une structure ni un style.
//
//  DEUX ÉCRANS NÉS APRÈS L'ABBILDUNG N'Y SONT PAS, ET C'EST MESURÉ :
//    · « Entscheidungen » (la file unique) est rendue par le Zahlen-Cockpit
//      sous l'ancre `chefin-digest`, que le document du 05.09 porte DÉJÀ
//      parmi ses 469 : l'inscrire ici compterait deux fois la même fonction.
//    · l'Aufgabe-Panel est monté par `AufgabeSchirm`, un composant qui n'est
//      qu'un passage — il n'a aucun élément à lui pour porter l'ancre de sa
//      porte. Lui en donner un voudrait dire encadrer l'écran d'un autre, et
//      cette hauteur-là ne se mesure pas sans navigateur.
// ============================================================
schirme.push({
  id: "menue",
  titel: "Le menu (tiroir ☰) — groupes repliés, ordre par l'usage, chiffres de la file",
  geboren: "2026-09-30",
  klausel: "219 (section 4A, règles ① à ⑥), 228 (le rendu), 232 (ancres et recette)",
  phase: "D · D5 (l'intégration des menus 4A), P3 (la coque), P5 (la porte)",
  datei: "src/legacy/App.jsx",
  profile: ["mitarbeiter", "einsatzleiter", "teamleiter", "lnb", "verwaltung", "lohn",
    "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft",
    "statistiker", "projektmanager", "chefin", "master"],
  tueren: [{
    weg: "N'importe quel écran > le bouton ☰ de la barre du haut",
    sicht: "*", wirt: "src/legacy/App.jsx", anker: ["menue-oeffnen"],
  }],
  anker: ["menue-ordnung", "menue-ordnung-schalter"],
  ankerGabarit: [
    { praefix: "menue-gruppe-", beispiel: "menue-gruppe-PLANUNG", was: "le groupe entier, un par titre du menu ; il porte aussi data-gruppe" },
    { praefix: "menue-gruppe-kopf-", beispiel: "menue-gruppe-kopf-PLANUNG", was: "le titre du groupe, le geste qui l'ouvre et le referme" },
    { praefix: "menue-gruppe-pin-", beispiel: "menue-gruppe-pin-PLANUNG", was: "le cadenas du repli VOULU, celui qui survit au rechargement" },
    { praefix: "menue-gruppe-b-", beispiel: "menue-gruppe-b-PLANUNG", was: "le corps du groupe, visé par aria-controls du titre" },
    { praefix: "menue-eintrag-", beispiel: "menue-eintrag-plan", was: "une entrée du menu, une par vue ; elle porte aussi data-view" },
  ],
  rezepte: [
    {
      id: "menue-r1",
      titel: "Le repli VOULU survit au rechargement, et il n'est pas un accordéon",
      gesten: ["Ouvrir menue-oeffnen, cliquer menue-gruppe-pin-PLANUNG, recharger la page, puis ouvrir un SECOND groupe par son menue-gruppe-kopf-…"],
      lesen: ["Après le rechargement menue-gruppe-PLANUNG est TOUJOURS replié (▸) et aria-pressed du cadenas vaut true ; ouvrir un second groupe ne referme pas le premier."],
    },
    {
      id: "menue-r2",
      // 01.10.2026 · Wortlaut 294 et 330 : la pastille « — » n'existe plus. Une
      // entrée dont le compte n'est pas lu ne porte AUCUNE pastille, et son
      // title le dit. La recette décrivait l'écran d'avant.
      titel: "Un chiffre non mesuré ne porte aucune pastille et le dit, jamais zéro",
      gesten: ["Ouvrir menue-oeffnen sur un écran dont le module n'a pas été lu, puis survoler l'entrée."],
      lesen: ["L'entrée ne porte ni pastille ni tiret et son title dit « Nicht gemessen — dieser Bildschirm hat die Quellen dieses Moduls nicht gelesen. » ; aucun zéro n'est écrit."],
    },
    {
      id: "menue-r3",
      titel: "L'ordre par l'usage s'éteint et se rallume, et dit quand il n'a rien mesuré",
      gesten: ["Au pied du tiroir, basculer menue-ordnung-schalter dans les deux sens."],
      lesen: ["Éteint, les groupes reprennent l'ordre du code ; allumé sans journal lu, menue-ordnung porte le mot « nicht gemessen » et l'ordre ne bouge pas."],
    },
  ],
});

schirme.push({
  id: "mobbar",
  titel: "La barre mobile — quatre entrées et « Mehr », sous 430 px",
  geboren: "2026-09-30",
  klausel: "219 (section 4A, règle ⑤), 228 (le rendu au pouce), 232",
  phase: "D · D5 (l'intégration), P3 (la règle des quatre), P5 (la porte)",
  datei: "src/legacy/App.jsx",
  profile: ["mitarbeiter", "einsatzleiter", "teamleiter", "lnb", "verwaltung", "lohn",
    "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft",
    "statistiker", "projektmanager", "chefin", "master"],
  tueren: [{
    weg: "N'importe quel écran, fenêtre réduite sous 430 px",
    sicht: "*", wirt: "src/legacy/App.jsx", anker: ["mobbar-platz"],
  }],
  anker: ["mobbar", "mobbar-mehr"],
  ankerGabarit: [
    { praefix: "mobbar-", beispiel: "mobbar-plan", was: "une entrée de la barre, une par vue retenue ; elle porte aussi data-view" },
  ],
  rezepte: [
    {
      id: "mobbar-r1",
      titel: "Elle n'existe qu'au téléphone, et le contenu ne dort pas dessous",
      gesten: ["Réduire à 375 px, lire mobbar et mobbar-platz, puis élargir à 1280 px."],
      // 01.10.2026 · décision « Q-barre mobile » (Wortlaut 301) et Wortlaut 330 :
      // jusqu'à 430 px la barre porte DEUX entrées et « Mehr », donc trois boutons.
      lesen: ["À 375 px mobbar est collée en bas avec trois boutons (deux entrées et mobbar-mehr) et mobbar-platz réserve sa hauteur sous le contenu ; à 1280 px ni l'une ni l'autre n'existe."],
    },
    {
      id: "mobbar-r2",
      titel: "L'entrée de l'écran ouvert est allumée, et « Mehr » ouvre le tiroir",
      gesten: ["À 375 px sur l'écran « Plan », lire l'entrée de la barre qui lui correspond, puis toucher mobbar-mehr."],
      lesen: ["L'entrée porte aria-current=\"page\" et la classe « on » ; mobbar-mehr ouvre le tiroir complet."],
    },
  ],
});

// ============================================================
//  07.10.2026 · CLAUSE 407 (concept de la navigation, réponses de la clause
//  417) — LA NAVIGATION D'ENSEMBLE. Une entrée qui grandit lot par lot :
//  N1 l'adresse de l'endroit et « Link kopieren », N2 le fil d'Ariane ; les
//  deux vivent sur la ligne du fil (`NavFaden.jsx`), sous le titre.
// ============================================================
schirme.push({
  id: "navigation",
  titel: "La navigation — l'adresse de l'endroit, Retour, lien, et le fil d'Ariane sous la barre du haut",
  geboren: "2026-10-07",
  klausel: "407, 417 (réponses 1A, 2B, 6A)",
  phase: "Navigation · N1 (l'adresse), N2 (le fil)",
  datei: "src/modules/navigation/NavFaden.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "verwaltung", "lohn",
    "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft",
    "statistiker", "projektmanager", "chefin", "master"],
  tueren: [{
    weg: "N'importe quel écran du menu > la ligne sous la barre du haut",
    sicht: "*", wirt: "src/legacy/App.jsx", anker: ["schale-schirm-titel"],
  }],
  anker: ["nav.faden", "nav.faden-zurueck", "nav.link-kopieren", "nav.favorit"],
  ankerGabarit: [
    { praefix: "nav.faden-", beispiel: "nav.faden-schirm", was: "un morceau du fil qui se clique : gruppe, schirm ou woche ; le dernier morceau n'en porte pas, il est aria-current" },
  ],
  rezepte: [
    {
      id: "nav-r1",
      titel: "Chaque endroit a une adresse, et Retour y revient",
      gesten: ["Ouvrir PLANUNG > Wochenplan, ouvrir le Kasten d'une Baustelle, puis ouvrir la Lage, puis Retour du navigateur deux fois, en lisant schale-schirm-titel à chaque pas."],
      lesen: ["La barre du navigateur lit /plan/kw<semaine>-<année>/kasten-<n>, puis /lage ; le premier Retour rouvre le Wochenplan avec le même Kasten ouvert, le second le referme ; la page n'a jamais quitté l'app."],
    },
    {
      id: "nav-r2",
      titel: "Un rechargement rouvre le même endroit, et une adresse n'est pas un droit",
      gesten: ["Sur /plan/kw<semaine>-<année>/kasten-<n>, recharger ; puis, sous un profil qui n'a pas le Wochenplan, ouvrir la même adresse, et lire schale-schirm-titel."],
      lesen: ["Après le rechargement le même Kasten est ouvert ; sous l'autre profil l'écran d'arrivée reste, un avis nomme l'écran et le profil, et le Verlauf porte zugriff_verweigert."],
    },
    {
      id: "nav-r3",
      titel: "« Link kopieren » donne l'adresse, sans nom",
      gesten: ["Ouvrir le dossier d'une décision depuis la bande, puis toucher nav.link-kopieren."],
      lesen: ["L'avis dit « Link kopiert » ; l'adresse copiée finit par /dossier-<empreinte> et ne contient aucun nom de personne ni de client."],
    },
    {
      id: "faden-r1",
      titel: "Le fil dit où l'on est, avec les mots du menu",
      gesten: ["À 1280 px, ouvrir PLANUNG > Wochenplan puis le Kasten d'une Baustelle, et lire nav.faden."],
      lesen: ["nav.faden lit « PLANUNG › Wochenplan › KW <n> › <Baustelle> » ; le dernier morceau porte aria-current=\"page\" et ne se clique pas."],
    },
    {
      id: "faden-r2",
      titel: "Remonter d'un niveau referme la chose ouverte",
      gesten: ["Le Kasten ouvert, toucher nav.faden-schirm."],
      lesen: ["Le Kasten se referme, le fil lit « PLANUNG › Wochenplan › KW <n> », l'adresse perd son /kasten-<n>."],
    },
    {
      id: "faden-r3",
      titel: "Au téléphone, le seul parent, à hauteur de pouce",
      gesten: ["À 375 px, sur le même Kasten ouvert, lire nav.faden-zurueck puis le toucher."],
      lesen: ["Seul « ‹ KW <n> » est visible, d'au moins 44 px de haut ; le toucher referme le Kasten."],
    },
  ],
});

// 07.10.2026 · CLAUSES 416 ET 419 — LE KRAFTSTOFF DE LA SEMAINE. Trois
// écrans : la table par semaine du Leitstand avec son seuil, la ligne du
// Mitarbeiter sur son profil, et l'étape ① de la demande (la Schicht du jour
// proposée, la liste fermée des motifs).
schirme.push({
  id: "kraftstoff-verbrauch-woche",
  titel: "Kraftstoff — la semaine estimée, ce qui s'en défalque, le hors planning et le seuil",
  geboren: "2026-10-07",
  klausel: "416, 419 (réponses ①, ③, ④, ⑤)",
  phase: "Kraftstoff · lots A, D, E",
  datei: "src/modules/kraftstoff/components/VerbrauchWoche.jsx",
  profile: ["kraftstoff", "chefin", "master"],
  tueren: [{
    weg: "KRAFTSTOFF > Leitstand > 📈 Verbrauch",
    sicht: "fuel", wirt: "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx",
    anker: ["kraftstoff.reiter-verbrauch"],
  }],
  anker: ["kraftstoff.verbrauch", "kraftstoff.verbrauch-woche-wahl", "kraftstoff.verbrauch-tabelle",
    "kraftstoff.verbrauch-zeile", "kraftstoff.verbrauch-quelle", "kraftstoff.verbrauch-ueber",
    "kraftstoff.verbrauch-schwelle", "kraftstoff.verbrauch-alarm"], // bcdf94f76 : le bouton du seuil a déménagé dans KraftstoffEinstellungen
  rezepte: [
    {
      id: "kfv-r1",
      titel: "La semaine estimée par Mitarbeiter, et la source de la consommation dite",
      gesten: ["Ouvrir KRAFTSTOFF > Leitstand > kraftstoff.reiter-verbrauch, choisir la semaine en cours dans kraftstoff.verbrauch-woche-wahl, lire kraftstoff.verbrauch-tabelle."],
      lesen: ["Une kraftstoff.verbrauch-zeile par Mitarbeiter qui conduit au plan ; kraftstoff.verbrauch-quelle dit le Kennzeichen du véhicule attribué ou « Flottendurchschnitt » ; un trajet sans distance dit « nicht berechnet », jamais 0,00 €."],
    },
    {
      id: "kfv-r2",
      titel: "Un Tankgeld pour une Schicht se défalque, un motif hors planning compte à part",
      gesten: ["Libérer une demande liée à une Schicht de la semaine et une demande « Werkstatt », puis rouvrir kraftstoff.reiter-verbrauch."],
      lesen: ["Dans la kraftstoff.verbrauch-zeile du Mitarbeiter, « Ausgezahlt (Schicht) » porte le premier montant, le reste baisse d'autant ; la colonne « Werkstatt » porte le second, et le reste n'en bouge pas."],
    },
    {
      id: "kfv-r3",
      titel: "Au-delà du seuil, l'alerte se lit, rien n'est bloqué",
      gesten: ["Ouvrir kraftstoff.reiter-einstellungen, régler kraftstoff.einstellungen-toleranz à 10 et toucher kraftstoff.einstellungen-toleranz-speichern, puis rouvrir kraftstoff.reiter-verbrauch, sur une semaine payée 15 % au-dessus de son estimation."], // bcdf94f76 : le seul endroit qui édite la tolérance
      lesen: ["kraftstoff.verbrauch-schwelle lit 10 % (lecture seule) ; kraftstoff.verbrauch-ueber paraît sur la ligne, kraftstoff.verbrauch-alarm en tête du Leitstand nomme le Mitarbeiter ; le Verlauf porte verbrauch_schwelle_gespeichert ; le Prüfassistent du Lohn porte « Kraftstoff über der Wochenschätzung » sans bloquer la clôture."],
    },
  ],
});

schirme.push({
  id: "kraftstoff-meine-woche",
  titel: "Kraftstoff — la ligne de la semaine du Mitarbeiter, sur son profil",
  geboren: "2026-10-07",
  klausel: "416, 419 (réponse ⑤)",
  phase: "Kraftstoff · lot E",
  datei: "src/modules/kraftstoff/components/VerbrauchMeineWoche.jsx",
  profile: ["mitarbeiter"],
  tueren: [{
    weg: "Mitarbeiter > Anträge > Kraftstoff > Meine Anfragen",
    sicht: "ma", wirt: "src/modules/kraftstoff/components/KraftstoffBereich.jsx",
    anker: ["kraftstoff.meine-anfragen"],
  }],
  anker: ["kraftstoff.meine-woche"],
  rezepte: [
    {
      id: "kfm-r1",
      titel: "Le Mitarbeiter lit sa semaine : estimation, décaissé, reste, hors planning",
      gesten: ["Sous la session d'un Mitarbeiter planifié avec voiture cette semaine, ouvrir Kraftstoff puis kraftstoff.meine-anfragen, lire kraftstoff.meine-woche."],
      lesen: ["kraftstoff.meine-woche montre quatre cases : Schätzung (avec la source du Verbrauch), Ausgezahlt (Schicht), Rest, Außerhalb des Plans ; sans voiture au plan, la phrase « Diese Woche keine Fahrt mit Auto im Plan. »"],
    },
  ],
});

schirme.push({
  id: "kraftstoff-anfrage-motiv",
  titel: "Kraftstoff-Anfrage, étape ① — la Schicht du jour proposée, et la liste fermée des motifs",
  geboren: "2026-10-07",
  klausel: "416, 419 (réponses ② et ③)",
  phase: "Kraftstoff · lots B, C",
  datei: "src/modules/kraftstoff/components/KraftstoffAnfrage.jsx",
  profile: ["mitarbeiter"],
  tueren: [{
    weg: "Mitarbeiter > Anträge > Kraftstoff > + Neue Anfrage",
    sicht: "ma", wirt: "src/modules/kraftstoff/components/KraftstoffBereich.jsx",
    anker: ["kraftstoff.neue-anfrage"],
  }],
  anker: ["kraftstoff.schicht-heute", "kraftstoff.schicht-heute-uebernehmen", "kraftstoff.motiv-schicht"],
  ankerGabarit: [
    { praefix: "kraftstoff.motiv-", beispiel: "kraftstoff.motiv-werkstatt", was: "un motif hors planning de la liste fermée : materialabholung, werkstatt, buero, sonstiges" },
  ],
  rezepte: [
    {
      id: "kfa-r1",
      titel: "La Schicht du jour est proposée, le Mitarbeiter confirme",
      gesten: ["Un jour où le Mitarbeiter est planifié, ouvrir kraftstoff.neue-anfrage, lire kraftstoff.schicht-heute, toucher kraftstoff.schicht-heute-uebernehmen."],
      lesen: ["kraftstoff.schicht-heute nomme la Baustelle et l'horaire du jour ; après le geste la Schicht porte ✓ dans la liste et la ligne de proposition disparaît ; rien n'était choisi avant le geste."],
    },
    {
      id: "kfa-r2",
      titel: "« Sonstiges » exige un mot, les autres motifs non",
      gesten: ["Toucher kraftstoff.motiv-sonstiges, laisser le texte vide et tenter « Weiter » ; puis toucher kraftstoff.motiv-werkstatt et « Weiter »."],
      lesen: ["Avec Sonstiges vide, la ligne d'erreur dit « Sonstiges: ein Wort zum Grund ist Pflicht » et l'étape reste ; avec Werkstatt l'étape ② s'ouvre."],
    },
  ],
});

// 07.10.2026 · clause 407, lot N3 (réponse 3A) — LA LOUPE ÉTENDUE. Elle vit
// dans le registre des 191 pages pour ce qu'elle était ; ce que N3 lui ajoute
// (les écrans, la chose ouverte, le passage à Josan) entre ici.
schirme.push({
  id: "nav-lupe",
  titel: "La loupe étendue — écrans du profil, chose trouvée ouverte, passage à Josan",
  geboren: "2026-10-07",
  klausel: "407, 417 (réponse 3A)",
  phase: "Navigation · N3 (la loupe)",
  datei: "src/components/GlobalSearch.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "verwaltung", "lohn",
    "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft",
    "statistiker", "projektmanager", "chefin", "master"],
  tueren: [{
    weg: "N'importe quel écran > 🔎 de la barre du haut, ou Ctrl+K",
    sicht: "*", wirt: "src/legacy/App.jsx", anker: ["schale-suche-oeffnen"],
  }],
  anker: ["schale-suche-josan"],
  rezepte: [
    {
      id: "lupe-r1",
      titel: "Les écrans du profil se trouvent par leur nom ou leur groupe",
      gesten: ["Ouvrir schale-suche-oeffnen, taper « lohn »."],
      lesen: ["Les premières lignes sont des écrans (« Bildschirm · VERWALTUNG ») : Lohn, Lohnabrechnungen, Lohn-Monat, et seulement ceux du profil ; Entrée ouvre le premier."],
    },
    {
      id: "lupe-r2",
      titel: "Une personne s'ouvre sur sa Personalakte, et l'adresse ne porte pas son nom",
      gesten: ["Ouvrir schale-suche-oeffnen, taper le nom d'un Mitarbeiter, choisir la ligne « Mitarbeiter »."],
      lesen: ["L'écran Bestätigungen s'ouvre avec la personne choisie ; l'adresse lit /bestaetigungen/person-<empreinte>, sans le nom ; un rechargement rouvre la même personne."],
    },
    {
      id: "lupe-r3",
      titel: "Quand rien ne répond, la phrase passe à Josan",
      gesten: ["Ouvrir schale-suche-oeffnen, taper « wer hat morgen frei », toucher schale-suche-josan."],
      lesen: ["La ligne lit « Josan fragen : wer hat morgen frei » ; l'écran Josan-Assistent s'ouvre avec la phrase déjà écrite dans son champ."],
    },
  ],
});

// 07.10.2026 · clause 407, lots N4 et N5 — le groupe Favoriten du menu, et la
// feuille des raccourcis.
schirme.push({
  id: "nav-favoriten",
  titel: "Le groupe « Favoriten » — au-dessus des quinze groupes du menu, une copie",
  geboren: "2026-10-07",
  klausel: "407, 417 (réponses 4A et 5A)",
  phase: "Navigation · N4 (récents et favoris)",
  datei: "src/legacy/App.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "verwaltung", "lohn",
    "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft",
    "statistiker", "projektmanager", "chefin", "master"],
  tueren: [{
    weg: "N'importe quel écran > le bouton ☰ (le groupe naît de l'étoile du fil, nav.favorit)",
    sicht: "*", wirt: "src/legacy/App.jsx", anker: ["menue-oeffnen"],
  }],
  anker: ["menue-favoriten"],
  ankerGabarit: [
    { praefix: "menue-favorit-", beispiel: "menue-favorit-0", was: "un favori du groupe, dans l'ordre choisi" },
    { praefix: "menue-favorit-hoch-", beispiel: "menue-favorit-hoch-1", was: "monter un favori d'un rang (absent sur le premier)" },
  ],
  rezepte: [
    {
      id: "fav-r1",
      titel: "L'étoile retient l'endroit, chose comprise, au-dessus des quinze groupes",
      gesten: ["Ouvrir PLANUNG > Wochenplan puis un Kasten, toucher nav.favorit, ouvrir le menu."],
      lesen: ["menue-favoriten est le premier groupe du menu, au-dessus de SMART ; menue-favorit-0 lit « Wochenplan · KW <n> · <Baustelle> » ; l'entrée Wochenplan reste dans PLANUNG, avec son nom."],
    },
    {
      id: "fav-r2",
      titel: "Un favori rouvre l'endroit, et un huitième ne s'ajoute pas",
      gesten: ["Depuis la Lage, toucher menue-favorit-0 ; puis retenir sept autres endroits par nav.favorit."],
      lesen: ["Le Kasten retenu se rouvre ; au huitième, un avis dit « Höchstens sieben Favoriten » et la liste ne change pas."],
    },
  ],
});

schirme.push({
  id: "nav-tasten",
  titel: "La feuille des raccourcis — ouverte par « ? »",
  geboren: "2026-10-07",
  klausel: "407, 417 (réponse 7A)",
  phase: "Navigation · N5 (raccourcis)",
  datei: "src/modules/navigation/Tastenblatt.jsx",
  profile: ["einsatzleiter", "teamleiter", "lnb", "verwaltung", "lohn",
    "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft",
    "statistiker", "projektmanager", "chefin", "master"],
  tueren: [{
    weg: "N'importe quel écran > la touche « ? » hors d'un champ de saisie",
    sicht: "*", wirt: "src/legacy/App.jsx", anker: ["schale-schirm-titel"],
  }],
  anker: ["nav.tasten", "nav.tasten-schliessen"],
  rezepte: [
    {
      id: "tasten-r1",
      titel: "« ? » ouvre la feuille, qui ne montre que les écrans du profil",
      gesten: ["Sur la Lage, le curseur hors d'un champ, taper « ? » ; lire nav.tasten, puis nav.tasten-schliessen."],
      lesen: ["La feuille liste Ctrl+K, Alt+←, Alt+→, « / », les « G puis lettre » des seuls écrans du profil, et « ? » ; Échap ou nav.tasten-schliessen la ferme."],
    },
    {
      id: "tasten-r2",
      titel: "« G puis W » ouvre le Wochenplan ; dans un champ, rien ne part",
      gesten: ["Taper « g » puis « w » hors d'un champ ; puis cliquer dans la loupe et taper « g » puis « w »."],
      lesen: ["Le premier geste ouvre le Wochenplan (schale-schirm-titel lit « Wochenplan ») ; le second écrit « gw » dans le champ et n'ouvre rien."],
    },
  ],
});

schirme.push({
  id: "sakra-mappe",
  titel: "Sakra-Mappe — l'accueil du jour du Mitarbeiter (section 5, écran 16)",
  geboren: "2026-09-30",
  klausel: "219 (section 5, écran 16), 228 (le rendu), 232",
  phase: "D · D5 (l'écran et ses ancres), P5 (la porte)",
  datei: "src/components/SakraMappe.jsx",
  profile: ["mitarbeiter"],
  tueren: [{
    weg: "Vue Mitarbeiter > onglet « Heute »",
    sicht: "ma", wirt: "src/legacy/App.jsx", anker: ["ma-tabbar"],
  }],
  anker: [
    "sakra-mappe", "sakra-mappe-kopf", "sakra-mappe-datum", "sakra-mappe-frei",
    "sakra-mappe-schicht", "sakra-mappe-schicht-kopf", "sakra-mappe-zeit",
    "sakra-mappe-fakten", "sakra-mappe-treffpunkt", "sakra-mappe-funktion",
    "sakra-mappe-kunde", "sakra-mappe-anr", "sakra-mappe-kontakt",
    "sakra-mappe-kontakte-leer", "sakra-mappe-hinweis", "sakra-mappe-hinweise-leer",
    "sakra-mappe-eigentum-feld", "sakra-mappe-einweisung-stand",
    "sakra-mappe-einweisung-leer", "sakra-mappe-checkliste-punkt",
    // 07.10.2026 — la Checkliste lue dans son document : vide, complète, ouverte.
    "sakra-mappe-checkliste-leer", "sakra-mappe-checkliste-vollstaendig", "sakra-mappe-checkliste-oeffnen",
    "sakra-mappe-nachweis-stand", "sakra-mappe-nachweis-oeffnen",
    // 30.09.2026 · M1 (Wortlaut 260, 263 ④⑤) — LA SECTION « DOKUMENTE ».
    // La SA, la Sakra ouvre depuis sa Mappe le document qui la concerne et
    // signe sa zone. Les cinq prises sont écrites en clair dans l'écran.
    "sakra-mappe-dokumente", "sakra-mappe-dokument",
    "sakra-mappe-dokument-oeffnen", "sakra-mappe-dokumente-leer",
    "sakra-mappe-dokumente-stumm",
    // 02.10.2026 — CE QUI ATTEND SA SIGNATURE, QUEL QUE SOIT LE JOUR. La
    // section du jour ne montrait que la Schicht d'aujourd'hui : sans Schicht,
    // ou pour un LN signé après ses Schichten, rien. Celle-ci liste tous les
    // documents dont la personne est destinataire, dans les deux branches de
    // la Mappe, et ouvre le même écran de document.
    "sakra-mappe-zur-unterschrift", "sakra-mappe-zu-anzahl",
    "sakra-mappe-zu-dokument", "sakra-mappe-zu-oeffnen",
    // 07.10.2026 — ce que la ligne attend : sa zone attend des indications
    // (nommées), ou le document vient pour information seulement.
    "sakra-mappe-zu-wartet", "sakra-mappe-zu-kenntnis",
    "sakra-mappe-material-erwartet", "sakra-mappe-material-beimir",
    "sakra-mappe-material-oeffnen", "sakra-mappe-chat-oeffnen",
    "sakra-mappe-stumm-zeile",
  ],
  ankerGabarit: [],
  rezepte: [
    {
      id: "sm-r1",
      titel: "Un jour AVEC vacation nomme tout, et un champ vide dit « nicht angegeben »",
      gesten: ["Ouvrir ma-tabbar > « Heute » en profil Mitarbeiter, un jour où une vacation est planifiée, dont le point de rendez-vous n'est pas renseigné."],
      lesen: ["sakra-mappe-schicht-kopf nomme le chantier, sakra-mappe-zeit l'heure, sakra-mappe-funktion la fonction, sakra-mappe-kunde le client et sakra-mappe-anr le n° A ; sakra-mappe-treffpunkt porte « nicht angegeben », jamais un tiret."],
    },
    {
      id: "sm-r2",
      titel: "Ce qui n'a pas été mesuré est NOMMÉ, et ne se lit jamais « rien »",
      gesten: ["Sur la même carte, lire la section Checkliste et le pied de la carte."],
      lesen: ["sakra-mappe-checkliste-punkt n'affirme aucune liste vide ; chaque section muette porte sa puce dans sakra-mappe-stumm-zeile, avec son data-abschnitt."],
    },
    {
      id: "sm-r3",
      titel: "Un jour SANS vacation et un plan NON LU ne disent pas la même phrase",
      gesten: ["Ouvrir « Heute » un jour sans vacation, puis avec un plan que l'écran n'a pas lu."],
      lesen: ["Dans le premier cas sakra-mappe-frei dit « Für heute steht keine Schicht in deinem Plan. » ; dans le second la phrase est tout autre et dit que le plan n'a pas été lu."],
    },
    {
      id: "sm-r4",
      titel: "Les documents de la Schicht s'ouvrent, et le bouton dit s'il reste une zone à signer",
      gesten: ["Ouvrir « Heute » en profil Mitarbeiter sur une Schicht où la personne est planifiée en 150 SA et où un Leistungsnachweis InfraGO est déposé ; lire sakra-mappe-dokumente, puis la même journée avec un compte qui n'est ni SA ni Sakra, puis avec le magasin des documents NON LU."],
      lesen: ["sakra-mappe-dokument porte le mot du modèle, « Version n », l'état et « x/y unterschrieben » ; pour la SA, sakra-mappe-dokument-oeffnen dit « Öffnen und unterschreiben », pour l'autre compte « Öffnen » ; magasin non lu, sakra-mappe-dokumente-stumm écrit « nicht gemessen » et JAMAIS sakra-mappe-dokumente-leer."],
    },
  ],
});

schirme.push({
  id: "bericht-leser",
  titel: "Bericht-Leser — le rapport en pleine page, ses pièces et ses tâches",
  geboren: "2026-09-29",
  klausel: "219 (section 5, les rapports), 228 (le rendu), 232",
  phase: "D · D3 (le lecteur unique), D5 (l'intégration), P5 (la porte)",
  datei: "src/modules/koordination/components/BerichtLeser.jsx",
  profile: ["teamleiter", "chefin", "master"],
  tueren: [{
    weg: "GESCHÄFTSFÜHRUNG > Berichte (ou Zahlen-Cockpit) > un rapport de la liste",
    sicht: "berichte", wirt: "src/modules/koordination/components/GfCockpit.jsx",
    anker: ["gf-bericht-leser"],
  }],
  anker: [
    "bericht-leser", "bericht-leser-kopf", "bericht-leser-status",
    "bericht-leser-fakten", "bericht-leser-schicht", "bericht-leser-baustelle",
    "bericht-leser-kennzahlen", "bericht-leser-text", "bericht-leser-leer",
    "bericht-leser-anlagen", "bericht-leser-anlage", "bericht-leser-anlage-neu",
    "bericht-leser-anlage-waehlen", "bericht-leser-anlage-senden",
    "bericht-leser-anlage-verwerfen", "bericht-leser-anlage-entfernen",
    "bericht-leser-anlage-entwurf", "bericht-leser-anlage-nachgereicht",
    "bericht-leser-aufgabe", "bericht-leser-aufgabe-neu", "bericht-leser-aufgabe-wahl",
    "bericht-leser-aufgabe-zeile", "bericht-leser-aufgabe-verweis",
    "bericht-leser-aufgabe-unbekannt", "bericht-leser-befehle",
    "bericht-leser-gelesen", "bericht-leser-accuse", "bericht-leser-bearbeitet",
    "bericht-leser-fehler", "bericht-leser-schliessen", "bericht-leser-breite",
  ],
  ankerGabarit: [
    { praefix: "bericht-leser-status-", beispiel: "bericht-leser-status-gelesen", was: "le geste d'un état, un par état atteignable depuis celui du rapport" },
  ],
  rezepte: [
    {
      id: "bl-r1",
      titel: "Le lecteur prend la page, et « Zurück » ne perd aucun filtre",
      gesten: ["Depuis gf-bericht-leser, ouvrir un rapport, puis viser bericht-leser-schliessen."],
      lesen: ["bericht-leser occupe la page ; au retour la liste porte les mêmes filtres et la même position qu'avant."],
    },
    {
      id: "bl-r2",
      titel: "Une pièce se joint, se relit et se retire — et l'état le dit",
      gesten: ["Dans bericht-leser-anlagen, viser bericht-leser-anlage-neu, choisir un fichier par bericht-leser-anlage-waehlen, envoyer par bericht-leser-anlage-senden, puis retirer par bericht-leser-anlage-entfernen."],
      lesen: ["Avant l'envoi la pièce porte bericht-leser-anlage-entwurf ; après, elle porte bericht-leser-anlage-nachgereicht avec sa date ; un refus s'écrit dans bericht-leser-fehler, jamais en silence."],
    },
    {
      id: "bl-r3",
      titel: "Une tâche née du rapport garde son lien, et un lien mort le DIT",
      gesten: ["Viser bericht-leser-aufgabe-neu, puis ouvrir bericht-leser-aufgabe-verweis d'une tâche dont la référence n'existe plus."],
      lesen: ["La tâche paraît en bericht-leser-aufgabe-zeile avec son titre ; une référence perdue rend bericht-leser-aufgabe-unbekannt avec son motif, jamais une ligne vide."],
    },
    {
      id: "bl-r4",
      titel: "« Gelesen » est un accusé, pas un état inventé",
      gesten: ["Viser bericht-leser-gelesen sur un rapport jamais lu."],
      lesen: ["bericht-leser-accuse nomme QUI a accusé réception et QUAND ; bericht-leser-status suit, et rien ne passe à « bearbeitet » sans que quelqu'un l'ait posé."],
    },
  ],
});

schirme.push({
  id: "wirtschaft",
  titel: "Wirtschaft — trois niveaux d'Erlös, la complétude avant le mot déficit, la descente par identifiants, le simulateur (update 9)",
  geboren: "2026-09-30",
  klausel: "219 (update 9, Defizitanalyse/Wirtschaft), 228 (le rendu), 232",
  phase: "E · E1 (l'écran et ses portes), intégrateur (la porte du menu, le mot « Wirtschaft »)",
  datei: "src/modules/statistik/components/Wirtschaft.jsx",
  profile: ["statistiker", "chefin", "master"],
  tueren: [{
    weg: "STATISTIK > « Wirtschaft » (la vue defizit, l'ancien onglet Defizit-Analyse reste en dessous)",
    sicht: "defizit", wirt: "src/modules/statistik/components/StatistikBereich.jsx",
    anker: ["statistik.wirtschaft"],
  }],
  anker: ["wirtschaft.aktionen", "wirtschaft.baustelle-wahl", "wirtschaft.befund", "wirtschaft.befund.abschliessen", "wirtschaft.befund.anlegen", "wirtschaft.befund.aufgabe", "wirtschaft.befund.aufgabe-id", "wirtschaft.befund.besitzer", "wirtschaft.befund.form", "wirtschaft.befund.frist", "wirtschaft.befund.nachher", "wirtschaft.befund.nachweis", "wirtschaft.befund.titel", "wirtschaft.befund.ursache", "wirtschaft.befund.wirkung", "wirtschaft.befunde", "wirtschaft.befunde.leer", "wirtschaft.befunde.liste", "wirtschaft.beitraege", "wirtschaft.beitraege.doppelt", "wirtschaft.beitraege.ungedeckt", "wirtschaft.beitrag", "wirtschaft.beitrag.vorschlagen", "wirtschaft.budget", "wirtschaft.budget.ergebnis", "wirtschaft.budget.kein", "wirtschaft.erloes", "wirtschaft.kopf", "wirtschaft.kosten", "wirtschaft.leer", "wirtschaft.luecke", "wirtschaft.luecken", "wirtschaft.reihen", "wirtschaft.reihen.achse", "wirtschaft.reihen.achse-wahl", "wirtschaft.reihen.ohne-datum", "wirtschaft.reihen.punkt", "wirtschaft.reihen.tabelle", "wirtschaft.schirm", "wirtschaft.simulator", "wirtschaft.simulator.abgelehnt", "wirtschaft.simulator.ergebnis", "wirtschaft.simulator.fahrten", "wirtschaft.simulator.hinweis", "wirtschaft.simulator.hotel", "wirtschaft.simulator.kosten-fahrt", "wirtschaft.simulator.naechte", "wirtschaft.simulator.preis-nacht", "wirtschaft.simulator.re-betrag", "wirtschaft.simulator.rechnen", "wirtschaft.simulator.rechnung", "wirtschaft.simulator.satz", "wirtschaft.simulator.satz-alt", "wirtschaft.simulator.satz-neu", "wirtschaft.simulator.schritt", "wirtschaft.simulator.stunden", "wirtschaft.ungelesen", "wirtschaft.urteil", "wirtschaft.vergleich", "wirtschaft.vergleich.ergebnis", "wirtschaft.vergleich.kein", "wirtschaft.vergleich.nenner", "wirtschaft.vergleich.nenner-wahl", "wirtschaft.vollstaendigkeit"],
  ankerGabarit: [],
  rezepte: [
    {
      id: "wi-r1",
      titel: "La complétude se lit AVANT le verdict, et une base trouée ne dit jamais « bestätigt »",
      gesten: ["Ouvrir STATISTIK > Wirtschaft en profil statistiker sur la démo ; choisir dans wirtschaft.baustelle-wahl une Baustelle dont une facture manque."],
      lesen: ["wirtschaft.vollstaendigkeit est rendu plus haut que wirtschaft.urteil ; wirtschaft.urteil porte data-urteil=\"defizit_vermutet\", jamais « defizit_bestaetigt » ; chaque wirtschaft.luecke porte sa nature (data-luecke-art) ; wirtschaft.erloes montre facturé, encaissé et réalisé non facturé séparément."],
    },
    {
      id: "wi-r2",
      titel: "« Befund anlegen » refuse en le disant tant qu'une des cinq obligations manque",
      gesten: ["Sur la même Baustelle, ouvrir wirtschaft.befund.form sans remplir titre, cause, effet, propriétaire ou délai ; puis poser une cause « bestätigt » sur un écart à la médiane."],
      lesen: ["wirtschaft.befund.anlegen est désactivé ET porte son motif dans title ; une cause « bestätigt » posée sur une comparaison revient à « vermutet » (une corrélation n'est pas une cause) ; un Befund posé sonne chez son seul propriétaire et crée une seule tâche."],
    },
    {
      id: "wi-r3",
      titel: "Le simulateur calcule au bouton et n'écrit rien",
      gesten: ["Renseigner wirtschaft.simulator.naechte, preis-nacht, fahrten et kosten-fahrt, puis wirtschaft.simulator.rechnen ; recommencer avec une entrée vide."],
      lesen: ["wirtschaft.simulator.ergebnis dit la formule et le résultat ; aucun acte au Verlauf, aucune écriture au magasin ; avec une entrée manquante, wirtschaft.simulator.abgelehnt nomme ce qui manque au lieu de calculer avec un zéro."],
    },
  ],
});

schirme.push({
  id: "unterkunft-entscheidung",
  titel: "Unterkunft-Entscheidung — le logement se décide avec sa formule, sa source, son économie et son urgence, et rien ne se réserve tout seul (update 13)",
  geboren: "2026-09-30",
  klausel: "219 (update 13), 224 (les paramètres du logement), 228 (le rendu), 232",
  phase: "F · F2 (l'écran, ses portes, la recette), intégrateur (l'ancre de la porte)",
  datei: "src/modules/unterkunft/components/UnterkunftEntscheidung.jsx",
  profile: ["unterkunft", "einsatzleiter", "teamleiter", "fahrgemeinschaft", "verwaltung", "chefin", "master"],
  tueren: [{
    weg: "UNTERKUNFT > premier onglet « Entscheidung » (l'écran d'arrivée reste l'Übersicht tant que le propriétaire n'a pas tranché)",
    sicht: "unterkunft", wirt: "src/modules/unterkunft/components/UnterkunftBereich.jsx",
    anker: ["unterkunft.seg-entscheidung"],
  }],
  anker: [...UNTERKUNFT_ENTSCHEIDUNG_ANKER],
  ankerGabarit: [
    { praefix: "unterkunft-entscheidung.fall.wahl.", beispiel: "unterkunft-entscheidung.fall.wahl.haus", was: "le choix d'une offre par sa clé (haus, lokal, fix)" },
    { praefix: "unterkunft-entscheidung.parameter.", beispiel: "unterkunft-entscheidung.parameter.kmSatzEuro", was: "un des paramètres de la clause 224 ou du Tankgeld, par son champ" },
    { praefix: "unterkunft-entscheidung.filter.", beispiel: "unterkunft-entscheidung.filter.unterkunft-pruefen", was: "un filtre d'orientation du concept du 30.09" },
    { praefix: "unterkunft-entscheidung.fall.suche.", beispiel: "unterkunft-entscheidung.fall.suche.booking", was: "une porte de recherche externe (booking, airbnb)" },
    { praefix: "unterkunft-entscheidung.fall.rueckblick.", beispiel: "unterkunft-entscheidung.fall.rueckblick.wieder", was: "le retour de fin de séjour (wieder, nicht-wieder)" },
  ],
  rezepte: [
    {
      id: "ue-r1",
      titel: "Un cas de logement montre sa formule, sa source, son économie et son urgence, et dit ce qu'il n'a pas mesuré",
      gesten: ["Ouvrir UNTERKUNFT > « Entscheidung » sur la démo ; ouvrir un cas de unterkunft-entscheidung.liste."],
      lesen: ["unterkunft-entscheidung.fall.naechte, fall.fahrt (la formule en euros au format de la maison), fall.ersparnis, fall.dringlichkeit et fall.entfernung sont rendus ; « berechnet » se paie d'un clic sur fall.messen ; la durée en minutes dit « unbekannt » ; unterkunft-entscheidung.parameter marque les valeurs non confirmées par JOSAN, et aucun plafond par nuit n'est inventé."],
    },
    {
      id: "ue-r2",
      titel: "Rien ne se réserve tout seul : la décision se tient avec sa raison, se reprend avec un motif, et une offre externe ne fabrique pas de maison",
      gesten: ["Choisir une offre (unterkunft-entscheidung.fall.wahl.<clé>), poser fall.grund, tenir la décision par fall.festhalten ; puis fall.zuruecknehmen ; enfin choisir une offre externe."],
      lesen: ["fall.festgehalten nomme le choix, la raison et l'acteur ; aucune réservation externe n'est déclenchée ; la reprise sans motif est refusée et le dit ; fall.zuordnen n'apparaît que pour une maison de JOSAN, jamais pour une offre externe."],
    },
  ],
});

// ------------------------------------------------------------
//  01.10.2026 · CLAUSE 311 — LES DEUX ÉCRANS QUE RIEN NE POUVAIT VISER.
//
//  Relevé avant le redessin : UnterkunftUebersicht portait ZÉRO ancre et
//  UnterkunftHaeuser zéro. Une recette ne pouvait donc les viser que par des
//  CLASSES, et c'est ce qui a fait échouer un tour de campagne sur
//  `.uk-karte` et `.uk-empty`. Les ancres sont posées (ce que l'étalon
//  permet : il interdit de les déplacer et de les renommer) et déclarées dans
//  `src/modules/unterkunft/anker.js`.
// ------------------------------------------------------------
schirme.push({
  id: "unterkunft-uebersicht",
  titel: "Unterkunft-Übersicht — les quatre chiffres qui commandent, ce qui coûte pour rien, et les occupations à relancer",
  geboren: "2026-08-07 (l'écran) · 2026-10-01 (ses prises)",
  klausel: "311 (le redessin et ses prises), 232 (ancres et recettes), le concept Unterkunft du 07.08 (§4.4, §8, §13)",
  phase: "clause 311 · fenêtre 2 (les ancres avant le redessin)",
  datei: "src/modules/unterkunft/components/UnterkunftUebersicht.jsx",
  profile: ["unterkunft", "einsatzleiter", "teamleiter", "verwaltung", "chefin", "master"],
  tueren: [{
    weg: "UNTERKUNFT > onglet « Übersicht »",
    sicht: "unterkunft", wirt: "src/modules/unterkunft/components/UnterkunftBereich.jsx",
    anker: ["unterkunft.seg-uebersicht"],
  }],
  anker: [...UNTERKUNFT_UEBERSICHT_ANKER],
  rezepte: [
    {
      id: "uu-r1",
      titel: "Les quatre chiffres-clés se lisent, et aucun ne cache ce qu'il additionne",
      gesten: ["Ouvrir UNTERKUNFT > « Übersicht » sur la démo et lire unterkunft.uebersicht.kennzahlen."],
      lesen: ["unterkunft.uebersicht.kennzahl.kapazitaet dit occupées sur totales, et les places RÉSERVÉES se disent à côté au lieu de disparaître entre deux nombres (n°97, n°106) ; kennzahl.miete et kennzahl.leerstand portent la forme allemande des montants ; kennzahl.fristen compte les deux moitiés du fait (n°256)."],
    },
    {
      id: "uu-r2",
      titel: "Un parc vide le DIT, et les trois panneaux n'apparaissent que s'ils ont un objet",
      gesten: ["Ouvrir l'écran sur un monde sans aucun logement, puis sur la démo."],
      lesen: ["sans logement, unterkunft.uebersicht.leer porte sa phrase et son icône, et aucun panneau ne s'ouvre ; avec la démo, unterkunft.uebersicht.optimierung, .verluste et .nachfassen portent chacun le compte de TOUTES leurs sources (n°103) ."],
    },
    {
      id: "uu-r3",
      titel: "Une ligne d'alerte est une PORTE, et une ligne qui ne mène nulle part n'en a pas l'air",
      gesten: ["Cliquer une unterkunft.uebersicht.alarm (ou Entrée / Espace dessus, elle porte role=button et tabIndex)."],
      lesen: ["l'onglet passe à « Unterkünfte » sur la maison nommée, et unterkunft.haeuser.fokus dit « Aus der Übersicht geöffnet » avec son nom et sa porte de sortie « alle Unterkünfte zeigen » ; une maison supprimée entre-temps ne vide pas l'écran, la liste entière revient (C-10) ; une ligne SANS identifiant de maison garde la classe .drow seule, sans role=button — un bouton qui ne fait rien est pire que pas de bouton."],
    },
    {
      id: "uu-r4",
      titel: "« Noch aktuell » est une QUESTION, pas une résiliation, et un lit libre ne demande rien",
      gesten: ["Dans unterkunft.uebersicht.nachfassen, presser unterkunft.uebersicht.nachfassen.geste sur une ligne « fällig »."],
      lesen: ["le toast dit « ✓ Belegung nachgefasst — weiterhin aktuell » ; le bouton reste inactif pendant l'écriture (une seule relance à la fois) ; l'occupation n'est ni déplacée ni clôturée, et la ligne repart de la relance suivante (toutes les NACHFASS_STUNDEN) ; les lignes « stumm » portent « frei, keine Nachfrage » et AUCUN bouton — un lit libre ne se fait pas demander s'il est encore occupé."],
    },
  ],
});

schirme.push({
  id: "unterkunft-haeuser",
  titel: "Unterkünfte — la carte de chaque logement, son contrat, son occupation et son loyer, et la porte de création",
  geboren: "2026-08-07 (l'écran) · 2026-10-01 (ses prises)",
  klausel: "311 (le redessin et ses prises), 232 (ancres et recettes), le concept Unterkunft du 07.08 (§5A, §13)",
  phase: "clause 311 · fenêtre 2 (les ancres avant le redessin)",
  datei: "src/modules/unterkunft/components/UnterkunftHaeuser.jsx",
  profile: ["unterkunft", "verwaltung", "chefin", "master"],
  tueren: [{
    weg: "UNTERKUNFT > onglet « Unterkünfte »",
    sicht: "unterkunft", wirt: "src/modules/unterkunft/components/UnterkunftBereich.jsx",
    anker: ["unterkunft.seg-haeuser"],
  }],
  anker: [...UNTERKUNFT_HAEUSER_ANKER],
  rezepte: [
    {
      id: "uh-r1",
      titel: "Une carte dit le prix de SON contrat et la période du MÊME contrat",
      gesten: ["Ouvrir UNTERKUNFT > « Unterkünfte » et lire une unterkunft.haeuser.karte."],
      lesen: ["le loyer et la période viennent du même engagement (n°253) ; la pastille d'occupation écrit le nombre qui fait sa couleur, places réservées comprises (n°99) ; un logement sans contrat ne montre pas un loyer de la fiche."],
    },
    {
      id: "uh-r2",
      titel: "Créer un logement est une écriture, et l'état vide a une forme",
      gesten: ["Ouvrir l'écran sans droit d'écriture, puis avec ; ouvrir un monde sans logement."],
      lesen: ["sans droit, unterkunft.haeuser.neu n'existe pas ; avec, unterkunft.haeuser.neu.anlegen porte son nom et refuse une fiche incomplète en le disant (le toast porte le motif du refus, jamais un échec muet) ; au succès, « Unterkunft angelegt ✓ » et la fiche se vide ; sans logement, unterkunft.haeuser.leer porte sa phrase au lieu d'une page blanche."],
    },
    {
      id: "uh-r3",
      titel: "Ce qu'on peut saisir, on peut le corriger — et seuls les champs CHANGÉS partent",
      gesten: ["Presser unterkunft.haeuser.karte.aendern, modifier un seul champ, puis unterkunft.haeuser.aendern.speichern ; recommencer sans rien changer."],
      lesen: ["le toast dit « Unterkunft geändert ✓ » suivi du NOMBRE de champs partis, et il vaut 1 quand un seul a bougé (le patch ne porte que les différences, nombres comparés comme nombres et textes élagués) ; sans aucune différence, « Nichts geändert » et aucune écriture au Verlauf ; le second appui sur karte.aendern referme le formulaire (n°176)."],
    },
    {
      id: "uh-r4",
      titel: "Loger quelqu'un : le nom s'écrit librement, le double lit AVERTIT et ne refuse pas",
      gesten: ["Presser unterkunft.haeuser.karte.einquartieren, écrire un nom de Mitarbeiter connu AVEC un espace en trop, choisir un lit déjà occupé sur la même période, puis unterkunft.haeuser.belegen.speichern."],
      lesen: ["l'espace en trop ne fait pas tomber l'homme dans la branche « sans compte » : son identifiant est gardé (gleicherName, n°319), donc sa cloche de logement lui parvient ; un lit déjà pris rend un toast « warn » qui NOMME le lit et les conflits, et l'occupation est tout de même écrite — elle n'est pas refusée (le conflit se dit, il ne bloque pas) ; un conflit de MAISON passe devant celui du lit ; sans conflit, « Belegt ✓ » suivi, s'il existe, du coût que l'acte entraîne."],
    },
    {
      id: "uh-r5",
      titel: "Un paiement propose le RESTE du mois, jamais le loyer entier, et zéro est un message",
      gesten: ["Sur un mois déjà réglé en partie, presser unterkunft.haeuser.karte.zahlung, lire le montant proposé, changer de mois, puis unterkunft.haeuser.zahlung.speichern."],
      lesen: ["le montant proposé est le RESTE du mois (restMieteFuerMonat, la même autorité que zahlungsStand) et jamais u.kostenMonat — un mois réglé à 900,00 € sur 1 600,00 € propose 700,00 €, pas 1 600,00 € (S54) ; un mois soldé propose 0, et ce zéro est le seul message vrai ; changer de mois change le montant ; au succès « Zahlung erfasst ✓ », et l'échéance existante est RENSEIGNÉE plutôt que doublée."],
    },
    {
      id: "uh-r6",
      titel: "La distance se calcule, et un calcul qui échoue dit pourquoi",
      gesten: ["Presser unterkunft.haeuser.karte.km sur une maison dont l'adresse et la Baustelle sont renseignées, puis sur une maison sans adresse."],
      lesen: ["au succès, le toast dit « Entfernung berechnet: » suivi des km, et la fiche porte la valeur ; à l'échec, le toast porte le MOTIF en « err » et la valeur précédente reste — jamais un zéro à la place d'un inconnu."],
    },
    {
      id: "uh-r7",
      titel: "Le statut se DÉCIDE, et « Voll » se reconnaît tout seul",
      gesten: ["Changer unterkunft.haeuser.karte.status pour « Nicht verfügbar », puis remplir la maison jusqu'à sa capacité sans toucher au statut."],
      lesen: ["le choix écrit et le toast dit « Status gesetzt ✓ » ; le champ porte son étiquette « Status » visible (et pas seulement un title, invisible au doigt) ; une maison pleine se lit « Voll » sans que personne l'ait décidé, et la pastille de la carte écrit le nombre qui fait sa couleur, places réservées comprises (n°99)."],
    },
    {
      id: "uh-r8",
      titel: "Supprimer nomme la maison, exige le mot, et ne ment pas sur ce qui part",
      gesten: ["Presser unterkunft.haeuser.karte.loeschen et lire la question avant de répondre."],
      lesen: ["la question NOMME la maison, se marque dangereuse et exige le mot (n°124) ; son texte dit ce qui part vraiment : les contrats NE partent pas avec elle (n°125 c), et l'écran Verträge le dit de son côté ; annuler ne touche à rien."],
    },
  ],
});

schirme.push({
  id: "lnw-bearbeiten",
  titel: "Leistungsnachweis bearbeiten — le Leistungsnachweis-Manager corrige à la main, avant l'envoi (Wortlaut 263 ②)",
  geboren: "2026-09-30",
  klausel: "263 ② (toutes les informations se modifient à la main), 238 ② (les colonnes du bureau restent vides), 230 (la ligne vide après chaque jour), 260 (un contenu attesté passe par une version), 232 (ancres et recette)",
  phase: "L · L2 (l'écran, la porte, la règle pure), C5 (l'hôte qui le monte)",
  datei: "src/modules/ln/components/LnwBearbeiten.jsx",
  profile: ["lnb", "verwaltung", "chefin", "master"],
  tueren: [{
    weg: "Akte > un Leistungsnachweis, ou DATEN > Datencenter > un Leistungsnachweis > « Bearbeiten »",
    sicht: "datencenter", wirt: "src/modules/dateien/components/DokumentAnsicht.jsx",
    anker: ["dokument.bearbeiten"],
  }],
  anker: [
    "lnw-bearbeiten", "lnw-bearbeiten.gesperrt", "lnw-bearbeiten.refus",
    "lnw-bearbeiten.feld", "lnw-bearbeiten.feld-zuruecksetzen",
    "lnw-bearbeiten.tabelle-oeffnen", "lnw-bearbeiten.zeile",
    "lnw-bearbeiten.zelle", "lnw-bearbeiten.zelle-zuruecksetzen",
    "lnw-bearbeiten.speichern", "lnw-bearbeiten.verwerfen",
    "lnw-bearbeiten.schliessen",
  ],
  ankerGabarit: [],
  rezepte: [
    {
      id: "lnwb-r1",
      titel: "Toutes les informations se corrigent, et chaque correction porte son origine",
      gesten: [
        "Ouvrir un Leistungsnachweis vorbereitet (InfraGO) par dokument.bearbeiten ; changer une valeur dans lnw-bearbeiten.feld (tête) et deux dans lnw-bearbeiten.zelle (heure et remarque d'une ligne), puis lnw-bearbeiten.speichern.",
      ],
      lesen: [
        "Le compteur de lnw-bearbeiten passe à trois modifications en attente puis à zéro ; chaque case corrigée porte la pastille « von Hand » ; l'aperçu dokument.vorschau montre les nouvelles valeurs, et le Verlauf porte « Leistungsnachweis von Hand korrigiert » avec le nombre de champs et de cellules.",
      ],
    },
    {
      id: "lnwb-r2",
      titel: "Ce qui ne se corrige pas porte son motif, et un enregistrement vide ne s'écrit pas",
      gesten: [
        "Sur la même feuille, chercher une colonne du bureau du donneur d'ordre (SVS, NK) dans lnw-bearbeiten.zelle, puis une lnw-bearbeiten.zeile marquée « Leerzeile des Vordrucks » ; enfin rouvrir l'écran et presser lnw-bearbeiten.speichern sans rien changer.",
      ],
      lesen: [
        "La colonne du bureau n'offre AUCUN champ : elle porte à la place « Diese Spalte füllt das Büro des Auftraggebers aus … » ; la ligne vide dit qu'elle appartient au formulaire et reste vide ; lnw-bearbeiten.speichern est grisé ET son title dit « Noch nichts geändert — es gibt nichts zu speichern. » (S38).",
      ],
    },
    {
      id: "lnwb-r3",
      titel: "Une signature gèle le contenu : la correction passe par une version neuve",
      gesten: [
        "Faire signer une zone du même Leistungsnachweis (dokument.unterschrift-speichern), puis rouvrir dokument.bearbeiten.",
      ],
      lesen: [
        "lnw-bearbeiten.gesperrt paraît à la place des champs et dit « Eine unterschriebene Fassung wird nicht überschrieben — eine Änderung entsteht als neue, verkettete Version. » ; aucune lnw-bearbeiten.zelle n'est offerte, et dokument.bearbeiten porte le même motif dans son title.",
      ],
    },
  ],
});

// ============================================================
//  30.09.2026 · WORTLAUT 266 (mission L3) — LE LEISTUNGSNACHWEIS-POSTFACH.
//
//  Il entre au registre comme écran à part entière, avec sa porte (l'onglet
//  « Postfach » de LN-Management, ancré sur le bouton et non sur son libellé)
//  et sa SECONDE porte : la section « Leistungsnachweise » du Baustellen-
//  Postfach, qui monte le MÊME composant restreint au chantier.
//
//  SES ANCRES VIENNENT DE SA SOURCE, pas de la mémoire : `LnPostfach.jsx` les
//  porte en clair, et le banc de rendu (`wortlaut-266-postfach-rendu`) les
//  relit une par une. Celles qui ne paraissent qu'après un geste (le
//  formulaire de Zuordnung, le dépôt d'un scan, l'aperçu PDF, les quatre axes
//  de tri, la vue Deckung) y sont aussi : elles existent en clair dans le
//  fichier de leur écran, ce qui est justement ce que la seconde source du
//  registre demande.
//
//  ET IL N'ENTRE QUE SI SES DEUX PORTES EXISTENT VRAIMENT. Celles-ci ne sont
//  pas dans `App.jsx` : elles sont dans deux écrans de modules, donc dans le
//  périmètre de cette mission. Ce n'est pas une raison pour les AFFIRMER. Un
//  registre qui déclare une porte que personne n'a mesurée est exactement le
//  défaut qu'il existe pour attraper, et l'ordre des choses ne change pas
//  parce que l'auteur de la porte et l'auteur du registre sont la même main.
//  Le script lit donc les deux hôtes : chacun doit monter `<LnPostfach` ET
//  poser l'ancre de SA porte. Sinon l'écran reste dehors et le script LE DIT.
// ============================================================
const LNP_WIRTE = [
  { datei: "src/modules/ln/components/LnManagementView.jsx", anker: "ln-volet-postfach" },
  { datei: "src/modules/dateien/components/BaustellenPostfach.jsx", anker: "bau-postfach-ln" },
];
const lnPostfachFehlendeWirte = LNP_WIRTE.filter((w) => {
  let q = "";
  try { q = readFileSync(join(RACINE, w.datei), "utf8"); } catch { return true; }
  return !(q.includes("<LnPostfach") && q.includes(`data-anker="${w.anker}"`));
});
const lnPostfachGemountet = lnPostfachFehlendeWirte.length === 0;

const lnPostfachSchirm = {
  id: "ln-postfach",
  titel: "Leistungsnachweis-Postfach — un seul endroit, quatre tris, une seule Zuordnung",
  geboren: "2026-09-30",
  klausel: "266 (le Postfach), 263 (le LN digital), 228 (le rendu), 232 (ancres et recette)",
  phase: "L · L3 (la source unique, les portes, l'écran)",
  datei: "src/modules/ln/components/LnPostfach.jsx",
  profile: ["lnb", "einsatzleiter", "teamleiter", "verwaltung", "chefin", "master"],
  tueren: [
    {
      weg: "PLANUNG > Leistungsnachweise > onglet « Postfach »",
      sicht: "ln", wirt: "src/modules/ln/components/LnManagementView.jsx",
      anker: ["ln-volet-postfach"],
    },
    {
      weg: "DATEN > Baustellen-Postfach > un chantier > section « LEISTUNGSNACHWEIS-POSTFACH »",
      sicht: "dateien", wirt: "src/modules/dateien/components/BaustellenPostfach.jsx",
      anker: ["bau-postfach-ln"],
    },
  ],
  anker: [
    "ln-postfach", "ln-postfach.sichten", "ln-postfach.sicht-zutun",
    "ln-postfach.sicht-zeitraum", "ln-postfach.sicht-deckung",
    "ln-postfach.quellen", "ln-postfach.zahlen", "ln-postfach.filter",
    "ln-postfach.suche", "ln-postfach.filter-modell", "ln-postfach.filter-traeger",
    "ln-postfach.filter-kontrolle", "ln-postfach.filter-von", "ln-postfach.filter-bis",
    "ln-postfach.refus", "ln-postfach.neu", "ln-postfach.papier-anlegen",
    "ln-postfach.papier-form", "ln-postfach.papier-herkunft", "ln-postfach.papier-datei",
    "ln-postfach.zutun", "ln-postfach.zeile", "ln-postfach.waehlen",
    "ln-postfach.lage", "ln-postfach.oeffnen", "ln-postfach.zuordnen",
    "ln-postfach.freigeben", "ln-postfach.annehmen", "ln-postfach.korrektur",
    "ln-postfach.zuordnen-form", "ln-postfach.zu-baustelle", "ln-postfach.zu-von",
    "ln-postfach.zu-bis", "ln-postfach.zu-modell", "ln-postfach.zu-grund",
    "ln-postfach.zu-speichern", "ln-postfach.zu-abbrechen",
    "ln-postfach.achsen",
    "ln-postfach.zeitraum", "ln-postfach.gruppe", "ln-postfach.ohne-zeitraum",
    "ln-postfach.deckung", "ln-postfach.deckung-quote", "ln-postfach.erwartung",
    "ln-postfach.ueberschneidung", "ln-postfach.kw-schliessen",
    "ln-postfach.vorschau", "ln-postfach.vorschau-schliessen", "ln-postfach.vorschau-laden",
    // 01.10.2026 · L3b (concept §7 à §12, décision 30) : la tâche de la file
    // unique et sa priorité, la référence d'une pièce à cheval, les gestes du
    // radar, la demande de réexamen, les propositions motivées, les points à
    // vérifier, la demande préparée, l'archivage proposé, la passerelle.
    "ln-postfach.aufgabe", "ln-postfach.aufgabe-erwartung", "ln-postfach.prio", "ln-postfach.prio-form",
    "ln-postfach.prio-stufe", "ln-postfach.prio-grund", "ln-postfach.prio-speichern",
    "ln-postfach.archivieren", "ln-postfach.vorschlaege", "ln-postfach.vorschlag-uebernehmen",
    "ln-postfach.referenz", "ln-postfach.referenz-waehlen", "ln-postfach.fortsetzungen",
    "ln-postfach.uebergang", "ln-postfach.erw-grund", "ln-postfach.erw-bestaetigen",
    "ln-postfach.erw-zuruecknehmen", "ln-postfach.ausnahme-setzen", "ln-postfach.ausnahme-zuruecknehmen",
    "ln-postfach.entfallen", "ln-postfach.nachpruefung", "ln-postfach.kw-oeffnen",
    "ln-postfach.pruefen-hinweise", "ln-postfach.anfrage", "ln-postfach.anfrage-text",
    "ln-postfach.anfrage-kopieren",
  ],
  ankerGabarit: [
    // Les quatre axes du tri sont posés par une BOUCLE sur la liste des axes
    // (`ACHSEN`, modules/ln/postfach.js) : leur attribut se compose à
    // l'exécution, et une ancre littérale écrite ici viserait dans le vide.
    // Le gabarit dit la forme, et la recette lnp-r2 vise un exemplaire réel.
    { praefix: "ln-postfach.achse-", beispiel: "ln-postfach.achse-woche",
      was: "un axe du tri temporel, un par entrée de ACHSEN : tag, woche, monat, jahr" },
  ],
  rezepte: [
    {
      id: "lnp-r1",
      titel: "L'osmose : rangé d'un côté, rangé de l'autre, sans double saisie",
      gesten: [
        "Dans ln-postfach, prendre un Leistungsnachweis marqué « Nicht zugeordnet », presser ln-postfach.zuordnen, choisir ln-postfach.zu-baustelle, poser ln-postfach.zu-von et ln-postfach.zu-bis, puis ln-postfach.zu-speichern ; ouvrir ensuite DATEN > Baustellen-Postfach sur CE chantier.",
      ],
      lesen: [
        "La section « LEISTUNGSNACHWEIS-POSTFACH » du chantier montre le MÊME dossier, avec la même période et la même version, sans qu'on ait rien saisi là-bas ; le Verlauf porte « Leistungsnachweis zugeordnet » avec l'avant, l'après et l'écran d'origine.",
      ],
    },
    {
      id: "lnp-r2",
      titel: "Un LN de cinq jours se lit sous chacun de ses jours, et il compte UNE fois",
      gesten: [
        "Passer à ln-postfach.sicht-zeitraum, presser ln-postfach.achse-tag, puis ln-postfach.achse-woche sur un LN du 27.09 au 01.10.",
      ],
      lesen: [
        "En « Pro Tag », cinq groupes : le premier porte la ligne du dossier, les quatre suivants une RÉFÉRENCE (ln-postfach.referenz) qui montre la période entière ; en « Pro Woche », la KW 39 porte la ligne avec « bis 2026-KW40 » et la KW 40 une référence « In der Vorwoche begonnen » (décision 30) ; le compte de chaque groupe ne compte que ce qu'il porte, et le total dit 1, pas 5.",
      ],
    },
    {
      id: "lnp-r3",
      titel: "Un scan sans période se range sous sa réception, marqué, et il réclame son rangement",
      gesten: [
        "Presser ln-postfach.papier-anlegen, écrire une provenance dans ln-postfach.papier-herkunft, déposer un PDF par ln-postfach.papier-datei, puis regarder ln-postfach.zutun et ln-postfach.sicht-zeitraum.",
      ],
      lesen: [
        "La ligne porte « Nicht zugeordnet », « Empfangsdatum — Leistungszeitraum ungeklärt » et « Vorlage unbekannt » ; sa prochaine action est « Zuordnen … » ; en « Pro Tag » elle apparaît sous la date de RÉCEPTION avec sa marque, jamais sous une période inventée.",
      ],
    },
    {
      id: "lnp-r4",
      titel: "Réaffecter un LN accepté conserve son PDF et rouvre le réexamen",
      gesten: [
        "Sur un LN accepté, presser ln-postfach.zuordnen, choisir une AUTRE ln-postfach.zu-baustelle, écrire un motif dans ln-postfach.zu-grund, puis ln-postfach.zu-speichern ; ouvrir ensuite ln-postfach.waehlen pour l'aperçu.",
      ],
      lesen: [
        "La ligne garde la pastille « Angenommen » ET gagne « Annahme nach Umordnung erneut zu prüfen » ; ln-postfach.annehmen est grisé avec « Diese Fassung ist bereits angenommen … » (S38) ; ln-postfach.vorschau montre le MÊME PDF qu'avant, avec l'A-Nummer d'origine, et l'écart de chantier se lit sur la ligne.",
      ],
    },
    {
      id: "lnp-r5",
      titel: "Un inconnu ne s'écrit jamais zéro, et la clôture d'une semaine ne se fait pas toute seule",
      gesten: [
        "Ouvrir ln-postfach.sicht-deckung sans que les Schichten du radar aient été lues, puis poser une date dans ln-postfach.filter-von et regarder ln-postfach.kw-schliessen.",
      ],
      lesen: [
        "ln-postfach.deckung dit « nicht gemessen » et nomme la source muette ; ln-postfach.deckung-quote ne montre AUCUN pourcentage ; ln-postfach.kw-schliessen est grisé et son title dit pourquoi — et il rappelle que cette clôture n'est ni une autorisation de facturer ni un Monatsabschluss.",
      ],
    },
    // ---------------- 01.10.2026 · L3b ----------------
    {
      id: "lnp-r6",
      titel: "Décision 30 : une pièce à cheval vit dans le groupe de son début, et chaque groupe traversé porte une référence non comptée",
      gesten: [
        "Sur un LN du 28.09 au 02.11, passer à ln-postfach.sicht-zeitraum et presser ln-postfach.achse-monat ; presser ensuite ln-postfach.referenz-waehlen dans le groupe de novembre.",
      ],
      lesen: [
        "Septembre porte la ligne avec ses gestes et « bis 2026-11 » ; octobre porte une référence « Im Vormonat begonnen », novembre une référence « In einer früheren Periode begonnen » ; chaque groupe traversé dit « 1 Verweise aus einer früheren Periode — nicht mitgezählt » et « 0 Leistungsnachweise » ; la barre du haut dit 1 ; la référence n'a AUCUN bouton d'action, et son clic ouvre l'aperçu du même dossier.",
      ],
    },
    {
      id: "lnp-r7",
      titel: "Le radar : le plan ne fait aucune obligation ; le constat ou la confirmation motivée du manager en fait une",
      gesten: [
        "Ouvrir ln-postfach.sicht-deckung sur une semaine planifiée sans constat de Durchführung ; presser ln-postfach.erw-bestaetigen sans motif, puis écrire un motif dans ln-postfach.erw-grund et presser ln-postfach.erw-bestaetigen ; presser enfin ln-postfach.erw-zuruecknehmen avec un motif.",
      ],
      lesen: [
        "Avant : chaque Schicht dit « Zu bestätigen » et « noch offen » reste 0. Sans motif, le bouton est grisé et son title le dit. Après : la Schicht dit « Vom Manager bestätigt » avec le nom de la personne, « Leistungsnachweis fehlt », et « noch offen » vaut 1 ; une ligne apparaît dans ln-postfach.zutun (ln-postfach.aufgabe-erwartung, « Priorität hoch ») ; après le retrait, la Schicht redevient « Zu bestätigen » et le Verlauf porte la confirmation PUIS son retrait.",
      ],
    },
    {
      id: "lnp-r8",
      titel: "La file du Postfach est la file générale : même tâche, priorité motivée, aucune échéance inventée",
      gesten: [
        "Dans ln-postfach.zutun, sur une ligne qui porte ln-postfach.aufgabe, presser ln-postfach.prio, choisir « Priorität niedrig » dans ln-postfach.prio-stufe, écrire un motif dans ln-postfach.prio-grund et presser ln-postfach.prio-speichern ; ouvrir ensuite la file de décision de la Geschäftsführung.",
      ],
      lesen: [
        "La ligne dit « Vom Manager gesetzt » avec le motif et le nom ; « Keine Frist bekannt » reste écrit ; la file de la Geschäftsführung montre la MÊME tâche (même règle, même dossier) au lieu de « nicht gemessen » pour les règles du Postfach ; ln-postfach.archivieren reste grisé et son title nomme ce qui empêche (semaine non close, tâche ouverte).",
      ],
    },
    {
      id: "lnp-r9",
      titel: "La scène du §13, rejouée sur un monde inventé",
      gesten: [
        "Déposer un scan par ln-postfach.papier-anlegen le 30.09 ; le ranger par ln-postfach.zuordnen sur « Baustelle Muster A » du 27.09 au 01.10, modèle InfraGO ; ouvrir le Baustellen-Postfach de ce chantier ; presser ln-postfach.waehlen pour lire ln-postfach.pruefen-hinweise et ln-postfach.anfrage ; presser ln-postfach.annehmen ; réaffecter enfin vers « Baustelle Beispiel B ».",
      ],
      lesen: [
        "Avant le rangement, la ligne est sous sa réception et « Nicht zugeordnet ». Après : le même dossier dans les deux Postfächer, cinq jours (une ligne, quatre références), KW 39 « bis 2026-KW40 », septembre « bis 2026-10 », total 1 ; la ligne dit « Papier erhalten », « Unterschrift fehlt », et l'aperçu « Auf dem Papier zu prüfen » ; la demande préparée nomme le dossier et les zones. Après l'acceptation, l'attente du chantier A est « Gedeckt und angenommen ». Après la réaffectation, le PDF est le même, « Annahme nach Umordnung erneut zu prüfen » s'affiche, le chantier A ne montre plus le dossier et son attente redevient « Leistungsnachweis fehlt ».",
      ],
    },
  ],
};

if (lnPostfachGemountet) schirme.push(lnPostfachSchirm);

// ============================================================
//  30.09.2026 · M1 (Wortlaut 260, 263 ④⑤⑥) — MA-DOKUMENT, L'HÔTE DU DOCUMENT
//  CHEZ LE MITARBEITER, ET POURQUOI IL N'ENTRE QUE QUAND SA PORTE EXISTE.
//
//  L'écran est livré (`src/components/MaDokument.jsx`), avec ses ancres et sa
//  recette. Ce qui ne dépend PAS de lui, c'est sa PORTE : il est monté par
//  `src/legacy/App.jsx`, le fichier réservé aux intégrateurs, que la mission
//  M1 n'a pas le droit de toucher. Tant que ces lignes ne sont pas posées,
//  l'écran n'est ouvrable par personne.
//
//  L'INSCRIRE QUAND MÊME SERAIT EXACTEMENT LE DÉFAUT QUE CE REGISTRE CHERCHE :
//  « une porte déclarée et non câblée ». Le registre dirait qu'on ouvre
//  MaDokument depuis la vue Mitarbeiter, et personne ne le pourrait ; le banc
//  `schirme-nach-abbildung` rougirait, non pas sur une faute de ce lot, mais
//  sur une phrase que ce lot aurait écrite sans la mesurer.
//
//  CE SCRIPT MESURE DONC AVANT D'ÉCRIRE. Il lit `App.jsx` : si l'hôte monte
//  vraiment `<MaDokument` ET pose l'ancre `ma-dokument-tor`, l'écran entre au
//  registre. Sinon il reste dehors, et le script LE DIT sur sa sortie — un
//  manque nommé, jamais un silence. Le jour où l'intégrateur pose les lignes
//  (voir le rapport M1, section `api`) et relance ce script, l'écran entre
//  tout seul, sans qu'une ligne de plus soit écrite ici.
// ============================================================
const APP_JSX = "src/legacy/App.jsx";
const appQuelle = (() => {
  try { return readFileSync(join(RACINE, "src", "legacy", "App.jsx"), "utf8"); }
  catch { return ""; }
})();
const maDokumentGemountet = appQuelle.includes("<MaDokument")
  && appQuelle.includes('data-anker="ma-dokument-tor"');

// QM2 (01.10.2026) — L'ECRAN DU REGISTRE DES ECARTS. Le composant, sa feuille,
// ses mots dans les six langues et son banc existent ; sa PORTE appartient a
// l integrateur (entree de menu et ligne d hote dans App.jsx). Tant qu elle
// manque, le registre ne l affirme pas : un ecran declare que personne ne peut
// atteindre serait un verdict qui parle au nom de l app.
const nkRegisterGemountet = appQuelle.includes("<NkRegister")
  && appQuelle.includes('view==="abweichungen"');

// QM4 (01.10.2026) — LA PORTE DU MITARBEITER POUR SIGNALER UN ECART. Meme
// regle : le composant, sa feuille, ses seize mots et son banc a dix cas
// existent ; sa ligne d hote dans l onglet Heute appartient a l integrateur.
// Tant qu elle manque, le registre ne l affirme pas.
const maAbweichungGemountet = appQuelle.includes("<MaAbweichungMelden")
  && appQuelle.includes('data-anker="heute.abweichung.tor"');

// QM3 (01.10.2026) — L UBERSICHT DU QUALITAETSMANAGEMENT, l ecran que le propriétaire
// a demande le meme jour : « un module qui guide le Qualitatsmanager a avoir
// un Ubersicht general de tt ce qu il a a faire ». Meme regle que les deux
// autres : il n entre que si la coque le monte.
// SMART v2, lot B (07.10.2026) — LA LAGE, l'écran d'arrivée de chaque profil
// (clause 384, réponse 1). Même règle : le composant et sa porte vivent dans
// l'hôte ; tant que la ligne d'hôte manque, le registre ne l'affirme pas.
const lageGemountet = appQuelle.includes("<LageSchirm")
  && appQuelle.includes('view==="lage"') && appQuelle.includes('data-anker="lage.tor"');

// 08.10.2026 · chaîne 6 (clause 396, lot Q6) — L'AUDIT-MAPPE. Même règle que
// la QM-Übersicht : elle n'entre que si la coque la monte sous sa vue, avec
// l'ancre de sa porte à l'hôte.
const auditMappeGemountet = appQuelle.includes("<AuditMappe")
  && appQuelle.includes('view==="auditmappe"')
  && appQuelle.includes('data-anker="auditmappe.tor"');

// Les ancres FIXES de l'écran (src/modules/audit/components/AuditMappe.jsx).
// Les pastilles d'état reçoivent leur ancre par paramètre : elles ne sont pas
// listées ici, une recette ne les cite pas.
const Q6_AMP = [
  "auditmappe.schirm", "auditmappe.ungelesen", "auditmappe.laedt", "auditmappe.kopf",
  "auditmappe.wahl", "auditmappe.version", "auditmappe.meldung", "auditmappe.nurlesen",
  "auditmappe.anlegen", "auditmappe.leer", "auditmappe.umfang", "auditmappe.ziehen",
  "auditmappe.kette", "auditmappe.glied", "auditmappe.luecken", "auditmappe.luecke",
  "auditmappe.paket", "auditmappe.paket.summe", "auditmappe.versionen",
  "auditmappe.zurueckziehen", "auditmappe.wiederherstellen",
  "auditmappe.gleis", "auditmappe.gleis.erwartet", "auditmappe.gleis.vorhanden",
  "auditmappe.gleis.posten", "auditmappe.gleis.person", "auditmappe.gleis.speichern",
];

const qmUebersichtGemountet = appQuelle.includes("<QmUebersicht")
  && appQuelle.includes('view==="qmcockpit"')
  // L ANCRE DE LA PORTE EST A L HOTE : une recette clique la porte avant que
  // l ecran existe. Tant que la coque ne la porte pas, l ecran n entre pas.
  && appQuelle.includes('data-anker="qmcockpit.tor"');

// ------------------------------------------------------------
//  K2 · 01.10.2026 : LE NACHWEIS-PAKET DEPUIS LE DATENCENTER.
//
//  Le panneau existe (`DatencenterNachweisPaket.jsx`), ses ancres viennent de
//  LEUR source (`modules/datencenter/anker.js`). Sa porte est une ligne
//  d'hôte dans `DatencenterView`, que K2 ne pose pas (l'écran se redessine
//  ailleurs) : tant qu'elle manque, le registre ne l'affirme pas, et le
//  script le dit. Relancer après la pose : l'écran entre seul.
// ------------------------------------------------------------
const DC_VIEW = "src/modules/datencenter/components/DatencenterView.jsx";
const dcViewQuelle = readFileSync(join(RACINE, DC_VIEW), "utf8");
const dcPaketGemountet = dcViewQuelle.includes("<" + DC_PAKET_BAUTEIL);
if (dcPaketGemountet) schirme.push({
  id: "datencenter-nachweis-paket",
  titel: "Datencenter : le Nachweis-Paket d'un Kasten et d'une période, avec sa couverture",
  geboren: "2026-10-01",
  klausel: "267 (le Datencenter source de tout document), R16 du concept DB (le paquet), 268 (l'app ne décide pas : un export réussi n'est pas un dossier complet)",
  phase: "K2 ⑤ (la couverture entre au paquet), K0 et K1 (le manifeste et sa somme)",
  datei: "src/modules/datencenter/components/DatencenterNachweisPaket.jsx",
  profile: ["master", "chefin", "teamleiter", "lnb", "verwaltung"],
  tueren: [{
    weg: "DATEN > Datencenter > « Nachweis-Paket »",
    sicht: "datencenter", wirt: DC_VIEW, anker: [DC_PAKET_TOR],
  }],
  anker: [...DC_PAKET_ANKER],
  ankerGabarit: [],
  rezepte: [
    {
      id: "dcnp-r1",
      titel: "Le paquet porte sa couverture, et « vollständig » ne s'allume que sans lacune",
      gesten: [
        "Dans datencenter.nachweis-paket, choisir un Kasten dans datencenter.nachweis-paket.kasten, une période dans datencenter.nachweis-paket.von et datencenter.nachweis-paket.bis, puis presser datencenter.nachweis-paket.vorbereiten.",
      ],
      lesen: [
        "datencenter.nachweis-paket.stand porte le nombre de pièces et de lacunes et la pastille « nicht vollständig » tant qu'une lacune existe ; datencenter.nachweis-paket.deckung dit le résultat de couverture et « n / m Schichten gedeckt » ; datencenter.nachweis-paket.offen nomme le jour de chaque Schicht encore ouverte ; datencenter.nachweis-paket.aussage dit qu'un export réussi n'est pas un dossier complet. Le fichier JSON descend, et son manifeste ne porte plus la lacune « deckung_nicht_bewertet ».",
      ],
    },
    {
      id: "dcnp-r2",
      titel: "Sans choix, le bouton refuse en le disant",
      gesten: ["Ouvrir datencenter.nachweis-paket sans rien choisir et survoler datencenter.nachweis-paket.vorbereiten."],
      lesen: ["Le bouton est grisé et son title dit « Zuerst einen Kasten wählen. » ; après le choix du Kasten seul, « Zuerst den Zeitraum wählen. »."],
    },
  ],
});

// ------------------------------------------------------------
//  WORTLAUT 455, LOT D · 08.10.2026 : LES TROIS REGARDS DU DATENCENTER.
//  (Concept Datencenter §7, §8, §10, §11.) Quatre écrans, chacun dans son
//  fichier, et leurs ancres viennent de LEUR source (`DC_BLICK_ANKER`) : le
//  banc du lot vérifie que chacune est posée, ce registre dit où.
// ------------------------------------------------------------
const DC_BLICK = (praefix) => DC_BLICK_ANKER.filter((a) => a.startsWith(praefix));
// 13.10.2026 — `datencenter.suche.volltext` N'EST PLUS une ancre d'écran : la
// mesure de la porte 3 ouvre cet écran PAR elle, et le juge compare l'ancre
// d'ouverture aux ancres de PORTE (p5-juger-les-mesures.mjs l.105). Au code,
// c'est un bouton à onClick qui bascule le mode « Hausbegriffe und Text »
// (DatencenterView.jsx:466) : on l'actionne pour entrer, donc c'est une porte
// et non un contenu. Les deux listes disent deux choses, et le banc interdit
// qu'une ancre serve des deux côtés.
const DC_VIEW_EIGEN = ["datencenter.blicke", "datencenter.suche.stand",
  "datencenter.suche.text-lesen", "datencenter.suche.gruende"]
  .filter((a) => DC_BLICK_ANKER.includes(a));
const DC_LOT_D_PROFILE = ["master", "chefin", "teamleiter", "lnb", "verwaltung"];
schirme.push({
  id: "datencenter-blicke-suche",
  titel: "Datencenter : les trois regards et la recherche avec les mots de la maison et le texte des pièces",
  geboren: "2026-10-08",
  klausel: "455 (tout ce qui manque est programmé), 267 (le Datencenter source de tout document)",
  phase: "Lot D de l'inventaire 455 (concept Datencenter §10 « Retrouver », §11 « trois regards »)",
  datei: DC_VIEW,
  profile: DC_LOT_D_PROFILE,
  // L'écran EST son hôte (il vit dans DatencenterView) ; sa porte est
  // l'onglet « Dokumente », les deux autres onglets sont celles des regards.
  tueren: [
    { weg: "DATEN > Datencenter > « Dokumente »", sicht: "datencenter", wirt: DC_VIEW, anker: ["datencenter.blick.dokumente"] },
    { weg: "DATEN > Datencenter > « Hausbegriffe und Text »", sicht: "datencenter", wirt: DC_VIEW, anker: ["datencenter.suche.volltext"] },
  ],
  anker: DC_VIEW_EIGEN,
  ankerGabarit: [],
  rezepte: [
    {
      id: "dcb-r1",
      titel: "Les trois regards s'ouvrent, et le chemin les porte",
      gesten: ["Presser datencenter.blick.dossiers, puis datencenter.blick.situationen, puis datencenter.blick.dokumente."],
      lesen: ["L'adresse devient /datencenter/dc-dossiers puis /datencenter/dc-situationen puis /datencenter ; Retour revient au regard précédent ; un rechargement sur /datencenter/dc-dossiers rouvre ce regard."],
    },
    {
      id: "dcb-r2",
      titel: "La recherche comprend les mots de la maison et dit ce qu'elle n'a pas lu",
      gesten: ["Presser datencenter.suche.volltext, taper « AKTE-2026-0001 » puis un mot libre dans le champ de recherche."],
      // WORTLAUT 473, LOT H2 (08.10.2026) — LECTURE PRÉCISÉE : l'écran dit le texte non lu de deux façons,
      // « Text der Dateien nicht gelesen » quand aucune pièce n'a de texte, « Text gelesen: 0 / n » quand n
      // pièces sont là sans texte lu ; les deux disent le manque, aucune ne dit « rien trouvé ».
      lesen: ["datencenter.suche.stand dit « Verstanden: AKTE-2026-0001 (Akte) » ; chaque ligne trouvée porte datencenter.suche.gruende « Gefunden über » ; pour un mot libre, la ligne dit « Text der Dateien nicht gelesen » ou « Text gelesen: 0 / n » tant que datencenter.suche.text-lesen n'a pas été pressé, jamais « rien trouvé » en silence."],
    },
  ],
});
schirme.push({
  id: "datencenter-zu-klaeren",
  titel: "Datencenter : « Zu klären », la file des Zeiger à confirmer, les exigences ouvertes, les pièces sans Zeiger",
  geboren: "2026-10-08",
  klausel: "455, 267 ; concept Datencenter §7 (vorschlagBestaetigen, vorschlagVerwerfen) et §10",
  phase: "Lot D de l'inventaire 455",
  datei: "src/modules/datencenter/components/DatencenterSituationen.jsx",
  profile: DC_LOT_D_PROFILE,
  tueren: [{ weg: "DATEN > Datencenter > « Zu klären »", sicht: "datencenter", wirt: DC_VIEW, anker: ["datencenter.blick.situationen"] }],
  anker: [...DC_BLICK("datencenter.situationen"), ...DC_BLICK("datencenter.vorschlag")],
  ankerGabarit: [],
  rezepte: [
    {
      id: "dcz-r1",
      titel: "Confirmer une proposition la retire de la file et la compte comme preuve",
      gesten: ["Dans datencenter.situationen, presser datencenter.vorschlaege.suchen, puis sur une ligne datencenter.vorschlag presser datencenter.vorschlag.bestaetigen."],
      lesen: ["Un toast « Zuordnung bestätigt » ; la ligne quitte datencenter.vorschlaege ; le Verlauf du domaine Dateien porte « dokumentregister_zeiger_bestaetigt » avec le nom de la session."],
    },
    {
      id: "dcz-r2",
      titel: "Écarter exige un motif, et un profil hors du domaine est refusé avec le sien",
      gesten: ["Presser datencenter.vorschlag.verwerfen et valider la boîte sans motif ; puis sous un profil sans droit « Dateien & Postfach », presser datencenter.vorschlag.bestaetigen."],
      lesen: ["La boîte refuse sans « Grund (Pflicht) » ; sous le profil sans droit, le toast dit « Keine Berechtigung: Rolle … darf im Bereich „Dateien & Postfach“ nicht schreiben » et la proposition reste dans la file."],
    },
    {
      id: "dcz-r3",
      titel: "Une source absente se dit absente",
      gesten: ["Ouvrir datencenter.situationen avant que le registre ou la Verwaltung soient lus."],
      lesen: ["datencenter.situationen.deckung et la file disent « Nicht gemessen », jamais « 0 » ; datencenter.situationen.quellen nomme les sources non lues."],
    },
  ],
});
schirme.push({
  id: "datencenter-dossiers",
  titel: "Datencenter : les dossiers par objet, avec la couverture des personnes et la rubrique « Vom System erzeugt »",
  geboren: "2026-10-08",
  klausel: "455, 267, 451 (les pièces engendrées par le système à part, rien ne s'efface)",
  phase: "Lot D de l'inventaire 455 (concept Datencenter §8 et §11)",
  datei: "src/modules/datencenter/components/DatencenterDossiers.jsx",
  profile: DC_LOT_D_PROFILE,
  tueren: [{ weg: "DATEN > Datencenter > « Dossiers »", sicht: "datencenter", wirt: DC_VIEW, anker: ["datencenter.blick.dossiers"] }],
  anker: DC_BLICK("datencenter.dossiers"),
  ankerGabarit: [],
  rezepte: [
    {
      id: "dcd-r1",
      titel: "Un dossier par objet, la couverture d'une personne dite ou « nicht gemessen »",
      gesten: ["Ouvrir datencenter.dossiers et déplier un datencenter.dossiers.gruppe de type Person."],
      lesen: ["La pastille datencenter.dossiers.deckung dit « gedeckt », « Pflicht offen: n » ou « nicht gemessen » ; les pièces du dossier sont listées avec le sens du lien ; une proposition porte « Vorschlag »."],
    },
    {
      id: "dcd-r2",
      titel: "Clause 451 : les pièces du système sont à part et restent lisibles",
      gesten: ["Déplier datencenter.dossiers.system quand il existe, et datencenter.dossiers.ohne-zeiger."],
      lesen: ["Les pièces « Vom System erzeugt » n'apparaissent dans aucun autre dossier ; leur phrase dit que l'original fait foi ; rien n'est effacé."],
    },
  ],
});
schirme.push({
  id: "datencenter-fiche",
  titel: "Datencenter : la fiche d'une pièce, origine, versions, « qui s'en sert », liens clos, exigences couvertes",
  geboren: "2026-10-08",
  klausel: "455, 267 ; concept Datencenter §11",
  phase: "Lot D de l'inventaire 455",
  datei: "src/modules/datencenter/components/DokumentFiche.jsx",
  profile: DC_LOT_D_PROFILE,
  tueren: [{ weg: "DATEN > Datencenter > une ligne > « Details »", sicht: "datencenter", wirt: DC_VIEW, anker: ["datencenter.fiche.oeffnen"] }],
  anker: DC_BLICK("datencenter.fiche").filter((a) => a !== "datencenter.fiche.oeffnen"),
  ankerGabarit: [],
  rezepte: [
    {
      id: "dcf-r1",
      titel: "La fiche s'ouvre même sans fichier, et son adresse se copie",
      gesten: ["Sur une ligne du tableau, presser datencenter.fiche.oeffnen."],
      lesen: ["datencenter.fiche montre datencenter.fiche.herkunft, datencenter.fiche.versionen, datencenter.fiche.zeiger, datencenter.fiche.geschlossen et datencenter.fiche.anforderungen ; l'adresse devient /datencenter/dc-dok-<empreinte> et un rechargement rouvre la même fiche."],
    },
  ],
});

// ------------------------------------------------------------
//  QM2 · 01.10.2026 — L'ÉCRAN DU REGISTRE DES ÉCARTS.
//
//  Il est né d'un manque mesuré : le module portait ONZE opérations — les six
//  étapes de la réforme R13, plus la réouverture — et son dépôt n'était
//  appelé que trois fois dans toute l'application, les trois fois pour LIRE.
//  Les dix écritures n'avaient aucun appelant. Les lecteurs existaient tous
//  (la file de décision, l'Audit-Probe, la chronique de l'Abteilung) ; c'était
//  l'écrivain qui manquait.
// ------------------------------------------------------------
const QM3_QMU = [
  "qm.schirm", "qm.kopf", "qm.summe", "qm.summe.offen", "qm.summe.stumm",
  "qm.ungelesen", "qm.raeume", "qm.raum", "qm.raum.offen", "qm.raum.stumm",
  "qm.raum.aufgaben", "qm.raum.leer", "qm.raum.ungelesen", "qm.raum.ohne-quelle",
  "qm.raum.stumm-liste", "qm.stumm.punkt", "qm.fakt", "qm.fakt.anzahl",
  "qm.fakt.oeffnen", "qm.ausserhalb", "qm.ungeordnet", "qm.ungeordnet.punkt",
];

const QM4_MAM = [
  "ma.abweichung", "ma.abweichung.zahl", "ma.abweichung.oeffnen",
  "ma.abweichung.panel", "ma.abweichung.was", "ma.abweichung.wo",
  "ma.abweichung.wo-quelle", "ma.abweichung.wann", "ma.abweichung.text",
  "ma.abweichung.foto", "ma.abweichung.abbrechen", "ma.abweichung.senden",
  "ma.abweichung.meine", "ma.abweichung.ungelesen", "ma.abweichung.keine",
  "ma.abweichung.fall", "ma.abweichung.stand",
];

const QM2_NK = [
  "nk.schirm", "nk.kopf", "nk.filter", "nk.refus", "nk.ungelesen", "nk.leer",
  "nk.liste", "nk.dossier", "nk.status", "nk.herkunft", "nk.fehlt",
  "nk.schwere", "nk.wesentlich", "nk.sofort", "nk.wirksamkeit",
  "nk.massnahmen", "nk.massnahme", "nk.massnahme.stand",
  "nk.geste.erfassen", "nk.geste.bewerten", "nk.geste.sofort",
  "nk.geste.ursache", "nk.geste.massnahme", "nk.geste.korrektur",
  "nk.geste.zuruecknehmen", "nk.geste.wirksamkeit", "nk.geste.schliessen",
  "nk.geste.wiedereroeffnen",
  "nk.panel.erfassen", "nk.panel.bewerten", "nk.panel.sofort",
  "nk.panel.ursache", "nk.panel.massnahme", "nk.panel.korrektur",
  "nk.panel.zuruecknehmen", "nk.panel.wirksamkeit", "nk.panel.schliessen",
  "nk.panel.wiedereroeffnen", "nk.panel.abbrechen", "nk.panel.senden",
  // Les champs des panneaux : une recette qui remplit un formulaire vise un
  // champ par son nom, jamais par sa position.
  "nk.panel.herkunft", "nk.panel.ziel-art", "nk.panel.ziel", "nk.panel.titel",
  "nk.panel.beschreibung", "nk.panel.schwere", "nk.panel.wesentlich",
  "nk.panel.begruendung", "nk.panel.sofort-text", "nk.panel.ergebnis",
  "nk.panel.art", "nk.panel.massnahme-text", "nk.panel.verantwortlich",
  "nk.panel.frist", "nk.panel.korrektur-text", "nk.panel.ruecknahmegrund",
  "nk.panel.wirksam", "nk.panel.nachweis", "nk.panel.wirksamkeit-text",
  "nk.panel.schliessen-text", "nk.panel.oeffnungsgrund",
  // Deux familles portent un suffixe variable, et c'est voulu : une étape
  // manquante et un « pourquoi » se visent par leur code, pas par leur rang.
  // « nk.fehlt.<code> » (bewertung, sofortmassnahme, ursache,
  // ursache_unvollstaendig, massnahmen, korrektur, wirksamkeit, abschluss),
  // « nk.filter.<code> » (offen, wirksamkeit, nicht_wirksam, geschlossen,
  // alle) et « nk.panel.warum.<rang> » de 1 à 5.
];

if (nkRegisterGemountet) schirme.push({
  id: "nk-register",
  titel: "Abweichungen & Maßnahmen — le registre des écarts, et les six étapes de R13",
  geboren: "2026-10-01",
  klausel: "268 et 274 (le registre), 286 (les trois droits), 311 (le redessin), 301 (la vue aux quinze)",
  phase: "QM2 (l'écran), S5 (le module et ses onze portes)",
  datei: "src/modules/audit/components/NkRegister.jsx",
  // Les QUINZE profils : signaler est ouvert à tous, et un droit sans porte
  // n'est pas un droit. Ce que chacun VOIT reste borné par `nkSichtbarFuer` —
  // les onze qui ne peuvent que signaler n'y voient que ce qu'ils ont signalé.
  profile: ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft",
    "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff",
    "fuhrpark", "verwaltung", "material", "lnb", "qm"],
  tueren: [{
    weg: "QUALITÄT > Abweichungen & Maßnahmen",
    sicht: "abweichungen", wirt: "src/legacy/App.jsx", anker: ["abweichungen.tor"],
  }],
  anker: QM2_NK,
  ankerGabarit: [],
  rezepte: [
    {
      id: "nk-r1",
      titel: "Un registre non lu n'est pas un registre vide",
      gesten: ["Ouvrir nk.schirm avant que la lecture du registre ait répondu."],
      lesen: ["nk.ungelesen porte « nicht gemessen » ; nk.leer est ABSENT ; chaque compte de nk.filter porte « nicht gemessen » et non zéro."],
    },
    {
      id: "nk-r2",
      titel: "Les six étapes, dans l'ordre, et la clôture qui se refuse",
      gesten: [
        "Avec un profil qui tient le domaine : nk.geste.erfassen, remplir nk.panel.herkunft, nk.panel.ziel, nk.panel.titel, puis nk.panel.senden.",
        "Sur le dossier né : nk.geste.bewerten, puis nk.geste.massnahme, puis nk.geste.korrektur sur la mesure, puis nk.geste.schliessen.",
      ],
      lesen: [
        "Après la saisie, nk.dossier porte data-stand=\"erfasst\" et nk.fehlt.bewertung est rendu.",
        "Après la correction déclarée, data-stand=\"korrektur_gemeldet\" et nk.fehlt.wirksamkeit est TOUJOURS rendu.",
        "La clôture est refusée : nk.refus porte le code wirksamkeit_offen et son texte dit qu'une correction déclarée ne ferme rien.",
      ],
    },
    {
      id: "nk-r3",
      titel: "Un geste que la matrice refuse est fermé, et il dit quel domaine le refuse",
      gesten: ["Ouvrir nk.schirm avec le profil Qualitätsmanagement, sur un dossier ouvert."],
      lesen: [
        "nk.geste.bewerten est actif — évaluer est sa matière.",
        "nk.geste.schliessen est désactivé, et son title nomme le domaine « Nichtkonformität abschließen ».",
      ],
    },
    {
      id: "nk-r4",
      titel: "Celui qui ne peut que signaler ne voit que ce qu'il a signalé",
      gesten: [
        "Faire naître un dossier avec un profil qui tient le domaine.",
        "Rouvrir nk.schirm avec un profil qui n'a que le droit de signaler.",
      ],
      lesen: [
        "nk.geste.erfassen est ACTIF pour lui : signaler est ouvert à tous les profils.",
        "Le dossier d'autrui n'est pas rendu ; seul le sien l'est. nk.leer s'il n'a rien signalé, et jamais nk.ungelesen — la liste a bien été lue.",
      ],
    },
    {
      id: "nk-r5",
      titel: "L'efficacité se vérifie à part, et elle peut conclure que la mesure n'a pas agi",
      gesten: ["Sur un dossier dont la correction est déclarée : nk.geste.wirksamkeit, choisir « Nein, nicht wirksam » dans nk.panel.wirksam, remplir nk.panel.nachweis, puis nk.panel.senden."],
      lesen: ["nk.dossier porte data-stand=\"wirksamkeit_fehlgeschlagen\" ; nk.status dit « Maßnahme nicht wirksam » ; la clôture reste refusée et nk.refus le dit."],
    },
  ],
});

// 01.10.2026 · L6 — LA BANDE « UNTERWEGS » (concept LN digital v1 §8,
// entreprise vivante v1 §13). Elle vit DANS la Sakra-Mappe : son hôte est
// SakraMappe.jsx, qui la monte en tête des deux rendus (plan lu, plan non lu).
schirme.push({
  id: "ln-unterwegs",
  titel: "Unterwegs — la Mappe du jour sans réseau, et les gestes qui attendent le serveur",
  geboren: "2026-10-01",
  klausel: "Wortlaut 263, 274, 276 ; concept LN digital v1 §8 ; entreprise vivante v1 §13",
  phase: "L · L6 (le stockage local, la file des gestes, la synchronisation)",
  datei: "src/components/UnterwegsLeiste.jsx",
  profile: ["mitarbeiter"],
  tueren: [{
    weg: "Vue Mitarbeiter > onglet « Heute » > en tête de la Sakra-Mappe",
    sicht: "ma", wirt: "src/components/SakraMappe.jsx", anker: ["sakra-mappe-unterwegs-tor"],
  }],
  anker: [
    "ln-unterwegs", "ln-unterwegs-lesestand", "ln-unterwegs-gelesen-am", "ln-unterwegs-nicht-gelesen",
    "ln-unterwegs-laedt", "ln-unterwegs-kopie", "ln-unterwegs-kopie-fehlt", "ln-unterwegs-schichten",
    "ln-unterwegs-schicht", "ln-unterwegs-dokument-oeffnen", "ln-unterwegs-dokumente-ungelesen",
    "ln-unterwegs-gesten", "ln-unterwegs-geste", "ln-unterwegs-status", "ln-unterwegs-geste-zeit",
    "ln-unterwegs-reexamen", "ln-unterwegs-abgelehnt", "ln-unterwegs-verwerfen",
    "ln-unterwegs-verwerfen-grund", "ln-unterwegs-verwerfen-bestaetigen", "ln-unterwegs-papierkorb",
    "ln-unterwegs-wiederherstellen", "ln-unterwegs-uebertragen", "ln-unterwegs-ergebnis",
    "ln-unterwegs-fremd", "ln-unterwegs-gesten-unlesbar",
  ],
  ankerGabarit: [],
  rezepte: [
    {
      id: "uw-r1",
      titel: "Avec réseau, la Mappe du jour est gardée sur l'appareil et le dit",
      gesten: ["En profil Mitarbeiter planifié en 150 SA, ouvrir « Heute » avec réseau, sur une Schicht qui porte un Leistungsnachweis InfraGO."],
      lesen: ["ln-unterwegs-lesestand dit « Vom Server gelesen. » ; ln-unterwegs-kopie dit « Für unterwegs auf diesem Gerät gespeichert » avec l'heure ; le localStorage porte unterwegs:mappe avec ce seul document, et aucun document d'une autre Schicht."],
    },
    {
      id: "uw-r2",
      titel: "Sans réseau, la Mappe vient de l'appareil avec sa date ; sans copie, « nicht gelesen » avec la cause",
      gesten: ["Couper le réseau (mode avion), recharger « Heute » ; puis effacer unterwegs:mappe et recharger encore."],
      lesen: ["D'abord ln-unterwegs-gelesen-am écrit « gelesen am » et l'heure de la lecture, et la section Dokumente montre le document ; ensuite ln-unterwegs-nicht-gelesen écrit « nicht gelesen » et « Kein Netz, und auf diesem Gerät liegt keine Mappe von heute. », et JAMAIS sakra-mappe-dokumente-leer."],
    },
    {
      id: "uw-r3",
      titel: "Signer sans réseau : « lokal erfasst, nicht bestätigt », l'heure du geste, rien de « gespeichert »",
      gesten: ["Sans réseau, ouvrir le document depuis la Mappe, signer la zone SAKRA et presser dokument.unterschrift-speichern ; fermer l'onglet, le rouvrir sans réseau."],
      lesen: ["Le toast dit « Lokal erfasst, nicht bestätigt » ; ma-dokument-unterwegs-geste porte la pastille « lokal erfasst, nicht bestätigt » et « erfasst am » à l'heure du trait ; après réouverture ln-unterwegs-geste est toujours là ; nulle part « Unterschrift gespeichert. »."],
    },
    {
      id: "uw-r4",
      titel: "Le réseau revient : la signature part par la porte et se confirme",
      gesten: ["Rétablir le réseau, attendre l'événement online ou presser ln-unterwegs-uebertragen."],
      lesen: ["ln-unterwegs-geste disparaît de la liste et ln-unterwegs-bestaetigt compte « 1 vom Server bestätigt » ; la fiche du document porte la signature avec l'heure du geste et l'identifiant d'événement."],
    },
    {
      id: "uw-r5",
      titel: "Un conflit est nommé, jamais écrasé : le document a changé pendant l'absence de réseau",
      gesten: ["Sans réseau, signer la zone SAKRA ; pendant ce temps, depuis un autre poste, corriger un champ du même document ; rétablir le réseau."],
      lesen: ["ln-unterwegs-status dit « erneut prüfen », ln-unterwegs-reexamen nomme « Felder oder Tabellen des Dokuments wurden inzwischen geändert. » et la sortie ; la fiche ne porte AUCUNE signature de ce geste ; chaque profil qui tient la vue « ln » reçoit la cloche ; le Verlauf porte « Ohne Netz erfasster Vorgang zur erneuten Prüfung gestellt »."],
    },
    {
      id: "uw-r6",
      titel: "Écarter demande un motif, et le geste revient du panier",
      gesten: ["Sur le geste en réexamen, presser ln-unterwegs-verwerfen sans motif, puis avec un motif et ln-unterwegs-verwerfen-bestaetigen ; puis ln-unterwegs-wiederherstellen."],
      lesen: ["Sans motif le bouton reste grisé avec son title ; avec motif le geste passe dans ln-unterwegs-papierkorb et le Verlauf porte « Ohne Netz erfasster Vorgang verworfen » ; « Zurückholen » le remet en file."],
    },
  ],
});

if (maDokumentGemountet) {
  schirme.push({
    id: "ma-dokument",
    titel: "Ma-Dokument — le Mitarbeiter ouvre et signe le document de sa Schicht",
    geboren: "2026-09-30",
    klausel: "260 (on signe dans l'app, et toujours aussi sur le papier), 263 ④⑤⑥ (le LN digital), 219 (section 5, écran 16), 232",
    phase: "M · M1 (l'écran, la logique de la Mappe), L2 (la porte du retour), C5 (l'hôte)",
    datei: "src/components/MaDokument.jsx",
    profile: ["mitarbeiter"],
    tueren: [{
      weg: "Vue Mitarbeiter > onglet « Heute » > section « Dokumente » > « Öffnen und unterschreiben » (sakra-mappe-dokument-oeffnen)",
      sicht: "ma", wirt: APP_JSX, anker: ["ma-dokument-tor"],
    }],
    anker: ["ma-dokument", "ma-dokument-zurueck", "ma-dokument-ungelesen",
      "ma-dokument-weg", "ma-dokument-ohne-vorlage",
      // 01.10.2026 · L6 (concept LN digital §8) — sans réseau, l'écran le dit
      // avant le geste, et nomme les gestes de CE document qui attendent.
      "ma-dokument-ohne-netz", "ma-dokument-unterwegs", "ma-dokument-unterwegs-geste"],
    ankerGabarit: [],
    rezepte: [
      {
        id: "mad-r1",
        titel: "La Sakra signe sa zone depuis sa Mappe, et le client signe sur son appareil",
        gesten: ["En profil Mitarbeiter planifié en 150 SA sur cette Schicht, ouvrir sakra-mappe-dokument-oeffnen d'un Leistungsnachweis InfraGO, puis dans ma-dokument tracer dans dokument.unterschrift-pad de la zone SAKRA et presser dokument.unterschrift-speichern ; recommencer sur la zone du client en tapant son nom."],
        lesen: ["ma-dokument porte la feuille entière (dokument.schirm) ; la zone SAKRA passe « unterschrieben » avec le nom du compte et l'heure, la zone du client porte « auf dem Gerät des Sakra » et le nom tapé ; aucune zone « Blockschrift » n'offre de pad (Wortlaut 260, 263 ⑤)."],
      },
      {
        id: "mad-r2",
        titel: "Une zone qui n'est pas la sienne reste fermée AVEC son motif",
        gesten: ["Ouvrir le même document depuis ma-dokument avec un compte planifié en 100 SI sur la même Schicht."],
        lesen: ["Chaque dokument.unterschrift-zone porte son état ; aucune n'offre dokument.unterschrift-oeffnen, et le motif nommé dit qui a le droit (Wortlaut 260 : personne ne signe pour un autre)."],
      },
      {
        id: "mad-r3",
        titel: "Le LN signé revient au Manager, et avant la signature le refus porte son motif (S38)",
        gesten: ["Dans ma-dokument, viser dokument.zurueck-an-manager avant toute signature, puis après la dernière signature."],
        lesen: ["Avant : le bouton est grisé ET son title dit « Ohne Unterschrift geht nichts an den Leistungsnachweis-Manager zurück. » ; après : le PDF signé repart et la cloche part chez chaque profil qui tient la vue « ln » (Wortlaut 263 ⑥)."],
      },
      {
        id: "mad-r4",
        titel: "Trois manques, trois phrases — et jamais un panneau vide",
        gesten: ["Ouvrir ma-dokument avant que le magasin des documents ait répondu, puis sur un identifiant qui n'existe plus, puis sur un document dont le modèle n'est pas connu."],
        lesen: ["ma-dokument-ungelesen dit « Wird geladen — noch nichts gelesen. », ma-dokument-weg dit « Dieses Dokument gibt es nicht mehr. », ma-dokument-ohne-vorlage dit « Für dieses Dokument ist keine Vorlage hinterlegt. » ; chacun porte son motif et ma-dokument-zurueck."],
      },
    ],
  });
}

// ============================================================
//  01.10.2026 · S1 (Wortlaut 274) — LA LECTURE « DECKUNG » DES OBLIGATIONS.
//
//  CE N'EST PAS UN ÉCRAN NEUF, et c'est pour cela qu'elle n'a ni porte propre
//  ni vue propre : elle vit DANS le dossier du Mitarbeiter de la Verwaltung,
//  sous la Funktions-Lage. Sa « porte » est donc celle de son hôte, et le
//  registre le dit en toutes lettres plutôt que d'inventer un chemin.
//
//  SES ANCRES VIENNENT DE LEUR SOURCE : `src/modules/pflichten/anker.js`, que
//  le composant ET le banc de rendu citent — une seule liste, deux lecteurs.
//  Les recopier ici en ferait une troisième, qui diverge au premier renommage.
//
//  ET ELLE N'ENTRE QUE SI SON HÔTE LA MONTE VRAIMENT. Le script lit
//  `VerwaltungBereich.jsx` : il doit porter `<PflichtenDeckung` ET lui passer
//  sa recherche autorisée (`nachweiseFuer`). Sans cette seconde condition, la
//  lecture serait montée mais rendrait « nicht bewertet » partout — verte pour
//  la pire des raisons, et le registre affirmerait une prise sans prise.
// ============================================================
const PFL_WIRT = "src/modules/verwaltung/components/VerwaltungBereich.jsx";
const pflichtenGemountet = (() => {
  let q = "";
  try { q = readFileSync(join(RACINE, PFL_WIRT), "utf8"); } catch { return false; }
  return q.includes("<PflichtenDeckung") && q.includes("nachweiseFuer={nachweiseFuer}")
    && q.includes(`data-anker="${PFLICHTEN_WIRT_ANKER}"`);
})();
if (pflichtenGemountet) {
  schirme.push({
    id: "pflichten-deckung",
    titel: "Pflichten und Deckung — ce qu'il faut établir, avant quand, et qui le valide",
    geboren: "2026-10-01",
    klausel: "274 (le concept « entreprise vivante » v1, §4, §5, §15), 232 (ancres et recette)",
    phase: "S · S1 (le registre des obligations et la couverture)",
    datei: "src/modules/pflichten/components/PflichtenDeckung.jsx",
    profile: ["verwaltung", "chefin", "master"],
    tueren: [{
      weg: "VERWALTUNG > Mitarbeiter-Dokumente > une personne > sous « Funktions-Lage »",
      sicht: "dokumente", wirt: PFL_WIRT,
      anker: [PFLICHTEN_WIRT_ANKER],
    }],
    anker: [...PFLICHTEN_ANKER],
    ankerGabarit: [
      // Une ancre PAR LIGNE : son attribut se compose à l'exécution, et une
      // ancre littérale écrite ici viserait dans le vide.
      { praefix: "pflichten.zeile-", beispiel: "pflichten.zeile-0",
        was: "une obligation de la liste, une par entrée rendue" },
      { praefix: "pflichten.geste-", beispiel: "pflichten.geste-0",
        was: "le geste d'une ligne — posé SEULEMENT là où l'hôte en fournit un (S38)" },
    ],
    rezepte: [
      {
        id: "pfl-r1",
        titel: "Une pièce qui expire avant la vacation se lit « échue » pour cette vacation",
        gesten: [
          "Ouvrir le dossier d'une personne dont un Nachweis obligatoire expire dans quelques jours, et lire pflichten.deckung puis pflichten.zeile-0.",
        ],
        lesen: [
          "La ligne porte sa pastille et la phrase du §5 ; l'échéance et la stelle de libération sont nommées, ou leur absence est dite (« Keine Frist im Fachbereich hinterlegt. », « Freigebende Stelle noch nicht benannt. ») ; pflichten.kopf dit le périmètre, les non évalués et les bloquants, et n'affiche AUCUN pourcentage.",
        ],
      },
      {
        id: "pfl-r2",
        titel: "Le geste ouvre le formulaire sur LE type que la ligne nomme (S38)",
        gesten: [
          "Sur une ligne qui n'est pas « gedeckt », presser pflichten.geste-0, puis regarder le champ « Dokumenttyp » du formulaire de dépôt.",
        ],
        lesen: [
          "Le formulaire s'ouvre avec le type de la ligne déjà choisi, et aucun autre champ prérempli ; sur une ligne « gedeckt », aucun bouton n'est offert — un bouton sans effet n'est pas posé.",
        ],
      },
      {
        id: "pfl-r3",
        titel: "Une source non lue produit une limite lisible, jamais un faux zéro",
        gesten: [
          "Ouvrir le dossier d'une personne avant que le magasin des documents ait répondu, puis d'une personne dont aucune Unterweisung n'est chargée.",
        ],
        lesen: [
          "pflichten.nicht-gemessen dit « Nicht gemessen: keine der befragten Quellen hat geantwortet. Das ist keine Null. » et la liste n'est PAS affichée vide ; pflichten.grenzen nomme chaque source muette ; pflichten.offen compte les décisions du §16 à part, sous « Noch zu entscheiden (nicht zu beheben) ».",
        ],
      },
    ],
  });
}

// ============================================================
//  01.10.2026 · S7 (Wortlaut 268, Wortlaut 274) — « MACHBARKEIT PRÜFEN ».
//
//  Ce n'est pas un écran à part : un panneau DANS la fiche d'un projet
//  (module Projekte), monté par ProjekteBereich.jsx sous l'ancre
//  `machbarkeit.tor`. Ses ancres viennent de leur source
//  (`src/lib/zwilling/anker.js`), que le composant et le banc de chaîne citent.
//  Il n'entre que si l'hôte le monte vraiment, AVEC les trois sources de
//  l'application (verf, antraege, qualis) passées au panneau : sans elles il
//  rendrait « nicht gelesen » partout, juste, mais le registre affirmerait une
//  prise sans prise.
// ============================================================
const MB_WIRT = "src/modules/projekte/components/ProjekteBereich.jsx";
const machbarkeitGemountet = (() => {
  let q = "";
  try { q = readFileSync(join(RACINE, MB_WIRT), "utf8"); } catch { return false; }
  return q.includes("<MachbarkeitPanel") && q.includes("verf={verf} antraege={antraege} qualis={qualis}")
    && q.includes(`data-anker="${MACHBARKEIT_WIRT_ANKER}"`);
})();
if (machbarkeitGemountet) {
  schirme.push({
    id: "machbarkeit",
    titel: "Machbarkeit prüfen — le plan réalisable d'un Auftrag, ses options et leur prix, avant de l'accepter",
    geboren: "2026-10-01",
    klausel: "268, 274 (concept concret v1 §1 « Zwilling », entreprise vivante v1 §8), 232 (ancres et recette)",
    phase: "S · S7 (le jumeau numérique, première des sept dimensions, Wortlaut 290)",
    datei: "src/modules/projekte/components/MachbarkeitPanel.jsx",
    profile: ["projektmanager", "chefin", "master", "teamleiter", "statistiker"],
    tueren: [{
      weg: "PROJEKTE > un projet > section « MACHBARKEIT PRÜFEN »",
      sicht: "projekte", wirt: MB_WIRT,
      anker: [MACHBARKEIT_WIRT_ANKER],
    }],
    anker: [...MACHBARKEIT_ANKER],
    ankerGabarit: MACHBARKEIT_ANKER_GABARIT.map((g) => ({ ...g })),
    rezepte: [
      {
        id: "mb-r1",
        titel: "Le tableau du §1 nomme les nuits sans couverture, et l'option A nomme ce qu'elle découvre ailleurs",
        gesten: [
          "Ouvrir un projet, renseigner dans machbarkeit.anfrage la période, l'horaire et les fonctions par vacation, puis presser machbarkeit.pruefen.",
        ],
        lesen: [
          "machbarkeit.tabelle porte une ligne par fonction demandée, puis Material, Unterkunft, Wirtschaft (machbarkeit.zeile-0 …) ; une nuit sans couverture se lit « fehlt » avec les exclus et leur motif ; machbarkeit.option-A nomme la personne ET la vacation qu'elle découvrirait sur son chantier d'origine, avec « Am Ursprung ist kein Ersatz in Sicht » quand personne ne la remplace ; machbarkeit.option-B dit « Preis fehlt » tant qu'aucun prix n'est saisi.",
        ],
      },
      {
        id: "mb-r2",
        titel: "Une source non lue ne rend pas « faisable »",
        gesten: [
          "Presser machbarkeit.pruefen avant que les dossiers du personnel ou les décisions d'hébergement aient répondu.",
        ],
        lesen: [
          "machbarkeit.stand porte « Nicht gelesen » et nomme chaque source muette ; une ligne qui n'a pas pu juger dit « Nicht beurteilbar », jamais « Gedeckt » ; machbarkeit.stand dit aussi « Simulation — es wird nichts geschrieben. ».",
        ],
      },
      {
        id: "mb-r3",
        titel: "La variante est tracée, l'acceptation est un second geste, le plan ne bouge pas",
        gesten: [
          "Choisir une option dans machbarkeit.variante, écrire le motif, presser machbarkeit.variante.speichern ; puis, sous la Geschäftsführung, écrire au moins une condition et presser machbarkeit.annehmen-0.",
        ],
        lesen: [
          "machbarkeit.varianten porte la variante avec son auteur nommé, l'heure et le motif, puis « Angenommen » avec les conditions ; le Verlauf porte « Machbarkeit: Variante gespeichert » et « Machbarkeit: Auftrag unter Bedingungen angenommen » ; le Wochenplan est inchangé ; le Teamleiter reçoit la cloche « Auftrag unter Bedingungen angenommen » qui dit que le plan n'est pas encore modifié.",
        ],
      },
    ],
  });
}

// ============================================================
//  01.10.2026 · S6 (Wortlaut 268 et 274) — LA CARTE « ERFAHRUNG ».
//
//  CE N'EST PAS UN ÉCRAN NEUF : une carte posée dans TROIS écrans de
//  préparation qui existent (concept concret v1, §4 : « cette leçon réapparaît
//  dans la préparation »). Elle a donc TROIS portes, une par hôte, et leur
//  ancre commune `erfahrung.wirt` est DÉCLARÉE partagée plus bas — une ancre de
//  porte répétée sans être déclarée resterait un défaut.
//
//  ELLE N'ENTRE QUE SI LES TROIS HÔTES LA MONTENT VRAIMENT : chacun doit porter
//  `<ErfahrungAbschnitt` ET l'ancre de porte. Un hôte qui la perd fait sortir
//  la carte du registre au passage suivant, avec la phrase qui dit lequel.
// ============================================================
const ERF_WIRTE = [
  { datei: "src/modules/ln/components/LnwTab.jsx", sicht: "ln",
    weg: "PLANUNG > Leistungsnachweise > onglet « LNW-Vorbereitung » > une Baustelle avec AKTE > sous la préparation" },
  { datei: "src/modules/unterkunft/components/UnterkunftEntscheidung.jsx", sicht: "unterkunft",
    weg: "UNTERKUNFT > « Unterkunft-Bedarf prüfen » > un dossier encore sans décision > sous les logements connus" },
  { datei: "src/modules/material/components/MaterialVorschlaege.jsx", sicht: "matverfolgung",
    weg: "MATERIAL > Material-Verfolgung > « Vorschläge des Radars » > une proposition de sortie (ausgeben_geplant)" },
];
const erfFehlend = ERF_WIRTE.filter((w) => {
  let q = "";
  try { q = readFileSync(join(RACINE, w.datei), "utf8"); } catch { return true; }
  return !(q.includes("<ErfahrungAbschnitt") && q.includes(`data-anker="${ERFAHRUNG_WIRT_ANKER}"`));
});
const erfahrungGemountet = erfFehlend.length === 0;
if (erfahrungGemountet) {
  schirme.push({
    id: "erfahrung-karte",
    titel: "Erfahrung — la leçon et la statistique avec son périmètre, à la préparation",
    geboren: "2026-10-01",
    klausel: "268, 274 (concept concret v1, §4 ; « entreprise vivante » v1, §11), 232 (ancres et recette)",
    phase: "S · S6 (l'Erfahrungsgedächtnis)",
    datei: "src/modules/erfahrung/components/ErfahrungAbschnitt.jsx",
    profile: ["lnb", "unterkunft", "material", "einsatzleiter", "verwaltung", "teamleiter", "chefin", "master"],
    tueren: ERF_WIRTE.map((w) => ({ weg: w.weg, sicht: w.sicht, wirt: w.datei, anker: [ERFAHRUNG_WIRT_ANKER] })),
    anker: [...ERFAHRUNG_ANKER],
    ankerGabarit: [],
    rezepte: [
      {
        id: "erf-r1",
        titel: "Six dossiers passés du même client, quatre retours « Unterschrift fehlt » : la statistique le dit avec son périmètre",
        gesten: [
          "Profil LN-Manager, PLANUNG > Leistungsnachweise > LNW-Vorbereitung, choisir une Baustelle avec AKTE d'un client dont six dossiers passés portent quatre rejets « Unterschrift fehlt », puis lire erfahrung.statistik.",
        ],
        lesen: [
          "erfahrung.statistik-aussage porte « Vergleichbare Dossiers » avec la pastille 6 et « davon mit Rückgabe wegen „Unterschrift fehlt“ » avec la pastille 4 ; erfahrung.statistik-umfang dit la période et les Baustellen ; erfahrung.statistik-definition nomme les trois critères et dit « dieselbe Leistungsart — nicht angewandt » ; erfahrung.statistik-grenzen nomme les limites. Aucun nom de personne dans la carte.",
        ],
      },
      {
        id: "erf-r2",
        titel: "Sous trois cas, la carte compte et ne conclut pas",
        gesten: ["Choisir une Baustelle d'un client qui n'a que deux dossiers passés, et lire erfahrung.statistik."],
        lesen: ["erfahrung.statistik-keine-aussage dit « Weniger als drei vergleichbare Dossiers — keine Aussage. » avec la pastille 2, et aucune phrase « davon mit Rückgabe wegen » n'est peinte."],
      },
      {
        id: "erf-r3",
        titel: "Le Teamleiter tient la leçon ; elle revient au dossier suivant avec son action, et ouvre sa source",
        gesten: [
          "Profil Teamleiter : ouvrir erfahrung.festhalten, taper la leçon dans erfahrung.festhalten-text, garder « Kunde » coché dans erfahrung.festhalten-geltung, choisir « Kontakt für die Unterschrift bestätigen » dans erfahrung.festhalten-aktion, garder les retours cochés dans erfahrung.festhalten-quelle, presser erfahrung.festhalten-speichern ; puis choisir le Kasten suivant du même client.",
          "Sur la leçon, presser erfahrung.lehre-aktion, puis erfahrung.lehre-quelle.",
        ],
        lesen: [
          "La leçon paraît dans erfahrung.lehren avec son texte, son auteur et sa date ; erfahrung.lehre-aktion ouvre erfahrung.kontakte (contacts du Zusatz et Ansprechpartner, numéros cliquables, ou « Kein Kontakt im Zusatz der Schicht hinterlegt. ») ; erfahrung.lehre-quelle ouvre erfahrung.lehre-quelle-liste avec les rejets, leur date et leur motif. Le Verlauf porte « Lehre festgehalten ».",
        ],
      },
      {
        id: "erf-r4",
        titel: "Close avec motif, la leçon ne réapparaît plus ; rouverte avec motif, elle revient",
        gesten: ["Presser erfahrung.lehre-schliessen, laisser le motif vide puis le remplir ; ensuite, dans erfahrung.geschlossen, presser erfahrung.lehre-wiederoeffnen avec un motif."],
        lesen: ["Sans motif, rien n'est clos ; avec motif, la leçon quitte erfahrung.lehren et paraît dans erfahrung.geschlossen avec le motif et la date, et la cloche du profil de l'auteur porte « Eine Lehre wurde geschlossen » ; rouverte, elle revient dans erfahrung.lehren et le Verlauf porte « Lehre wieder geöffnet »."],
      },
      {
        id: "erf-r5",
        titel: "Une portée qu'on ne peut pas vérifier ici n'est ni valable ni cachée ; sans droit, aucun geste",
        gesten: [
          "Ouvrir une proposition de sortie de matériel pour une Baustelle absente du plan alors qu'une leçon vaut pour « Kunde » et « Material » ; puis rouvrir la carte sous un profil sans le domaine « erfahrung » (Materialwirtschaft).",
        ],
        lesen: [
          "erfahrung.unklar dit « Geltung hier nicht prüfbar » avec « unbekannt: Kunde » ; sous le profil sans droit, ni erfahrung.festhalten, ni erfahrung.lehre-schliessen, ni erfahrung.lehre-wiederoeffnen ne sont peints. À 375 px : une colonne, chaque bouton fait au moins 44 px, aucun défilement horizontal.",
        ],
      },
    ],
  });
}

// ------------------------------------------------------------
//  ÉCRITURE — les deux écrans de Z4 restent en tête, intacts.
// ------------------------------------------------------------
const alt = JSON.parse(readFileSync(ZIEL, "utf8"));
/** Les écrans que CE script écrit SOUS CONDITION. Ils sortent du registre à
 *  chaque passage, et n'y rentrent que si la mesure le permet — sans quoi une
 *  inscription faite un jour survivrait au jour où sa porte disparaît, et le
 *  registre affirmerait une porte qui n'existe plus. */
if (lageGemountet) schirme.push({
  id: "lage",
  titel: "Lage — l'écran d'arrivée de chaque profil : Kompass, horizons, les sept dimensions, les ordres à Josan",
  geboren: "2026-10-07",
  klausel: "380 à 388 (le concept SMART V2, ses onze réponses, l'exécution), 384 réponse 1 (l'écran d'arrivée), 384 réponse 2 (le groupe SMART)",
  phase: "SMART v2, lot B",
  datei: "src/modules/smart/components/Lage.jsx",
  // AU SOCLE COMMUN : chaque profil de disposition entre par sa Lage. Ce
  // qu'elle MONTRE reste jugé fait par fait par la file unique.
  profile: ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft",
    "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff",
    "fuhrpark", "verwaltung", "material", "lnb", "qm"],
  tueren: [{
    weg: "SMART > Lage",
    sicht: "lage", wirt: "src/legacy/App.jsx", anker: ["lage.tor"],
  }],
  anker: ["lage.schirm", "lage.kopf", "lage.kompass", "lage.horizonte", "lage.horizont", "lage.horizont.leer", "lage.nicht-gelesen", "lage.dimensionen", "lage.dimension", "lage.dimension.zahl", "lage.dimension.stumm", "lage.dimension.oeffnen", "lage.auftraege",
    // Wortlaut 455, lot C : la section du bilan, rendue pour les profils lecteurs.
    "lage.bilanz"],
  ankerGabarit: [],
  rezepte: [
    {
      id: "lage-r1",
      titel: "Une file non lue n'est pas une file vide",
      // WORTLAUT 473, LOT H2 (08.10.2026) — LA PRÉMISSE ÉTAIT FAUSSE, ELLE EST CORRIGÉE ICI.
      // « Ouvrir lage.schirm avant que la file ait répondu » n'arrive jamais dans l'app : la coque
      // passe TOUJOURS un monde à la Lage (`menueWelt`, App.jsx, est un objet bâti à chaque rendu),
      // et ce sont ses SOURCES qui se taisent une à une (`undefined` par source, « nicht gemessen »
      // par règle). La branche lage.nicht-gelesen (monde absent) reste tenue au banc de lageFuer.
      // La recette lit donc ce que l'app montre vraiment d'une file non lue : l'inconnu de chaque
      // source, nommé à part et compté nulle part.
      gesten: ["Ouvrir lage.schirm au premier chargement, quand une source de la file n'a pas encore répondu (la coque passe toujours un monde ; ses sources se taisent une à une)."],
      lesen: ["Chaque source muette se range dans kompass-stumm, chacune dite « nicht gemessen », à part des tâches comptées ; aucune lage.dimension ne porte à la fois un compte et le mot de son manque ; lage.nicht-gelesen est réservé au monde absent, que la coque ne passe pas (banc de lageFuer)."],
    },
    {
      id: "lage-r2",
      titel: "Les sept dimensions, nommées, chacune avec son compte ou le mot de son manque",
      gesten: ["Ouvrir lage.schirm avec une file lue."],
      lesen: ["Sept lage.dimension, dans l'ordre Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar ; chacune porte lage.dimension.zahl OU lage.dimension.stumm, jamais les deux, jamais aucun."],
    },
    {
      id: "lage-r3",
      titel: "Später reporte à demain six heures, et la tâche revient avec le matin",
      gesten: ["Sur une phrase de lage.horizonte, cliquer josan-spaeter."],
      lesen: ["La phrase disparaît ; la pastille de josan-knopf baisse d'une unité ; josan:smart:aufschuebe porte une entrée vertagt avec bis à six heures du lendemain."],
    },
  ],
});

if (qmUebersichtGemountet) schirme.push({
  id: "qm-uebersicht",
  titel: "QM-Übersicht — les six espaces du concept, ranges depuis la file unique",
  geboren: "2026-10-01",
  klausel: "286 et 287 (le profil et ses limites), 311 (le telephone), 320 (l assistant)",
  phase: "QM3",
  datei: "src/modules/audit/components/QmUebersicht.jsx",
  // A LUI, A LA DIRECTION ET A L ADMINISTRATEUR : c est le cockpit d un
  // profil, comme gfcockpit. Il ne va pas au socle commun, et il ne doit pas.
  profile: ["qm", "chefin", "master"],
  tueren: [{
    weg: "QUALITÄT > QM-Übersicht",
    sicht: "qmcockpit", wirt: "src/legacy/App.jsx", anker: ["qmcockpit.tor"],
  }],
  anker: QM3_QMU,
  ankerGabarit: [],
  rezepte: [
    {
      id: "qm-ue-r1",
      titel: "Un monde non lu n est pas un monde vide",
      // WORTLAUT 473, LOT H2 (08.10.2026) — LA PRÉMISSE ÉTAIT FAUSSE, ELLE EST CORRIGÉE ICI.
      // Comme pour la Lage (lage-r1), la coque passe toujours un monde (`menueWelt`, App.jsx) : la
      // branche qm.ungelesen (monde absent) ne naît d'aucun chargement réel et reste tenue au banc de
      // qmLage. Ce qui se joue à l'écran, c'est la première seconde : des sources qui n'ont pas encore
      // répondu. La recette relève les ancres PEINTES depuis le premier rendu et exige qu'aucun espace
      // ne se soit montré calme (qm.raum.leer) avant d'avoir lu ses sources.
      gesten: ["Ouvrir qm.schirm au premier chargement et relever chaque ancre peinte depuis le premier rendu."],
      lesen: [
        "Aucun qm.raum ne s est peint qm.raum.leer pour finir autrement : un espace dont les sources n ont pas encore repondu porte qm.raum.ungelesen, jamais un calme qu il n a pas lu.",
        "qm.ungelesen reste reserve au monde absent, que la coque ne passe pas (banc de qmLage).",
      ],
    },
    {
      id: "qm-ue-r2",
      titel: "Les six espaces du §8, dans l ordre du concept, avec leurs Aufgaben",
      gesten: ["Ouvrir qm.schirm avec le profil Qualitatsmanagement, la file lue."],
      lesen: [
        "Six qm.raum, dans l ordre : einsatzbereitschaft, kontrollen, abweichungen, qualifikationen, audits, datenqualitaet.",
        "Chaque qm.raum.aufgaben porte le ou les numeros d Aufgabe de son espace, chacun dans sa pastille.",
        "Aucune phrase de qm.raum ne porte de chiffre : les comptes vivent dans qm.raum.offen et qm.raum.stumm.",
      ],
    },
    {
      id: "qm-ue-r3",
      titel: "Un zero et un inconnu ne se disent pas avec la meme phrase",
      gesten: [
        "Rendre muette une source d un espace (ne pas lire kontrolleOffen), la file lue par ailleurs.",
      ],
      lesen: [
        "L espace concerne porte qm.raum.ungelesen, et NON qm.raum.leer.",
        "qm.raum.stumm porte le compte de SES propres sources muettes, en pastille pointillee.",
        "qm.raum.stumm-liste nomme chaque source qui s est tue.",
        "Un espace dont les sources ONT repondu et qui n a rien d ouvert porte bien qm.raum.leer : sans ce temoin, l ecran pourrait avoir cesse de dire qu il a lu.",
      ],
    },
    {
      id: "qm-ue-r4",
      titel: "Un espace hors de portee du profil se nomme, il ne se tait pas",
      // WORTLAUT 473, LOT H2 (08.10.2026) — LA PRÉMISSE ÉTAIT FAUSSE, ELLE EST CORRIGÉE ICI.
      // Le témoin `lohn` n'a pas l'écran QM-Übersicht dans son menu, et les trois profils qui
      // l'ouvrent (qm, chefin, master) portent toutes les vues des six espaces (`ansichtenVon`,
      // qmLage.js) : la branche qm.raum.ohne-quelle ne naît d'aucun profil réel. Elle reste tenue au
      // banc de qmLage. La recette lit ce qui se vérifie à l'écran, et rougirait si un profil de
      // l'écran perdait les vues d'un espace sans que l'écran le dise.
      gesten: [
        "Ouvrir qm.schirm sous chacun des trois profils qui portent l ecran (Qualitatsmanagement, Geschaftsfuhrung, Administrator).",
      ],
      lesen: [
        "Sous chacun, les six qm.raum sont rendus et un espace sans source a portee porterait qm.raum.ohne-quelle, jamais qm.raum.leer ; aujourd hui aucun ne le porte, parce que chaque espace garde au moins une source a portee de ces trois profils.",
      ],
    },
    {
      id: "qm-ue-r5",
      titel: "Ce que la file lui montre hors de ses six espaces, et les regles qu aucun espace ne range",
      gesten: ["Ouvrir qm.schirm avec une file qui porte un fait hors des six espaces."],
      lesen: [
        "qm.ausserhalb porte ce fait : un rangement qui cache son reste est un rangement qui ment.",
        "qm.ungeordnet nomme les regles qu aucun espace ne range, chacune par qm.ungeordnet.punkt.",
      ],
    },
    {
      id: "qm-ue-r6",
      titel: "Un fait ouvert mene a l ecran ou il se traite",
      gesten: ["Cliquer qm.fakt.oeffnen sur un fait d un espace."],
      lesen: ["L ecran change pour la vue que la regle donne a CE profil, et le fait y est."],
    },
  ],
});

if (auditMappeGemountet) schirme.push({
  id: "audit-mappe",
  titel: "Audit-Mappe — préparer un audit de la DB, de la chaîne des preuves au paquet",
  geboren: "2026-10-08",
  klausel: "396 (lot Q6, l'Audit-Mappe)",
  phase: "Q6",
  datei: "src/modules/audit/components/AuditMappe.jsx",
  profile: ["qm", "chefin", "master"],
  tueren: [{
    weg: "QUALITÄT > Audit-Mappe",
    sicht: "auditmappe", wirt: "src/legacy/App.jsx", anker: ["auditmappe.tor"],
  }],
  anker: Q6_AMP,
  ankerGabarit: [],
  rezepte: [
    {
      id: "amp-r1",
      titel: "Un monde non lu n'est pas une Mappe vide",
      gesten: ["Ouvrir auditmappe.schirm avant que le magasin ait répondu."],
      lesen: ["auditmappe.laedt ou auditmappe.ungelesen est rendu ; aucune auditmappe.kette n'est peinte."],
    },
    {
      id: "amp-r2",
      titel: "La Mappe choisie montre sa version et sa chaîne",
      gesten: ["Ouvrir auditmappe.schirm avec le profil Qualitätsmanagement, une Mappe existante, la choisir dans auditmappe.wahl."],
      lesen: ["auditmappe.version porte la version de la Mappe ; auditmappe.kette porte ses auditmappe.glied."],
    },
  ],
});

if (maAbweichungGemountet) schirme.push({
  id: "ma-abweichung",
  titel: "Abweichung melden — la porte du Mitarbeiter, et ce qu il voit ensuite",
  geboren: "2026-10-01",
  klausel: "268 et 274 (le registre), 331 (ce qui n a pas ete fait se fait), 311 (le telephone d abord)",
  phase: "QM4",
  datei: "src/modules/audit/components/MaAbweichungMelden.jsx",
  // LE MITARBEITER N EST PAS UN PROFIL de la Disposition : sa session porte
  // `drole: "mitarbeiter"`, un mot devant lequel la garde des portes se tait
  // (torwache.js). Le droit de signaler existait donc deja ; c est l ecran qui
  // manquait. Cette ligne nomme le compte, pas un profil de la matrice.
  profile: ["mitarbeiter"],
  tueren: [{
    weg: "Mitarbeiter > Heute",
    sicht: "heute", wirt: "src/legacy/App.jsx", anker: ["heute.abweichung.tor"],
  }],
  anker: QM4_MAM,
  ankerGabarit: [],
  rezepte: [
    {
      id: "ma-abw-r1",
      titel: "Le chantier de sa Schicht du jour est propose, et l ecran dit d ou il vient",
      gesten: [
        "Ouvrir l onglet Heute un jour ou il a une Schicht, puis ma.abweichung.oeffnen.",
        "Puis EFFACER le contenu de ma.abweichung.wo.",
      ],
      lesen: [
        "ma.abweichung.wo porte le chantier de sa Schicht du jour.",
        "ma.abweichung.wo-quelle est rendu et dit que la valeur vient de sa Schicht.",
        "Apres l effacement, ma.abweichung.wo reste VIDE et ma.abweichung.wo-quelle "
        + "disparait : une proposition qui revient des qu on la chasse est un champ "
        + "qu on ne peut pas corriger. ma.abweichung.senden refuse alors, et son title "
        + "nomme le chantier manquant.",
      ],
    },
    {
      id: "ma-abw-r2",
      titel: "Un signalement entre par la porte du registre, et revient avec son etat",
      gesten: [
        "ma.abweichung.oeffnen, remplir ma.abweichung.was, verifier ma.abweichung.wo et ma.abweichung.wann, puis ma.abweichung.senden.",
      ],
      lesen: [
        "Le panneau se ferme et ma.abweichung.fall porte le titre saisi.",
        "ma.abweichung.stand porte data-stand=\"erfasst\" : l etat vient du module, pas de l ecran.",
        "ma.abweichung.zahl monte d une unite.",
      ],
    },
    {
      id: "ma-abw-r3",
      titel: "Le bouton d envoi refuse, et il dit lequel de ses champs manque",
      gesten: ["ma.abweichung.oeffnen, puis laisser ma.abweichung.was vide."],
      lesen: ["ma.abweichung.senden est desactive, et son title nomme le champ qui manque."],
    },
    {
      id: "ma-abw-r4",
      titel: "Il ne voit que ce qu il a signale lui-meme",
      gesten: [
        "Faire naitre un dossier avec un autre compte (un profil qui tient le domaine).",
        "Rouvrir l onglet Heute avec le Mitarbeiter qui n a rien signale.",
      ],
      lesen: [
        "ma.abweichung.keine est rendu : la liste a ete lue, et elle ne porte rien de LUI.",
        "Le dossier d autrui n est PAS rendu, et ma.abweichung.ungelesen est absent.",
      ],
    },
    {
      id: "ma-abw-r5",
      titel: "Une liste non lue n est pas une liste vide",
      gesten: ["Ouvrir l onglet Heute avant que la lecture du registre ait repondu."],
      lesen: ["ma.abweichung.ungelesen porte « nicht gemessen » ; ma.abweichung.keine est ABSENT."],
    },
    {
      id: "ma-abw-r6",
      titel: "Le champ de la photo n existe que si l hote sait la ranger",
      gesten: ["Ouvrir ma.abweichung.panel sans que la coque passe `onFoto`."],
      lesen: ["ma.abweichung.foto est ABSENT : un bouton qui ne mene nulle part est pire qu un bouton absent."],
    },
  ],
});

// ------------------------------------------------------------
//  08.10.2026 · Wortlaut 455, lot C — LES ÉCRANS SMART QUI N'AVAIENT PAS
//  D'HÔTE : « Was hat Josan verhindert ? » (BilanzWoche, BilanzSchirm), le
//  tiroir de Josan, l'onglet « Heute » de l'assistant et l'ordre appelé
//  depuis l'écran (Wortlaut 456 ④). Même règle que les autres : chacun
//  n'entre que si son hôte le monte vraiment, sous son ancre de porte.
// ------------------------------------------------------------
const BILANZ_WOCHE = "src/modules/smart/components/BilanzWoche.jsx";
const ASSISTENT_FRAGE = "src/modules/assistent/components/AssistentFrage.jsx";
const bilanzWocheQuelle = readFileSync(join(RACINE, ...BILANZ_WOCHE.split("/")), "utf8");
const assistentQuelle = readFileSync(join(RACINE, ...ASSISTENT_FRAGE.split("/")), "utf8");
const bilanzGemountet = appQuelle.includes("<BilanzWoche") && appQuelle.includes('data-anker="lage.bilanz-tor"');
const bilanzListenGemountet = bilanzWocheQuelle.includes("<BilanzSchirm") && bilanzWocheQuelle.includes('data-anker="bilanz.tor"');
const tiroirGemountet = appQuelle.includes("<JosanTiroir") && appQuelle.includes(`data-anker="${SMART_ANKER.TIROIR_TOR}"`);
const heuteGemountet = assistentQuelle.includes("<HeuteReiter") && assistentQuelle.includes('data-anker="assistent.reiter"');
const befehlGemountet = assistentQuelle.includes("<AuftragKarte") && assistentQuelle.includes('data-anker="assistent.faden"');
const SMART_V2_C = "Wortlaut 455 lot C (tout ce qui manque est programmé), 456 (la coordination tranche), concept V5 SMART V2";
const LESER_PROFILE = ["master", "chefin", "teamleiter", "qm"];
const ALLE_DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];

if (bilanzGemountet) schirme.push({
  id: "bilanz",
  titel: "Was hat Josan verhindert ? — la semaine choisie et sa photo de la file",
  geboren: "2026-10-08",
  klausel: SMART_V2_C + " §9 et §12.6 ; la dette de la clause 385 (entscheidungenVorher)",
  phase: "Wortlaut 455, lot C",
  datei: BILANZ_WOCHE,
  profile: LESER_PROFILE,
  tueren: [{ weg: "SMART > Lage > Was hat Josan verhindert ?", sicht: "lage", wirt: "src/legacy/App.jsx", anker: ["lage.bilanz-tor"] }],
  anker: [SMART_ANKER.BILANZ_WOCHEN, SMART_ANKER.BILANZ_WOCHE,
    SMART_ANKER.BILANZ_WOCHEN_LEER, SMART_ANKER.BILANZ_WOCHEN_UNGELESEN],
  ankerGabarit: [],
  rezepte: [
    {
      id: "bilanz-r1",
      titel: "La première ouverture de la semaine pose la photo, une seule",
      gesten: ["Profil Geschäftsführung, ouvrir la Lage une première fois dans la semaine, puis la rouvrir."],
      lesen: [
        "bilanz.woche porte la semaine en cours ; le Verlauf a une seule ligne « Momentaufnahme der Aufgabenliste angelegt » pour cette semaine.",
        "Profil Einsatzleitung : lage.bilanz est ABSENT de sa Lage.",
      ],
    },
    {
      id: "bilanz-r2",
      titel: "Sans photo, aucun bilan inventé",
      gesten: ["Ouvrir la Lage avec un magasin state:smart-bilanz vide et une file non lue."],
      lesen: ["bilanz.wochen-leer est rendu, et bilanz-ungelesen dit « nicht gemessen », jamais zéro."],
    },
  ],
});

if (bilanzListenGemountet) schirme.push({
  id: "bilanz-listen",
  titel: "Was hat Josan verhindert ? — les cinq listes de la boucle fermée",
  geboren: "2026-10-08",
  klausel: SMART_V2_C + " §9",
  phase: "Wortlaut 455, lot C (l'écran du lot H, monté)",
  datei: "src/modules/smart/components/BilanzSchirm.jsx",
  profile: LESER_PROFILE,
  tueren: [{ weg: "SMART > Lage > Was hat Josan verhindert ?", sicht: "lage", wirt: BILANZ_WOCHE, anker: ["bilanz.tor"] }],
  anker: ["bilanz", "bilanz-ungelesen", "bilanz-liste", "bilanz-zahl", "bilanz-eintrag", "bilanz-stumm"],
  ankerGabarit: [],
  rezepte: [{
    id: "bilanz-listen-r1",
    titel: "Cinq listes, chacune lue ou dite non lue",
    gesten: ["Ouvrir la Lage d'un profil lecteur, une semaine après la première photo."],
    lesen: ["Cinq bilanz-liste (angenommen, verschwunden, vertagt, abgelehnt, geschlossen) ; chacune porte bilanz-zahl OU bilanz-stumm, jamais les deux."],
  }],
});

if (tiroirGemountet) schirme.push({
  id: "josan-tiroir",
  titel: "Le tiroir de Josan — le contexte de l'écran, ce que Josan y voit, la question sur place",
  geboren: "2026-10-08",
  klausel: SMART_V2_C + " §2.1",
  phase: "Wortlaut 455, lot C",
  datei: "src/modules/smart/components/JosanTiroir.jsx",
  profile: ALLE_DISPO,
  tueren: [{ weg: "Tout écran > bouton Josan", sicht: "plan", wirt: "src/legacy/App.jsx", anker: [SMART_ANKER.TIROIR_TOR] }],
  anker: [SMART_ANKER.TIROIR, SMART_ANKER.TIROIR_ZU, SMART_ANKER.TIROIR_KONTEXT, SMART_ANKER.TIROIR_SAETZE,
    SMART_ANKER.TIROIR_UNGELESEN, SMART_ANKER.TIROIR_STILL, SMART_ANKER.TIROIR_WEITERE, SMART_ANKER.TIROIR_LAGE,
    SMART_ANKER.TIROIR_FRAGE, SMART_ANKER.TIROIR_GANZ],
  ankerGabarit: [],
  rezepte: [
    {
      id: "tiroir-r1",
      titel: "La pastille compte CET écran, le tiroir s'ouvre sur lui",
      gesten: ["Sur le Wochenplan, lire la pastille de josan-knopf, puis cliquer josan-knopf."],
      lesen: ["josan-tiroir est ouvert sur le Wochenplan ; josan-tiroir-kontext porte « Schirm » et « Woche » ; le nombre de phrases de josan-tiroir-saetze plus josan-tiroir-weitere égale la pastille."],
    },
    {
      id: "tiroir-r2",
      titel: "Échap ferme, et l'écran n'a pas bougé",
      gesten: ["Ouvrir josan-tiroir, puis presser Échap."],
      lesen: ["josan-tiroir est absent ; l'adresse et la vue n'ont pas changé."],
    },
  ],
});

if (heuteGemountet) schirme.push({
  id: "assistent-heute",
  titel: "L'onglet « Heute » de l'assistant — le matin, le soir, les ordres permanents",
  geboren: "2026-10-08",
  klausel: SMART_V2_C + " §7.2 règle 6, clause 384 réponse 3 ; concept Assistent V4 §5",
  phase: "Wortlaut 455, lot C",
  datei: "src/modules/assistent/components/HeuteReiter.jsx",
  profile: ALLE_DISPO,
  tueren: [{ weg: "SMART > Josan-Assistent > Heute", sicht: "assistent", wirt: ASSISTENT_FRAGE, anker: ["assistent.reiter"] }],
  anker: ["assistent.heute", "assistent.heute.morgen", "assistent.heute.abend", "assistent.heute.dauer",
    "assistent.dauer", "assistent.dauer.leer", "assistent.dauer.faellig", "assistent.dauer.vorbereiten",
    "assistent.dauer.pause", "assistent.dauer.beenden", "assistent.dauer.neu", "assistent.dauer.anlegen"],
  ankerGabarit: [],
  rezepte: [{
    id: "heute-r1",
    titel: "Un ordre permanent dû se prépare et attend son oui",
    // WORTLAUT 473, LOT H2 (08.10.2026) — PRÉMISSE CORRIGÉE : un ordre créé avec une heure DÉJÀ passée se
    // planifie à la semaine suivante (naechsterTermin, dauerauftraege.js) et ne devient jamais dû. L'heure
    // se pose donc à la minute qui suit, et l'on attend qu'elle passe avant de recharger.
    gesten: ["Dans assistent.dauer.neu, écrire une phrase d'ordre, choisir le jour d'aujourd'hui et l'heure de la minute qui suit, assistent.dauer.anlegen ; attendre que cette heure passe, recharger ; cliquer assistent.dauer.vorbereiten."],
    lesen: ["La conversation s'ouvre sur assistent.befehl avec assistent.befehl.vorschau et assistent.befehl.ja ; rien n'est écrit avant le oui."],
  }],
});

if (befehlGemountet) schirme.push({
  id: "assistent-befehl",
  titel: "Un ordre appelé depuis l'écran de l'assistant, et son retour en arrière",
  geboren: "2026-10-08",
  klausel: "Wortlaut 456 ④ ; concept V5 SMART V2 §7.2 ; clause 384 réponse 10",
  phase: "Wortlaut 455, lot C",
  datei: "src/modules/assistent/components/AuftragKarte.jsx",
  profile: ALLE_DISPO,
  tueren: [{ weg: "SMART > Josan-Assistent > Unterhaltung", sicht: "assistent", wirt: ASSISTENT_FRAGE, anker: ["assistent.faden"] }],
  anker: ["assistent.befehl", "assistent.befehl.fehlt", "assistent.befehl.vorschau", "assistent.befehl.ja",
    "assistent.befehl.nein", "assistent.befehl.verworfen", "assistent.befehl.bericht",
    "assistent.befehl.zurueck-vorschau", "assistent.befehl.zurueck", "assistent.befehl.zurueck-bericht"],
  ankerGabarit: [],
  rezepte: [{
    id: "befehl-r1",
    titel: "Plane, puis rückgängig : la cellule redevient libre et la personne est prévenue",
    gesten: ["Taper « Plane <Name> am <Tag> in <Baustelle> als <Funktion> », assistent.befehl.ja, puis assistent.befehl.zurueck."],
    lesen: [
      "assistent.befehl.bericht porte une étape « durchgeführt » ; la cellule du Wochenplan porte le nom.",
      "assistent.befehl.zurueck-bericht porte « durchgeführt » ; la cellule est vide ; le Verlauf a schicht_entfernt avec rueckgaengig ; la personne a la cloche « Aus Schicht entfernt ».",
    ],
  }],
});

// ------------------------------------------------------------
//  08.10.2026 · WORTLAUT 474 — LE TÉLÉPHONE EN PORTRAIT, UNE RECETTE PAR ÉCRAN.
//  « C est quoi ca? L application n est pas responsive lorsque le  telephone
//  est en mode vertical.. ». Le relevé (docs/AUTOPILOT/RESPONSIVE-474/RELEVE.md,
//  scripts/handbuch/responsive-474-messen.mjs) a mesuré chaque entrée du
//  menu du harnais `?dev=dispo`, l'arrivée de chaque tuile de profil et
//  chaque onglet de `?dev=ma`, à 360 x 740, 375 x 812 et 412 x 915, clair et
//  sombre. Chaque écran mesuré reçoit ici la recette qui GARDE le portrait ;
//  le Wochenplan reçoit en plus celle de l'ordre. WORTLAUT 502 (08.10.2026,
//  10 h 45, « Ca doit etre en haut du tel ») : la rangée des dépliants,
//  repliée, AVANT la grille (338, 344) ; le lot 474 l'avait mise après, sans
//  que personne le demande. La liste est celle que le relevé a ouverte,
//  écrite ici : une vue qui disparaîtrait du menu laisserait sa recette
//  nommer une porte morte, et le relevé suivant le dirait.
// ------------------------------------------------------------
const HOCH474_FENSTER = "À 360 x 740, 375 x 812 et 412 x 915 (téléphone en portrait), en clair puis en sombre";
const HOCH474_LESEN = "La page ne défile pas en largeur (scrollWidth de la racine au plus innerWidth) et aucun élément "
  + "ne dépasse le bord droit hors d'un défileur ; aucun geste visible n'a moins de 44 px de haut ; aucun texte "
  + "n'est coupé sans un title qui le dise en entier ; aucun panneau de bureau (.geld-banner.reihe, .pa2) n'est "
  + "déplié hors de dispo.falten ; aucun geste répété d'une liste n'est un aplat d'or.";
const HOCH474_DISPO = [
  ["lage", "Lage"], ["assistent", "Josan-Assistent"], ["entscheidungen", "Entscheidungen"],
  ["gfcockpit", "Zahlen-Cockpit"], ["berichte", "Berichte"], ["koord", "Koordination"],
  ["todosall", "Alle Aufgaben"], ["ziele", "Ziele"], ["ueberwachung", "Überwachung"], ["cockpit", "Cockpit"],
  ["monat", "Monat & Statistik"], ["finanzen", "Kosten & Erlöse"], ["rentab", "Rentabilität je Baustelle"],
  ["statzuord", "Kosten-Zuordnung"], ["statkosten", "Kostenmodell"], ["defizit", "Wirtschaft"],
  ["plan", "Wochenplan"], ["quartal", "Wochen-Übersicht"], ["bilanz", "Wochenbilanz"],
  ["postfach", "Baustellen-Postfach"], ["datencenter", "Datencenter"], ["fuel", "Kraftstoff"],
  ["material", "Material"], ["matverfolgung", "Material-QR"], ["ln", "Leistungsnachweise"],
  ["notation", "Notation & Stellungnahme"], ["wa", "WhatsApp"], ["unbest", "Bestätigungen (Dispo)"],
  ["durchfuehrung", "Durchführung"], ["msgs", "Mitteilungen"], ["antr", "Anträge"],
  ["abwesenheiten", "Abwesenheiten"], ["todos", "Meine Aufgaben"], ["unterkunft", "Unterkunft"],
  ["fahrgemeinschaft", "Fahrgemeinschaft"], ["fzliste", "Fahrzeugliste"], ["fzzuord", "Auto und Mitarbeiter"],
  ["fzprotokoll", "Übergabe-Protokolle"], ["fzpostfach", "Fahrzeugpostfach"], ["fzfuehrerschein", "Führerscheine"],
  ["fzadac", "ADAC"], ["fzwartung", "TÜV & Wartung"], ["fzereignis", "Ereignisse"],
  ["fzfahrten", "Fahrten je Fahrzeug"], ["fzversicherung", "Versicherung"], ["fzkosten", "Kfz-Kosten"],
  ["dokumente", "Dokumente & Befähigungen"], ["schulungen", "Schulungen"], ["urlaubverw", "Urlaub"],
  ["bestaetigungen", "Bestätigungen"], ["kosten", "Kosten"], ["psakleidung", "PSA & Kleidung"],
  ["medizinisch", "Medizin. Unterlagen"], ["lohnauto", "Lohn"], ["lohn", "Lohnabrechnungen"],
  ["lohnmonat", "Lohn-Monat"], ["loehne", "Stundenlöhne"], ["speicher", "Speicher"], ["stamm", "Stammdaten"],
  ["projekte", "Projekte & Nachträge"], ["qmcockpit", "QM-Übersicht"], ["abweichungen", "Abweichungen & Maßnahmen"],
  ["auditmappe", "Audit-Mappe"], ["dokumentation", "Dokumentation"], ["verlauf", "Verlauf"],
  ["diagnose", "System-Health"], ["konto", "Mein Konto"], ["showroom", "Showroom"],
];
const HOCH474_MA = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];
schirme.push({
  id: "telefon-hochformat-474",
  titel: "Le téléphone en portrait : chaque écran tient dans sa largeur, au Wochenplan la Dispo repliée au-dessus de la grille (502)",
  geboren: "2026-10-08",
  klausel: "474 (dans la suite de 403, 405, 442, 443, 444, 447, 453, 457, 469)",
  phase: "Wortlaut 474",
  datei: "src/modules/einsatzsteuerung/components/DispoFalten.jsx",
  profile: ["mitarbeiter", ...ALLE_DISPO.filter((p) => p !== "mitarbeiter")],
  tueren: [
    { weg: "PLANUNG > Wochenplan, au téléphone en portrait", sicht: "plan", wirt: "src/legacy/App.jsx", anker: ["wochenplan.raster"] },
    { weg: "Chaque entrée du menu, au téléphone en portrait", sicht: "lage", wirt: "src/legacy/App.jsx", anker: ["schale-schirm-titel"] },
    { weg: "?dev=ma, la barre des onglets du Mitarbeiter, au téléphone en portrait", sicht: "ma", wirt: "src/legacy/App.jsx", anker: ["ma-tabbar"] },
  ],
  anker: ["dispo.falten", "dispo.falte", "dispo.falte.kopf", "dispo.falte.zahl", "dispo.falte.koerper"],
  ankerGabarit: [],
  rezepte: [
    {
      id: "hoch474-wochenplan-reihe",
      titel: "Au téléphone, la Dispo vient d'abord, repliée, la grille après (502)",
      gesten: [HOCH474_FENSTER + ", ouvrir le Wochenplan, ne pas défiler : dispo.falten est dans le premier écran ; toucher un dispo.falte.kopf, puis la ligne du Planungsassistent ; puis défiler jusqu'à wochenplan.raster."],
      lesen: [
        "dispo.falten commence dans le premier écran, sous le Nur-Lesen et les gestes de la semaine, AVANT wochenplan.raster (502, dans la suite de 338 et 344) ; aucun .geld-banner, .pa2 ni josan-band déplié ne se trouve hors de la rangée.",
        "wochenplan.raster vient APRÈS dispo.falten, à au plus un écran et demi sous le haut de la page (les dépliants repliés) ; chaque dispo.falte est fermée, une ligne de 48 px avec son titre en petite capitale, dispo.falte.zahl à droite quand le panneau a un compte, un chevron.",
        "Ouvert, un dispo.falte.koerper a une hauteur au plus min(56vh, 480px) et défile à l'intérieur ; le panneau n'y porte ni cadre ni titre double.",
        "La ligne du Planungsassistent ouvre le tiroir (planung.tiroir) ; planung.woche-vorschlagen y vit, à l'encre, jamais en aplat d'or.",
        "Au bureau (1280 x 900), l'ordre d'hier : les panneaux au-dessus de la grille, aucun dispo.falten dans la page.",
      ],
    },
    {
      id: "hoch474-wochenplan-woche",
      titel: "La barre de la semaine tient dans la largeur, ses deux flèches comprises",
      gesten: [HOCH474_FENSTER + ", ouvrir le Wochenplan et lire la barre de la semaine au-dessus de wochenplan.raster."],
      lesen: ["Le bouton de la semaine suivante est entièrement dans l'écran (bord droit au plus innerWidth) ; le libellé de la semaine s'ellipse s'il le faut et son title la dit en entier."],
    },
    ...HOCH474_DISPO.map(([vue, label]) => ({
      id: "hoch474-" + vue,
      titel: label + " tient au téléphone en portrait",
      gesten: [HOCH474_FENSTER + ", ouvrir « " + label + " » (vue " + vue + ") par son entrée du menu ; schale-schirm-titel porte son titre."],
      lesen: [HOCH474_LESEN],
    })),
    ...HOCH474_MA.map((tab) => ({
      id: "hoch474-ma-" + tab,
      titel: "L'onglet " + tab + " du Mitarbeiter tient au téléphone en portrait",
      gesten: [HOCH474_FENSTER + ", ouvrir ?dev=ma et l'onglet ma-tab-" + tab + " de ma-tabbar."],
      lesen: [HOCH474_LESEN],
    })),
  ],
});

const BEDINGTE_IDS = ["ma-dokument", "ln-postfach", "pflichten-deckung", "machbarkeit", "datencenter-nachweis-paket",
  "nk-register", "qm-uebersicht", "ma-abweichung", "erfahrung-karte", "lage",
  "bilanz", "bilanz-listen", "josan-tiroir", "assistent-heute", "assistent-befehl"];
const neuIds = new Set([...schirme.map((s) => s.id), ...BEDINGTE_IDS]);
const neu = {
  ...alt,
  erzeugtAm: "2026-09-30",
  quelle: "src/__tests__/schirme-nach-abbildung.test.js · écrit par scripts/v10/register-schirme-p5.mjs",
  // 01.10.2026 · S6 — `erfahrung.wirt` est l'ancre de porte des TROIS hôtes de
  // la carte « Erfahrung » ; elle n'est déclarée partagée que si la carte est
  // au registre, sinon la déclaration mentirait.
  // 07.10.2026 · clause 407 : le titre de l'écran est la porte de la
  // navigation (N1, N2) et de la feuille des raccourcis (N5).
  // 08.10.2026 · Wortlaut 474 : la barre des onglets du Mitarbeiter ouvre la
  // Sakra-Mappe ET les recettes du portrait.
  gemeinsameWirtAnker: ["phasec.voile", "phasec.panel", "schale-schirm-titel", "menue-oeffnen", "ma-tabbar",
    // 13.10.2026 — la case du raster ouvre TROIS écrans (le Schicht-Detail, sa
    // section Nachweis, la bande Material) : un hôte qui n'a qu'une case ne
    // s'en invente pas trois pour satisfaire un banc, le partage se déclare.
    "wochenplan.karte",
    ...(erfahrungGemountet ? [ERFAHRUNG_WIRT_ANKER] : [])],
  // 13.10.2026 — UN ORDRE STABLE, PARCE QUE CE FICHIER EST PARTAGÉ. Écrire
  // les régénérées à la fin suffisait à remuer 7 300 lignes pour quatre lignes
  // de sens, et un diff illisible cache ce qu'il porte. Rien ne dépend de
  // l'ordre (tous les lecteurs vont par `id`), donc on le trie.
  schirme: [...alt.schirme.filter((s) => !neuIds.has(s.id)), ...schirme]
    .sort((a, b) => String(a.id).localeCompare(String(b.id))),
};
writeFileSync(ZIEL, JSON.stringify(neu, null, 1) + "\n", "utf8");
console.log(`${neu.schirme.length} écrans au registre (${alt.schirme.length} avant), `
  + `${neu.schirme.reduce((n, s) => n + (s.anker || []).length, 0)} ancres d'écran, `
  + `${neu.schirme.reduce((n, s) => n + (s.rezepte || []).length, 0)} recettes.`);
if (!lnPostfachGemountet) {
  console.log("ln-postfach N'EST PAS au registre : "
    + lnPostfachFehlendeWirte.map((w) => `${w.datei} ne monte pas <LnPostfach> sous l'ancre ${w.anker}`).join(" ; ")
    + ". L'écran existe (src/modules/ln/components/LnPostfach.jsx) ; tant qu'une de ses "
    + "deux portes manque, le registre ne l'affirme pas. Relancer ce script après : "
    + "l'écran entrera seul.");
}
if (!erfahrungGemountet) {
  console.log("erfahrung-karte N'EST PAS au registre : "
    + erfFehlend.map((w) => `${w.datei} ne monte pas <ErfahrungAbschnitt> sous l'ancre ${ERFAHRUNG_WIRT_ANKER}`).join(" ; ")
    + ". La carte existe (src/modules/erfahrung/components/ErfahrungAbschnitt.jsx) ; relancer "
    + "ce script après : elle entrera seule.");
}
if (!pflichtenGemountet) {
  console.log("pflichten-deckung N'EST PAS au registre : " + PFL_WIRT + " ne monte pas "
    + "<PflichtenDeckung> avec sa recherche autorisée (nachweiseFuer). La lecture existe "
    + "(src/modules/pflichten/components/PflichtenDeckung.jsx) ; tant que son hôte ne la "
    + "monte pas AVEC sa source, le registre ne l'affirme pas. Relancer ce script après : "
    + "elle entrera seule.");
}
if (!nkRegisterGemountet) {
  console.log("nk-register N'EST PAS au registre : " + APP_JSX + " ne monte pas encore "
    + "<NkRegister> sous la vue « abweichungen ». L'ecran existe "
    + "(src/modules/audit/components/NkRegister.jsx), sa feuille, ses mots dans les six "
    + "langues et son banc a dix-sept cas aussi ; sa porte appartient a l'integrateur "
    + "(entree de menu et ligne d'hote). Relancer ce script apres : l'ecran entrera seul.");
}
if (!qmUebersichtGemountet) {
  console.log("qm-uebersicht N'EST PAS au registre : " + APP_JSX + " ne monte pas encore "
    + "<QmUebersicht> sous la vue « qmcockpit ». L ecran existe "
    + "(src/modules/audit/components/QmUebersicht.jsx), sa feuille, ses mots dans les six "
    + "langues et son banc a seize cas aussi. Il manque la ligne d hote OU son ancre "
    + "de porte : <div data-anker=\"qmcockpit.tor\"> autour du montage. "
    + "Relancer ce script apres : l ecran entrera seul.");
}
if (!maAbweichungGemountet) {
  console.log("ma-abweichung N'EST PAS au registre : " + APP_JSX + " ne monte pas encore "
    + "<MaAbweichungMelden> dans l onglet Heute. L ecran existe "
    + "(src/modules/audit/components/MaAbweichungMelden.jsx), sa feuille, ses seize mots dans "
    + "les six langues et son banc a onze cas aussi. Il manque la ligne d hote OU son "
    + "ancre de porte : <div data-anker=\"heute.abweichung.tor\"> autour du montage. "
    + "Relancer ce script apres : l ecran entrera seul.");
}
if (!dcPaketGemountet) {
  console.log("datencenter-nachweis-paket N'EST PAS au registre : " + DC_VIEW + " ne monte pas encore "
    + "<" + DC_PAKET_BAUTEIL + ">. Le panneau existe (src/modules/datencenter/components/"
    + "DatencenterNachweisPaket.jsx), sa logique et son banc aussi ; sa porte est une ligne d'hôte "
    + "(rapport K2). Relancer ce script après : l'écran entrera seul.");
}
if (!maDokumentGemountet) {
  console.log("ma-dokument N'EST PAS au registre : src/legacy/App.jsx ne monte pas encore "
    + "<MaDokument> sous l'ancre ma-dokument-tor. L'écran existe "
    + "(src/components/MaDokument.jsx) ; sa porte reste à poser par l'intégrateur "
    + "(rapport M1, section « api »). Relancer ce script après : l'écran entrera seul.");
}
