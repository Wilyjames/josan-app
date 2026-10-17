// ============================================================
//  BANC F4 · L'ÉCRAN DokumentAnsicht — CHARTE 4B, TÉLÉPHONE, BUREAU, SOMBRE,
//  ET LES CINQ LANGUES. 29.09.2026, mission C1 (Wortlaut 219).
//
//  ============================================================
//  UN BANC N'EST PAS UN NAVIGATEUR, ET CE BANC LE DIT.
//
//  Le dépôt n'a ni jsdom ni @testing-library (constat du banc voisin
//  `agenten-responsive-planung`, 04.09) : aucun composant ne se rend ici. Ce
//  banc fait ce que la maison fait déjà pour la cascade (`messung-k1843-k1844`)
//  — il PINCE la règle CSS dans `styles.js` et la CROISE avec la structure JSX
//  réelle : même classe, même parenté, même point de rupture. C'est un fait
//  mécanique vérifiable sans navigateur.
//
//  CE QU'IL NE PROUVE PAS, et qui reste dû à une sonde d'écran : le rendu en
//  pixels à 375 px sur un vrai téléphone, le contraste réellement peint, et
//  qu'aucune règle d'un autre fichier ne vienne écraser celles-ci. Écrire
//  « PASS · écran vérifié » d'après ce banc serait le quinzième faux vert.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { bisMarke } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { css } from "../../../styles.js";
import auto from "../../../i18n.auto.js";
import {
  DOKUMENT_ZUSTAENDE, DOKUMENT_REFUS, ZU_ERGAENZEN_TEXT,
} from "../../../lib/dokument/objekt.js";

const SRC = path.resolve(process.cwd(), "src");
const JSX = fs.readFileSync(path.join(SRC, "modules/dateien/components/DokumentAnsicht.jsx"), "utf8");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le bloc SOURCE de la livraison dans styles.js — celui que ce banc juge.
 *  On lit la SOURCE et non `css` : après interpolation, `${C.prim}` est devenu
 *  un hex, et on ne saurait plus distinguer une couleur du thème d'une couleur
 *  écrite en dur. C'est exactement ce que la charte 4B interdit (point 1). */
const BLOC = (() => {
  const marque = STYLES_SRC.indexOf("F4 · 29.09.2026 — DOKUMENT-ANSICHT");
  expect(marque, "le bloc .dka-* est introuvable dans styles.js").toBeGreaterThan(-1);
  // On remonte jusqu'à l'OUVERTURE du commentaire d'en-tête : couper au milieu
  // d'un `/* … */` laisserait un commentaire non refermé, qu'aucun retrait de
  // commentaires ne saurait enlever ensuite. Premier jet de ce banc : la
  // phrase « aucun !important » de ce même en-tête était comptée comme une
  // infraction.
  const debut = STYLES_SRC.lastIndexOf("/*", marque);
  expect(debut, "l'en-tête du bloc n'est pas un commentaire").toBeGreaterThan(-1);
  // 29.09 (après P0) : le bloc s'arrête où commence le premier bloc ANCRÉ qui
  // le suit (`== ANKER-… ==`) — sinon la tranche courait jusqu'au bout du
  // fichier et jugeait les jetons de P0 comme des couleurs en dur de cet écran.
  const ende = STYLES_SRC.indexOf("== ANKER-", debut);
  return STYLES_SRC.slice(debut, ende > -1 ? ende : undefined);
})();

/** Toutes les classes que le JSX pose réellement.
 *
 *  PIÈGE MESURÉ AU PREMIER JET DE CE BANC : une récolte large attrapait aussi
 *  les `data-testid="dka-pdf"`, `data-testid="dka-offen"` … et réclamait une
 *  RÈGLE CSS pour treize identifiants de sonde. Un banc qui exige du style
 *  pour une poignée de test rougit sur du code juste. La récolte part donc des
 *  seuls `className=`, et les classes composées à l'exécution
 *  (`"wchip " + chipVon(…)`, `"dka-wert" + (… ? " offen" : "")`) sont lues
 *  dans leur propre expression, pas dans tout le fichier. */
const classesDuJsx = () => {
  const out = new Set();
  const ajoute = (brut) => {
    for (const mot of String(brut || "").split(/[\s+]+/)) {
      const c = mot.replace(/[{}"'`()?:]/g, "").trim();
      if (c && !c.includes("$") && !c.includes(".")) out.add(c);
    }
  };
  // Deux formes, et on s'arrête au bout de la VALEUR : `className="dka-liste"`
  // et `className={"dka-wert" + (… ? " offen" : "")}`. Un balayage qui court
  // jusqu'à la fin de la ligne ramasse le `data-testid` d'à côté (mesuré :
  // « dka-offen » et « dka-rueckgabe » réclamaient une règle CSS alors que ce
  // sont des poignées de sonde).
  for (const m of JSX.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
    if (m[1] != null) { ajoute(m[1]); continue; }
    for (const lit of String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)) ajoute(lit[1]);
  }
  return out;
};

// ------------------------------------------------------------
describe("F4 écran ① · toute classe posée est DÉCLARÉE (aucune classe morte)", () => {
  it("le balayage voit bien l'écran — sinon il rendrait vert sur rien", () => {
    expect(JSX.length).toBeGreaterThan(4000);
    expect(classesDuJsx().size).toBeGreaterThan(15);
  });

  it("chaque classe `.dka-*` du JSX existe dans la feuille de style", () => {
    const manquantes = [...classesDuJsx()]
      .filter((c) => c.startsWith("dka"))
      .filter((c) => !css.includes("." + c));
    expect(manquantes, `classes posées sans règle : ${manquantes.join(", ")}`).toEqual([]);
  });

  it("et réciproquement, aucune règle `.dka-*` n'est écrite pour rien", () => {
    const declarees = new Set();
    // `[a-z0-9]$` : un jeton qui finit par un tiret vient d'un commentaire
    // (« les classes .dka-* »), pas d'un sélecteur.
    for (const m of css.matchAll(/\.(dka[a-z0-9-]*[a-z0-9])\b/g)) declarees.add(m[1]);
    const posees = classesDuJsx();
    const mortes = [...declarees].filter((c) => !posees.has(c));
    expect(mortes, `règles sans écran : ${mortes.join(", ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("F4 écran ② · charte 4B — couleurs du thème, zéro !important", () => {
  it("aucune couleur écrite en dur dans le bloc de la livraison (point 1)", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur : ${hex.join(", ")}`).toEqual([]);
    // …et la preuve que le bloc emploie bien les jetons du thème.
    expect(BLOC).toMatch(/\$\{C\.line\}/);
    expect(BLOC).toMatch(/\$\{C\.amber\}/);
  });

  it("aucun `!important` neuf (point 7)", () => {
    // Les COMMENTAIRES sont retirés d'abord : celui de la livraison contient
    // la phrase « aucun !important », et un banc qui compte sa propre promesse
    // comme une infraction rougirait sur le texte qui l'énonce.
    const sansCommentaires = BLOC.replace(/\/\*[\s\S]*?\*\//g, " ");
    expect(sansCommentaires.includes("!important"), "un !important neuf est entré").toBe(false);
  });

  it("aucune largeur ni hauteur en dur dans le JSX — la forme vit dans la feuille", () => {
    const enDur = JSX.match(/style=\{\{[^}]*(width|height|fontSize|color)\s*:/g) || [];
    expect(enDur, `mise en forme posée dans le JSX : ${enDur.join(" | ")}`).toEqual([]);
  });

  it("UN STATUT SE LIT DANS SA PASTILLE, jamais dans la couleur d'un bouton (point 6)", () => {
    // La pastille existe, et elle couvre les SEPT états — pas six.
    expect(JSX).toMatch(/className=\{"wchip " \+ chipVon\(d\.zustand\)\}/);
    for (const z of DOKUMENT_ZUSTAENDE) {
      expect(JSX, `l'état « ${z} » n'a pas de pastille`).toContain(`"${z}":`);
    }
    // Et le bouton de la reconnaissance de signature n'est PAS teinté d'un
    // vert de statut : il porte la classe d'action de la maison.
    expect(JSX).toMatch(/data-testid="dka-unterschrieben"/);
    expect(JSX).not.toMatch(/className="btn-prim green"/);
  });
});

// ------------------------------------------------------------
describe("F4 écran ③ · le téléphone (≤ 430 px) et le bureau", () => {
  it("la grille passe à UNE colonne sous 430 px, et elle en a deux au-dessus (point 3)", () => {
    expect(css).toMatch(/\.dka-gitter\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    const m = css.match(/@media\(max-width:(\d+)px\)\{[^@]*?\.dka-gitter\{grid-template-columns:1fr\}/);
    expect(m, "aucune media query ne replie la grille en une colonne").not.toBeNull();
    expect(Number(m[1]), "le repli doit couvrir le téléphone de chantier (360–430)").toBeLessThanOrEqual(430);
    expect(Number(m[1])).toBeGreaterThanOrEqual(430);
  });

  it("les cibles font 44 px : la barre d'actions, le dépôt de fichier, les versions", () => {
    expect(css).toMatch(/\.dka-akt>button\{min-height:44px\}/);
    expect(css).toMatch(/\.dka-upload\{min-height:44px/);
    expect(css).toMatch(/\.dka-v-btn\{[^}]*min-height:44px/);
  });

  it("aucun défilement horizontal de page : seul le TABLEAU a son cadre à défilement", () => {
    expect(css).toMatch(/\.dka-tab-wrap\{overflow-x:auto\}/);
    // Le tableau de l'aperçu vit BIEN dans ce cadre — sinon la règle ne
    // matcherait rien et la page entière déborderait au téléphone.
    expect(JSX).toMatch(/<div className="dka-tab-wrap">\s*<table className="dka-tab">/);
    // Les valeurs longues se replient plutôt que de pousser la colonne — mais
    // en `break-word`, jamais en `anywhere` : le banc « un mot ne se coupe pas
    // en deux » (13.09) tient une liste FERMÉE des douze règles autorisées à
    // couper partout, et une valeur de document porte des mots.
    expect(css).toMatch(/\.dka-wert\{[^}]*overflow-wrap:break-word/);
    expect(css).not.toMatch(/\.dka-wert\{[^}]*overflow-wrap:anywhere/);
  });

  it("sous 430 px, les boutons prennent toute la largeur (pas de rangée coupée)", () => {
    // La feuille est écrite sur plusieurs lignes : on prend la media query par
    // sa PREMIÈRE règle `.dka`, pas par une chaîne exacte qui suppose une mise
    // en page (premier jet : `indexOf` rendait -1 et le banc mesurait le
    // dernier caractère du fichier — vert ou rouge par hasard).
    const debut = css.search(/@media\(max-width:430px\)\{\s*\.dka\{/);
    expect(debut, "la media query du téléphone est introuvable").toBeGreaterThan(-1);
    const tel = bisMarke(css, debut, "@media");
    expect(tel).toMatch(/\.dka-akt>button,\.dka-upload\{width:100%/);
  });
});

// ------------------------------------------------------------
describe("F4 écran ④ · le mode sombre est complet, pas partiel (point 10)", () => {
  it("le cadre, les boutons, la case et les listes ont tous leur état sombre", () => {
    for (const regle of [".dka{", ".dka-x,", ".dka-box{", ".dka-liste li{", ".dka-hinweis{"]) {
      const cherche = "[data-theme=dark] " + regle.replace(/[.{,]/g, (c) => c);
      expect(css.includes("[data-theme=dark] " + regle.split(/[{,]/)[0]),
        `« ${regle} » n'a pas d'état sombre (${cherche})`).toBe(true);
    }
  });

  it("l'encre claire du sombre vient de la liste COMMUNE, sans un quatrième hex", () => {
    // Le commentaire de la maison l'exige mot pour mot : « la repeter serait
    // trois dettes la ou une seule est due ».
    expect(css).toMatch(/\[data-theme=dark\] \.dka,\[data-theme=dark\] \.dka-titel/);
  });
});

// ------------------------------------------------------------
describe("F4 écran ⑤ · les cinq langues, sur TOUT ce que l'écran montre", () => {
  const traduit = (de) => LANGUES.filter((l) => !(auto[l] && Object.prototype.hasOwnProperty.call(auto[l], de)));

  it("les sept états se disent dans les cinq langues", () => {
    for (const z of DOKUMENT_ZUSTAENDE) {
      expect(traduit(z), `l'état « ${z} » manque en : ${traduit(z).join(", ")}`).toEqual([]);
    }
  });

  it("les neuf motifs de refus se disent dans les cinq langues — un refus muet ne sert personne", () => {
    for (const phrase of Object.values(DOKUMENT_REFUS)) {
      expect(traduit(phrase), `« ${phrase} » manque en : ${traduit(phrase).join(", ")}`).toEqual([]);
    }
  });

  it("« zu ergänzen », le mot que le PDF imprime pour l'inconnu, se traduit aussi", () => {
    expect(traduit(ZU_ERGAENZEN_TEXT)).toEqual([]);
    expect(auto.fr[ZU_ERGAENZEN_TEXT]).toBe("à compléter");
  });

  it("chaque chaîne allemande de l'écran passe par tt() ET a ses cinq langues", () => {
    // Deux compteurs, et non un : le premier prouve que le balayage VOIT
    // quelque chose, le second dit ce qui manque. Confondre les deux (premier
    // jet de ce banc) rend le garde rouge le jour où tout est traduit — c'est
    // à dire exactement quand il devrait être vert.
    const vues = [], manquants = [];
    for (const m of JSX.matchAll(/\btt\("((?:[^"\\]|\\.)+)"\)/g)) {
      const de = m[1].replace(/\\"/g, '"');
      if (de === "×") continue;   // le signe de fermeture, déjà international
      vues.push(de);
      if (traduit(de).length) manquants.push(`${de} (${traduit(de).join(",")})`);
    }
    expect(vues.length, "le balayage ne voit aucune chaîne — il rendrait vert sur rien").toBeGreaterThan(20);
    expect(manquants, `sans les cinq langues : ${manquants.join(" | ")}`).toEqual([]);
  });

  it("aucune phrase allemande NUE ne reste dans le JSX (hors tt)", () => {
    // Une phrase de plus de trois mots, écrite entre guillemets et jamais
    // passée par tt(), est le défaut que le garde des cinq langues traque.
    const nues = [];
    for (const m of JSX.matchAll(/(?<!tt\()"([A-ZÄÖÜ][^"]{25,})"/g)) {
      const s = m[1];
      if (s.includes("/") || s.includes("_")) continue;   // chemins et clés
      if (JSX.includes(`tt("${s}")`)) continue;
      nues.push(s);
    }
    expect(nues, `phrases hors tt() : ${nues.join(" | ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("F4 écran ⑥ · l'écran ne fabrique rien et ne tait aucun refus", () => {
  it("la case de l'aperçu est dessinée VIDE — aucune coche n'est posée", () => {
    expect(JSX).toMatch(/<span className="dka-box" aria-hidden="true" \/>/);
    expect(JSX, "une coche est fabriquée à l'écran").not.toMatch(/[☑☒✔]/);
  });

  it("la zone de signature porte son trait et son libellé, rien d'autre", () => {
    expect(JSX).toMatch(/<span className="dka-sign-linie" aria-hidden="true" \/>/);
    // Wortlaut 260 : au-dessus du trait, RIEN que la signature d'une personne.
    expect(JSX).toContain('tt("Eine Zone trägt nur die Unterschrift ihrer Person — in der App oder auf dem Papier.")');
  });

  it("un refus remonté par une porte est AFFICHÉ, avec son texte (règle du 09.08)", () => {
    expect(JSX).toMatch(/const melde = \(r\) => \{/);
    expect(JSX).toMatch(/setRefusText\(r\.refus\.text/);
    expect(JSX).toMatch(/data-testid="dka-refus"/);
    expect(JSX).toMatch(/role="alert"/);
  });

  it("chaque bouton porte un geste — aucun bouton mort (audit des gestes)", () => {
    const boutons = JSX.match(/<button\b[^>]*>/g) || [];
    expect(boutons.length).toBeGreaterThan(5);
    const morts = boutons.filter((b) => !/onClick=/.test(b));
    expect(morts, `boutons sans geste : ${morts.join(" | ")}`).toEqual([]);
  });

  it("le geste de signature n'existe QUE si une pièce a été déposée", () => {
    // « un bouton qui ouvre une question » : on ne propose pas un geste dont
    // on sait déjà que la porte le refusera.
    expect(JSX).toMatch(/darfSchreiben && hatRueckgabe && d\.zustand !== Z_UNTERSCHRIEBEN &&/);
    expect(JSX).toMatch(/const hatRueckgabe = !!\(d\.rueckgabe && d\.rueckgabe\.dateiId\)/);
  });

  it("`null` et `[]` ne se confondent pas non plus à l'écran", () => {
    expect(JSX).toMatch(/roh == null \? tt\(ZU_ERGAENZEN_TEXT\) : tt\("Keine Zeilen"\)/);
  });
});
