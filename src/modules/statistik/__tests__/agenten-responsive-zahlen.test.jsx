// ============================================================
//  04.09.2026, 20 h 25 — Proprietaire : « rends d'urgence toute l'application
//  mobile responsive, c'est tres tres moche ».
//
//  CE BANC GARDE LES QUATRE MODULES LES PLUS CHARGES EN TABLEAUX DE
//  CHIFFRES : statistik (Monat & Statistik, Kosten & Erloese, Rentabilitaet,
//  Kosten-Zuordnung, Kostenmodell, Defizit-Analyse), verwaltung (Dokumente &
//  Scheine, Kosten, Urlaub, Medizin. Unterlagen), projekte (Projekte &
//  Nachtraege) et lohn/abschluss (Lohn automatisch, Buero, Pruefassistent,
//  Monats-Abschluss).
//
//  CE QU'IL MESURE, ET POURQUOI CHAQUE POINT EST UN DEFAUT REEL VU A 390 px :
//
//  (a) TOUT `<table className="tbl">` VIT DANS UN CADRE A DEFILEMENT
//      (`.table-scroll` / `.tbl-wrap` / `.matrix-scroll`) — loi L3. Un
//      tableau de dix colonnes d'argent sans cadre pousse le CORPS DE PAGE :
//      le telephone defile horizontalement et la barre du haut part avec lui
//      (loi L1). C'est le defaut que la sonde a9-r19 nomme « tableau hors
//      cadre ».
//
//  (b) AUCUNE LARGEUR EN PIXELS DANS LE JSX. `style={{maxWidth:220}}` sur un
//      `<select>` de noms tient sur un ecran de bureau et coupe « Mustermann-
//      Schneider » sur un telephone. Les largeurs passent par les classes
//      nommees en `ch` (`.inp.w-text`, `.w-menge`, `.w-zeit`, `.w-betrag`),
//      que `@media(max-width:390px){.inp[class*="w-"]{max-width:100%}}` ramene
//      deja a la largeur de l'ecran. `minWidth:0` et `width:"100%"` ne sont
//      PAS des largeurs figees : ce sont les deux correctifs qui EMPECHENT le
//      debordement — ils restent permis, nommement.
//
//  (c) LES RANGEES D'ACTIONS ET DE FILTRES PASSENT PAR `.kf-lt-akt`. Une
//      rangee `display:flex` posee a la main n'a pas de `flex-wrap` : les six
//      boutons d'export de la Rentabilitaet (PDF, Excel, CSV, DATEV Buchungen,
//      DATEV Lohn) ecrasaient le titre au lieu de passer a la ligne.
//
//  (d) LES TABLEAUX DE LECTURE A 3-5 COLONNES ONT LEUR FORME CARTE, DANS LA
//      CONVENTION DE LA MAISON POSEE CETTE RONDE (styles.js l.4179-4191) :
//      `.tbl.tbl-karten` sur la table, `.ts-karten` sur son cadre, et CHAQUE
//      `<td>` porte son etiquette `data-lbl` — sans elle, la carte affiche
//      quatre chiffres nus sans dire lequel est l'Ist et lequel la mediane.
//      Ce banc GARDE cette convention : une deuxieme grammaire de cartes
//      (`karten` / `data-l`) rendrait la moitie des ecrans muette.
//
//  (e) LES SONDES EXISTANTES RESTENT LISIBLES. a9-r19 lit `thead th` et
//      `tbody td`, a9-r07 exige que la MATRICE Mitarbeiter × Dokumenttypen
//      garde son defilement horizontal (ses colonnes sont nombreuses et
//      variables), a9-r01 exige le cadre `.tbl-wrap` autour de la paie. La
//      forme carte est donc CSS pure sur un vrai `<table>` : le DOM que ces
//      sondes interrogent ne change pas, et les tableaux qu'elles nomment
//      gardent leur cadre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "..", "..", "..");
// n°66 (C3 NP-1220) : un fichier dont le NOM est de la paie n'est jamais ouvert (exclu par le nom AVANT la lecture, compté).
const PAIE_NOM = /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|maLohnSicht|lohnPruefung/i;
const paie = (p) => PAIE_NOM.test(p);
const lire = (p) => {
  if (paie(p)) throw new Error("NON PROUVÉ (paie) : écran de paie, jamais lu (n°66)");
  return readFileSync(join(SRC, p), "utf8").replace(/\r\n/g, "\n");
};
// Pour juger la STRUCTURE (quel cadre enveloppe quelle table), les commentaires
// — la maison en ecrit de longs, et c'est bien — ne comptent pas : ils
// eloignent le cadre de sa table sans rien changer au rendu.
const sansNotes = (s) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "");

// Les ecrans du territoire, module par module.
const ECRANS_ALLE = {
  statistik: [
    "modules/statistik/components/StatistikBereich.jsx",
    "modules/statistik/components/WirtschaftCockpit.jsx",
    "modules/statistik/components/KostenInventar.jsx",
  ],
  verwaltung: [
    "modules/verwaltung/components/VerwaltungBereich.jsx",
    "modules/verwaltung/components/BestaetigungenTab.jsx",
    "modules/verwaltung/components/RueckwegKnopf.jsx",
  ],
  projekte: ["modules/projekte/components/ProjekteBereich.jsx"],
  lohn: [
    "modules/lohn/components/LohnBereich.jsx",
    "modules/lohn/components/BueroTab.jsx",
    "modules/lohn/components/PruefassistentPanel.jsx",
    "modules/lohn/components/NachweisTab.jsx",
    "modules/lohn/components/KlaerungTab.jsx",
    "modules/lohn/components/LohnabzuegeTab.jsx",
    "modules/abschluss/components/MonatsAbschluss.jsx",
  ],
};
// n°66 : les écrans de paie sont exclus par le nom de toutes les boucles (6 fichiers, compte asserté en (a)).
const ECRANS = Object.fromEntries(Object.entries(ECRANS_ALLE).map(([m, fs]) => [m, fs.filter((f) => !paie(f))]));
const PAIE_AUSGESCHLOSSEN = Object.values(ECRANS_ALLE).flat().filter(paie).length;
const TOUS = Object.values(ECRANS).flat();

// Les cadres a defilement de la maison (styles.js : .table-scroll, .tbl-wrap,
// .matrix-scroll — tous en `overflow:auto` sous 820 px).
const CADRE = /class[nN]ame="[^"]*\b(table-scroll|tbl-wrap|matrix-scroll|k2-teamwrap)\b/;

describe("(a) loi L3 — chaque tableau de chiffres vit dans un cadre a defilement", () => {
  for (const [modul, fichiers] of Object.entries(ECRANS)) {
    it(`${modul} : aucun <table> ne pousse le corps de page`, () => {
      const nus = [];
      for (const f of fichiers) {
        const src = sansNotes(lire(f));
        for (const m of src.matchAll(/<table\b/g)) {
          // Le cadre est l'element ouvert JUSTE avant la table (meme ligne ou
          // la ligne du dessus) : on relit les 260 caracteres qui precedent.
          const avant = src.slice(Math.max(0, m.index - 260), m.index);
          if (!CADRE.test(avant)) nus.push(`${f} → …${avant.slice(-70).replace(/\s+/g, " ")}`);
        }
      }
      expect(nus, `tableau(x) sans cadre a defilement : ${nus.join(", ")}`).toEqual([]);
    });
  }

  it("chaque module porte bien au moins un tableau — le banc mesure quelque chose", () => {
    expect(PAIE_AUSGESCHLOSSEN, "écrans de paie exclus par le nom (limite déclarée, n°66)").toBe(6);
    const compte = Object.fromEntries(Object.entries(ECRANS).map(([m, fs]) =>
      [m, fs.reduce((n, f) => n + (lire(f).match(/<table\b/g) || []).length, 0)]));
    for (const [m, n] of Object.entries(compte)) expect(n, `${m} : ${n} tableau(x)`).toBeGreaterThan(0);
  });
});

describe("(b) aucune largeur en pixels dans le JSX du territoire", () => {
  // `minWidth:0` (le correctif qui autorise un flex a se comprimer) et
  // `width:"100%"` (fluide) sont les deux exceptions nommees.
  const FIGE = /style=\{\{[^}]*\b(?:max|min)?[Ww]idth: *["']?(\d+)(%?)/g;

  for (const [modul, fichiers] of Object.entries(ECRANS)) {
    it(`${modul} : pas de style={{width|maxWidth|minWidth: <px>}}`, () => {
      const fautes = [];
      for (const f of fichiers) {
        const src = lire(f);
        for (const m of src.matchAll(FIGE)) {
          if (m[1] === "0") continue;   // minWidth:0 — le correctif, pas le defaut
          if (m[2] === "%") continue;   // width:"100%" — fluide, donc conforme
          fautes.push(`${f}:${src.slice(0, m.index).split("\n").length} → ${m[0].slice(-40)}`);
        }
      }
      expect(fautes, `largeur(s) figee(s) : ${fautes.join(" | ")}`).toEqual([]);
    });
  }

  it("aucune grille figee en px (gridTemplateColumns / gridColumn pose en ligne)", () => {
    const fautes = TOUS.filter((f) => /style=\{\{[^}]*grid(TemplateColumns|Column)\b/.test(lire(f)));
    expect(fautes, `grille(s) en ligne : ${fautes.join(", ")}`).toEqual([]);
  });

  it("les largeurs nommees employees existent bien dans la feuille de style", () => {
    const css = lire("styles.js");
    for (const c of ["w-text", "w-menge", "w-zeit", "w-betrag", "w-kurz"])
      expect(css, `.inp.${c} doit exister`).toContain(`.inp.${c}{`);
    // et la maison ramene deja toute largeur nommee a l'ecran sous 390 px.
    expect(css).toContain('@media(max-width:390px){.inp[class*="w-"]{max-width:100%}}');
  });
});

describe("(c) les rangees d'actions passent par .kf-lt-akt / .sec-act", () => {
  it("aucune rangee flex posee a la main dans un en-tete de section", () => {
    const fautes = [];
    for (const f of TOUS) {
      const src = lire(f);
      for (const m of src.matchAll(/style=\{\{[^}]*display: *["']flex["'][^}]*\}\}/g)) {
        // une rangee flex ecrite a la main n'a pas de flex-wrap : c'est elle
        // qui ecrase le titre sous 390 px.
        if (/flexWrap/.test(m[0])) continue;
        if (/flexDirection: *["']column["']/.test(m[0])) continue;
        fautes.push(`${f}:${src.slice(0, m.index).split("\n").length}`);
      }
    }
    expect(fautes, `rangee(s) flex sans repli : ${fautes.join(", ")}`).toEqual([]);
  });

  it("les barres d'export de la Rentabilitaet et du Lohn-Verlauf sont repliables", () => {
    const st = lire("modules/statistik/components/StatistikBereich.jsx");
    const lo = lire("modules/lohn/components/LohnBereich.jsx");
    // la barre porte les cinq exports : elle DOIT etre dans .sec-act kf-lt-akt
    // 28.10.2026 · EXT-06b (Koordinator #23, point 1) — les deux boutons portent désormais des
    // libellés séparés, « DATEV Buchungsstapel (FiBu) » et « DATEV Lohn → Lohn-Monat » ; le toast
    // du second nomme aussi « DATEV Lohn » plus haut dans le fichier. La barre se borne donc au
    // libellé du BOUTON. Même zusicherung : les deux exports vivent dans la barre repliable.
    const barre = st.slice(st.indexOf('className="sec-act kf-lt-akt"'), st.indexOf('{tt("DATEV Lohn → Lohn-Monat")}') + 40);
    expect(barre, "les exports vivent dans la barre repliable").toContain("DATEV Buchungsstapel (FiBu)");
    expect(barre).toContain("DATEV Lohn → Lohn-Monat");
    expect(lo).toContain('<div className="sec-act kf-lt-akt">');
  });

  it(".kf-lt-akt et .sec-act existent et replient (flex-wrap + gouttiere)", () => {
    const css = lire("styles.js");
    expect(css).toMatch(/\.kf-lt-akt\{[^}]*flex-wrap:wrap/);
    expect(css).toMatch(/\.sec-act\{/);
  });
});

describe("(d) forme carte des tableaux de lecture sous 620 px", () => {
  // Les six tableaux de lecture a 3-5 colonnes que la ronde a replies.
  const KARTEN = [
    ["modules/statistik/components/StatistikBereich.jsx", "Kostenposten"],
    ["modules/statistik/components/WirtschaftCockpit.jsx", "Kostenart"],
    ["modules/verwaltung/components/VerwaltungBereich.jsx", "Dokumenttyp"],
    ["modules/projekte/components/ProjekteBereich.jsx", "Zeitraum"],
  ];

  it("la grammaire des cartes existe dans la feuille de style (une seule, celle de la maison)", () => {
    const css = lire("styles.js");
    expect(css, ".tbl.tbl-karten se replie sous 620 px").toMatch(/@media\(max-width:620px\)\{\.tbl\.tbl-karten/);
    expect(css, "l'etiquette de chaque cellule vient de data-lbl").toContain("content:attr(data-lbl)");
    expect(css, "le cadre cesse de defiler quand la table est en cartes").toContain(".ts-karten");
  });

  for (const [f, colonne] of KARTEN) {
    it(`${f.split("/").pop()} : le tableau « ${colonne} » est en cartes, cadre compris`, () => {
      const src = lire(f);
      // 05.09.2026 (verificateur, vague « front-end premium ») — BANC ADAPTE SUR
      // SON MOTIF, JAMAIS SUR SA REGLE. La regle est « tbl-karten est TOUJOURS
      // posee a cote de .tbl » ; le motif epinglait le litteral exact
      // `className="tbl tbl-karten"`, guillemet fermant compris. Le territoire
      // verwaltung pose desormais une classe de FINITION a cote
      // (`tbl tbl-karten vw-tbl`) : la table est toujours en cartes, mais le
      // litteral ne la trouvait plus — et la mesure des <td> ci-dessous devenait
      // muette pour ce fichier. On lit le JETON de classe : regle entiere,
      // couverture rendue.
      expect(src, "tbl-karten est TOUJOURS posee a cote de .tbl (design.klassen-existieren)")
        .toMatch(/className="tbl tbl-karten(?=[\s"])/);
      expect(src, "son cadre porte .ts-karten, sinon la carte reste dans une lucarne qui defile")
        .toMatch(/class[nN]ame="(table-scroll|tbl-wrap) ts-karten"/);
      expect(src).toContain(`data-lbl={tt("${colonne}")}`);
    });
  }

  it("chaque <td> d'un tableau en cartes porte son etiquette data-lbl", () => {
    const manquants = [];
    for (const [f] of KARTEN) {
      const src = lire(f);
      // meme motif que ci-dessus : le jeton de classe, pas le litteral exact.
      const marque = /className="tbl tbl-karten(?=[\s"])/g;
      let trouve;
      while ((trouve = marque.exec(src))) {
        const i = trouve.index;
        const fin = src.indexOf("</table>", i);
        // 05.09.2026 (verificateur) — DEUX PRECISIONS DU MOTIF, la regle
        // inchangee : « chaque cellule de DONNEE porte son etiquette ».
        //  (1) On lit le <tbody>, pas jusqu'a </table> : un <tfoot> de TOTAL se
        //      nomme lui-meme (« Gesamt », « 12 Eintraege ») et ses cellules
        //      vides sont masquees par `td:empty{display:none}` — leur coller
        //      une etiquette ajouterait du texte a l'ecran, ce que la vague
        //      s'interdit.
        //  (2) On retire les commentaires JSX du corps : `/<td\b[^>]*>/` les
        //      lisait comme du balisage et signalait des cellules ECRITES DANS
        //      UN COMMENTAIRE (VerwaltungBereich.jsx l.1238-1240).
        const finCorps = src.indexOf("</tbody>", i);
        const corps = src.slice(src.indexOf("<tbody", i), finCorps > 0 && finCorps < fin ? finCorps : fin)
          .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
        for (const m of corps.matchAll(/<td\b[^>]*>/g)) {
          if (/colSpan/.test(m[0])) continue;         // ligne de detail depliee
          // Une cellule d'ACTIONS (✎ 🗑) n'a pas de valeur a etiqueter — et
          // `.no-print` la nomme deja pour ce qu'elle est.
          if (/\bno-print\b/.test(m[0])) continue;
          if (/data-lbl=/.test(m[0])) continue;
          manquants.push(`${f}: ${m[0].slice(0, 50)}`);
        }
        marque.lastIndex = fin;
      }
    }
    expect(manquants, `<td> sans etiquette : ${manquants.join(" | ")}`).toEqual([]);
  });

  it("aucune SECONDE grammaire de cartes (`karten` / `data-l`) ne concurrence celle de la maison", () => {
    for (const f of TOUS) {
      const src = lire(f);
      expect(src, `${f} : classe « karten » nue`).not.toMatch(/class[nN]ame="(tbl )?karten"/);
      expect(src, `${f} : attribut data-l au lieu de data-lbl`).not.toMatch(/\bdata-l=/);
    }
  });
});

describe("(e) les tableaux que les sondes mesurent gardent leur cadre", () => {
  it("a9-r07 — la MATRICE Mitarbeiter × Dokumenttypen defile toujours horizontalement", () => {
    const src = lire("modules/verwaltung/components/VerwaltungBereich.jsx");
    const i = src.indexOf("ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN");
    expect(i, "la matrice existe").toBeGreaterThan(0);
    const bloc = src.slice(i, src.indexOf("</table>", i) + 9);
    expect(bloc, "la matrice reste dans .table-scroll").toMatch(CADRE);
    expect(bloc, "la matrice n'est PAS repliee en cartes (ses colonnes sont variables)")
      .not.toContain('className="tbl tbl-karten"');
  });

  it("a9-r19 — les douze colonnes de la Rentabilitaet restent un tableau dans .tbl-wrap", () => {
    const src = lire("modules/statistik/components/StatistikBereich.jsx");
    const i = src.indexOf('<table className="tbl st-rent">');
    expect(i, "la table st-rent existe").toBeGreaterThan(0);
    expect(src.slice(i - 200, i), "elle vit dans son cadre").toMatch(CADRE);
    // les montants restent tabulaires et a droite (la sonde lit `tbody td`)
    expect(src.slice(i, src.indexOf("</table>", i) + 9)).toContain('className="r tnum"');
  });

  it("a9-r01 — la paie du mois garde son cadre .tbl-wrap et ses colonnes", () => {
    const src = lire("modules/lohn/components/StundensatzMatrix.jsx");
    // 05.09.2026 (verificateur) — BANC ADAPTE SUR SON MOTIF. La regle est « la
    // table de la paie existe et vit dans son cadre .tbl-wrap » ; le motif
    // epinglait le litteral `<table className="tbl loehne">`, guillemet
    // fermant compris. Le territoire lohn pose desormais la forme carte a cote
    // (`tbl loehne tbl-karten lohn-tbl`) : la table et son cadre sont intacts,
    // seul le litteral avait vieilli. On lit le JETON de classe.
    // 31.10.2026 (FEHLER 56) — SEULE L'ADRESSE CHANGE. `bc2594ed9` a sorti la
    // table `tbl loehne` de `LohnBereich.jsx` vers son propre composant
    // `StundensatzMatrix.jsx`, cadre `.tbl-wrap` compris. C'est la MEME table
    // et le MEME cadre : mesure faite, `LohnBereich.jsx` ne porte plus aucun
    // `<table className="tbl loehne`, et celui que cette sonde mesure est en
    // `StundensatzMatrix.jsx:44`, dans son `.tbl-wrap`.
    // 31.10.2026 (auflage A2 du verificateur) — LA PHRASE EST CORRIGEE, PAS
    // L'ADRESSE. La ligne ci-dessus disait « le seul de tout le code vivant » :
    // c'est faux. `src/legacy/App.jsx` en porte QUATRE (14074 / 14092 / 14110 /
    // 14208), dans l'AUTRE cadre `table-scroll tarif-matrix`, et le banc
    // `src/__tests__/ext08-tarif-matrix.test.js` les y epingle a EXACTEMENT
    // quatre. Ce sont les matrices de tarifs du legacy, pas la paie du mois.
    // La phrase juste est donc : `StundensatzMatrix.jsx:44` porte le seul
    // `<table className="tbl loehne` EN DEHORS de ces quatre. La sonde a9-r01
    // garde son objet et son adresse; elle cesse de le chercher a une adresse
    // vide.
    const i = (src.match(/<table className="tbl loehne(?=[\s"])/) || { index: -1 }).index;
    expect(i, "la table de la paie existe").toBeGreaterThan(0);
    expect(src.slice(i - 200, i)).toContain("tbl-wrap");
  });

  it("k1541 — la Stammdaten-Verwaltung n'a perdu aucun de ses tableaux", () => {
    const src = lire("modules/verwaltung/components/VerwaltungBereich.jsx");
    expect((src.match(/<table\b/g) || []).length).toBeGreaterThanOrEqual(9);
  });
});

describe("(f) la typographie et les chiffres de la maison sont tenus", () => {
  it("aucune couleur ecrite en dur dans le JSX du territoire", () => {
    const fautes = [];
    for (const f of TOUS) {
      const src = lire(f);
      for (const m of src.matchAll(/style=\{\{[^}]*(?:color|background)[^}]*#[0-9a-fA-F]{3,8}/g))
        fautes.push(`${f}:${src.slice(0, m.index).split("\n").length}`);
    }
    expect(fautes, `couleur(s) en dur : ${fautes.join(", ")}`).toEqual([]);
  });

  it("aucune taille de police en px dans le JSX du territoire", () => {
    const fautes = TOUS.filter((f) => /fontSize: *["']?\d+/.test(lire(f)));
    expect(fautes, `taille(s) en px : ${fautes.join(", ")}`).toEqual([]);
  });

  it("les etats du Wirtschaft-Cockpit sont des classes, plus des hexadecimaux", () => {
    const src = lire("modules/statistik/components/WirtschaftCockpit.jsx");
    expect(src).toContain("const STATUS_CHIP = ");
    expect(src, "plus de table de couleurs en dur").not.toContain("STATUS_FARBE");
    for (const v of ["red", "amber", "slate", "green"])
      expect(lire("styles.js"), `.wchip.${v} doit exister`).toContain(`.wchip.${v}{`);
  });

  it("le bandeau des Nachtraege n'est plus une phrase-fleuve (une ligne par Massnahme)", () => {
    const src = lire("modules/statistik/components/StatistikBereich.jsx");
    expect(src, "les Nachtraege ne sont plus colles par des « | »")
      .not.toContain('.join(" | ")');
    const i = src.indexOf("Nachträge (genehmigt)");
    expect(i).toBeGreaterThan(0);
    const bloc = src.slice(i - 400, i + 700);
    expect(bloc, "chaque Massnahme a sa rangee repliable").toContain('className="drow st-pausch-z"');
    expect(bloc, "le montant est tabulaire, a droite").toContain('className="tnum"');
  });
});

describe("(g) les classes neuves de la ronde sont toujours accompagnees d'une classe maison", () => {
  // design.klassen-existieren ne rougit pas si la classe neuve accompagne une
  // classe definie — c'est la regle que la ronde s'impose.
  const NEUVES = ["tbl-karten", "ts-karten", "schmal", "uk-btn", "kf-item-btn", "st-gross", "st-defz-kopf",
    "st-aufteilung", "st-aufteilung-z", "st-aufteilung-l", "st-pausch-z", "st-pausch-kopf",
    "st-pausch-summe"];
  for (const n of NEUVES) {
    it(`« ${n} » n'est jamais seule sur un element`, () => {
      for (const f of TOUS) {
        const src = lire(f);
        expect(src, `${f} : ${n} seule`).not.toMatch(new RegExp(`class[nN]ame="${n}"`));
        expect(src, `${f} : ${n} seule (classe calculee)`).not.toMatch(new RegExp(`class[nN]ame=\\{"${n} ?"`));
      }
    });
  }
});
