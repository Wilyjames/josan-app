// ============================================================
//  FORMAT — « VERLAUF — WER HAT WAS GETAN doit être mieux formaté »
//  (le propriétaire, 04.09.2026, 17 h 20).
//
//  Ce banc ne juge PAS le comportement du journal : quatre bancs voisins s'en
//  chargent déjà (n°128 tient debout, n°129/130 nomme ce qui a été supprimé,
//  K-1676 parle six langues, l'écriture muette). Il juge la MISE EN PAGE, et
//  surtout il fige le CONTRAT que les sondes d'écran lisent sur cet écran :
//  `.vlf-such`, `.vlf-liste .vlf-e`, `.vlf-akt`, `.vlf-e-m`, `.vlf-zeit`,
//  `.vlf-ref`, et le PREMIER <select> (JosanWahl) de `.vlf-filter` (celui des domaines).
//  Un formatage qui déplace l'un de ces points rend muettes
//  `scripts/v10/schirm/proben/lohn-verlauf-temoin.schirm.mjs` et
//  `…/e-ln-lohn-ecrans.schirm.mjs` — sans qu'aucun test unitaire rougisse.
//
//  Lecture de SOURCE et non rendu : `VerlaufView` ne montre ses lignes
//  qu'après un `useEffect` asynchrone (deux repositories), et
//  `renderToStaticMarkup` n'exécute aucun effet — il ne rendrait jamais que
//  « Wird geladen … ». C'est le choix qu'a fait le banc voisin
//  `n129-n130-loeschung-nennt-ihr-objekt.test.js`, pour la même raison.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { css } from "../../../styles.js";

const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
// Le corps du composant seul : les commentaires d'en-tête citent d'anciennes
// lignes (« baustelle geloescht · 👤 master »), ils ne sont pas du JSX.
const RENDU = VUE.slice(VUE.indexOf("return (", VUE.indexOf("if (laedt)")));

describe("① les chiffres et les dates passent par les fonctions de la maison", () => {
  it("aucun `toFixed` nu, aucun point décimal fabriqué à la main", () => {
    expect(VUE).not.toMatch(/toFixed\s*\(/);
    expect(VUE).not.toMatch(/toLocaleString\s*\(/);
  });

  it("l'horodatage vient de dates.js — jamais d'un `new Date().toLocale…`", () => {
    expect(VUE).toMatch(/import \{ berlinZeit, berlinDatum,[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/dates\.js"/);
    expect(RENDU).toContain("{berlinZeit(e.ts)}");
    expect(VUE).toContain("berlinDatum(e.ts)");
  });

  it("l'horodatage est tabulaire ET en colonne de largeur fixe", () => {
    // `.w150` = largeur fixe + `overflow-wrap:anywhere` ; `.mono` =
    // font-variant-numeric:tabular-nums. Les deux existent dans styles.js.
    expect(RENDU).toMatch(/className="vlf-zeit w150 mono"/);
    expect(css).toContain(".w150{");
    expect(css).toContain(".mono{font-variant-numeric:tabular-nums}");
  });
});

describe("② le grand chiffre et son étiquette sont DEUX éléments", () => {
  it("chaque tuile KPI porte `.kv` et `.kl` dans des balises distinctes", () => {
    const tuiles = RENDU.match(/<div className="kpi">.*?<div className="kl">\{tt\("[^"]*"\)\}<\/div><\/div>/gs) || [];
    expect(tuiles.length, "quatre tuiles KPI").toBe(4);
    for (const t of tuiles) {
      expect(t, "le grand chiffre est seul dans son .kv").toMatch(/<div className="kv">\{[^<]*\}<\/div>/);
      expect(t, "l'étiquette est un élément à part").toMatch(/<div className="kl">\{tt\(/);
      // rien d'autre que le chiffre ne vit dans `.kv`
      expect(t).not.toMatch(/<div className="kv">[^<]*\}\s*[^<]/);
    }
  });

  it("la grille de tuiles est fluide — elle ne déborde pas sur handy 390", () => {
    expect(css).toContain(".kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr))");
  });
});

describe("③ la barre de filtres : une rangée qui replie, chaque champ étiqueté", () => {
  it("les quatre filtres portent une étiquette `.lbl` visible", () => {
    const barre = RENDU.slice(RENDU.indexOf('className="vlf-filter'), RENDU.indexOf('className="vlf-zahl'));
    for (const l of ["Bereich", "Wer", "Zeitraum", "Suche"])
      expect(barre, `étiquette ${l}`).toContain(`<span className="lbl">{tt("${l}")}</span>`);
    expect((barre.match(/className="lbl"/g) || []).length).toBe(4);
    expect(css).toContain(".lbl{");
  });

  it("l'étiquette n'enveloppe JAMAIS le champ : `.lbl` est en majuscules forcées", () => {
    // `text-transform:uppercase` s'hérite. Une <input> à l'intérieur d'un
    // élément `.lbl` afficherait la frappe de l'ouvrier en capitales.
    expect(css).toMatch(/\.lbl\{[^}]*text-transform:uppercase/);
    expect(RENDU).not.toMatch(/<label className="lbl/);
  });

  it("la rangée reste `.vlf-filter`, et elle replie", () => {
    expect(css).toContain(".vlf-filter{display:flex;flex-wrap:wrap");
  });
});

describe("④ chaque entrée est une LIGNE structurée, pas une phrase-fleuve", () => {
  it("tête de ligne : horodatage, domaine, acte en gras — dans cet ordre", () => {
    const tete = RENDU.slice(RENDU.indexOf('className="vlf-e-h"'), RENDU.indexOf('className="vlf-e-m'));
    const iZeit = tete.indexOf("vlf-zeit");
    const iDom = tete.indexOf("vlf-dom");
    const iAkt = tete.indexOf("vlf-akt");
    expect(iZeit).toBeGreaterThan(-1);
    expect(iDom).toBeGreaterThan(iZeit);
    expect(iAkt).toBeGreaterThan(iDom);
    expect(tete, "l'acte est en gras (.b) et prend la place restante (.grow)")
      .toContain('className="vlf-akt b grow"');
  });

  it("l'acteur et son rôle vivent dans une puce `.kf-chip.grau`", () => {
    expect(RENDU).toMatch(/<span className="kf-chip grau">👤 \{personText\(e\.akteur\)/);
    expect(css).toContain(".kf-chip.grau{");
    // la puce replie plutôt que de déborder (loi L1) — et depuis le 13.09 elle
    // replie AU MOT : « anywhere » lui permettait d'être écrasée à un caractère
    // de large, ce qui a donné « GESPERR / T FÜR / BÜP » ailleurs dans l'app.
    expect(css).toMatch(/\.kf-chip,[^{]*\{max-width:100%;overflow-wrap:break-word;white-space:normal\}/);
  });

  it("vorher → nachher se dit avec une flèche, en `.fns`", () => {
    expect(RENDU).toMatch(/<div className="vlf-e-m fns">/);
    expect(RENDU).toMatch(/<span className="vlf-wandel">\{personText\(e\.vorher\) \|\| "—"\} <em>→<\/em>/);
  });

  it("le bezug replie au lieu de déborder", () => {
    expect(RENDU).toContain('<div className="fns vlf-ref">{bezugText(e)}</div>');
    expect(css).toContain(".vlf-ref{margin-top:2px;word-break:break-word}");
  });
});

describe("⑤ le journal se lit par JOUR, et la page se charge par 150", () => {
  it("les entrées sont groupées sous un intertitre de jour de la maison", () => {
    expect(VUE).toMatch(/const gruppen = useMemo/);
    expect(RENDU).toContain('<div className="dayblk"');
    expect(RENDU).toContain('<div className="dayname">');
    expect(css).toContain(".dayblk{");
    expect(css).toContain(".dayname{");
  });

  it("le groupement n'invente ni ne perd d'entrée : il coupe la MÊME liste", () => {
    const bloc = VUE.slice(VUE.indexOf("const gruppen = useMemo"), VUE.indexOf("const csvExport"));
    expect(bloc).toContain("gefiltert.slice(0, limit)");
    expect(bloc).toMatch(/letzte\.eintraege\.push\(e\)/);
    // aucun tri : l'ordre de verlaufSuchen est le seul ordre
    expect(bloc).not.toMatch(/\.sort\(/);
  });

  it("« mehr laden » est un `.btn-ghost.sm`, sans style en dur", () => {
    expect(RENDU).toContain('<div className="vlf-mehr no-print">');
    expect(RENDU).toMatch(/<button className="btn-ghost sm" onClick=\{\(\) => setLimit/);
  });
});

describe("⑥ rien en px, rien en couleur dure, rien hors de l'échelle", () => {
  it("aucun `style={{…}}` ne subsiste dans l'écran", () => {
    expect(RENDU).not.toMatch(/style=\{\{/);
    expect(VUE).not.toMatch(/style=\{\{/);
  });

  it("aucune taille de police ni couleur écrite à la main", () => {
    expect(VUE).not.toMatch(/fontSize/);
    expect(VUE).not.toMatch(/font-size\s*:/);
    expect(VUE).not.toMatch(/color\s*:\s*["'#]/);
    expect(VUE).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![0-9a-fA-F])/);
  });

  it("aucune largeur en pixels : les largeurs sont des classes nommées", () => {
    expect(VUE).not.toMatch(/(minWidth|maxWidth|width|margin|padding)\s*:\s*\d/);
    expect(RENDU).toContain('className="inp sm w-kurz"');
    expect(css).toContain(".inp.w-kurz{width:20ch}");
  });
});

describe("⑦ LE CONTRAT DES SONDES D'ÉCRAN — ce qu'aucun formatage ne déplace", () => {
  // scripts/v10/schirm/proben/lohn-verlauf-temoin.schirm.mjs et
  // scripts/v10/schirm/proben/e-ln-lohn-ecrans.schirm.mjs lisent l'écran par
  // ces sélecteurs-là. Ils ne rougissent pas dans `npx vitest` : ce banc est
  // leur seule alarme côté unité.
  it("le titre de section reste le mot pour mot que cherchent les sondes", () => {
    expect(RENDU).toContain('<span className="sec-t">{tt("VERLAUF — WER HAT WAS GETAN")}</span>');
  });

  it("le champ de recherche porte encore `.vlf-such`", () => {
    expect(RENDU).toMatch(/<input className="inp vlf-such"/);
  });

  it("le PREMIER <select> (JosanWahl) de `.vlf-filter` est celui des domaines", () => {
    const barre = RENDU.slice(RENDU.indexOf('className="vlf-filter'), RENDU.indexOf('className="vlf-zahl'));
    const premier = barre.indexOf("<JosanWahl");
    expect(premier).toBeGreaterThan(-1);
    // …et ses <option> portent le code du domaine en `value`
    expect(barre.slice(premier)).toMatch(/<option key=\{d\} value=\{d\}>\{dIc\(d\)\} \{dLabel\(d\)\}<\/option>/);
    // le <select> de période vient APRÈS
    expect(barre.indexOf('value={fPeriode}')).toBeGreaterThan(barre.indexOf('value={fDomaene}'));
  });

  it("`.vlf-e` reste un descendant de `.vlf-liste` malgré le groupement par jour", () => {
    const i = RENDU.indexOf('<div className="vlf-liste">');
    expect(i).toBeGreaterThan(-1);
    expect(RENDU.indexOf('className="vlf-e"')).toBeGreaterThan(i);
  });

  it("les quatre cellules lues par les sondes existent dans chaque entrée", () => {
    for (const c of ["vlf-akt", "vlf-e-m", "vlf-zeit", "vlf-ref"])
      expect(RENDU, `cellule ${c}`).toContain(c);
  });

  it("la méta nomme QUI avec 👤, et la valeur AVANT comme la valeur APRÈS", () => {
    const meta = RENDU.slice(RENDU.indexOf('className="vlf-e-m'), RENDU.indexOf("{e.grund &&"));
    expect(meta).toContain("👤");
    expect(meta).toContain("personText(e.akteur)");
    expect(meta).toContain("personText(e.vorher)");
    expect(meta).toContain("personText(e.nachher)");
  });
});

describe("⑧ une classe neuve ne reste jamais seule sur son élément", () => {
  // `design.klassen-existieren` ne juge que les éléments qui n'ont QU'UNE
  // classe. Les quatre classes demandées à la session (`vlf-f`, `wide`,
  // `vlf-zahl`, `vlf-mehr`) sont donc toujours écrites À CÔTÉ d'une classe
  // déjà définie : l'écran tient debout avant même que le CSS soit posé.
  it("les classes en attente de CSS sont toutes accompagnées", () => {
    for (const [neu, begleiter] of [
      ["vlf-f", ["vlf-f grow", "vlf-f grow wide"]],
      ["vlf-zahl", ["vlf-zahl fns"]],
      ["vlf-mehr", ["vlf-mehr no-print"]],
    ]) {
      const seul = new RegExp(`className="${neu}"`);
      expect(RENDU, `${neu} seule sur son élément`).not.toMatch(seul);
      expect(begleiter.some((b) => RENDU.includes(`className="${b}"`)), `${neu} accompagnée`).toBe(true);
    }
  });
});
