// ============================================================
//  D5 (clause 219, section 4A) — ÉTAGE CHAÎNE : LE MENU TEL QUE LA COQUE LE
//  CÂBLE, ET LA FEUILLE TELLE QU'ELLE EST CONSTRUITE.
//
//  POURQUOI LA SOURCE ET PAS LE RENDU. `src/legacy/App.jsx` est un composant
//  de quinze mille lignes qui ouvre une session, lit dix-huit magasins et
//  monte quarante écrans : le rendre dans un banc mesurerait tout sauf le
//  menu. Ce qui est mesurable ici, et qui est exactement ce qui peut se
//  casser, c'est LE CÂBLAGE — la coque appelle-t-elle les fonctions nommées,
//  ou une copie locale a-t-elle repoussé à côté ? Le comportement de ces
//  fonctions, lui, est mesuré à l'étage UNIT, sur le vrai code.
//
//  CE QUI EST MESURÉ POUR DE VRAI, ET PAS SUR LA SOURCE :
//   · la file unique rend bien, pour un monde INVENTÉ, les compteurs que le
//     menu affiche — la vraie `zaehlerFuerMenue`, pas une copie ;
//   · la vue neuve est atteignable par la matrice des droits ;
//   · la cascade de la feuille CONSTRUITE, résolue à 375 et 1280 px, dans les
//     deux thèmes.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT. Un banc n'est pas un navigateur.
//  Aucun pixel n'est rendu ; la preuve d'écran reste due au sweep premium.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { DISPO_ALLOW, ansichtenVon, startAnsicht } from "../lib/roles.js";
import { zaehlerFuerMenue, zaehlerUnvollstaendig } from "../lib/entscheidungen.js";
import { weltFuerKoordination } from "../modules/koordination/sichten.js";
import { menueZaehler, zaehlerAnzeige } from "../lib/menue.js";
import { css } from "../styles.js";
import { resolveur, ohneKommentare } from "./_kaskade.js";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
const traverse = traverseModule.default || traverseModule;

const RACINE = process.cwd();
const APP = readFileSync(join(RACINE, "src", "legacy", "App.jsx"), "utf8");
const lies = (...p) => readFileSync(join(RACINE, ...p), "utf8");

describe("D5 — l'entrée « Entscheidungen », la seule vue neuve du concept", () => {
  it("elle existe dans la matrice des droits, chez le master et la Geschäftsführung", () => {
    expect(DISPO_ALLOW.master).toContain("entscheidungen");
    expect(DISPO_ALLOW.chefin).toContain("entscheidungen");
  });

  // 01.10.2026 · QM3 — UN TROISIÈME PROFIL L'A REÇUE, ET PAR ÉCRIT.
  //  Le n°60 ne dit pas « deux profils », il dit que personne n'ouvre une vue
  //  sans la parole de le propriétaire. La clause 287 porte cette parole pour le
  //  Qualitätsmanager, en toutes lettres : « une règle PEUT le nommer
  //  propriétaire d'un fait … Sa file s'ouvre par défaut sur "Meine" ». Une
  //  file qui s'ouvre suppose un écran pour l'ouvrir.
  //  LE POINT GARDE DONC LA RÈGLE, ET NON LE COMPTE : chaque profil qui porte
  //  la vue est NOMMÉ ici avec la clause qui la lui donne, et aucun autre ne
  //  peut l'avoir. Le jour où un quatrième paraîtra sans sa ligne, ce point
  //  rougira, ce qui est exactement ce que le n°60 demande.
  const PAR_CLAUSE = Object.freeze({
    master: "le concept D5, clause 219 règle ①",
    chefin: "le concept D5, clause 219 règle ①",
    qm: "la clause 287, seconde décision : sa file s'ouvre sur « Meine »",
  });

  it("elle n'est ouverte À PERSONNE QUE LA PAROLE DE LE PROPRIÉTAIRE NE NOMME — n°60", () => {
    for (const drole of Object.keys(DISPO_ALLOW)) {
      if (PAR_CLAUSE[drole]) continue;
      expect(DISPO_ALLOW[drole], drole).not.toContain("entscheidungen");
    }
    // Et l'inverse : un profil nommé ici qui ne l'aurait PAS serait une
    // clause écrite et non appliquée, ce qui est le défaut du 01.10 au matin.
    for (const drole of Object.keys(PAR_CLAUSE))
      expect(DISPO_ALLOW[drole], `${drole} : ${PAR_CLAUSE[drole]}`)
        .toContain("entscheidungen");
  });

  it("PERSONNE NE CHANGE D'ÉCRAN D'ACCUEIL : `allow[0]` n'a pas bougé", () => {
    // La vue est ajoutée EN FIN de liste. `startAnsicht` retombe sur `allow[0]`
    // quand le profil n'a pas de départ nommé : une entrée posée en tête aurait
    // déplacé l'atterrissage de tout le monde (n°156).
    expect(DISPO_ALLOW.master[0]).toBe("datencenter");
    expect(DISPO_ALLOW.chefin[0]).toBe("datencenter");
    expect(startAnsicht("master")).not.toBe("entscheidungen");
    expect(startAnsicht("chefin")).not.toBe("entscheidungen");
  });

  // 07.10.2026 · SMART v2 (clause 384, réponse 2 : « Groupe SMART dans le menu
  // (Lage, Josan-Assistent, Entscheidungen) ») — l'entrée a DÉMÉNAGÉ dans le
  // groupe SMART en tête du menu ; le groupe GESCHÄFTSFÜHRUNG garde ses deux
  // autres. Rien n'est retiré : la clause 384 succède à la clause 219 sur ce
  // seul point.
  it("elle est dans le groupe SMART en tête du menu, et GESCHÄFTSFÜHRUNG garde ses deux autres", () => {
    const sm = /\["SMART",\[(.*?)\]\],\n/s.exec(APP);
    expect(sm, "le groupe SMART est introuvable dans NAVG").toBeTruthy();
    const smIds = [...sm[1].matchAll(/\["([a-z0-9]+)"/g)].map((x) => x[1]);
    expect(smIds).toEqual(["lage", "assistent", "entscheidungen"]);
    const m = /\["GESCHÄFTSFÜHRUNG",\[(.*?)\]\],\n/s.exec(APP);
    expect(m, "le groupe GESCHÄFTSFÜHRUNG est introuvable dans NAVG").toBeTruthy();
    const ids = [...m[1].matchAll(/\["([a-z0-9]+)"/g)].map((x) => x[1]);
    expect(ids).toEqual(["gfcockpit", "berichte"]);
  });

  it("elle a un ÉCRAN : la vue est routée, et vers la file unique", () => {
    expect(APP).toMatch(/\["gfcockpit","berichte","entscheidungen"\]\.includes\(view\)/);
    const gf = lies("src", "modules", "koordination", "components", "GfCockpit.jsx");
    expect(gf, "la vue n'a aucune branche de rendu").toMatch(/case "entscheidungen": return <Entscheidungsfeld/);
    expect(gf, "la file reçoit un monde qui n'est pas celui des tuiles").toMatch(/welt=\{welt\}/);
  });

  it("aucun BOUTON MORT : le radar ne montre « Alle Entscheidungen » que si la vue existe", () => {
    const tl = lies("src", "modules", "koordination", "components", "TeamleiterBereich.jsx");
    expect(tl).toMatch(/istErreichbar\("entscheidungen"\)/);
    // Et la coque fournit enfin la réponse à cette question, aux DEUX cockpits.
    expect((APP.match(/istErreichbar=\{\(v\)=>allow\.includes\(v\)\}/g) || []).length)
      .toBeGreaterThanOrEqual(2);
  });
});

describe("D5 ① — le compteur du menu est celui de la file, sur un monde inventé", () => {
  // Un monde entièrement inventé : deux sources mesurées, tout le reste muet.
  const WELT = weltFuerKoordination({
    jetzt: "2026-09-30T06:00:00.000Z",
    bestaetigungOffen: 3,
    lnFehlt: ["Baustelle Alpha", "Baustelle Bravo"],
  });

  it("une source mesurée donne un chiffre, et c'est LUI que la pastille écrit", () => {
    const z = zaehlerFuerMenue("chefin", WELT);
    // 01.10.2026 · le propriétaire : la pastille compte les CAS. Trois Schichten non
    // confirmées s'écrivent « 3 » ; le « 1 » d'avant comptait l'entrée de la
    // file, pas les Schichten.
    expect(z.unbest, "la file ne compte pas les Bestätigungen mesurées").toBe(3);
    const p = menueZaehler("unbest", z, {});
    expect(zaehlerAnzeige(p)).toBe("3");
    // Deux chantiers nommés sans LN : deux cas, deux.
    expect(z.ln).toBe(2);
  });

  it("une source MUETTE donne `null`, et la pastille se tait, jamais « 0 »", () => {
    const z = zaehlerFuerMenue("chefin", WELT);
    // `material` n'a aucune source dans ce monde : la règle la rend muette.
    expect(z.material, "une source non lue vaut zéro").toBeNull();
    const p = menueZaehler("material", z, {});
    expect(p.zahl).toBeNull();
    // 01.10.2026 · le propriétaire : un « — » permanent sur huit menus n'avertissait
    // plus de rien. Le `null` reste (le compteur ne se déguise pas en zéro) ;
    // c'est l'affichage qui se tait.
    expect(zaehlerAnzeige(p)).toBeNull();
    expect(zaehlerAnzeige(p)).not.toBe("0");
  });

  it("un monde entièrement muet ne rend AUCUN zéro rassurant", () => {
    const z = zaehlerFuerMenue("chefin", weltFuerKoordination({}));
    const zahlen = Object.values(z);
    expect(zahlen.length, "la file ne dit rien du tout d'un monde muet").toBeGreaterThan(0);
    expect(zahlen.some((v) => v === 0), "un zéro est sorti d'un monde muet").toBe(false);
    expect(zahlen.every((v) => v === null)).toBe(true);
  });

  it("le compteur ne montre QUE des vues que le profil peut atteindre", () => {
    const z = zaehlerFuerMenue("material", WELT);
    const erlaubt = new Set(ansichtenVon("material"));
    for (const ziel of Object.keys(z)) expect(erlaubt.has(ziel), ziel).toBe(true);
  });

  it("un module à moitié mesuré se NOMME — il ne se tait pas", () => {
    const halb = weltFuerKoordination({
      jetzt: "2026-09-30T06:00:00.000Z",
      lnFehlt: ["Baustelle Alpha"],   // `ln_fehlt` parle …
      // … et `ln_abgelehnt2x` se tait : la même vue `ln` porte les deux.
    });
    expect(zaehlerUnvollstaendig("chefin", halb)).toContain("ln");
  });
});

describe("D5 — la coque appelle les fonctions nommées, pas une copie locale", () => {
  it("elle importe la logique du menu, la file et le journal", () => {
    expect(APP).toMatch(/from "\.\.\/lib\/menue\.js"/);
    // La navigation N1 (870d9ac8) importe aussi entscheidungenFuer de la meme
    // source : la regle est que la coque importe LES VRAIES fonctions, pas la
    // liste exacte de ce qu elle importe.
    expect(APP).toMatch(/zaehlerFuerMenue, zaehlerUnvollstaendig(, [\w, ]+)? \} from "\.\.\/lib\/entscheidungen\.js"/);
    expect(APP).toMatch(/weltFuerKoordination \} from "\.\.\/modules\/koordination\/sichten\.js"/);
    // 05.11.2026 (K3, ordre de le propriétaire) : la prod a ajouté `anzeigeAnwenderMelden` EN FIN de cet
    // import ; l'ancienne épingle exigeait `lokalesMenueSchreiben }` en dernier. La règle reste celle
    // de la l.177-179 — les VRAIES fonctions, pas la liste exacte — et se lit désormais sur l'ARBRE :
    // un import écrit en commentaire ne compte pas, et une copie locale (déclarateur, fonction,
    // motif de déstructuration, paramètre, à n'importe quelle portée) fait rougir.
    // 06.11.2026 (relecture adverse de serene, 11 évasions E33-E44) : « référencée » ne suffit pas,
    // le menu pouvait appeler une copie pendant que la vraie fonction restait citée. On exige l'APPEL
    // à la place même où le menu le fait : lokalesMenue() lu par menueAnsichtNorm dans l'état
    // initial de [menueGeraet,…], lokalesMenueSchreiben() appelé en instruction dans menueSetzen.
    // Contrepartie assumée : un refactor par alias ou espace de noms rougit aussi, comme toute
    // épingle de ce fichier.
    const ast = parse(APP, { sourceType: "module", plugins: ["jsx"], attachComment: false });
    const NOMS = ["lokalesMenue", "lokalesMenueSchreiben"];
    let racine = null;
    const copies = new Set();
    traverse(ast, {
      Program(p) { racine = p.scope; },
      Scopable(p) {
        if (p.isProgram()) return;
        for (const n of NOMS) if (p.scope.hasOwnBinding(n)) copies.add(`${n} redéclaré l.${p.scope.getOwnBinding(n).path.node.loc?.start.line}`);
      },
    });
    expect([...copies], "une copie locale masque la vraie fonction").toEqual([]);
    const appelDirect = (r) => r.parentPath.isCallExpression() && r.parentPath.node.callee === r.node;
    const sous = (r, pred) => !!r.findParent(pred);
    const PLACE = {
      lokalesMenue: (r) => appelDirect(r) && r.parentPath.parentPath.isCallExpression()
        && r.parentPath.parentPath.node.callee.type === "Identifier" && r.parentPath.parentPath.node.callee.name === "menueAnsichtNorm"
        && r.parentPath.parentPath.node.arguments[0] === r.parent
        && sous(r, (p) => p.isVariableDeclarator() && p.node.id.type === "ArrayPattern" && p.node.id.elements[0]?.name === "menueGeraet"),
      lokalesMenueSchreiben: (r) => appelDirect(r) && r.parentPath.parentPath.isExpressionStatement()
        && sous(r, (p) => p.isVariableDeclarator() && p.node.id.type === "Identifier" && p.node.id.name === "menueSetzen"),
    };
    for (const n of NOMS) {
      const b = racine.getBinding(n);
      expect(b, `${n} n'est lié nulle part au niveau du module`).toBeTruthy();
      expect(b.kind, `${n} est une copie locale (${b.kind}), pas un import`).toBe("module");
      expect(b.path.isImportSpecifier(), `${n} : import par défaut ou espace de noms`).toBe(true);
      expect(b.path.node.imported.name ?? b.path.node.imported.value, `${n} est importé sous un autre nom`).toBe(n);
      expect(b.path.parent.source.value, `${n} ne vient pas de lib/ui-schrift.js`).toBe("../lib/ui-schrift.js");
      expect(b.referencePaths.some(PLACE[n]), `${n} n'est pas appelé là où le menu l'appelle`).toBe(true);
    }
  });

  it("l'ancien `badge(id)` A DISPARU — un seul chiffre par entrée, une seule source", () => {
    expect(APP, "deux tables de compteurs cohabitent").not.toMatch(/const badge=\(id\)=>/);
    // Et les sept sources d'hier sont TOUTES rangées dans `altZaehler` : rien
    // n'est perdu, c'est le chemin qui change.
    const m = /const altZaehler=useMemo\(\(\)=>\(\{([^}]*)\}\)/s.exec(APP);
    expect(m, "les badges d'avant ont disparu du fichier").toBeTruthy();
    for (const v of ["antr", "msgs", "ln", "unbest", "fuel", "postfach", "stamm"]) {
      expect(m[1], "la source « " + v + " » a été perdue en chemin").toContain(v + ":");
    }
  });

  it("le monde du menu n'écrit une source QUE si elle a été mesurée", () => {
    const m = /const menueWeltBau=\(jetztIso\)=>weltFuerKoordination\(\{([\s\S]*?)\}\);const menueWelt=useMemo\(\(\)=>menueWeltBau\(\),\[/.exec(APP);   // PERF 03.11 : le bâtisseur, que le tic de la minute rejoue
    expect(m, "le monde du menu est introuvable").toBeTruthy();
    // Chaque source porte un `undefined` explicite pour le cas non lu : un
    // `|| 0` ici peindrait un menu calme sur une lecture qui n'a pas eu lieu.
    expect(m[1]).toMatch(/problemSchichten:week\?problemSchichten\(week\):undefined/);
    expect(m[1]).toMatch(/bestaetigungOffen:\(week&&!ub\.laedt\)\?ub\.badge:undefined/);
    expect(m[1]).toMatch(/lnFehlt:week\?lnOffen:undefined/);
    expect(m[1], "un zéro par défaut s'est glissé dans le monde du menu").not.toMatch(/\|\|\s*0/);
  });

  it("le menu rendu passe par l'ordre mesuré, le repli de l'appareil et le libellé sans parenthèse", () => {
    expect(APP).toMatch(/\{NAVS\.map\(\(\[grp,items\]\)=>\{/);
    expect(APP).toMatch(/const zugeklappt=istGruppeZu\(menueGeraet,grp\);/);
    expect(APP).toMatch(/const\{name,klammer\}=ohneKlammer\(lbl\);/);
    expect(APP, "le menu rend encore l'ordre du code").not.toMatch(/\{NAV\.map\(\(\[grp,items\]\)=>\{/);
  });

  it("la barre mobile existe, elle porte « Mehr », et elle n'invente aucun style", () => {
    expect(APP).toMatch(/<nav className="mobbar no-print" data-anker="mobbar"/);
    expect(APP).toMatch(/data-anker="mobbar-mehr"/);
    // 01.10.2026 · décision « Q-barre mobile » : trois entrées plus « Mehr »,
    // deux jusqu à 430 px. Le nombre vient de la largeur LUE, jamais d une liste.
    expect(APP).toMatch(/MOBBAR=useMemo\(\(\)=>mobbarAnsichten\(NAVS,nutzung,\{aktuell:view,/);
    expect(APP).toMatch(/anzahl:mobbarSchmal\?2:3\}\)/);
    expect(APP).toMatch(/matchMedia\("\(max-width:430px\)"\)/);
  });

  it("`go()` porte l'ancre, et il l'amène SANS animation (la digue du 23.09)", () => {
    expect(APP).toMatch(/const go=\(v,ziel\)=>/);
    expect(APP).toMatch(/if\(ziel&&ziel\.anker\)zumAnker\(ziel\.anker\)/);
    expect(APP, "un défilement animé trompe la mesure").toMatch(/behavior:"instant"/);
    // Une ancre absente ne doit RIEN promettre : pas de repli sur le haut de
    // page, pas de message qui dirait qu'on y est.
    expect(APP).toMatch(/if\(el&&el\.scrollIntoView\)/);
  });

  it("l'Aufgabe-Panel est monté, et il ne reçoit pas `[]` pour une lecture qui n'a pas eu lieu", () => {
    expect(APP).toMatch(/<AufgabeSchirm drole=\{drole\}/);
    const schirm = lies("src", "modules", "todo", "components", "AufgabeSchirm.jsx");
    expect(schirm).toMatch(/todos=\{ko\.gelesen \? ko\.todos : null\}/);
    const hooks = lies("src", "modules", "koordination", "hooks.js");
    expect(hooks, "le hook ne sait pas dire si la lecture a eu lieu")
      .toMatch(/gelesen: q\.data !== undefined/);
  });

  it("LE DÉPLIANT N'EST PAS PERDU : TodoEcke reste monté sous le panneau", () => {
    expect(APP, "la création d'une tâche a disparu avec le dépliant")
      .toMatch(/view==="todos"&&<TodoEcke drole=\{drole\}/);
  });

  it("la recherche globale couvre les quatre objets neufs", () => {
    const moteur = lies("src", "lib", "globalSuche.js");
    for (const art of ["Akte", "Dokument", "Einweisung", "Fremdfirma"]) {
      expect(moteur, "la loupe ne connaît pas « " + art + " »").toContain('tt("' + art + '")');
    }
    const schirm = lies("src", "components", "GlobalSearch.jsx");
    // `undefined` reste `null` : la loupe ne dit pas « Nichts gefunden » sur
    // une lecture qui n'a pas eu lieu.
    expect(schirm).toMatch(/aktenQ\.data === undefined \? null : aktenQ\.data/);
    expect(schirm).toMatch(/dokQ\.data === undefined \? null : dokQ\.data/);
  });
});

describe("D5 — la feuille construite : le bloc nommé, à 375 et 1280 px, dans les deux thèmes", () => {
  const R = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
  const pile = (thema, ...els) => [thema === "dunkel" ? HTML_D : HTML, ...els];
  const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });
  const el = (cls, attrs) => ({ tag: "div", classes: cls, attrs: attrs || {} });
  const knopf = (cls, attrs) => ({ tag: "button", classes: cls, attrs: attrs || {} });

  /** Le bloc écrit par D5, isolé par ses deux ancres : ce banc ne reproche à
   *  « mon bloc » rien de ce que la feuille portait avant lui. */
  const BLOC = (() => {
    const a = css.indexOf("== ANKER-D5-MENUE ==");
    const b = css.indexOf("---- fin ANKER-D5-MENUE ----");
    if (!(a > -1 && b > a)) return "";
    const debut = css.lastIndexOf("/*", a);
    return css.slice(debut > -1 ? debut : a, b);
  })();

  it("le bloc existe et se ferme par ses deux ancres", () => {
    expect(BLOC.length, "le bloc D5 est introuvable dans la feuille construite")
      .toBeGreaterThan(800);
  });

  it("AUCUNE COULEUR EN DUR — le thème sombre atteint donc chaque règle", () => {
    const nu = ohneKommentare(BLOC);
    const hex = nu.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, "couleurs littérales dans le bloc D5 : " + hex.join(", ")).toEqual([]);
    // Témoin positif : la garde sait encore dire non.
    expect((ohneKommentare(".zz{color:#123456}").match(/#[0-9a-fA-F]{3,8}\b/g) || []).length).toBe(1);
  });

  it("AUCUN `!important` NEUF, aucun dégradé, aucune ombre au-delà de --sh-3", () => {
    const nu = ohneKommentare(BLOC);
    expect((nu.match(/!important/g) || []).length).toBe(0);
    expect((nu.match(/linear-gradient|radial-gradient/g) || []).length).toBe(0);
    expect((nu.match(/--sh-[4-9]/g) || []).length).toBe(0);
  });

  it("UN GROUPE REPLIÉ SE FERME AUSSI SUR ORDINATEUR — là où tout est ouvert depuis toujours", () => {
    const offen = messen("hell", 1280, el(["side-grp"]), el(["side-grp-items"]));
    expect(R.wert(offen, "max-height"), "les groupes ne sont plus ouverts au bureau").toBe("none");
    const zu = messen("hell", 1280, el(["side-grp", "zu"]), el(["side-grp-items"]));
    expect(R.wert(zu, "max-height"), "un groupe replié reste ouvert au bureau").toBe("0");
    // `overflow` est un raccourci : le résolveur le rend par ses deux axes.
    expect(R.wert(zu, "overflow-y")).toBe("hidden");
  });

  it("LE CADENAS DE REPLI EST UNE CIBLE AU POUCE, et visible sans survol au téléphone", () => {
    const tap = R.jeton("--tap");
    expect(tap, "le jeton de la cible au pouce n'existe pas").toBeTruthy();
    const p = messen("hell", 375, el(["side-grp"]), knopf(["side-grp-pin"]));
    expect(R.wert(p, "min-height")).toBe(tap);
    expect(R.wert(p, "min-width")).toBe(tap);
    expect(R.wert(p, "opacity"), "au téléphone il n'y a pas de survol").toBe("1");
  });

  it("LA PASTILLE MUETTE NE RESSEMBLE PAS À UN COMPTE — ni sa teinte, ni son poids", () => {
    for (const thema of ["hell", "dunkel"]) {
      const compte = messen(thema, 1280, el(["side-nav"]), { tag: "i", classes: ["badge"], attrs: {} });
      const muet = messen(thema, 1280, el(["side-nav"]), { tag: "i", classes: ["badge", "badge-stumm"], attrs: {} });
      expect(R.wert(muet, "background"), thema).not.toBe(R.wert(compte, "background"));
      expect(R.wert(muet, "font-weight"), thema).not.toBe(R.wert(compte, "font-weight"));
    }
  });

  it("L'INTERRUPTEUR DE L'ORDRE atteint 44 px et porte un focus visible", () => {
    const tap = R.jeton("--tap");
    const b = messen("hell", 375, el(["side-ordnung"]), knopf(["side-ordnung-b"]));
    expect(R.wert(b, "min-height")).toBe(tap);
    expect(ohneKommentare(BLOC)).toMatch(/\.side-ordnung-b:focus-visible\{outline:2px solid var\(--fokus\)/);
    expect(ohneKommentare(BLOC)).toMatch(/\.side-grp-pin:focus-visible\{outline:2px solid var\(--fokus\)/);
    expect(ohneKommentare(BLOC)).toMatch(/\.mobbar button:focus-visible\{outline:2px solid var\(--fokus\)/);
  });

  it("SOUS 430 px : la barre mobile paraît, collée en bas, zone sûre comprise", () => {
    const gross = messen("hell", 1280, el(["mobbar"]));
    expect(R.wert(gross, "display"), "la barre du téléphone paraît sur ordinateur").toBe("none");
    const klein = messen("hell", 375, el(["mobbar"]));
    expect(R.wert(klein, "display")).toBe("flex");
    expect(R.wert(klein, "position")).toBe("fixed");
    // Le résolveur rend le jeton RÉSOLU : `--sicher-unten` est la zone sûre.
    expect(R.wert(klein, "padding-bottom")).toBe(R.jeton("--sicher-unten"));
    expect(R.jeton("--sicher-unten")).toContain("safe-area-inset-bottom");
  });

  it("SOUS 430 px : le contenu s'arrête AU-DESSUS de la barre — rien ne dort dessous", () => {
    // La place est prise par un ÉLÉMENT, pas par une règle sur `.content` :
    // sous 1020 px la feuille pose déjà la marge basse du contenu avec un
    // `!important`, et la charte 4B interdit d'en écrire un neuf pour le
    // battre. Le banc mesure donc l'élément.
    const klein = messen("hell", 375, el(["main"]), el(["mobbar-platz"]));
    expect(R.wert(klein, "display")).toBe("block");
    const h = String(R.wert(klein, "height"));
    expect(h, "la dernière ligne d'un écran passe sous la barre").toContain("--sicher-unten");
    expect(h).toContain("64px");
    // Et sur ordinateur, la barre n'existe pas : rien ne vole cette place.
    const gross = messen("hell", 1280, el(["main"]), el(["mobbar-platz"]));
    expect(R.wert(gross, "display")).toBe("none");
  });

  it("LES CIBLES DE LA BARRE MOBILE atteignent 44 px", () => {
    const tap = R.jeton("--tap");
    const b = messen("hell", 375, el(["mobbar"]), knopf([]));
    expect(R.wert(b, "min-height")).toBe(tap);
  });
});
