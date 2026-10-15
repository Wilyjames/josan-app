// ============================================================
//  BANC DE FORMATAGE — FAHRGEMEINSCHAFT (04.09.2026, 17 h 20)
//
//  CE QU'A DIT WILFRID : « Même Fahrgemeinschaft est grossier — ça doit être
//  mieux formaté. »
//
//  CE QUI ÉTAIT MESURÉ AVANT LE GESTE, écran par écran :
//   · STATISTIK — quatre tuiles KPI dont la valeur était un `<b>` portant
//     `style={{ fontSize: "var(--fs-3xl)" }}` (une taille posée à la main dans
//     le JSX) et dont le trait de couleur était un hexadécimal écrit en dur
//     (`#3C6598`, `#3E7A4C`, `#B0893C`) — donc aveugle au thème sombre. Deux
//     de ces tuiles entassaient TROIS faits sur la ligne du grand chiffre :
//     « 128.4 km · 9.63 L · 24,15 € » en --fs-3xl, sans hiérarchie, avec deux
//     notations du même nombre (point à gauche, virgule à droite).
//   · VORSCHLÄGE — l'économie d'un équipage tenait dans UN `.wchip` de 34
//     caractères : la graphie d'un statut (majuscules, gras 900, 10 px)
//     appliquée au seul chiffre que l'on vient lire.
//   · PROBLEME / NICHT OPTIMIERT — le jeton d'état prenait la largeur de son
//     mot, donc les textes ne commençaient jamais à la même abscisse ; et
//     l'opacité du « déjà clarifié » était posée à la main (0,6).
//   · FAHRTEN — une adresse de ramassage entière vivait dans un `.wchip`.
//
//  CE QUE CE BANC TIENT :
//   ① les décimales du module sortent en VIRGULE allemande (`zahl`) ;
//   ② la tuile KPI a trois étages DISTINCTS — étiquette `.kl`, grand chiffre
//      `.kv`, sous-ligne `.fns` — jamais collés sur une ligne ;
//   ③ les listes ont toutes LA MÊME forme : jeton en colonne fixe, texte qui
//      replie, valeur à droite en chiffres tabulaires ;
//   ④ la CHAÎNE : pas une taille de police, pas une couleur, pas une opacité
//      posée à la main dans les cinq JSX du territoire ;
//   ⑤ le CSS de la maison porte les règles que ces classes appellent.
//      ⑤ EST ROUGE TANT QUE LA SESSION N'A PAS POSÉ LES RÈGLES : ce fichier
//      n'a PAS le droit d'écrire dans src/styles.js — elles voyagent mot pour
//      mot dans le champ `css_manquant` du rapport. NE PAS L'AFFAIBLIR.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FgStatistik, { zahl } from "../components/FgStatistik.jsx";
import FgProbleme from "../components/FgProbleme.jsx";
import FgNichtOptimiert from "../components/FgNichtOptimiert.jsx";

const QUELLEN = ["FahrgemeinschaftBereich", "FgVorschlaege", "FgProbleme",
  "FgNichtOptimiert", "FgStatistik"];
const lies = (n) => readFileSync(new URL(`../components/${n}.jsx`, import.meta.url), "utf8");
const STYLES = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");

/** Une position de test qui porte des décimales VRAIES : 101,4 km, 8,63 L,
 *  15,53 € — c'est-à-dire le cas où l'ancien écran écrivait « 101.4 ». */
const FGS = [
  { id: "f1", datum: "2026-09-04", baustelle: "A-1001 Nordhafen", status: "Bestätigt",
    plaetze: 4, fahrer: { maId: "ma-a", name: "Anna" },
    mitfahrer: [{ maId: "ma-b", name: "Bernd" }, { maId: "ma-c", name: "Cem" }],
    kmErsparnis: 101.4, liter: 8.63, betrag: 15.53, durchgefuehrt: true },
  { id: "f2", datum: "2026-09-04", baustelle: "A-1002 Süd", status: "Abgelehnt",
    fahrer: { maId: "ma-d", name: "Dora" }, mitfahrer: [{ maId: "ma-e", name: "Emil" }],
    ablehnGrund: "Fahrer hat einen Arzttermin" },
];

const statistik = (props = {}) => renderToStaticMarkup(
  createElement(FgStatistik, { fahrgemeinschaften: FGS, vorschlaege: [], regeln: {}, ...props }));

// ============================================================
//  ① LA VIRGULE ALLEMANDE
// ============================================================
describe("① les décimales du module parlent allemand", () => {
  it("`zahl` rend la virgule, coupe le « ,0 » inutile et refuse d'inventer", () => {
    expect(zahl(8.63)).toBe("8,63");
    expect(zahl(101.4)).toBe("101,4");
    expect(zahl(7)).toBe("7");        // pas de « 7,0 » — aucun lecteur allemand ne l'écrit
    expect(zahl(0)).toBe("0");
    expect(zahl(null)).toBe("—");     // inconnu = tiret, jamais NaN ni undefined
    expect(zahl(undefined)).toBe("—");
    expect(zahl("")).toBe("—");
    expect(zahl("keine Zahl")).toBe("—");
  });

  it("l'écran RENDU ne laisse plus un seul nombre à point décimal", () => {
    const h = statistik();
    expect(h).toContain("101,4 km · 8,63 L");
    expect(h).not.toContain("101.4");
    expect(h).not.toContain("8.63");
    // Les seuils (§23) aussi : « Verbrauch: 8.5 L/100 » était la dernière
    // notation anglaise de l'écran.
    expect(h).toContain("8,5 L/100");
    // Le texte visible ne porte plus un chiffre suivi d'un point puis d'un
    // chiffre — le montant en euros compris (`euro()` pose déjà la virgule).
    const texte = h.replace(/<[^>]+>/g, " ");
    expect(texte, "un nombre à point décimal subsiste").not.toMatch(/\d\.\d/);
    expect(h).not.toContain("NaN");
    expect(h).not.toContain("undefined");
  });

  it("le pourcentage passe par `prozent` — « 50 % », jamais « 50% » ni « 0.5 »", () => {
    const h = statistik();
    expect(h).toMatch(/\d+(,\d)? %/);
  });
});

// ============================================================
//  ② LA TUILE KPI A TROIS ÉTAGES
// ============================================================
describe("② un chiffre-clé, sa ligne, son étiquette au-dessus, sa sous-ligne en dessous", () => {
  it("chaque tuile porte .kl puis .kv puis .fns — trois éléments DISTINCTS", () => {
    const h = statistik();
    const tuiles = h.match(/<div class="kpi fg-kpi">[\s\S]*?(?=<div class="kpi fg-kpi">|<\/div><section)/g) || [];
    expect(tuiles.length, "les quatre tuiles du module").toBeGreaterThanOrEqual(4);
    for (const t of tuiles) {
      expect(t, "l'étiquette").toContain('class="kl"');
      expect(t, "le grand chiffre").toMatch(/class="kv(?: long)?"/);
      expect(t, "la sous-ligne grise").toContain('class="fns fg-kpi-sub"');
      // L'ordre de LECTURE : étiquette, puis chiffre, puis sous-ligne.
      expect(t.indexOf('class="kl"')).toBeLessThan(t.search(/class="kv(?: long)?"/));
      expect(t.search(/class="kv(?: long)?"/)).toBeLessThan(t.indexOf("fg-kpi-sub"));
      // Le grand chiffre est SEUL sur sa ligne : son élément ne contient ni
      // « · » (trois faits collés) ni une deuxième unité.
      const kv = /class="kv(?: long)?">([^<]*)</.exec(t);
      expect(kv, "le grand chiffre est un texte").toBeTruthy();
      expect(kv[1], `« ${kv[1]} » : trois faits sur la ligne du grand chiffre`).not.toContain("·");
    }
  });

  it("le trait de couleur de la tuile est une variante NOMMÉE, plus un hexadécimal", () => {
    const h = statistik();
    expect(h).toMatch(/class="ka (?:blau|gruen|gold)"/);
    for (const s of h.match(/style="[^"]*"/g) || [])
      expect(s, `couleur posée en ligne : ${s}`).not.toMatch(/background|color/i);
  });

  it("AUCUN style en ligne de police dans le HTML rendu des trois écrans", () => {
    const rendus = [statistik(),
      renderToStaticMarkup(createElement(FgProbleme, {
        probleme: [{ id: "p1", typ: "fahrer_ausgefallen", text: "Anna ist krank", status: "offen" },
          { id: "p2", typ: "sonstiges", text: "Treffpunkt unklar", status: "geklaert" }],
        fahrgemeinschaften: FGS, toast: () => {}, akteur: "EL", drole: "einsatzleiter" })),
      renderToStaticMarkup(createElement(FgNichtOptimiert, {
        zusammen: [{ text: "A-1001 · 06:00", einsparung: 1 }],
        leer: [{ text: "A-1002 · 3 Plätze frei" }],
        doppel: [{ name: "Anna", baustellen: ["A-1001", "A-1002"] }],
        erkannt: [], konflikte: [], onFahrtAusVorschlag: () => {} }))];
    for (const h of rendus) {
      for (const s of h.match(/style="[^"]*"/g) || [])
        expect(s, `style en ligne interdit : ${s}`).not.toMatch(/font-size|font-weight|font-family|opacity/i);
      expect(h).not.toMatch(/font-size\s*:\s*\d/i);
    }
  });
});

// ============================================================
//  ③ LES LISTES ONT TOUTES LA MÊME FORME
// ============================================================
describe("③ une ligne de liste : jeton fixe · texte qui replie · valeur à droite", () => {
  const probleme = renderToStaticMarkup(createElement(FgProbleme, {
    probleme: [{ id: "p1", typ: "passagier_offen", text: "Emil hat keine Mitfahrgelegenheit und wohnt 38 km entfernt", status: "offen", fgId: "f1" },
      { id: "p2", typ: "sonstiges", text: "Treffpunkt unklar", status: "geklaert" }],
    fahrgemeinschaften: FGS, toast: () => {}, akteur: "EL", drole: "einsatzleiter" }));
  const nichtOpt = renderToStaticMarkup(createElement(FgNichtOptimiert, {
    zusammen: [{ text: "A-1001 Nordhafen · 06:00 · zwei Autos", einsparung: 1 }],
    leer: [{ text: "A-1002 Süd · 3 Plätze frei" }],
    doppel: [{ name: "Anna Beispielfrau", baustellen: ["A-1001", "A-1002"] }],
    erkannt: [], konflikte: [{ text: "A-1001 · 2 Kraftstoff-Anfragen", datum: "2026-09-04", baustelle: "A-1001" }],
    onFahrtAusVorschlag: () => {} }));

  it("le jeton d'état vit dans une colonne de largeur FIXE (.w150.dchip)", () => {
    for (const [nom, h] of [["Probleme", probleme], ["Nicht optimiert", nichtOpt], ["Statistik", statistik()]]) {
      // 15.10.2026 · D3 — CETTE ADRESSE ÉTAIT LITTÉRALE, ET ELLE RENDAIT LA
      //  CLAUSE AVEUGLE : `<div class="drow…">` exigeait que la classe soit le
      //  DERNIER attribut de la ligne. La ligne d'un problème OUVERT porte
      //  depuis longtemps `data-anker` et `data-id` après elle — elle n'a donc
      //  JAMAIS été mesurée ici, et un jeton hors de sa colonne y serait passé.
      //  L'adresse dit maintenant l'INVARIANT : une ligne `.drow`, avec ou sans
      //  attributs à sa suite.
      const lignes = h.match(/<div class="drow[^"]*"[^>]*>[\s\S]*?(?=<div class="drow|<\/div>)/g) || [];
      expect(lignes.length, `${nom} : aucune ligne de liste rendue`).toBeGreaterThan(0);
      for (const l of lignes)
        expect(l, `${nom} : un jeton hors de sa colonne — « ${l.slice(0, 90)} »`)
          .toContain('class="w150 dchip"');
    }
  });

  it("la valeur de droite est en chiffres tabulaires (.mono.dwert)", () => {
    expect(nichtOpt).toContain('class="mono dwert"');
    expect(statistik()).toContain('class="mono dwert"');
    // et elle porte bien un nombre, pas une phrase
    expect(/class="mono dwert">([^<]*)</.exec(statistik())[1]).toMatch(/\d/);
  });

  it("la méta d'une ligne descend sur SA sous-ligne — pas au milieu du récit", () => {
    expect(probleme).toContain('class="fns drow-sub"');
    expect(nichtOpt).toContain('class="fns drow-sub"');
  });

  it("le « déjà clarifié » prend la graphie nommée de la maison, pas une opacité à la main", () => {
    expect(probleme).toContain('class="drow dim"');
    expect(probleme).not.toContain("opacity");
  });

  it("aucune phrase-fleuve : hors .hint, aucun texte visible ne dépasse 150 caractères", () => {
    for (const [nom, h] of [["Probleme", probleme], ["Nicht optimiert", nichtOpt], ["Statistik", statistik()]]) {
      const sansHint = h.replace(/<div class="hint"[^>]*>[\s\S]*?<\/div>/g, "");
      for (const t of sansHint.replace(/<[^>]+>/g, " ").split(" "))
        expect(t.trim().length, `${nom} : ligne de ${t.trim().length} caractères — « ${t.slice(0, 60)}… »`)
          .toBeLessThanOrEqual(150);
    }
  });
});

// ============================================================
//  ④ LA CHAÎNE — les cinq JSX du territoire, lus tels qu'ils sont écrits
// ============================================================
describe("④ les cinq écrans n'écrivent plus une taille ni une couleur à la main", () => {
  for (const nom of QUELLEN) {
    // On ne lit que le CODE : les commentaires de ces fichiers CITENT les
    // anciennes valeurs (« #3C6598 », « fontSize ») pour dire ce qui a été
    // réparé — un banc qui les attrape interdirait d'expliquer le geste.
    const code = lies(nom).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

    it(`${nom} : pas de fontSize, pas de font-size, pas d'opacity en ligne`, () => {
      expect(code).not.toMatch(/fontSize/);
      expect(code).not.toMatch(/font-size/i);
      expect(code).not.toMatch(/fontWeight/);
      expect(code).not.toMatch(/fontFamily/);
      expect(code).not.toMatch(/opacity:/);
    });

    it(`${nom} : pas une couleur en dur, pas un import de la palette`, () => {
      expect(code, "hexadécimal dans le JSX").not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
      expect(code).not.toMatch(/from\s+"\.\.\/\.\.\/\.\.\/styles\.js"/);
      expect(code).not.toMatch(/\bcolor:\s*["'#]/);
      expect(code).not.toMatch(/\bbackground:\s*["'#]/);
    });

    it(`${nom} : les gestes de décision vivent dans une rangée alignée`, () => {
      if (!/uk-akt|kf-lt-akt/.test(code)) return;      // écran sans décision
      // Une rangée d'actions ne se déclare plus « à la main » : elle porte la
      // classe de la maison, qui aligne et respecte la loi du pouce.
      for (const m of code.matchAll(/className="uk-akt([^"]*)"/g))
        expect(m[1], `rangée d'actions sans .kf-lt-akt : ${m[0]}`).toContain("kf-lt-akt");
    });
  }

  it("le format des décimales a UNE autorité dans le module, pas une copie par écran", () => {
    // `zahl` est définie une seule fois ; `FgVorschlaege` la LIT.
    const definitions = QUELLEN.filter((n) => /export const zahl\s*=/.test(lies(n)));
    expect(definitions, "une seule définition de `zahl`").toEqual(["FgStatistik"]);
    expect(lies("FgVorschlaege")).toMatch(/import \{ zahl \} from "\.\/FgStatistik\.jsx"/);
    // Et personne ne rebricole la virgule dans son coin.
    for (const nom of QUELLEN) {
      const code = lies(nom).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      if (nom === "FgStatistik") continue;
      expect(code, `${nom} recopie le format au lieu de le lire`).not.toMatch(/replace\("\.", ","\)/);
      expect(code, `${nom} : un toFixed nu`).not.toMatch(/toFixed\(/);
    }
  });
});

// ============================================================
//  ⑤ LE CSS DE LA MAISON — ce que la session doit poser dans src/styles.js
//
//  ROUGE VOULU tant que les règles ne sont pas posées. Elles sont rendues
//  MOT POUR MOT dans `css_manquant` : ce bloc est leur contrat.
// ============================================================
describe("⑤ src/styles.js porte les règles que ces écrans appellent", () => {
  // src/styles.js est un GABARIT : `${C.slate}` y est écrit tel quel, et son
  // accolade fermante coupe en deux toute règle lue à la naïve.
  const css = STYLES.replace(/\$\{[^}]*\}/g, "PALETTE");

  it("l'étiquette de la tuile remonte AU-DESSUS du grand chiffre", () => {
    const r = css.match(/\.fg-kpi \.kl\{[^}]*\}/);
    expect(r, "règle .fg-kpi .kl{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toMatch(/margin:0 0 6px/);
  });

  it("la sous-ligne de la tuile a sa place dans l'échelle et ses chiffres tabulaires", () => {
    const r = css.match(/\.fg-kpi-sub\{[^}]*\}/);
    expect(r, "règle .fg-kpi-sub{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("var(--fs-sm)");
    expect(r[0]).toContain("tabular-nums");
    // 13.09.2026 : la sous-ligne porte des mots et des chiffres, pas un jeton
    // insécable. « break-word » la fait toujours revenir à la ligne, sans
    // permettre à une tuile étroite de l'émietter lettre par lettre.
    expect(r[0]).toContain("overflow-wrap:break-word");
  });

  it("le trait de la tuile a ses trois variantes nommées — donc le thème sombre", () => {
    for (const v of ["blau", "gruen", "gold"])
      expect(css, `variante .kpi .ka.${v} absente`).toMatch(new RegExp(`\\.kpi \\.ka\\.${v}\\{[^}]*\\}`));
  });

  it("la colonne du jeton est FIXE et le jeton la remplit", () => {
    const r = css.match(/\.drow>\.w150\.dchip\{[^}]*\}/);
    expect(r, "règle .drow>.w150.dchip{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("display:flex");
    const j = css.match(/\.drow>\.w150\.dchip>\.wchip\{[^}]*\}/);
    expect(j, "règle .drow>.w150.dchip>.wchip{…} absente de src/styles.js").toBeTruthy();
    expect(j[0]).toContain("width:100%");
    expect(j[0]).toContain("text-align:center");
  });

  it("la valeur de droite est poussée à droite, en chiffres tabulaires", () => {
    const r = css.match(/\.drow>\.mono\.dwert\{[^}]*\}/);
    expect(r, "règle .drow>.mono.dwert{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("margin-left:auto");
    expect(r[0]).toContain("var(--fs-sm)");
    expect(r[0]).toContain("white-space:nowrap");
  });

  it("la sous-ligne d'une ligne de liste est un BLOC — elle ne suit pas le texte", () => {
    const r = css.match(/\.drow \.fns\.drow-sub\{[^}]*\}/);
    expect(r, "règle .drow .fns.drow-sub{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("display:block");
    expect(r[0]).toContain("var(--fs-sm)");
  });

  it("sous 540 px la colonne du jeton prend la ligne entière — rien ne déborde (loi L1)", () => {
    expect(css, "repli mobile des .dchip/.dwert absent")
      .toMatch(/@media\(max-width:540px\)\{[^{}]*\.drow>\.w150\.dchip/);
  });

  it("pas un seul px de police dans les règles neuves : l'échelle passe par les variables", () => {
    for (const sel of [".fg-kpi-sub", ".drow>.mono.dwert", ".drow .fns.drow-sub"]) {
      const r = css.match(new RegExp(sel.replace(/[.>]/g, "\\$&") + "\\{[^}]*\\}"));
      if (r) expect(r[0], sel).not.toMatch(/font-size:\s*\d+(\.\d+)?px/);
    }
  });
});
