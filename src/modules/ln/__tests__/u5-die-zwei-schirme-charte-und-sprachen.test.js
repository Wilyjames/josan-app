// ============================================================
//  BANC UPDATE 5 · LES DEUX ÉCRANS — CHARTE 4B, TÉLÉPHONE, BUREAU, SOMBRE,
//  ET LES CINQ LANGUES. 29.09.2026 (Wortlaut 219, phase C, update 5).
//
//  ============================================================
//  UN BANC N'EST PAS UN NAVIGATEUR, ET CE BANC LE DIT.
//
//  Le dépôt n'a ni jsdom ni @testing-library : aucun composant ne se rend ici.
//  Ce banc fait ce que fait son frère de C1
//  (`f4-dokument-ansicht-charte-und-sprachen`) — il PINCE la règle CSS dans
//  `styles.js` et la CROISE avec la structure JSX réelle : même classe, même
//  parenté, même point de rupture. C'est un fait mécanique, vérifiable sans
//  navigateur.
//
//  CE QU'IL NE PROUVE PAS, et qui reste dû à une sonde d'écran (C6) : le rendu
//  en pixels à 375 px sur un vrai téléphone, le contraste réellement peint, et
//  qu'aucune règle d'un autre fichier ne vienne écraser celles-ci. Écrire
//  « PASS · écran vérifié » d'après ce banc serait un faux vert de plus.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { bisMarke } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { css } from "../../../styles.js";
import auto from "../../../i18n.auto.js";
import {
  LNW_TYPEN, LNW_TYP_LABEL, PERIODIZITAETEN, PERIODIZITAET_LABEL,
  AUSFALL_REGELN, AUSFALL_REGEL_LABEL, KUNDEN_REFUS,
} from "../../../lib/kunden.js";
import { LNW_REFUS, PLANZEITEN_TEXT } from "../../../lib/lnw.js";

const SRC = path.resolve(process.cwd(), "src");
const KST = fs.readFileSync(path.join(SRC, "modules/verwaltung/components/KundenStammdaten.jsx"), "utf8");
const LNWV = fs.readFileSync(path.join(SRC, "modules/ln/components/LnwVorbereitung.jsx"), "utf8");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const SCHIRME = [["KundenStammdaten", KST, "kst"], ["LnwVorbereitung", LNWV, "lnwv"]];

/** Le bloc SOURCE de la livraison dans styles.js — celui que ce banc juge.
 *  On lit la SOURCE et non `css` : après interpolation, `${C.prim}` est devenu
 *  un hex, et on ne saurait plus distinguer une couleur du thème d'une couleur
 *  écrite en dur. C'est exactement ce que la charte 4B interdit (point 1). */
const BLOC = (() => {
  const marque = STYLES_SRC.indexOf("UPDATE 5 · 29.09.2026 — KUNDENSTAMMDATEN");
  expect(marque, "le bloc .kst-*/.lnwv-* est introuvable dans styles.js").toBeGreaterThan(-1);
  const debut = STYLES_SRC.lastIndexOf("/*", marque);
  expect(debut, "l'en-tête du bloc n'est pas un commentaire").toBeGreaterThan(-1);
  // 29.09 (après P0) : le bloc s'arrête où commence le premier bloc ANCRÉ qui
  // le suit (`== ANKER-… ==`) — sinon la tranche courait jusqu'au bout du
  // fichier et jugeait les jetons de P0 comme des couleurs en dur de cet écran.
  const ende = STYLES_SRC.indexOf("== ANKER-", debut);
  return STYLES_SRC.slice(debut, ende > -1 ? ende : undefined);
})();

/** Les classes que le JSX pose réellement. Même récolte que le banc de C1 :
 *  on part des seuls `className=`, jamais des `data-testid` — un banc qui
 *  exige une règle CSS pour une poignée de sonde rougit sur du code juste. */
const classesDuJsx = (jsx) => {
  const out = new Set();
  const ajoute = (brut) => {
    for (const mot of String(brut || "").split(/[\s+]+/)) {
      const c = mot.replace(/[{}"'`()?:]/g, "").trim();
      if (c && !c.includes("$") && !c.includes(".")) out.add(c);
    }
  };
  for (const m of jsx.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
    if (m[1] != null) { ajoute(m[1]); continue; }
    for (const lit of String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)) ajoute(lit[1]);
  }
  return out;
};

const toutesClasses = () => {
  const out = new Set();
  for (const [, jsx] of SCHIRME) for (const c of classesDuJsx(jsx)) out.add(c);
  return out;
};

// ------------------------------------------------------------
describe("U5 écran ① · toute classe posée est DÉCLARÉE, et aucune règle ne vit pour rien", () => {
  it("le balayage voit bien les deux écrans — sinon il rendrait vert sur rien", () => {
    for (const [nom, jsx] of SCHIRME) {
      expect(jsx.length, nom).toBeGreaterThan(4000);
      expect(classesDuJsx(jsx).size, nom).toBeGreaterThan(12);
    }
  });

  it("chaque classe `.kst-*` / `.lnwv-*` du JSX existe dans la feuille de style", () => {
    const manquantes = [...toutesClasses()]
      .filter((c) => c.startsWith("kst") || c.startsWith("lnwv"))
      .filter((c) => !css.includes("." + c));
    expect(manquantes, `classes posées sans règle : ${manquantes.join(", ")}`).toEqual([]);
  });

  it("et réciproquement, aucune règle `.kst-*` / `.lnwv-*` n'est écrite pour rien", () => {
    const declarees = new Set();
    for (const m of css.matchAll(/\.((?:kst|lnwv)[a-z0-9-]*[a-z0-9])\b/g)) declarees.add(m[1]);
    const posees = toutesClasses();
    const mortes = [...declarees].filter((c) => !posees.has(c));
    expect(mortes, `règles sans écran : ${mortes.join(", ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("U5 écran ② · charte 4B — couleurs du thème, zéro !important", () => {
  it("aucune couleur écrite en dur dans le bloc de la livraison (point 1)", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur : ${hex.join(", ")}`).toEqual([]);
    expect(BLOC).toMatch(/\$\{C\.line\}/);
    expect(BLOC).toMatch(/\$\{C\.amber\}/);
    expect(BLOC).toMatch(/\$\{C\.red\}/);
  });

  it("aucun `!important` neuf (point 7)", () => {
    const sansCommentaires = BLOC.replace(/\/\*[\s\S]*?\*\//g, " ");
    expect(sansCommentaires.includes("!important"), "un !important neuf est entré").toBe(false);
  });

  it("aucune mise en forme posée dans le JSX — la forme vit dans la feuille", () => {
    for (const [nom, jsx] of SCHIRME) {
      const enDur = jsx.match(/style=\{\{[^}]*(width|height|fontSize|color)\s*:/g) || [];
      expect(enDur, `${nom} : mise en forme dans le JSX — ${enDur.join(" | ")}`).toEqual([]);
    }
  });

  it("UN STATUT SE LIT DANS SA PASTILLE, jamais dans la couleur d'un bouton (point 6)", () => {
    // Le degré de sûreté d'un code est une pastille, calculée par une fonction
    // nommée — pas une classe de bouton.
    expect(KST).toMatch(/const chipFuer = \(z\) =>/);
    expect(KST).toMatch(/className=\{"wchip " \+ chipFuer\(z\)\}/);
    // L'état d'une période aussi.
    expect(LNWV).toMatch(/className=\{"wchip " \+ \(pflicht\.length \? "red"/);
    for (const jsx of [KST, LNWV]) {
      expect(jsx).not.toMatch(/className="btn-prim (green|red|amber)"/);
    }
  });
});

// ------------------------------------------------------------
describe("U5 écran ③ · le téléphone (≤ 430 px) et le bureau", () => {
  it("la grille passe à UNE colonne sous 430 px, et elle en a deux au-dessus (point 3)", () => {
    expect(css).toMatch(/\.kst-gitter\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    const m = css.match(/@media\(max-width:(\d+)px\)\{[^@]*?\.kst-gitter\{grid-template-columns:1fr\}/);
    expect(m, "aucune media query ne replie la grille en une colonne").not.toBeNull();
    expect(Number(m[1])).toBe(430);
  });

  it("le tableau des codes se replie en cartes sous 430 px — aucun défilement de page", () => {
    const debut = css.search(/@media\(max-width:430px\)\{\s*\.kst,\.lnwv\{/);
    expect(debut, "la media query du téléphone est introuvable").toBeGreaterThan(-1);
    const tel = bisMarke(css, debut, "@media");
    expect(tel).toMatch(/\.kst-tab,\.kst-tab tbody,\.kst-tab tr,\.kst-tab td\{display:block;width:100%\}/);
    expect(tel).toMatch(/\.kst-tab thead\{display:none\}/);
    expect(tel).toMatch(/\.kst-neu \.btn-ghost,\.lnwv-akt>button\{width:100%/);
  });

  it("les cibles font 44 px : lignes, champs, boutons, replis", () => {
    expect(css).toMatch(/\.kst-zeile\{[^}]*min-height:44px/);
    expect(css).toMatch(/\.kst-feld>input,\.kst-feld>select,\.kst-feld>textarea\{min-height:44px/);
    expect(css).toMatch(/\.kst-code-feld\{width:64px;min-height:44px/);
    expect(css).toMatch(/\.kst-neu \.btn-ghost\{min-height:44px\}/);
    expect(css).toMatch(/\.lnwv-akt>button\{min-height:44px\}/);
    expect(css).toMatch(/\.lnwv-details summary\{min-height:44px/);
    expect(css).toMatch(/\.lnwv-x\{[^}]*height:44px/);
  });

  it("un nom long se replie plutôt que de pousser la colonne — break-word, jamais anywhere", () => {
    expect(css).toMatch(/\.kst-name\{[^}]*overflow-wrap:break-word/);
    expect(css).not.toMatch(/\.kst-name\{[^}]*overflow-wrap:anywhere/);
  });
});

// ------------------------------------------------------------
describe("U5 écran ④ · le mode sombre est complet, pas partiel (point 10)", () => {
  it("le cadre, les lignes, les champs et les listes ont tous leur état sombre", () => {
    for (const regle of [".kst,", ".kst-fiche,", ".lnwv-x,", ".lnwv-empf{", ".lnwv-offen li{", ".kst-zeile.kst-aktiv{"]) {
      const cle = "[data-theme=dark] " + regle.split(/[{,]/)[0];
      expect(css.includes(cle), `« ${regle} » n'a pas d'état sombre`).toBe(true);
    }
  });

  it("l'encre claire du sombre vient de la liste COMMUNE, sans un hex de plus", () => {
    expect(css).toMatch(/\[data-theme=dark\] \.kst,\[data-theme=dark\] \.kst-titel/);
    expect(css).toMatch(/\[data-theme=dark\] \.lnwv,\[data-theme=dark\] \.lnwv-titel/);
  });
});

// ------------------------------------------------------------
describe("U5 écran ⑤ · les cinq langues, sur TOUT ce que les écrans montrent", () => {
  const traduit = (de) => LANGUES.filter((l) => !(auto[l] && Object.prototype.hasOwnProperty.call(auto[l], de)));

  it("chaque chaîne allemande des deux écrans passe par tt() ET a ses cinq langues", () => {
    const vues = [], manquants = [];
    for (const [, jsx] of SCHIRME) {
      for (const m of jsx.matchAll(/\btt\("((?:[^"\\]|\\.)+)"\)/g)) {
        const de = m[1].replace(/\\"/g, '"');
        if (de === "×") continue;
        vues.push(de);
        if (traduit(de).length) manquants.push(`${de} (${traduit(de).join(",")})`);
      }
    }
    expect(vues.length, "le balayage ne voit aucune chaîne — il rendrait vert sur rien").toBeGreaterThan(40);
    expect(manquants, `sans les cinq langues : ${manquants.join(" | ")}`).toEqual([]);
  });

  it("les motifs de refus se disent dans les cinq langues — un refus muet ne sert personne", () => {
    for (const phrase of [...Object.values(KUNDEN_REFUS), ...Object.values(LNW_REFUS)]) {
      expect(traduit(phrase), `« ${phrase} » manque en : ${traduit(phrase).join(", ")}`).toEqual([]);
    }
  });

  it("les menus des Stammdaten parlent cinq langues — sauf le NOM des trois imprimés", () => {
    // Les trois premiers libellés portent le titre d'un formulaire tiers
    // (`Tagesnachweis/-Protokoll Personal` côté FWD et FSG, `Leistungsnachweis`
    // côté InfraGO) : un nom de document ne se traduit pas, et `tt()` le rend
    // tel quel. Les deux autres sont du texte de la maison.
    //
    // LES TYPES SE NOMMENT, ILS NE SE COMPTENT PAS. Ce banc lisait
    // `LNW_TYPEN[2]` et `[3]` ; l'arrivée de FSG (clause 230) a décalé la
    // liste et le banc mesurait soudain deux autres lignes sans rien dire.
    expect(traduit(LNW_TYP_LABEL.andere)).toEqual([]);
    expect(traduit(LNW_TYP_LABEL.manuell)).toEqual([]);
    expect(LNW_TYPEN).toContain("FSG");
    for (const p of PERIODIZITAETEN) expect(traduit(PERIODIZITAET_LABEL[p]), p).toEqual([]);
    for (const a of AUSFALL_REGELN) expect(traduit(AUSFALL_REGEL_LABEL[a]), a).toEqual([]);
  });

  it("l'avertissement 514 sur les heures du plan se traduit, morceau par morceau, et ne dit plus un refus", () => {
    // 08.10.2026 · Wortlaut 514 — l'ancien GEPLANT_HINWEIS (« geht nicht an
    // den Auftraggeber ») n'existe plus ; les morceaux portent le compte à côté.
    for (const [k, satz] of Object.entries(PLANZEITEN_TEXT)) {
      expect(traduit(satz), k).toEqual([]);
      expect(satz).not.toMatch(/nicht an den Auftraggeber/);
    }
    expect(auto.fr[PLANZEITEN_TEXT.trotzdem]).toMatch(/quand même/);
  });

  it("aucune phrase allemande NUE ne reste dans les deux JSX (hors tt)", () => {
    const nues = [];
    for (const [nom, jsx] of SCHIRME) {
      for (const m of jsx.matchAll(/(?<!tt\()"([A-ZÄÖÜ][^"]{25,})"/g)) {
        const s = m[1];
        if (s.includes("/") || s.includes("_")) continue;
        if (jsx.includes(`tt("${s}")`)) continue;
        nues.push(`${nom}: ${s}`);
      }
    }
    expect(nues, `phrases hors tt() : ${nues.join(" | ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("U5 écran ⑥ · les deux écrans ne fabriquent rien et ne taisent aucun refus", () => {
  it("un refus remonté par une porte est AFFICHÉ, avec son texte (règle du 09.08)", () => {
    for (const [nom, jsx] of SCHIRME) {
      expect(jsx, nom).toMatch(/const melde = \(r\) => \{/);
      expect(jsx, nom).toMatch(/setRefusText\(/);
      expect(jsx, nom).toMatch(/role="alert"/);
    }
  });

  it("chaque bouton porte un geste — aucun bouton mort (audit des gestes)", () => {
    for (const [nom, jsx] of SCHIRME) {
      const boutons = jsx.match(/<button\b[^>]*>/g) || [];
      // Le seuil n'est qu'une sentinelle : il prouve que le balayage VOIT des
      // boutons. Les Kundenstammdaten en portent exactement trois (une ligne
      // de liste, « Anlegen », un tag de la bannière) — un seuil strict à 3
      // rendait rouge un écran juste, au premier essai de ce banc.
      expect(boutons.length, nom).toBeGreaterThanOrEqual(3);
      const morts = boutons.filter((b) => !/onClick=/.test(b));
      expect(morts, `${nom} : boutons sans geste — ${morts.join(" | ")}`).toEqual([]);
    }
  });

  // ============================================================
  //  30.09.2026 · WORTLAUT 257 — CE CAS A CHANGÉ DE PHRASE, PAS DE MÉTIER.
  //
  //  Il gardait : « le nom ne décide de rien », les CINQ possibilités, et
  //  l'interdit « aucun écran ne lit le nom pour en tirer un type ».
  //  Wilfrid a tranché l'inverse (« Le nom du Kunde décide donc du gabarit »).
  //
  //  CE QUI RESTE GARDÉ, ET C'EST L'ESSENTIEL : la déduction ne vit PAS dans
  //  un écran. Les deux écrans continuent de n'avoir aucun `includes("FWD")`
  //  — la règle est dans `lib/kunden.js`, une seule fois, mesurable au banc.
  //  Un écran qui se mettrait à deviner tout seul redeviendrait rouge ici.
  // ============================================================
  it("le Kunde que le nom ne nomme pas produit une ALERTE DE CHOIX (257)", () => {
    expect(KST).toMatch(/data-testid="kst-ungeregelt"/);
    expect(LNWV).toMatch(/entscheidung\.wahl\.map/);
    expect(LNWV).toContain('tt("Dieser Kundenname nennt keine der drei Vorlagen. Solange keine gewählt ist, entsteht kein Nachweis.")');
    for (const jsx of [KST, LNWV]) {
      expect(jsx, "un écran devine le type d'après le nom au lieu de passer par lib/kunden.js")
        .not.toMatch(/includes\("InfraGO"\)|includes\("FWD"\)/);
    }
  });

  it("et l'écran DIT quand le gabarit vient du nom, au lieu de le faire passer pour un réglage (257)", () => {
    // Un gabarit déduit qui s'afficherait comme les autres enverrait chercher
    // un réglage qui n'existe pas le jour où la déduction se trompe.
    // Le nom du champ est celui de la porte de v2-socle : `quelle`, pas
    // `typQuelle` (deux fenêtres avaient écrit la clause 257 en parallèle).
    expect(LNWV).toMatch(/entscheidung\.quelle === "name"/);
    expect(LNWV).toContain('tt("aus dem Kundennamen")');
  });

  it("les champs libres sont des `StabilesFeld` — l'écho du magasin ne mange pas les lettres", () => {
    // Ces champs écrivent à CHAQUE frappe dans les Stammdaten, et le magasin
    // renvoie sa valeur : un `<input>` nu se ferait rattraper par l'écho
    // différé du temps réel et perdrait les dernières lettres (défaut du
    // 24.07). Trois champs libres, trois `StabilesFeld`.
    // Wortlaut 249 (30.09, W6) : le champ qui attend est désormais GeduldigesFeld —
    // même écho du magasin (valeur locale pendant la frappe), et en plus le jugement
    // au commit et le refus dit une fois. Le banc suit le champ, il ne l'affaiblit pas.
    expect(KST).toMatch(/import GeduldigesFeld from "\.\.\/\.\.\/\.\.\/components\/GeduldigesFeld\.jsx"/);
    expect(KST).toMatch(/<GeduldigesFeld value=\{fiche\.vorlageVersion/);
    expect(KST).toMatch(/<GeduldigesFeld className="kst-code-feld"/);
    expect(KST).toMatch(/<GeduldigesFeld mehrzeilig rows=\{2\} value=\{fiche\.bemerkung/);
  });

  it("la table des codes passe par la PORTE, jamais par un setState direct", () => {
    // Sans cela, `300 → O` pourrait entrer côté FWD depuis un champ de saisie.
    expect(KST).toMatch(/const r = rollenCodeSetzen\(fiche, josanCode, buchstabe\)/);
    expect(KST).toMatch(/if \(melde\(r\)\) return/);
    // Et un code interdit ne montre même pas de champ.
    expect(KST).toMatch(/z\.verboten\s*\n?\s*\? <span className="kst-verboten">/);
  });

  it("l'envoi dit qu'il ne signe rien, et il n'existe pas sans destinataire", () => {
    expect(LNWV).toContain('tt("Der Empfänger erhält eine Vorbereitung zum Unterschreiben. Nichts gilt damit als unterschrieben, und nichts geht an den Auftraggeber.")');
    expect(LNWV).toMatch(/if \(empfaenger\.refus\) \{ setRefusText\(empfaenger\.refus\.text\); return; \}/);
    // Rien dans cet écran ne pousse un document vers « unterschrieben ».
    expect(LNWV).not.toMatch(/Z_UNTERSCHRIEBEN|"unterschrieben"/);
  });

  it("un geste dont la porte dirait non n'est pas proposé (« un bouton qui ouvre une question »)", () => {
    // Le bouton « envoyer » n'apparaît que si aucune obligation n'est ouverte.
    expect(LNWV).toMatch(/schon\.zustand !== Z_GESENDET && !pflicht\.length &&/);
    // Et le jugement est fait AVANT le clic, par la porte pure.
    expect(LNWV).toMatch(/const pflicht = offenePflicht\(dok\)/);
  });
});
