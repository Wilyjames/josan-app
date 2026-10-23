// ============================================================
//  BANC UPDATE 3 · L'ÉCRAN Checkliste — CHARTE 4B, TÉLÉPHONE, SOMBRE, ET LES
//  CINQ LANGUES. 29.09.2026, mission C2 (Wortlaut 219, phase C).
//
//  ============================================================
//  UN BANC N'EST PAS UN NAVIGATEUR, ET CE BANC LE DIT.
//
//  Le dépôt n'a ni jsdom ni @testing-library : aucun composant ne se rend ici.
//  Ce banc fait ce que la maison fait déjà pour la cascade — il PINCE la règle
//  CSS dans `styles.js` et la CROISE avec la structure JSX réelle : même
//  classe, même parenté, même point de rupture. C'est un fait mécanique
//  vérifiable sans navigateur.
//
//  CE QU'IL NE PROUVE PAS, et qui reste dû à une sonde d'écran : le rendu en
//  pixels à 375 px sur un vrai téléphone, le contraste réellement peint, et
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
import { ZU_ERGAENZEN_TEXT } from "../../../lib/dokument/objekt.js";
import {
  PERSONAL_STATUS_LABEL, CHECKLISTE_VERSIONSKONFLIKT, CHECKLISTE_KASTEN_HINWEIS,
  KEIN_MATERIAL_GEPLANT, okKaestenAnzahl,
} from "../../../lib/checkliste.js";

const SRC = path.resolve(process.cwd(), "src");
const JSX = fs.readFileSync(path.join(SRC, "modules/projekte/components/Checkliste.jsx"), "utf8");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const LOGIK = fs.readFileSync(path.join(SRC, "lib/checkliste.js"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le bloc SOURCE de la livraison dans styles.js — celui que ce banc juge.
 *  On lit la SOURCE et non `css` : après interpolation, `${C.prim}` est devenu
 *  un hex, et on ne saurait plus distinguer une couleur du thème d'une couleur
 *  écrite en dur. C'est exactement ce que la charte 4B interdit (point 1). */
const BLOC = (() => {
  const marque = STYLES_SRC.indexOf("UPDATE 3 · 29.09.2026 — BAUSTELLEN-CHECKLISTE");
  expect(marque, "le bloc .ckl-* est introuvable dans styles.js").toBeGreaterThan(-1);
  // On remonte jusqu'à l'OUVERTURE du commentaire d'en-tête : couper au milieu
  // d'un `/* … */` laisserait un commentaire non refermé.
  const debut = STYLES_SRC.lastIndexOf("/*", marque);
  expect(debut, "l'en-tête du bloc n'est pas un commentaire").toBeGreaterThan(-1);
  // 29.09 (après P0) : le bloc s'arrête où commence le premier bloc ANCRÉ qui
  // le suit (`== ANKER-… ==`) — sinon la tranche courait jusqu'au bout du
  // fichier et jugeait les jetons de P0 comme des couleurs en dur de cet écran.
  const ende = STYLES_SRC.indexOf("== ANKER-", debut);
  return STYLES_SRC.slice(debut, ende > -1 ? ende : undefined);
})();

/** LE SECOND BLOC DE LA LIVRAISON — celui qui vit en FIN DE FICHIER.
 *  23.10.2026 : `src/styles.js` est CITÉ PAR NUMÉRO DE LIGNE par LAUF-4
 *  (HERITAGE-LAUF-4.json, PORTE-3, K16V, ANC2/ANC3 — neuf citations, de
 *  l.11396 à l.21011), donc sous la règle REMPLACER JAMAIS INSÉRER. Les cinq
 *  règles neuves de la case OK ont été déplacées après la dernière ligne
 *  citée, là où rien ne glisse. Elles sortaient donc du `BLOC` ci-dessus, et
 *  **plus personne ne les auditait** : ce banc les reprend ici, aux MÊMES
 *  règles de charte. Un bloc déplacé hors de portée d'un banc est un bloc
 *  qu'on a cessé de surveiller. */
const BLOC_A14 = (() => {
  const marque = STYLES_SRC.indexOf("== ANKER-A14 ==");
  expect(marque, "le bloc déplacé de la case OK est introuvable").toBeGreaterThan(-1);
  const debut = STYLES_SRC.lastIndexOf("/*", marque);
  const ende = STYLES_SRC.indexOf("---- fin ANKER-A14 ----", debut);
  expect(ende, "le bloc déplacé n'est pas refermé").toBeGreaterThan(debut);
  return STYLES_SRC.slice(debut, ende);
})();

/** Toutes les classes que le JSX pose réellement. La récolte part des seuls
 *  `className=` et s'arrête au bout de la VALEUR : un balayage qui court
 *  jusqu'à la fin de la ligne ramasserait les attributs d'à côté. */
const classesDuJsx = () => {
  const out = new Set();
  const ajoute = (brut) => {
    for (const mot of String(brut || "").split(/[\s+]+/)) {
      const c = mot.replace(/[{}"'`()?:]/g, "").trim();
      if (c && !c.includes("$") && !c.includes(".")) out.add(c);
    }
  };
  for (const m of JSX.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
    if (m[1] != null) { ajoute(m[1]); continue; }
    for (const lit of String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)) ajoute(lit[1]);
  }
  return out;
};

const traduit = (de) => LANGUES.filter((l) => !(auto[l] && Object.prototype.hasOwnProperty.call(auto[l], de)));

// ------------------------------------------------------------
describe("U3 écran ① · toute classe posée est DÉCLARÉE (aucune classe morte)", () => {
  it("le balayage voit bien l'écran — sinon il rendrait vert sur rien", () => {
    expect(JSX.length).toBeGreaterThan(8000);
    expect(classesDuJsx().size).toBeGreaterThan(20);
  });

  it("chaque classe `.ckl-*` du JSX existe dans la feuille de style", () => {
    const manquantes = [...classesDuJsx()]
      .filter((c) => c.startsWith("ckl"))
      .filter((c) => !css.includes("." + c));
    expect(manquantes, `classes posées sans règle : ${manquantes.join(", ")}`).toEqual([]);
  });

  it("et réciproquement, aucune règle `.ckl-*` n'est écrite pour rien", () => {
    const declarees = new Set();
    for (const m of css.matchAll(/\.(ckl[a-z0-9-]*[a-z0-9])\b/g)) declarees.add(m[1]);
    const posees = classesDuJsx();
    const mortes = [...declarees].filter((c) => !posees.has(c));
    expect(mortes, `règles sans écran : ${mortes.join(", ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("U3 écran ② · charte 4B — couleurs du thème, zéro !important", () => {
  it("aucune couleur écrite en dur dans le bloc de la livraison (point 1)", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur : ${hex.join(", ")}`).toEqual([]);
    expect(BLOC).toMatch(/\$\{C\.line\}/);
    expect(BLOC).toMatch(/\$\{C\.amber\}/);
  });

  it("le bloc DÉPLACÉ suit la même charte que l'autre — jetons, zéro !important", () => {
    const hex = BLOC_A14.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur dans le bloc déplacé : ${hex.join(", ")}`).toEqual([]);
    expect(BLOC_A14.replace(/\/\*[\s\S]*?\*\//g, " ").includes("!important"),
      "un !important est entré par la porte de derrière").toBe(false);
    // Les cinq règles sont bien là, et la cible de 44 px avec elles.
    for (const r of [".ckl-box-ok{", ".ckl-box-btn{", ".ckl-ok-wer{", ".ckl-ok-zurueck{",
      "[data-theme=dark] .ckl-box-ok{"]) {
      expect(BLOC_A14, `« ${r} » a disparu du bloc déplacé`).toContain(r);
    }
    expect(BLOC_A14).toMatch(/\.ckl-box-btn\{min-width:44px;min-height:44px/);
    // LA DIGUE (wortlaut-444) : la graisse de la coche reste une graisse déjà
    // admise. Un 900 ici referait la 136e pour un plafond de 135.
    expect(BLOC_A14, "la coche ne reprend pas une graisse 900").not.toMatch(/font-weight:900/);
  });

  it("aucun `!important` neuf (point 7)", () => {
    const sansCommentaires = BLOC.replace(/\/\*[\s\S]*?\*\//g, " ");
    expect(sansCommentaires.includes("!important"), "un !important neuf est entré").toBe(false);
  });

  it("aucune largeur ni hauteur en dur dans le JSX — la forme vit dans la feuille", () => {
    const enDur = JSX.match(/style=\{\{[^}]*(width|height|fontSize|color)\s*:/g) || [];
    expect(enDur, `mise en forme posée dans le JSX : ${enDur.join(" | ")}`).toEqual([]);
  });

  it("UN STATUT SE LIT DANS SA PASTILLE, jamais dans la couleur d'un bouton (point 6)", () => {
    expect(JSX).toMatch(/className=\{"wchip " \+ \(ABGLEICH_CHIP\[abgleich\.stand\] \|\| "slate"\)\}/);
    expect(JSX).toMatch(/className=\{"wchip " \+ \(STATUS_CHIP\[p\.status\] \|\| "slate"\)\}/);
    // Les quatre états de l'annexe ont chacun leur ton — pas trois.
    for (const s of Object.keys(PERSONAL_STATUS_LABEL)) {
      expect(JSX, `l'état « ${s} » n'a pas de pastille`).toContain(`${s}:`);
    }
    // Et le bouton d'action ne porte AUCUN ton de statut. On juge la SOURCE :
    // dans `css`, l'interpolation a déjà remplacé `${C.prim}` par un hex, et
    // on ne saurait plus dire de quel jeton il vient.
    expect(BLOC).toMatch(/\.ckl-akt-btn\{min-height:44px;background:\$\{C\.prim\}/);
    expect(BLOC).not.toMatch(/\.ckl-akt-btn\{[^}]*\$\{C\.green\}/);
    expect(BLOC).not.toMatch(/\.ckl-akt-btn\{[^}]*\$\{C\.red\}/);
  });
});

// ------------------------------------------------------------
describe("U3 écran ③ · le téléphone (≤ 430 px) et le bureau", () => {
  it("la grille de l'en-tête passe à UNE colonne sous 430 px (point 3)", () => {
    expect(css).toMatch(/\.ckl-gitter\{display:grid;grid-template-columns:1fr 1fr/);
    const m = css.match(/@media\(max-width:(\d+)px\)\{[^@]*?\.ckl-gitter\{grid-template-columns:1fr\}/);
    expect(m, "aucune media query ne replie la grille en une colonne").not.toBeNull();
    expect(Number(m[1]), "le repli couvre le téléphone de chantier (360–430)").toBe(430);
  });

  it("les cibles font 44 px : la fermeture, les actions, les versions, « tout afficher »", () => {
    expect(css).toMatch(/\.ckl-x\{[^}]*width:44px;height:44px/);
    expect(css).toMatch(/\.ckl-akt-btn\{min-height:44px/);
    expect(css).toMatch(/\.ckl-v-btn\{[^}]*min-height:44px/);
    expect(css).toMatch(/\.ckl-mehr\{min-height:44px/);
  });

  it("aucun défilement horizontal de page : seuls les TABLEAUX ont leur cadre", () => {
    expect(css).toMatch(/\.ckl-tab-wrap\{overflow-x:auto\}/);
    // Les deux tableaux vivent BIEN dans ce cadre — celui des sections A/B et
    // celui de l'annexe Personal. Sinon la page entière déborderait au
    // téléphone, et la règle ci-dessus ne protégerait rien.
    const cadres = JSX.match(/<div className="ckl-tab-wrap">\s*<table className="ckl-tab">/g) || [];
    expect(cadres.length, "un tableau hors de son cadre à défilement").toBe(2);
    expect(JSX.match(/<table className="ckl-tab">/g).length).toBe(2);
    // Les valeurs longues se replient plutôt que de pousser la colonne — mais
    // en `break-word`, jamais en `anywhere` (banc « un mot ne se coupe pas en
    // deux », 13.09).
    expect(css).toMatch(/\.ckl-paar dd\{[^}]*overflow-wrap:break-word/);
    expect(css).not.toMatch(/\.ckl-[a-z-]*\{[^}]*overflow-wrap:anywhere/);
  });

  it("sous 430 px, les boutons prennent toute la largeur (pas de rangée coupée)", () => {
    const debut = css.search(/@media\(max-width:430px\)\{\s*\.ckl\{/);
    expect(debut, "la media query du téléphone est introuvable").toBeGreaterThan(-1);
    const tel = bisMarke(css, debut, "@media");
    expect(tel).toMatch(/\.ckl-akt>button,\.ckl-mehr\{width:100%/);
  });

  it("la largeur est LUE, pas supposée, et elle sert à quelque chose de réel", () => {
    expect(JSX).toMatch(/function fensterBreite\(\)/);
    expect(JSX).toMatch(/const telefon = istTelefon\(fensterBreite\(\)\)/);
    expect(JSX, "une largeur lue qui ne changerait rien serait du décor")
      .toMatch(/offen\.slice\(0, telefon \? 2 : 4\)/);
  });
});

// ------------------------------------------------------------
describe("U3 écran ④ · le mode sombre est complet, pas partiel (point 10)", () => {
  it("le cadre, les boutons, la case et les listes ont tous leur état sombre", () => {
    for (const regle of [".ckl{", ".ckl-x,", ".ckl-box{", ".ckl-liste li{", ".ckl-hinweis{"]) {
      expect(css.includes("[data-theme=dark] " + regle.split(/[{,]/)[0]),
        `« ${regle} » n'a pas d'état sombre`).toBe(true);
    }
  });

  it("l'encre claire du sombre vient de la liste COMMUNE, sans un hex de plus", () => {
    expect(css).toMatch(/\[data-theme=dark\] \.ckl,\[data-theme=dark\] \.ckl-kopf h3/);
  });
});

// ------------------------------------------------------------
describe("U3 écran ⑤ · les cinq langues, sur TOUT ce que l'écran montre", () => {
  it("chaque chaîne allemande de l'écran passe par tt() ET a ses cinq langues", () => {
    const vues = [], manquants = [];
    for (const m of JSX.matchAll(/\btt\("((?:[^"\\]|\\.)+)"\)/g)) {
      const de = m[1].replace(/\\"/g, '"');
      // Deux jetons que la maison tient déjà pour internationaux : le signe de
      // fermeture, et « OK », qui figure nommément dans `TERMES_INTERNATIONAUX`
      // du garde des cinq langues. Les traduire ici et pas là ferait deux
      // vérités sur le même mot.
      if (de === "✕" || de === "OK") continue;
      vues.push(de);
      if (traduit(de).length) manquants.push(`${de} (${traduit(de).join(",")})`);
    }
    expect(vues.length, "le balayage ne voit aucune chaîne — il rendrait vert sur rien").toBeGreaterThan(30);
    expect(manquants, `sans les cinq langues : ${manquants.join(" | ")}`).toEqual([]);
  });

  it("aucune phrase allemande NUE ne reste dans le JSX", () => {
    // Une phrase de plus de vingt-cinq caractères, entre guillemets, doit soit
    // passer par tt(), soit être au dictionnaire dans les cinq langues — c'est
    // le cas des tables de libellés (`ABGLEICH_TEXT`), qui sont traduites à
    // l'usage par `tt(ABGLEICH_TEXT[…])`.
    const nues = [];
    for (const m of JSX.matchAll(/"([A-ZÄÖÜ][^"]{25,})"/g)) {
      const s = m[1];
      if (s.includes("/") || s.includes("_")) continue;   // chemins et clés
      if (JSX.includes(`tt("${s}")`)) continue;
      if (traduit(s).length === 0) continue;
      nues.push(s);
    }
    expect(nues, `phrases hors tt() et hors dictionnaire : ${nues.join(" | ")}`).toEqual([]);
  });

  it("les quatre états de l'annexe Personal se disent dans les cinq langues", () => {
    for (const label of Object.values(PERSONAL_STATUS_LABEL)) {
      expect(traduit(label), `« ${label} » manque en : ${traduit(label).join(", ")}`).toEqual([]);
    }
  });

  it("les phrases qui NAISSENT dans la logique se disent aussi en cinq langues", () => {
    // 30.09.2026 · Wortlaut 254 : le libellé PSA imprimé d'avance et son écart
    // GSM-R sont partis avec les lignes fixes ; le motif d'une table de
    // matériel vide est né à leur place.
    for (const phrase of [CHECKLISTE_VERSIONSKONFLIKT, CHECKLISTE_KASTEN_HINWEIS,
      KEIN_MATERIAL_GEPLANT]) {
      expect(traduit(phrase), `« ${phrase.slice(0, 50)}… » manque en : ${traduit(phrase).join(", ")}`).toEqual([]);
    }
  });

  it("chaque motif de la liste « zu ergänzen » se dit en cinq langues", () => {
    // Les motifs sont posés par `manko(feld, label, pflicht, grund)` dans la
    // logique : un motif qui reste allemand ne se corrige pas, parce que celui
    // qui le lit ne sait pas ce qu'on lui demande.
    const motifs = [...LOGIK.matchAll(/manko\([^,]+,\s*(?:"[^"]*"|`[^`]*`)[^,]*,\s*(?:true|false),\s*\n?\s*"((?:[^"\\]|\\.)+)"/g)]
      .map((m) => m[1]);
    expect(motifs.length, "le balayage des motifs ne voit rien").toBeGreaterThan(8);
    const manquants = motifs.filter((p) => traduit(p).length);
    expect(manquants, `motifs sans les cinq langues : ${manquants.join(" | ")}`).toEqual([]);
  });

  it("« zu ergänzen », le mot que le PDF imprime pour l'inconnu, est le MÊME à l'écran", () => {
    expect(traduit(ZU_ERGAENZEN_TEXT)).toEqual([]);
    expect(JSX, "l'écran et le papier disent le même mot")
      .toContain("tt(ZU_ERGAENZEN_TEXT)");
  });
});

// ------------------------------------------------------------
describe("U3 écran ⑥ · l'écran ne fabrique rien, et il dit ce qu'il ne sait pas", () => {
  //  RÉÉCRIT LE 22.10.2026 — Wortlaut note 29, amendée sur la parole de
  //  Wilfrid : « oui, la personne qui a contrôlé peut cocher elle-même dans
  //  l'app avec son nom et l'heure ».
  //
  //  CE QUI A CHANGÉ : la case n'est plus une image inerte, elle est le
  //  contrôle de la personne qui a contrôlé.
  //  CE QUI N'A PAS CHANGÉ, et que ce banc garde avec la même sévérité
  //  qu'avant : **l'application ne coche jamais d'elle-même**. Elle ne coche
  //  toujours RIEN — c'est une personne qui coche, et l'écran ne fait que
  //  porter son nom et son heure. Les quatre interdits d'origine tiennent
  //  donc tous, sous une autre forme.
  it("la case OK se coche PAR UNE PERSONNE, et l'écran n'en coche jamais aucune de lui-même", () => {
    //  ① JAMAIS PRÉ-COCHÉE. L'état se lit dans les contrôles POSÉS qu'on
    //  passe à l'écran, jamais dans un défaut : sans contrôle posé, la case
    //  est vide, exactement comme avant.
    expect(JSX, "l'état de la case vient des contrôles posés").toMatch(/pruefungen/);
    expect(JSX, "et il se nomme, pour qu'on voie d'où il vient").toMatch(/geprueft/);

    //  ② L'ÉCRAN NE FABRIQUE NI L'HEURE NI LE NOM. C'est la règle de la
    //  maison (« l'écran ne fabrique rien »), et c'est ce qui distingue « une
    //  personne coche » de « l'application coche » : l'heure est horodatée
    //  par la porte, pas par la vue, et le nom vient de la session.
    expect(JSX, "une vue qui s'horodate elle-même fabrique une attestation")
      .not.toMatch(/new Date\(/);

    //  ③ UN CLIC REND UN GESTE, IL N'ÉCRIT PAS. Un écran ne détient pas le
    //  droit d'écrire : il rend `onPunktGeprueft` à son appelant, et c'est
    //  l'intégration qui passe la porte et journalise au Verlauf.
    expect(JSX, "le geste est rendu à l'appelant").toMatch(/onPunktGeprueft/);
    expect(JSX, "aucun repository dans une vue").not.toMatch(/Repository/);

    //  ④ SANS LE DROIT, RIEN NE SE CLIQUE, et la case reste l'image d'avant
    //  — c'est ce qui sort au papier et ce que voit une lecture seule.
    expect(JSX, "la case non cochable reste une image, pas un bouton")
      .toMatch(/role="img"/);
    expect(JSX, "le droit d'écrire garde le clic").toMatch(/darfSchreiben/);

    //  ⑤ AUCUNE COCHE N'EST FABRIQUÉE PAR LE CSS. L'interdit d'origine, mot
    //  pour mot : une règle qui remplirait la case peindrait un OK que
    //  personne n'a donné.
    expect(css, "aucune règle ne remplit la case").not.toMatch(/\.ckl-box[^{]*\{[^}]*content:/);

    //  ⑥ UN POINT DÉCOCHÉ GARDE SA TRACE. Décocher n'efface pas : la reprise
    //  se voit, avec qui l'a faite.
    expect(JSX, "une reprise se montre au lieu de s'effacer").toMatch(/zurueck/i);
  });

  it("aucune zone de signature n'est remplie : l'écran n'en propose même pas", () => {
    // Wortlaut 260 : la zone se signe au document déposé, par sa personne — jamais ici.
    expect(JSX).toContain('tt("OK bezeugt eine Prüfung vor Ort. Unterschrieben wird am abgelegten Dokument: jede Person ihre eigene Zone, in der App oder auf dem Papier.")');
    expect(JSX, "aucun champ de saisie de signature").not.toMatch(/unterschrift.*<input/i);
  });

  it("l'écran DIT pourquoi la colonne IST est vide (update 12 absent)", () => {
    expect(JSX).toContain("Update 12");
    expect(JSX).toContain("Lagerausgabe ist kein Verbrauch");
  });

  it("il DIT quelle version de gabarit il suit, et le conflit avec le DOCX", () => {
    expect(JSX).toContain("CHECKLISTE_VORLAGE_VERSION");
    expect(JSX).toContain("CHECKLISTE_QUELLE");
    expect(JSX).toMatch(/tt\(CHECKLISTE_VERSIONSKONFLIKT\)/);
  });

  // 30.09.2026 · Wortlaut 254 — le nombre est celui de CETTE feuille : ses
  // lignes de matériel suivent le plan, ses cases avec elles.
  it("il montre le nombre exact de cases que l'application ne coche pas", () => {
    expect(JSX).toContain("entwurf.okKaesten");
    expect(JSX, "plus de nombre figé").not.toContain("OK_KAESTEN_ANZAHL");
    const zeilen = (n) => Array.from({ length: n }, (_, i) => ({ nr: String(i) }));
    expect(okKaestenAnzahl({ a1: zeilen(2), a2: zeilen(3), a3: zeilen(3), a4: zeilen(1),
      b1: zeilen(2), b2: zeilen(3), b3: zeilen(3), b4: zeilen(4) })).toBe(21);
    expect(okKaestenAnzahl({ personal: zeilen(9) }), "l'annexe n'a pas de case OK").toBe(0);
  });

  it("une table de matériel vide DIT pourquoi, avec la phrase de la liste « zu ergänzen »", () => {
    expect(JSX).toMatch(/leer=\{KEIN_MATERIAL_GEPLANT\}/);
    expect(JSX).toContain("tt(leer || KEIN_MATERIAL_GEPLANT)");
    expect(LOGIK).toContain('manko("a4", "A.4 Material", false, KEIN_MATERIAL_GEPLANT)');
    expect(LOGIK).toContain('manko("b4", "B.4 Material", false, KEIN_MATERIAL_GEPLANT)');
  });

  it("`null` et `[]` ne se confondent pas non plus à l'écran", () => {
    // « jamais chargé » et « chargé, rien dedans » n'ont pas la même phrase.
    expect(JSX).toMatch(/kette === null \? \(/);
    expect(JSX).toContain('tt("Die Dokumente dieser Akte wurden nicht geladen.")');
    expect(JSX).toContain('tt("Noch keine Version dieser Liste ist herausgegangen.")');
  });

  it("chaque bouton porte un geste — aucun bouton mort (audit des gestes)", () => {
    const boutons = JSX.match(/<button\b[^>]*>/g) || [];
    expect(boutons.length).toBeGreaterThan(3);
    const morts = boutons.filter((b) => !/onClick=/.test(b));
    expect(morts, `boutons sans geste : ${morts.join(" | ")}`).toEqual([]);
  });

  it("le geste d'écriture n'existe QUE s'il peut aboutir", () => {
    // « un bouton qui ouvre une question » : on ne propose pas un geste dont
    // on sait déjà qu'il n'a pas de sens — un rapprochement ambigu se tranche
    // avant de produire quoi que ce soit.
    expect(JSX).toMatch(/darfSchreiben && onEntwurfSpeichern && abgleich\.stand !== ABGLEICH\.MEHRDEUTIG/);
    expect(JSX).toMatch(/abgleich\.stand === ABGLEICH\.OHNE_AKTE && darfSchreiben && onAkteAnlegen/);
  });

  it("L'ÉCRAN N'ÉCRIT RIEN : aucun repository n'est importé", () => {
    expect(JSX, "un écran ne détient pas le droit d'écrire").not.toMatch(/from ["'][^"']*repository\.js["']/);
    expect(JSX).not.toMatch(/dokumentAblage/);
    expect(JSX).not.toMatch(/\bsSet\b|\bsGet\b/);
  });

  it("un refus levé par une porte est AFFICHÉ, jamais avalé (règle du 09.08)", () => {
    expect(JSX).toMatch(/const geste = \(fn\) => \{/);
    expect(JSX).toMatch(/catch \(e\) \{ setFehler\(/);
    expect(JSX).toMatch(/className="ckl-fehler" role="alert"/);
  });
});
