// ============================================================
//  R25 · BATTERIE DU 03.09.2026 — A8 (les six langues), A9 (l'ecran, la
//  part jouable en memoire) et A15 (ses clauses du Wortlaut, une par une).
//
//  LOI ANTI-SIMPLIFICATION (REVIERE.md 1bis) : les quatre clauses de ce
//  territoire ne sont pas resumees ici. Elles sont LUES DANS LEUR SOURCE
//  (docs/ANFORDERUNGEN-WORTLAUT.md) au moment de jouer, et chaque test
//  epingle le morceau de phrase qui l'oblige, puis mesure le fait dans le
//  code. Si quelqu'un reecrit la clause, le test le dit avant de mesurer.
//
//  A9 : ce territoire n'a AUCUN composant a lui. Le bandeau qui dit « vous
//  etes en demo » vit dans App.jsx (hors propriete, lu seulement). Ce qui se
//  joue ici est donc ce qu'un banc peut honnetement tenir : le bandeau
//  EXISTE, il lit le bon drapeau, il passe par `tt()`, et il est pose sur
//  TOUS les chemins de rendu de l'app. Les trois largeurs, les deux themes
//  et la loi du pouce restent a la ronde.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { globalDemoAktivieren, globalDemoDeaktivieren } from "../global.js";
import { demoData } from "../../../lib/demoData.js";
import { BACKUP_KEYS } from "../../../lib/backup.js";

const ADMIN = "Administrator";
const WORTLAUT = readFileSync(fileURLToPath(
  new URL("../../../../docs/ANFORDERUNGEN-WORTLAUT.md", import.meta.url)), "utf8");
const APP_JSX = readFileSync(fileURLToPath(
  new URL("../../../legacy/App.jsx", import.meta.url)), "utf8");
const I18N_JS = readFileSync(fileURLToPath(
  new URL("../../../i18n.js", import.meta.url)), "utf8");
const GLOBAL_JS = readFileSync(fileURLToPath(new URL("../global.js", import.meta.url)), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  A8 — LES SIX LANGUES
// ============================================================
describe("R25 · A8 — la demo parle les six langues comme le reel (92)", () => {
  it("A8 · les six langues de la maison sont nommees une fois pour toutes, et la demo n'en invente aucune", () => {
    // La liste fait foi (i18n.js, lu — jamais ecrit par ce Revier).
    const zeile = I18N_JS.split("\n").find((l) => l.includes('["de","Deutsch"]'));
    expect(zeile, "la liste des langues se lit bien a sa source").toBeTruthy();
    const sechs = [...zeile.matchAll(/\["(\w\w)",/g)].map((m) => m[1]);
    expect(sechs, "① les six langues de la maison").toEqual(["de", "fr", "en", "tr", "pl", "ro"]);

    // Chaque Mitarbeiter de la demo doit parler une langue QUE L'APP CONNAIT :
    // une valeur hors liste ferait tomber le visiteur sur l'allemand sans
    // qu'aucun ecran ne le dise.
    const mas = demoData().stammdaten.mitarbeiter;
    for (const m of mas)
      expect(sechs.includes(m.sprache || "de"), "② " + m.id + " parle une langue connue").toBe(true);
    // Et la demo doit en montrer PLUSIEURS : un banc monolingue ne demontre
    // pas la fonctionnalite que le n°92 exige visible.
    expect(new Set(mas.map((m) => m.sprache || "de")).size > 1,
      "③ la demo montre plus d'une langue").toBe(true);
  });

  it("A8 · le choix de langue d'un visiteur est un geste de DEMO comme un autre : il ne touche pas la fiche reelle", async () => {
    await sSet("app:stammdaten", { mitarbeiter: [
      { id: "ma-anna", name: "Anna Muster", sprache: "de" },
      { id: "ma-timon", name: "Timon Neuber", sprache: "fr" }] });
    await sSet("state:eventlog", []);
    await globalDemoAktivieren(ADMIN, "master");
    const sd = await sGet("app:stammdaten", null);
    sd.mitarbeiter[0].sprache = "ro";
    sd.mitarbeiter[1].sprache = "pl";
    await sSet("app:stammdaten", sd);
    expect((await sGet("app:stammdaten", null)).mitarbeiter.map((m) => m.sprache),
      "① en demo, on peut faire parler tout le monde en roumain et en polonais").toEqual(["ro", "pl"]);
    await globalDemoDeaktivieren(ADMIN, "master");
    expect((await sGet("app:stammdaten", null)).mitarbeiter.map((m) => m.sprache),
      "② et les fiches reelles n'ont pas change de langue").toEqual(["de", "fr"]);
  });

  it("A8 · CHAINE — les deux refus de ce territoire sont des CLEFS passees par tt()", () => {
    // 03.09 (17 h 30) : chaine refondue en parties fixes traduisibles.
    // CE QUE CE TEST EPINGLE. Les deux phrases allemandes de global.js sont les
    // seules chaines visibles du territoire, et `DiagnoseView.jsx` les affiche
    // par `toast(e.message)` SANS `tt()` (fichier hors propriete R25). La
    // reforme ne pouvait donc pas vivre a l'ecran : elle vit AU THROW. Le banc
    // du matin figeait l'etat inverse (« elles n'ont aucune traduction ») ;
    // il mesure maintenant la regle : chaque partie FIXE est une clef qui
    // passe par `tt()`. Les cinq traductions, elles, partent au registre
    // `i18n_manquant` — ce Revier mesure, il ne pose pas le dictionnaire.
    expect(GLOBAL_JS, "① le depot importe bien la porte des langues")
      .toMatch(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js"/);
    // Le refus du master : une phrase ENTIERE, donc UNE clef (la parenthese
    // « (Master) » est au milieu, aucun pli de tt() ne la coupe).
    expect(GLOBAL_JS, "② le refus du master est une clef")
      .toContain('tt("Nur der Administrator (Master) darf das.")');
    // Le refus du reset : le pli « A — B » que tt() sait couper, donc DEUX
    // clefs courtes, chacune reutilisable telle quelle.
    expect(GLOBAL_JS, "③ tete du refus du reset")
      .toContain('tt("Erst die globale Demo ausschalten")');
    expect(GLOBAL_JS, "④ queue du refus du reset")
      .toContain('tt("der Reset gilt der echten Welt.")');
    // Et plus AUCUNE des deux phrases n'est jetee nue dans un Error.
    expect(GLOBAL_JS, "⑤ plus de chaine allemande nue au throw")
      .not.toMatch(/throw new Error\("Nur der Administrator/);
    expect(GLOBAL_JS).not.toMatch(/throw new Error\("Erst die globale Demo/);
    // Les CLEFS ne sont pas encore au dictionnaire : la dette est un registre,
    // plus une reforme. Le jour ou elles y sont, cette ligne rougit et se lit.
    for (const k of ["Nur der Administrator (Master) darf das.",
      "Erst die globale Demo ausschalten", "der Reset gilt der echten Welt."])
      expect(I18N_JS.includes(`"${k}":`), "⑥ dette nommee : " + k).toBe(false);
  });
});

// ============================================================
//  A9 — L'ECRAN (la part jouable en memoire)
// ============================================================
describe("R25 · A9 — la demo est VISIBLEMENT la demo", () => {
  it("A9 · CHAINE — le bandeau existe, lit le drapeau global, passe par tt(), et couvre TOUS les chemins de rendu", () => {
    const ligne = APP_JSX.split("\n").find((l) => l.includes("const demoBanner="));
    expect(ligne, "① le bandeau existe").toBeTruthy();
    expect(/const\s+demoBanner\s*=\s*demoGlobal\s*\?/.test(ligne),
      "② il ne s'affiche que quand la demo GLOBALE est levee").toBe(true);
    const bloc = APP_JSX.slice(APP_JSX.indexOf("const demoBanner="),
      APP_JSX.indexOf("const demoBanner=") + 600);
    expect(/tt\(\s*"GLOBALE DEMO/.test(bloc),
      "③ et son texte passe par tt() — les six langues (A8, part ecran)").toBe(true);
    expect(/position:"fixed"/.test(bloc) && /zIndex:9999/.test(bloc),
      "④ pose au-dessus de tout, personne ne peut le manquer").toBe(true);
    // Trois `return` rendent l'app selon l'etat du boot : le bandeau doit etre
    // sur les TROIS, sinon un ecran de la demo se fait passer pour le reel.
    const chemins = [...APP_JSX.matchAll(/<style>\{css\}<\/style>\{demoBanner\}/g)].length;
    expect(chemins >= 3, "⑤ le bandeau est sur les trois chemins de rendu (" + chemins + ")").toBe(true);
  });
});

// ============================================================
//  A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE
// ============================================================
describe("R25 · A15 — les quatre charnieres, lues VERBATIM puis mesurees", () => {
  it("A15 · (42) « un interrupteur de démo GLOBAL, que seul le master peut actionner »", async () => {
    expect(WORTLAUT.includes("un interrupteur de démo GLOBAL, que seul le"),
      "la clause se lit bien a sa source").toBe(true);
    await sSet("state:eventlog", []);
    // La mesure : les deux sens de l'interrupteur, refuses a tout autre.
    await expect(globalDemoAktivieren("X", "chefin")).rejects.toThrow(/Master/);
    await globalDemoAktivieren(ADMIN, "master");
    await expect(globalDemoDeaktivieren("X", "chefin")).rejects.toThrow(/Master/);
    // « Débranché, chacun retrouve l'app réelle intacte. »
    expect(WORTLAUT.includes("Débranché, chacun retrouve l'app réelle intacte."),
      "et sa seconde phrase aussi").toBe(true);
  });

  it("A15 · (68) « chaque changement ne compte qu'À L'INTÉRIEUR de la démo, jamais dans les vraies données »", async () => {
    expect(WORTLAUT.includes("changement ne compte qu'À L'INTÉRIEUR de la démo, jamais dans les"),
      "la clause se lit bien a sa source").toBe(true);
    await sSet("state:msgs", [{ id: "echt" }]);
    await sSet("state:eventlog", []);
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo" }]);
    expect(MEM["state:msgs"], "le changement n'a pas compte dans les vraies donnees")
      .toEqual([{ id: "echt" }]);
    // « À la sortie du mode démo : TOUTES les données de test sont écartées »
    expect(WORTLAUT.includes("TOUTES les données de test"), "et la seconde moitie de la clause").toBe(true);
    await globalDemoDeaktivieren(ADMIN, "master");
    expect(await sGet("state:msgs", null), "les donnees de test sont ecartees").toEqual([{ id: "echt" }]);
  });

  it("A15 · (92) « Chaque module, chaque circuit doit être VISIBLE et jouable au banc de démo — aucun écran vide faute de seed »", async () => {
    expect(WORTLAUT.includes("aucun écran vide faute de seed"),
      "la clause se lit bien a sa source").toBe(true);
    // MESURE 1 — la photographie couvre TOUS les magasins de l'app, pas une
    // sous-liste : c'est `BACKUP_KEYS` (81 clefs), pas la portee du reset.
    expect(GLOBAL_JS.includes("for (const k of BACKUP_KEYS) {"),
      "① la photographie parcourt la liste qui dit « tout »").toBe(true);
    expect(BACKUP_KEYS.length > 60, "② et cette liste est bien la grande").toBe(true);
    // MESURE 2 — le seed de la demo remplit reellement les ecrans-cles : un
    // « ecran vide faute de seed » se voit ici, avant l'ecran.
    const d = demoData();
    expect(d.weeks.length, "③ trois semaines de plan").toBe(3);
    expect(d.weeks[1].blocks.length > 5, "④ la semaine courante est peuplee").toBe(true);
    expect(d.stammdaten.mitarbeiter.length >= 5, "⑤ cinq Mitarbeiter").toBe(true);
    for (const magasin of ["ln", "ist", "verf", "anwesen", "psaq", "qualis", "fuelwk",
      "dispoprofiles", "dispomsgs", "showroom", "hinweise", "conf"])
      expect(Object.keys(d.demoStates[magasin] || {}).length > 0,
        "⑥ le magasin « " + magasin + " » n'ouvre pas vide").toBe(true);
  });

  it("A15 · (101) « l'espace demo: vit dans le stockage PARTAGÉ … tous les testeurs sont dans le même monde parallèle et se voient »", async () => {
    expect(WORTLAUT.includes("tous les testeurs sont dans le même"),
      "la clause se lit bien a sa source").toBe(true);
    await sSet("state:showroom", [{ id: "sr-echt" }]);
    await sSet("state:eventlog", []);
    await globalDemoAktivieren(ADMIN, "master");
    // DEUX visiteurs, deux gestes, le MEME magasin partage : le second lit ce
    // que le premier vient d'ecrire — c'est cela, « ils se voient ».
    const a = await sGet("state:showroom", []);
    await sSet("state:showroom", [...a, { id: "sr-besucher-A", von: "Anna" }]);
    const b = await sGet("state:showroom", []);
    await sSet("state:showroom", [...b, { id: "sr-besucher-B", von: "Bertil" }]);
    expect((await sGet("state:showroom", [])).map((x) => x.id),
      "① les deux visiteurs sont dans le meme monde et se voient")
      .toEqual(["sr-echt", "sr-besucher-A", "sr-besucher-B"]);
    // ② et le monde reel n'a rien vu de leur conversation.
    expect(MEM["state:showroom"], "② le reel n'a rien vu").toEqual([{ id: "sr-echt" }]);
    // ③ « Seul l'Administrator allume/éteint » — deja mesure en A15(42).
    expect(WORTLAUT.includes("Seul l'Administrator allume/éteint."), "③ la derniere phrase").toBe(true);
  });
});
