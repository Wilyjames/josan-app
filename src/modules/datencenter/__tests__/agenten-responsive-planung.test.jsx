// ============================================================
//  04.09.2026, 20 h 25 — RONDE « RESPONSIVE », TERRITOIRE PLANUNG.
//  Proprietaire : « rends d'urgence toute l'application mobile responsive,
//  c'est très très moche ».
//
//  CE QUE J'AI VU, ET OÙ. L'écran a été photographié en production à
//  390 px de large (outil scripts/v10/tmp/handy-schau.mjs, profil de
//  lecture du couloir schau-3, sortie C:\Users\wilfr\JosanV10\schau\).
//  Le corps de page ne débordait PAS (largeurCorps = 390, DEBORDE
//  absent) : la loi L1 tenait déjà, grâce au filet de sécurité de
//  styles.js (`.table-scroll{overflow:auto}` + le bloc « V20 »).
//  Ce qui ne tenait pas, c'est la LECTURE : sur le Datencenter, la
//  grille « Kategorie · Dokument · Zuordnung · Datum · Von · Stand ·
//  Aktionen » — SEPT colonnes, vingt-et-une lignes — ne montrait que
//  DEUX colonnes et demie ; le nom du document, la seule chose qu'on
//  cherche, était coupé au bord du cadre. Idem pour le
//  LÖSCH-PROTOKOLL (34 lignes × 7), l'ECHTZEIT-ÜBERSICHT du Material
//  (8 colonnes), le journal du Material (8), la Sakra-Qualität du LN
//  (6) et les trois tableaux du Baustellen-Postfach.
//
//  LA RÈGLE APPLIQUÉE (brief, règle 1) : un tableau plus large que
//  l'écran vit AU MINIMUM dans `.table-scroll` ; là où la LECTURE
//  prime, il se replie en CARTES sous 620 px. La forme carte se pose
//  sans dupliquer une seule ligne de DOM : le cadre porte
//  `.tbl-karten` à côté de `.table-scroll`, chaque `<td>` porte son
//  étiquette dans `data-l`, et le CSS (rendu en `css_manquant`)
//  transforme `<tr>` en carte et `<td>` en paire étiquette/valeur.
//
//  POURQUOI PAS UNE DEUXIÈME LISTE EN DOUBLE. Sept sondes d'écran
//  lisent ces pages (a9-r02, a9-r07, a9-r11, a9-r15, a9-r20, a9-r21,
//  a9-r22, e-ln-lohn-ecrans). Elles comptent des `<table>`, des
//  `tbody tr`, des colonnes, des boutons « Ansehen », des en-têtes
//  `thead th`. Dupliquer la liste doublerait chacun de ces comptes.
//  Elles mesurent TOUTES leur contenu à 1280 px (la matrice de l'Œil
//  ne vient qu'après, et rend le viewport dans son `finally`) : la
//  forme carte, qui n'existe que sous 620 px, ne croise donc jamais
//  leur regard. Le tableau reste un tableau là où elles lisent.
//
//  CE QUE CE BANC PROUVE. Il LIT LA SOURCE des seize composants du
//  territoire — aucun d'eux ne se rend hors d'un contexte lourd
//  (hooks de repository, react-query, session) et le dépôt n'a ni
//  jsdom ni @testing-library : c'est le même choix que les bancs
//  voisins `agenten-bauD-*`. Cinq faits, un par point du brief :
//    (a) tout `<table className="tbl">` du territoire vit dans un
//        cadre `.table-scroll`, et celui qui porte `.tbl-karten` a
//        une étiquette `data-l` sur CHACUNE de ses cellules ;
//    (b) plus une seule largeur/hauteur en px dans le JSX ;
//    (c) les rangées d'actions passent par `.kf-lt-akt` ;
//    (d) les champs des formulaires ont leur `.lbl` au-dessus ;
//    (e) toute classe neuve est TOUJOURS accompagnée d'une classe
//        qui existe déjà dans styles.js (le banc
//        design.klassen-existieren ne juge que les classes seules).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { lmvQuelle } from "../../ln/__tests__/_ln-struktur-a.js";

const RACINE = path.resolve(process.cwd(), "src", "modules");

/** Les six territoires de la ronde, et leurs composants. */
const TERRITOIRE = ["dateien", "datencenter", "kraftstoff", "material", "ln", "notation"];

const dateien = () => TERRITOIRE.flatMap((m) => {
  const dir = path.join(RACINE, m, "components");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".jsx"))
    // M9 (03.12) LN-STRUKTUR A : l'écran LN = la vue + ses deux cartes (EintragKarte, BoxKarte, sorties telles quelles) — les
    // repères cherchés « dans LnManagementView » le sont dans les trois ; les cartes restent AUSSI lues comme fichiers (b, e).
    .map((f) => ({ modul: m, nom: `${m}/${f}`, pfad: path.join(dir, f), src: `${m}/${f}` === "ln/LnManagementView.jsx" ? lmvQuelle() : readFileSync(path.join(dir, f), "utf8") }));
});

const ALLE = dateien();

describe("ronde responsive · PLANUNG — les six écrans tiennent dans 390 px", () => {
  it("le banc regarde bien les seize composants du territoire (sinon il ne prouve rien)", () => {
    // Un banc vert sur zéro fichier n'est pas un vert (K-1928, même doctrine
    // que la loi du pouce) : le compte se dit, et chaque module est là.
    expect(ALLE.length, "aucun composant lu").toBeGreaterThanOrEqual(16);
    for (const m of TERRITOIRE)
      expect(ALLE.some((f) => f.modul === m), `module ${m} absent du banc`).toBe(true);
  });

  // ------------------------------------------------------------
  //  (a) LES TABLEAUX
  // ------------------------------------------------------------
  it("(a) tout tableau du territoire vit dans un cadre à défilement (loi L3)", () => {
    const nus = [];
    for (const f of ALLE) {
      for (const m of f.src.matchAll(/<table className="tbl"/g)) {
        // Le cadre est ouvert JUSTE avant la balise : on lit les 200
        // caractères qui précèdent, comme le fait la sonde à l'écran en
        // remontant les ancêtres à `overflow-x`.
        const avant = f.src.slice(Math.max(0, m.index - 200), m.index);
        if (!/className="table-scroll/.test(avant)) nus.push(`${f.nom}: <table> sans .table-scroll`);
      }
    }
    expect(nus, "un tableau sans cadre pousse la page entière (L1 tombe avec L3)").toEqual([]);
  });

  it("(a) les tableaux de LECTURE portent la forme carte, étiquette par cellule", () => {
    // Les six tableaux dont la lecture prime — nommés, pour qu'un rouge dise
    // lequel a perdu sa forme carte.
    const attendus = [
      ["datencenter/DatencenterView.jsx", 2],   // les 21 documents + le LÖSCH-PROTOKOLL
      ["datencenter/DokumentWaehler.jsx", 1],
      ["dateien/BaustellenPostfach.jsx", 3],    // LN & Rechnung, Material, Material vor Ort
      ["material/MaterialVerfolgung.jsx", 2],   // Echtzeit-Übersicht, Journal
      ["ln/LnManagementView.jsx", 1],           // Sakra-Qualität
    ];
    for (const [nom, n] of attendus) {
      const f = ALLE.find((x) => x.nom === nom);
      expect(f, `${nom} introuvable`).toBeTruthy();
      // 08.10.2026 (Wortlaut 455, lot D) : la clause 442 a ajouté au journal du
      // Material sa classe de borne (`mv-journal-wrap`) ; la forme carte reste,
      // une classe EN PLUS ne la retire pas. Le compte lit donc le préfixe.
      expect((f.src.match(/className="table-scroll tbl-karten[" ]/g) || []).length, nom).toBe(n);
    }
  });

  it("(a) dans un tableau à forme carte, AUCUNE cellule ne perd son étiquette", () => {
    // Une carte dont une ligne n'a pas d'étiquette est un chiffre sans nom :
    // c'est exactement le défaut qu'on répare. On lit chaque `<tbody>` qui
    // suit un cadre `.tbl-karten` et on compte les `<td` sans `data-l`.
    const orphelines = [];
    for (const f of ALLE) {
      let i = f.src.indexOf('className="table-scroll tbl-karten"');
      while (i >= 0) {
        const debut = f.src.indexOf("<tbody>", i);
        const fin = f.src.indexOf("</tbody>", debut);
        if (debut > 0 && fin > debut) {
          const corps = f.src.slice(debut, fin);
          for (const td of corps.matchAll(/<td(\s[^>]*)?>/g)) {
            const attrs = td[1] || "";
            // Une cellule de remplissage (`colSpan`, message « rien ici »)
            // n'a pas d'étiquette à porter : elle occupe la ligne entière.
            if (/colSpan/.test(attrs)) continue;
            if (!/data-l=/.test(attrs)) orphelines.push(`${f.nom}: <td${attrs.slice(0, 40)}>`);
          }
        }
        i = f.src.indexOf('className="table-scroll tbl-karten"', i + 1);
      }
    }
    expect(orphelines, "sous 620 px ces cellules diraient une valeur sans dire de quoi").toEqual([]);
  });

  // ------------------------------------------------------------
  //  (b) PLUS UN PIXEL DE LARGEUR DANS LE JSX
  // ------------------------------------------------------------
  it("(b) aucun composant ne fixe une largeur ou une hauteur en px dans le JSX", () => {
    const fautifs = [];
    for (const f of ALLE)
      for (const m of f.src.matchAll(/style=\{\{[^}]*?\b(minWidth|maxWidth|width|minHeight|maxHeight|height|flexBasis)\s*:\s*(\d+)/g))
        fautifs.push(`${f.nom}: ${m[1]}: ${m[2]}`);
    expect(fautifs, "une largeur en px ne rend jamais la place au téléphone — les largeurs sont NOMMÉES (.w-menge/.w-zeit/.w-betrag/.w-kurz/.w-text, .w150, .inp.search)")
      .toEqual([]);
  });

  it("(b) aucune grille figée n'est écrite dans le JSX", () => {
    const fautifs = [];
    for (const f of ALLE)
      for (const m of f.src.matchAll(/gridTemplateColumns\s*:\s*["'`]([^"'`]*)/g))
        fautifs.push(`${f.nom}: ${m[1]}`);
    expect(fautifs, "les grilles de tuiles vivent dans .kpis (auto-fit) ou dans une classe de la maison").toEqual([]);
  });

  // ------------------------------------------------------------
  //  (c) LES RANGÉES D'ACTIONS
  // ------------------------------------------------------------
  it("(c) les rangées d'actions passent par .kf-lt-akt (repli + gouttière + 44 px)", () => {
    // `.kf-lt-akt` porte `flex-wrap:wrap` et `gap` (styles.js l.2417) ; sous
    // 820 px tout `button` de la maison fait au moins 44 px de haut. Une
    // rangée d'actions écrite à la main en flex ne reprend ni l'un ni l'autre.
    const attendus = [
      "datencenter/DatencenterView.jsx", "datencenter/DokumentWaehler.jsx",
      "dateien/BaustellenPostfach.jsx", "ln/SakraKanal.jsx",
    ];
    for (const nom of attendus) {
      const f = ALLE.find((x) => x.nom === nom);
      expect(f, `${nom} introuvable`).toBeTruthy();
      expect(f.src, `${nom} : aucune rangée .kf-lt-akt`).toMatch(/className="kf-lt-akt/);
    }
    // Et la colonne d'actions du Datencenter, la plus chargée (jusqu'à cinq
    // boutons par ligne), les emballe VRAIMENT.
    const dz = ALLE.find((x) => x.nom === "datencenter/DatencenterView.jsx").src;
    expect(dz).toMatch(/<td className="no-print" data-l=\{tt\("Aktionen"\)\}>\s*<div className="kf-lt-akt">/);
  });

  // ------------------------------------------------------------
  //  (d) LES FORMULAIRES
  // ------------------------------------------------------------
  it("(d) les champs du Postfach portent une étiquette .lbl au-dessus, jamais à gauche", () => {
    const pf = ALLE.find((x) => x.nom === "dateien/BaustellenPostfach.jsx").src;
    // Avant : `<label className="fns" style={{display:"flex",flexDirection:
    // "column"}}>` répété sept fois, avec sa largeur en px. Après : `.lbl`,
    // dans une rangée `.kf-lt-akt.feld-reihe` qui se replie.
    expect(pf, "l'étiquette est celle de la maison")
      .not.toMatch(/<label className="fns" style=\{\{ display: "flex", flexDirection: "column"/);
    expect((pf.match(/className="kf-lt-akt feld-reihe"|className="kf-lt-akt feld-reihe" style/g) || []).length,
      "les quatre rangées de champs du panneau « Dokument hinzufügen » se replient").toBeGreaterThanOrEqual(4);
    expect(pf).toMatch(/<label className="lbl">\s*\{tt\("Baustelle \(Name\)"\)\}/);
    expect(pf).toMatch(/<label className="lbl">\s*\{tt\("A-Nummer"\)\}/);
    expect(pf).toMatch(/<label className="lbl">\s*\{tt\("Einsatzzeitraum von"\)\}/);
  });

  it("(d) les champs larges portent une largeur NOMMÉE, jamais un nombre", () => {
    // `.inp.w-text` (24ch, souple) et `.inp.w-kurz` (20ch) existent depuis
    // l'audit des champs du 04.09 ; sous 390 px `.inp[class*="w-"]` les
    // ramène à 100 %. C'est ce couple qui remplace les onze `minWidth`.
    const noms = ["dateien/BaustellenPostfach.jsx", "ln/SakraKanal.jsx",
      "ln/LnManagementView.jsx", "notation/StellungnahmeBereich.jsx",
      "datencenter/DokumentWaehler.jsx", "material/MaterialVerfolgung.jsx"];
    for (const nom of noms) {
      const f = ALLE.find((x) => x.nom === nom);
      expect(f, `${nom} introuvable`).toBeTruthy();
      expect(f.src, `${nom} : aucune largeur nommée`).toMatch(/className="[^"]*\bw-(text|kurz|menge|zeit|betrag)\b/);
    }
  });

  // ------------------------------------------------------------
  //  (e) LES CLASSES NEUVES
  // ------------------------------------------------------------
  it("(e) toute classe neuve est TOUJOURS accompagnée d'une classe qui existe déjà", () => {
    // Le banc design.klassen-existieren ne juge qu'une classe SEULE sur son
    // élément. Les classes que cette ronde introduit (`tbl-karten`,
    // `feld-reihe`, `gross`/`mittel`/`schmal`, `pf-foto*`) sont donc écrites
    // à côté d'une classe de styles.js — et ce banc-ci le vérifie ici même,
    // pour qu'on ne le découvre pas trois écrans plus loin.
    const NEUVES = ["tbl-karten", "feld-reihe", "gross", "mittel", "schmal",
      "pf-foto", "pf-foto-n", "pf-fotos", "pf-foto-akt"];
    const seules = [];
    for (const f of ALLE)
      for (const m of f.src.matchAll(/className="([^"{}]*)"/g)) {
        const jetons = m[1].split(/\s+/).filter(Boolean);
        if (jetons.length === 1 && NEUVES.includes(jetons[0]))
          seules.push(`${f.nom}: .${jetons[0]} seule sur son élément`);
      }
    expect(seules, "une classe neuve seule rougit design.klassen-existieren tant que le CSS n'est pas posé").toEqual([]);
    // Et les compagnes citées existent VRAIMENT dans la feuille.
    for (const c of ["table-scroll", "kf-lt-akt", "modal", "klickbar", "lbl", "drow", "grow", "w150", "tnum"])
      expect(css, `.${c} doit exister dans styles.js`).toMatch(new RegExp(`\\.${c}(?![a-z0-9-])`));
  });

  // ------------------------------------------------------------
  //  CE QUE LES SONDES D'ÉCRAN LISENT — on ne le casse pas.
  // ------------------------------------------------------------
  it("les repères des sondes a9-r02/r11/r20/r22 et e-ln-lohn survivent à la ronde", () => {
    const dz = ALLE.find((x) => x.nom === "datencenter/DatencenterView.jsx").src;
    // a9-r22 cherche un bouton « Ansehen » et le panneau PRÜFUNG.
    expect(dz).toMatch(/\{tt\("Ansehen"\)\}/);
    expect(dz).toMatch(/<table className="tbl">/);
    // a9-r11 lit les en-têtes du tableau du Material (au poste de travail).
    const mv = ALLE.find((x) => x.nom === "material/MaterialVerfolgung.jsx").src;
    expect(mv).toMatch(/<thead><tr>\s*<th>\{tt\("Material"\)\}<\/th>/);
    // e-ln-lohn-ecrans lit les cartes `.ln-card` du LN.
    const ln = ALLE.find((x) => x.nom === "ln/LnManagementView.jsx").src;
    expect(ln).toMatch(/className="ln-card/);
    // a9-r20 lit les cellules de la Noten-Übersicht ; `.kf-liste.ganz` la
    // rend en entier (pas de lucarne de 60 vh) — on ne la retire pas.
    const st = ALLE.find((x) => x.nom === "notation/StellungnahmeBereich.jsx").src;
    expect(st).toMatch(/kf-liste ganz/);
  });
});
