// ============================================================
//  RONDE RESPONSIVE — 04.09.2026, 20 h 25.
//  Proprietaire : « rends d'urgence toute l'application mobile responsive,
//  c'est tres tres moche ».
//
//  CE BANC JUGE LES VUES DE LA DISPOSITION qui vivent encore dans
//  `src/legacy/App.jsx` : Wochenplan (WochenboardGrid + PlanEdit),
//  Wochen-Übersicht (QuartalView), Wochenbilanz (Bilanz), Lohnabrechnungen
//  (LohnView), Lohn-Monat (LohnMonatView), Stundenlöhne (LohnSaetze),
//  Speicher (SpeicherView), Stammdaten, Mitteilungen (MsgsView),
//  WhatsApp (WhatsAppExport), Anträge (Antraege).
//
//  POURQUOI UNE LECTURE DE SOURCE ET PAS UN RENDU. Ces onze fonctions ne
//  sont pas exportees : elles vivent au milieu d'un fichier de 12 500
//  lignes qui monte tout le contexte de l'application (repositories, i18n,
//  session, notifications). Les monter une par une pour mesurer une largeur
//  couterait plus cher que la regle qu'on veut tenir — et jsdom ne calcule
//  de toute facon aucune media query. Ce qu'on peut prouver ici, on le
//  prouve exactement : le VOCABULAIRE de mise en page ecrit dans le JSX.
//  Ce que le CSS fait de ce vocabulaire est juge par `design.klassen-
//  existieren` et par les sondes d'ecran (a9-r08, chrome-handy-daumen).
//
//  LES CINQ REGLES DU BRIEF, une par `it` :
//   (a) toute `<table className="tbl…">` du territoire vit dans un
//       `.table-scroll` (loi L3) — ou porte sa forme carte `.tbl-karten`.
//   (b) aucune largeur en px dans le JSX du territoire
//       (`style={{width|maxWidth|minWidth: <nombre>}}`) et aucune grille
//       figee en px.
//   (c) les rangees d'actions passent par les rangees repliables de la
//       maison (`.kf-lt-akt`, `.plan-toolbar`, `.rowbtns`, `.sec-act`…).
//   (d) le formulaire de televersement des Lohnabrechnungen garde ses
//       `.lbl` — etiquette AU-DESSUS du champ (regle 5 du brief).
//   (e) toute classe NEUVE employee par ce territoire est accompagnee
//       d'une classe qui existe deja : sans le CSS, l'element garde une
//       mise en forme, et `design.klassen-existieren` reste vert.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = path.resolve(process.cwd(), "src/legacy/App.jsx");
const SRC = quelle();

// Les onze vues confiees a ce couloir, plus les deux fonctions filles du
// Wochenplan (la mosaique et les jours) qui vivent a cote de PlanEdit.
const TERRITOIRE = [
  "WochenboardGrid", "PlanEdit", "Bilanz", "FuelSec", "QuartalView",
  "WhatsAppExport", "Antraege", "MsgsView", "LohnView", "LohnSaetze",
  "SpeicherView", "LohnMonatView", "Stammdaten",
];

/** Le corps d'une fonction de premier niveau : de sa declaration jusqu'a la
 *  declaration suivante en colonne 0 (`function` / `const X=` / `export`).
 *  Le fichier n'imbrique aucune de ces treize fonctions. */
function corps(nom) {
  const debut = SRC.search(new RegExp(`^(?:export )?function ${nom}\\s*\\(`, "m"));   // T36 : un écran sorti d'App.jsx s'exporte
  if (debut < 0) return null;
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |function |const [A-Za-z_$])/m);
  return suite < 0 ? reste : reste.slice(0, suite);
}

const CORPS = Object.fromEntries(TERRITOIRE.map((n) => [n, corps(n)]));

/** Le code SANS ses commentaires — ni `/* … *\/` ni `// …`. Une garde qui
 *  cherche une faute dans du code doit juger le code ; une phrase qui
 *  EXPLIQUE la faute disparue n'est pas la faute. */
const sansKommentare = (s) =>
  String(s).replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

describe("les vues Dispo du legacy tiennent sur un telephone de 390 px", () => {
  it("les treize fonctions du territoire existent encore sous ce nom", () => {
    // Si une fonction est renommee, ce banc cesserait de juger en silence.
    expect(TERRITOIRE.filter((n) => !CORPS[n])).toEqual([]);
  });

  // ---- (a) loi L3 : aucune table nue -------------------------------------
  it("chaque table du territoire vit dans un .table-scroll ou porte sa forme carte", () => {
    const nues = [];
    for (const nom of TERRITOIRE) {
      const src = CORPS[nom] || "";
      // On lit chaque `<table className="…">` et on regarde les 260
      // caracteres qui PRECEDENT : le cadre defilant de la maison s'ouvre
      // toujours sur la meme ligne ou juste au-dessus.
      for (const m of src.matchAll(/<table className="([^"]*)"/g)) {
        const avant = src.slice(Math.max(0, m.index - 260), m.index);
        const dansCadre = /className="[^"]*\b(?:table-scroll|matrix-scroll|k2-teamwrap|tblwrap|tbl-wrap)\b/.test(avant);
        const carte = /\btbl-karten\b/.test(m[1]);
        if (!dansCadre && !carte) nues.push(`${nom}: <table class="${m[1]}">`);
      }
    }
    expect(nues,
      "une table plus large que l'ecran hors de son cadre pousse le corps de page (loi L1)")
      .toEqual([]);
  });

  it("la table MITARBEITER des Stammdaten devient une carte par personne sous 620 px", () => {
    const src = CORPS.Stammdaten;
    // Le cadre porte les deux classes : l'ancienne (les sondes lisent
    // `.table-scroll table`) et la neuve qui libere la hauteur en carte.
    expect(src).toMatch(/className="table-scroll ts-karten"><table className="tbl tbl-karten stamm-mitarbeiter"/);
    // Chaque colonne rend son en-tete a la cellule : c'est l'etiquette de la
    // carte. Huit colonnes, sept portent une donnee (la huitieme est le ×).
    const lbls = [...src.matchAll(/data-lbl=(?:\{tt\("([^"]+)"\)\}|"([^"]+)")/g)]
      .map((m) => m[1] || m[2]);
    for (const attendu of ["Name", "Startpunkt", "Telefon", "Geburtstag", "E-Mail", "Urlaub/J."])
      expect(lbls, `la colonne « ${attendu} » perd son etiquette en carte`).toContain(attendu);
  });

  it("les tables de LECTURE a quatre ou cinq colonnes prennent la forme carte", () => {
    // Wochenbilanz §03 (Mitarbeiter de la semaine) et Lohn-Monat
    // (Wochen-Verlauf) : le brief prefere la carte au defilement lateral.
    expect(CORPS.Bilanz).toMatch(/table-scroll ts-karten/);
    expect(CORPS.Bilanz).toMatch(/data-lbl=\{tt\("Netto Std\."\)\}/);
    expect(CORPS.LohnMonatView).toMatch(/table-scroll ts-karten/);
    expect(CORPS.LohnMonatView).toMatch(/data-lbl=\{tt\("Brutto €"\)\}/);
  });

  // ---- (b) rien en px dans le JSX ----------------------------------------
  it("aucune largeur en px n'est ecrite dans le JSX du territoire", () => {
    const fautes = [];
    for (const nom of TERRITOIRE) {
      // 30.09.2026 · P5 — CETTE GARDE JUGEAIT SA PROPRE EXPLICATION. Un
      // commentaire de PlanEdit cite les deux regles de feuille qui
      // remplacent un style en ligne retire (« margin-left:0, width:100% ») :
      // le balayage y lisait « width:100 » et condamnait la PHRASE qui dit
      // pourquoi il n'y a plus de largeur en dur. Le meme defaut que la garde
      // des tailles a paye le 30.09. On juge le CODE : les commentaires
      // partent d'abord, et le temoin ci-dessous prouve que les dents
      // restent.
      const src = sansKommentare(CORPS[nom] || "");
      // `style={{minWidth:78}}` / `{width:110}` / `{maxWidth:240}` :
      // une largeur en px dans le JSX ne connait pas la taille de l'ecran.
      for (const m of src.matchAll(/\b(width|maxWidth|minWidth)\s*:\s*(\d+)\b/g))
        fautes.push(`${nom}: ${m[1]}:${m[2]}`);
    }
    expect(fautes,
      "les largeurs se nomment en classes (.w-menge, .w-kurz, .w-name…), jamais en px dans le JSX")
      .toEqual([]);
    // TEMOIN : la garde voit toujours une vraie largeur, et ne voit plus
    // celle qu'un commentaire cite.
    const vrai = sansKommentare('const a = <i style={{minWidth:78}}/>;');
    expect(/\b(width|maxWidth|minWidth)\s*:\s*(\d+)\b/.test(vrai), "une vraie largeur est vue").toBe(true);
    const kommentiert = sansKommentare("/* on a retire width:100% d'ici */\nconst b = 1;");
    expect(/\b(width|maxWidth|minWidth)\s*:\s*(\d+)\b/.test(kommentiert),
      "une largeur citee dans un commentaire ne l'est plus").toBe(false);
  });

  it("aucune grille de colonnes figee en px n'est ecrite dans le JSX du territoire", () => {
    const fautes = [];
    for (const nom of TERRITOIRE) {
      const src = CORPS[nom] || "";
      for (const m of src.matchAll(/gridTemplateColumns\s*:\s*("|`)([^"`]*)\1/g))
        if (/\d+px/.test(m[2])) fautes.push(`${nom}: ${m[2]}`);
    }
    expect(fautes, "une grille `1fr 150px 1fr auto` ne replie pas — elle deborde").toEqual([]);
  });

  // ---- (c) les rangees d'actions replient --------------------------------
  it("les rangees d'actions du territoire passent par une rangee repliable de la maison", () => {
    // `.kf-lt-akt`, `.plan-toolbar`, `.rowbtns`, `.sec-act`, `.wax-bar`,
    // `.kf-item-h` portent toutes `flex-wrap:wrap` dans styles.js.
    const REPLIABLES = /\b(kf-lt-akt|plan-toolbar|rowbtns|sec-act|wax-bar|wax-dbtns|kf-item-h|drow|fsearch-bar|lohn-form|antr-btns)\b/;
    for (const nom of ["PlanEdit", "LohnSaetze", "LohnView", "LohnMonatView",
      "QuartalView", "SpeicherView", "WhatsAppExport"]) {
      expect(REPLIABLES.test(CORPS[nom] || ""),
        `${nom} n'emploie aucune rangee repliable — ses boutons sortiront de l'ecran`).toBe(true);
    }
    // Le reglage des Zusätze (Stundenlöhne) est bien dans `.kf-lt-akt`.
    expect(CORPS.LohnSaetze).toMatch(/className="kf-lt-akt no-print"/);
  });

  it("la barre d'outils du Wochenplan et le bandeau Simulation restent des rangees repliables", () => {
    // Les sondes d'ecran (a9-r08, lohn-*) lisent `.plan-toolbar` et
    // `.plan-toolbar .seg2 button` : ces ancres ne bougent pas.
    expect(CORPS.PlanEdit).toMatch(/className="plan-toolbar no-print"/);
    expect(CORPS.PlanEdit).toMatch(/className="geld-banner no-print reihe"/);
    // La mosaique des jours garde son cadre defilant : sur telephone les
    // sept colonnes glissent DANS le cadre, le corps de page ne bouge pas.
    expect(CORPS.WochenboardGrid).toMatch(/className="wm-scroll"/);
    // Wortlaut 374 (07.10.2026) : la grille est en lignes, une Baustelle par ligne.
    // Wortlaut 411 : sans colonne d etiquette, chaque ligne porte son bandeau
    // (classe wm-linien en plus) ; la regle mesuree reste la meme.
    expect(CORPS.WochenboardGrid).toMatch(/className="wm-grid wm-zeilen( wm-linien)?"/);
    // La Wochen-Übersicht garde sa premiere colonne figee (`.stick`).
    expect(CORPS.QuartalView).toMatch(/className="matrix-scroll"/);
    expect(CORPS.QuartalView).toMatch(/className="stick"/);
  });

  // ---- (d) les formulaires portent leurs etiquettes -----------------------
  it("le formulaire « Lohnabrechnung hochladen » garde ses .lbl au-dessus des champs", () => {
    const src = CORPS.LohnView;
    expect(src).toMatch(/className="lohn-form"/);
    for (const champ of ["Mitarbeiter", "Monat", "Datei"])
      expect(src, `le champ « ${champ} » n'a plus d'etiquette`)
        .toMatch(new RegExp(`className="lbl">\\{tt\\("${champ}"\\)\\}`));
    // Les largeurs sont NOMMEES, pas en px (`.w-kurz`, `.w-monat`).
    expect(src).toMatch(/className="inp w-kurz"/);
    expect(src).toMatch(/className="inp w-monat"/);
  });

  // ---- (e) aucune classe neuve orpheline ---------------------------------
  it("chaque classe neuve de ce territoire est accompagnee d'une classe qui existe deja", () => {
    // Les six classes posees par cette ronde. Sans le CSS de la session,
    // l'element garde la mise en forme de sa classe compagne — il ne tombe
    // jamais nu, et `design.klassen-existieren` (qui ne juge que les classes
    // SEULES sur leur element) reste vert.
    const NEUVES = {
      "row2-eng": "row2",
      "k2-in-uk": "k2-in",
      "w-vertrag": "inp",
      "w-name": "inp",
      "ts-karten": "table-scroll",
      "tbl-karten": "tbl",
    };
    const orphelines = [];
    for (const nom of TERRITOIRE) {
      const src = CORPS[nom] || "";
      for (const m of src.matchAll(/className="([^"{}]*)"/g)) {
        const jetons = m[1].split(/\s+/).filter(Boolean);
        for (const j of jetons) {
          const compagne = NEUVES[j];
          if (compagne && !jetons.includes(compagne))
            orphelines.push(`${nom}: "${m[1]}" — .${j} sans .${compagne}`);
        }
      }
    }
    expect(orphelines).toEqual([]);
    // Et elles sont bien employees : un banc qui ne voit rien ne prouve rien.
    const tout = TERRITOIRE.map((n) => CORPS[n] || "").join("\n");
    for (const j of Object.keys(NEUVES))
      expect(tout, `.${j} n'est employee nulle part`).toContain(j);
  });

  // ---- garde-fous : ce que les autres bancs et les sondes lisent ---------
  it("les ancres lues par les sondes d'ecran sont intactes", () => {
    // `chrome-handy-daumen` et `_lohn-urteil` lisent ces selecteurs.
    expect(CORPS.LohnSaetze).toMatch(/<table className="tbl loehne">/);
    expect(CORPS.LohnSaetze).toMatch(/className="inp cell lohn"/);
    expect(CORPS.Stammdaten).toMatch(/<table className="tbl tbl-karten(?: [^"]+)?">/);
    expect(CORPS.LohnMonatView).toMatch(/className="seg2"/);
    // Mitteilungen : la bascule liste ↔ fil du telephone (≤ 820 px).
    expect(CORPS.MsgsView).toMatch(/className=\{"msgs-layout m-"\+mobV\}/);
    expect(CORPS.MsgsView).toMatch(/className="msg-back"/);
    // WhatsApp : la grille liste + detail replie en une colonne a 760 px.
    expect(CORPS.WhatsAppExport).toMatch(/className="wax-grid"/);
  });
});
