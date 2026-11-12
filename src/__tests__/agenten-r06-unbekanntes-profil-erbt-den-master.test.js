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
//  LARGE des droits. le propriétaire tranche entre « rien » et « le socle
//  commun ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, DROLE_START, startAnsicht, droleListe, STATS_BASE, ansichtenVon } from "../lib/roles.js";
import { zielErreichbar } from "../modules/notifications/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
/** 03.09 (18 h) : la règle est portée par `dispoSitzung` / `HAUS_STUFEN`, le
 *  banc lit la forme d'aujourd'hui. Les vieilles lignes sont citées en négatif
 *  dans les COMMENTAIRES d'App.jsx (elles y racontent la réparation) : on
 *  mesure donc le CODE, commentaires retirés — un banc ne punit jamais le fait
 *  de documenter (convention du n°156). */
const APP_CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const NOTIF = readFileSync(new URL("../modules/notifications/logic.js", import.meta.url), "utf8");
const LOHNS = readFileSync(new URL("../lib/lohnsaetze.js", import.meta.url), "utf8");
const ROLES = readFileSync(new URL("../lib/roles.js", import.meta.url), "utf8");

/** Le menu que la Disposition construit vraiment, recopié de sa ligne.
 *  02.09.2026 — décision de le propriétaire, les 245 : le repli n'est plus
 *  `DISPO_ALLOW.master` mais RIEN — et la maison s'est donné une autorité
 *  unique pour le dire : `roles.js#ansichtenVon`. */
const allowVon = (drole) => ansichtenVon(drole);

/** Un profil que la matrice ne connaît pas : renommé le 18.07, jamais migré. */
const VERALTET = "controlling";

describe("R06 · garde-fou du banc — les lignes mesurées sont bien là", () => {
  it("la Disposition ne monte plus avec un repli littéral sur « master »", () => {
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (renvoi (a) de la vague 3) : LES REPLIS
    // LITTERAUX « master » DE LA PORTE D'ENTREE SONT PARTIS. Ce banc epinglait
    // l'ETAT D'AVANT, pour que la question reste mesurable ; la question est
    // tranchee, et un banc n'a pas le droit d'interdire ce qui l'a ete. La
    // regle qu'il protege ne change pas d'un mot — un profil inconnu ne recoit
    // pas le trousseau de l'Administrator — seul le FOND DU FILET change :
    // KEIN_PROFIL (0 vue) au lieu de "master" (le trousseau le plus large,
    // `diagnose` comprise). Les lignes d'avant sont citees en negatif : elles
    // ne doivent pas revenir par megarde.
    // C'etait ICI le TROISIEME repli, celui que le renvoi (a) ne nommait pas
    // et que la relecture a trouve : sans session, cet ecran servait le
    // trousseau de l'Administrator.
    expect(APP).not.toContain('drole={session?.drole||"master"}');
    expect(APP).toContain("drole={session?.drole||KEIN_PROFIL}");
  });
  // 02.09.2026 — décision de le propriétaire, les 245 : « un profil inconnu ne reçoit
  // pas le trousseau de l'Administrator ». La Disposition repliait son menu
  // sur `DISPO_ALLOW.master` ; elle replie maintenant sur RIEN. L'ancienne
  // ligne est citée ici pour que l'histoire reste lisible — ne la cherchez
  // plus dans App.jsx, elle n'y est pas. La ligne jumelle de
  // `notifications/logic.js` appartient à un autre module : le banc continue
  // de la mesurer telle qu'elle est.
  // 03.09 : le repli sur le menu du Master est SUPPRIME jusque dans la cloche.
  // 03.09 (18 h) : la règle est portée par `dispoSitzung` / `HAUS_STUFEN`, le
  // banc lit la forme d'aujourd'hui. À 17 h, R06 · A12 a sorti le calcul du
  // fil du rendu : le menu ne se lit plus ligne à ligne (`const
  // allow=ansichtenVon(drole)`), il est rendu par la fonction PURE exportée
  // `dispoSitzung`, qui confronte le profil de l'onglet à la liste fraîche du
  // compte. La règle gardée ne bouge pas d'un mot — le menu ne se replie
  // JAMAIS sur la liste du Master : le repli est `KEIN_PROFIL` (0 vue), et
  // l'autorité reste `roles.js#ansichtenVon`, appelée une seule fois.
  it("le menu ne se replie plus sur la liste du Master, nulle part", () => {
    expect(APP).not.toContain("const allow=DISPO_ALLOW[drole]||DISPO_ALLOW.master;");
    // plus AUCUN repli sur le trousseau le plus large dans le code vivant —
    // il ne subsiste que dans les commentaires, qui racontent la réparation.
    expect(APP_CODE, "un repli sur DISPO_ALLOW.master est revenu dans App.jsx")
      .not.toContain("DISPO_ALLOW.master");
    // le menu vient de l'autorité unique, par la session…
    expect(APP).toContain("const menu=ansichtenVon(wirksam);");
    // …et l'écran de la Disposition se branche sur elle, sans recalculer.
    expect(APP).toContain("const allow=sitzung.menu;");
    // le fond du filet, au mot près : le profil restant, sinon KEIN_PROFIL.
    expect(APP).toContain("const wirksam=gueltig?drole:(frisch[0]||KEIN_PROFIL);");
    expect(NOTIF).not.toContain("DISPO_ALLOW.master");
    // W4 · 27.10.2026 : la cloche lit le menu VIVANT (role_permissions) — même garde : un profil inconnu reçoit [] (ansichtenVon), jamais le menu du Master.
    expect(NOTIF).toContain("ansichtenVon(who.drole).includes(z.view)");
  });
  // 02.09.2026 — la forme sûre a cessé d'être une FORME recopiée d'un fichier
  // à l'autre : elle est devenue une AUTORITÉ, `roles.js#ansichtenVon`
  // (`istProfil(drole) ? DISPO_ALLOW[drole] : []`). La serrure de la paie
  // l'appelle, la Disposition aussi. C'est ce que ce garde-fou mesure
  // désormais — un littéral recopié à trois endroits était justement la
  // divergence que ce banc dénonçait.
  it("SAIN — la forme sûre existe et vit ailleurs dans la maison", () => {
    // W4 · 27.10.2026 : la forme sûre reste la porte (istProfil d'abord), le menu vient de role_permissions (`ansicht.<vue>`) avec DISPO_ALLOW pour repli.
    expect(ROLES).toContain("export const ansichtenVon = (drole) => (istProfil(drole) ? ansichtenLive(drole) : []);");
    expect(LOHNS).toContain("ansichtenVon(drole).includes(");
    expect(ansichtenVon("controlling")).toEqual([]);
  });
  it("SAIN — « diagnose » reste la seule exception nommée : master, et QM en lecture", () => {
    const porteurs = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("diagnose"));
    expect(porteurs).toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
  });
  it("SAIN — « controlling » n'est vraiment plus un profil de la matrice", () => {
    expect(Object.keys(DISPO_ALLOW)).not.toContain(VERALTET);
    expect(Object.keys(DISPO_ALLOW)).toContain("statistiker");
  });
});

describe("R06 · le repli d'un profil inconnu", () => {
  // ① et ② RÉPARÉS le 02.09.2026 (décision de le propriétaire, les 245) : la ligne
  // du menu de la Disposition (App.jsx, cluster « app ») replie sur RIEN.
  // ③ et ⑤ mesurent l'accueil (`roles.js#startAnsicht`) et la cloche
  // (`notifications/logic.js`) : deux autres modules, deux autres mains.
  it("① le menu d'un profil que la matrice ignore ne contient pas le cockpit de l'Administrator", () => {
    expect(allowVon(VERALTET)).not.toContain("diagnose");
  });

  it("② un profil inconnu n'hérite pas des soixante vues du Master", () => {
    // Le socle commun de LECTURE (STATS_BASE) serait un repli défendable ;
    // la liste entière du Master ne l'est pas.
    expect(allowVon(VERALTET).length).toBeLessThanOrEqual(STATS_BASE.length + 4);
  });

  it("③ l’app n’ouvre pas un profil inconnu sur l’écran d’accueil de l’Administrator", () => {
    expect(startAnsicht(VERALTET)).not.toBe(DROLE_START.master);
  });

  // 02.09.2026 — décision de le propriétaire, les 245 : \`droleListe\` replie sur le
  // profil VIDE. 03.09 : ③ et ⑤ sont réparées à leur tour — le repli du
  // MENU sur le Master a disparu de roles.js et de la cloche (Q06/Q41).
  it("④ un profil RENOMMÉ ne devient pas Administrator en silence", () => {
    // Règle métier : `droleListe` ne distingue pas « ce compte n'a aucun
    // rôle » (le compte fondateur) de « ce compte porte un rôle qui a
    // disparu ». Les deux atterrissent sur ["master"].
    expect(droleListe({ email: "alt@josan.de", drole: VERALTET })).not.toContain("master");
  });

  it("⑤ la cloche n'ouvre pas au profil inconnu une vue qu'aucun profil ne lui a donnée", () => {
    const wer = { art: "dispo", drole: VERALTET };
    expect(zielErreichbar({ ziel: { view: "diagnose" } }, wer)).toBe(false);
  });
});
