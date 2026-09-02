// ============================================================
//  R06 · UN PROFIL QUI N'EXISTE PLUS REÇOIT LE TROUSSEAU DE
//  L'ADMINISTRATOR — MENU COMPRIS, `diagnose` COMPRIS.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R06 fonde le territoire sur n°155
//  (« un paramètre d'URL accordait le rôle master sans session ») et
//  n°156 (« huit profils sur treize ouvraient l'app chez le voisin »).
//  Les deux disent la même chose : quand l'app ne sait pas QUI regarde,
//  elle ne doit pas répondre « le Master ». Trois lignes vivantes disent
//  encore le contraire, et elles sont sur le chemin d'ouverture de la
//  Disposition :
//
//    src/legacy/App.jsx l.1074   drole={session?.drole||"master"}
//    src/legacy/App.jsx l.1342   const allow=DISPO_ALLOW[drole]||DISPO_ALLOW.master;
//    src/lib/roles.js   l.293    const allow=DISPO_ALLOW[drole]||DISPO_ALLOW.master;
//    src/modules/notifications/logic.js l.108 et l.134
//                                DISPO_ALLOW[who.drole] || DISPO_ALLOW.master || []
//
//  La maison connaît pourtant la forme SÛRE et l'écrit ailleurs :
//  `src/lib/lohnsaetze.js` l.106 fait `(DISPO_ALLOW[drole] || []).includes(...)`
//  — repli sur RIEN, pas sur TOUT. C'est cette divergence qui est mesurée
//  ici, pas une opinion sur la matrice.
//
//  CE QUI EST MESURÉ — les constantes réelles de src/lib/roles.js, les
//  fonctions réelles `startAnsicht`, `droleListe`, `zielErreichbar`, et
//  le texte réel des deux fichiers d'écran. Jamais un rendu supposé.
//
//  LE SCÉNARIO, concret. « Controlling » a été RENOMMÉ « Statistiker »
//  (roles.js l.17, en toutes lettres : « tu vas changer u vs mettre
//  statistiker »). Un compte créé avant ce jour porte encore
//  `drole:"controlling"` en base.
//    · `droleListe({drole:"controlling"})` → `["master"]` (roles.js l.462)
//    · la Disposition monte avec `drole="master"`
//    · `allow` = `DISPO_ALLOW.master` — les 60 vues, dont `diagnose`,
//      la SEULE que le Wortlaut 161 réserve nommément à l'Administrator
//      (« Accessible uniquement à l'Administrator », roles.js l.141-143)
//    · `startAnsicht("controlling")` → `"datencenter"`, l'accueil du Master.
//  Le contrôleur d'hier ouvre l'app sur l'écran de l'Administrator, avec
//  le cockpit System-Health dans son menu. Personne n'a rien coché.
//
//  RÈGLE MÉTIER — ce banc ne décide PAS ce qu'un profil inconnu doit
//  voir. Il mesure une seule chose, qui n'est pas une opinion : le repli
//  d'un profil que la matrice ne connaît pas ne peut pas être le PLUS
//  LARGE des droits. Wilfrid tranche entre « rien » et « le socle
//  commun ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, DROLE_START, startAnsicht, droleListe, STATS_BASE } from "../lib/roles.js";
import { zielErreichbar } from "../modules/notifications/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const NOTIF = readFileSync(new URL("../modules/notifications/logic.js", import.meta.url), "utf8");
const LOHNS = readFileSync(new URL("../lib/lohnsaetze.js", import.meta.url), "utf8");

/** Le menu que la Disposition construit vraiment, recopié de la l.1342. */
const allowVon = (drole) => DISPO_ALLOW[drole] || DISPO_ALLOW.master;

/** Un profil que la matrice ne connaît pas : renommé le 18.07, jamais migré. */
const VERALTET = "controlling";

describe("R06 · garde-fou du banc — les lignes mesurées sont bien là", () => {
  it("la Disposition monte avec un repli littéral sur « master »", () => {
    expect(APP).toContain('drole={session?.drole||"master"}');
  });
  it("le menu se calcule bien par repli sur la liste du Master", () => {
    expect(APP).toContain("const allow=DISPO_ALLOW[drole]||DISPO_ALLOW.master;");
    expect(NOTIF).toContain("DISPO_ALLOW[who.drole] || DISPO_ALLOW.master");
  });
  it("SAIN — la forme sûre existe et vit ailleurs dans la maison", () => {
    expect(LOHNS).toContain("(DISPO_ALLOW[drole] || [])");
  });
  it("SAIN — « diagnose » reste la seule exception nommée : master et personne d'autre", () => {
    const porteurs = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("diagnose"));
    expect(porteurs).toEqual(["master"]);
  });
  it("SAIN — « controlling » n'est vraiment plus un profil de la matrice", () => {
    expect(Object.keys(DISPO_ALLOW)).not.toContain(VERALTET);
    expect(Object.keys(DISPO_ALLOW)).toContain("statistiker");
  });
});

describe("R06 · le repli d'un profil inconnu", () => {
  it.fails("① le menu d'un profil que la matrice ignore ne contient pas le cockpit de l'Administrator", () => {
    expect(allowVon(VERALTET)).not.toContain("diagnose");
  });

  it.fails("② un profil inconnu n'hérite pas des soixante vues du Master", () => {
    // Le socle commun de LECTURE (STATS_BASE) serait un repli défendable ;
    // la liste entière du Master ne l'est pas.
    expect(allowVon(VERALTET).length).toBeLessThanOrEqual(STATS_BASE.length + 4);
  });

  it.fails("③ l'app n'ouvre pas un profil inconnu sur l'écran d'accueil de l'Administrator", () => {
    expect(startAnsicht(VERALTET)).not.toBe(DROLE_START.master);
  });

  it.fails("④ un profil RENOMMÉ ne devient pas Administrator en silence", () => {
    // Règle métier : `droleListe` ne distingue pas « ce compte n'a aucun
    // rôle » (le compte fondateur) de « ce compte porte un rôle qui a
    // disparu ». Les deux atterrissent sur ["master"].
    expect(droleListe({ email: "alt@josan.de", drole: VERALTET })).not.toContain("master");
  });

  it.fails("⑤ la cloche n'ouvre pas au profil inconnu une vue qu'aucun profil ne lui a donnée", () => {
    const wer = { art: "dispo", drole: VERALTET };
    expect(zielErreichbar({ ziel: { view: "diagnose" } }, wer)).toBe(false);
  });
});
