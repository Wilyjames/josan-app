// ============================================================
//  R25 · LE TRANSVERSAL DU LIEU, joue en machine le 03.09.2026.
//  Dossier R25 §IV : « Concurrence : un visiteur demo et un travailleur reel
//  au meme moment (zero interference, mesuree) ; deux visiteurs demo (101).
//  Integrite : les deux mondes disjoints au caractere pres. Panne : la
//  coupure en demo. Repetition : l'allumage double. Cles du territoire : le
//  drapeau global, les cles demo. FRONTIERES NOMMEES : TOUS les Reviere ;
//  nommement R26 (le drapeau au boot, la survie). »
//
//  PANNE et REPETITION sont joues en entier dans le banc voisin
//  `agenten-axe-r25-a5-a6-a7-raender-wiederholung-und-panne.test.js` (A7 et
//  A6) : on ne les rejoue pas ici, on les nomme pour que le transversal se
//  lise d'un bloc.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, werksReset, GLOBAL_DEMO_KEY,
} from "../global.js";
import { BACKUP_KEYS } from "../../../lib/backup.js";

const ADMIN = "Administrator";
const STORAGE_JS = readFileSync(fileURLToPath(
  new URL("../../../lib/storage.js", import.meta.url)), "utf8");

async function echteWelt() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("state:msgs", [{ id: "echt-1" }]);
  await sSet("state:ist", { a: { von: "07:00" } });
  await sSet("state:eventlog", []);
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  CONCURRENCE
// ============================================================
describe("R25 · TRANSVERSAL — concurrence", () => {
  it("un visiteur demo et un travailleur reel au MEME moment : zero interference, entrelacee geste par geste", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    // Deux pages vivent en meme temps. Celle du visiteur a le drapeau leve,
    // celle du travailleur ne l'a pas encore recu — c'est le cas reel : le
    // drapeau se propage par le cycle temps reel, pas instantanement.
    const alsBesucher = async (fn) => { setGlobalDemo(true); await fn(); };
    const alsArbeiter = async (fn) => { setGlobalDemo(false); await fn(); };
    for (let i = 0; i < 5; i++) {
      await alsBesucher(async () => {
        const l = await sGet("state:msgs", []);
        await sSet("state:msgs", [...l, { id: "demo-" + i }]);
      });
      await alsArbeiter(async () => {
        const l = await sGet("state:msgs", []);
        await sSet("state:msgs", [...l, { id: "echt-" + i }]);
      });
    }
    expect(MEM["state:msgs"].map((m) => m.id),
      "① le travailleur a ses cinq saisies, et rien d'autre")
      .toEqual(["echt-1", "echt-0", "echt-1", "echt-2", "echt-3", "echt-4"]);
    expect(MEM["demo:state:msgs"].map((m) => m.id),
      "② le visiteur a les siennes, et rien d'autre")
      .toEqual(["echt-1", "demo-0", "demo-1", "demo-2", "demo-3", "demo-4"]);
  });

  it("deux visiteurs DEMO au meme moment (101) : ils sont dans le meme monde, et ils se voient", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    // Deux pages, deux gestes qui se croisent sur le meme magasin partage.
    const a = await sGet("state:ist", {});
    const b = await sGet("state:ist", {});
    await sSet("state:ist", { ...a, besucherA: { von: "06:00" } });
    const bNeu = await sGet("state:ist", {});     // B relit avant d'ecrire
    await sSet("state:ist", { ...bNeu, besucherB: { von: "08:00" } });
    expect(Object.keys(await sGet("state:ist", {})),
      "① le second a bien vu le premier — c'est UN monde, pas deux")
      .toEqual(["a", "besucherA", "besucherB"]);
    expect(Object.keys(b), "② (et sa premiere lecture, elle, etait bien anterieure)").toEqual(["a"]);
    expect(Object.keys(MEM["state:ist"]), "③ pendant que le monde reel n'a rien vu").toEqual(["a"]);
  });
});

// ============================================================
//  INTEGRITE ET CASCADES
// ============================================================
describe("R25 · TRANSVERSAL — integrite : les deux mondes disjoints au caractere pres", () => {
  it("REPARE — les deux mondes ne partagent pas un seul OBJET : la photographie copie en profondeur", async () => {
    // NAISSANCE DU FAIT (03.09, batterie R25). `sSet("demo:"+k, v)` posait dans
    // la copie la MEME reference que le reel. Les deux mondes n'etaient
    // disjoints que par leur ecriture durable : un lecteur servi par `MEM` qui
    // modifie SUR PLACE (le geste ordinaire : `sd.mitarbeiter[0].x = …` puis
    // `sSet`) changeait aussi ce que la page montre du monde reel. Mesure :
    // une langue changee en demo se retrouvait sur la fiche reelle apres
    // l'extinction.
    await echteWelt();
    for (const k of BACKUP_KEYS.slice(0, 10)) await sSet(k, { probe: k, tief: { n: 1 } });
    await globalDemoAktivieren(ADMIN, "master");
    const paare = Object.keys(MEM).filter((k) => k.startsWith("demo:"))
      .map((k) => [k, k.slice(5)])
      .filter(([, e]) => MEM[e] != null && typeof MEM[e] === "object");
    expect(paare.length > 5, "① il y a bien des paires d'objets a comparer").toBe(true);
    const geteilt = paare.filter(([d, e]) => MEM[d] === MEM[e]);
    expect(geteilt.map(([, e]) => e), "② et AUCUNE paire ne partage sa reference").toEqual([]);
  });

  it("une modification SUR PLACE dans la demo ne remonte pas dans le monde reel", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    const ist = await sGet("state:ist", {});
    ist.a.von = "23:59";                 // le geste ordinaire : on modifie l'objet lu
    await sSet("state:ist", ist);
    await globalDemoDeaktivieren(ADMIN, "master");
    expect((await sGet("state:ist", {})).a.von,
      "le monde reel a garde son heure, au caractere pres").toBe("07:00");
  });

  it("les DEUX sens du mur, en une mesure : rien du reel ne fuit en demo apres coup, rien de la demo ne remonte", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-only" }]);
    // Le travailleur reel, lui, continue (sa page n'a pas encore bascule).
    setGlobalDemo(false);
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "echt-neu" }]);
    setGlobalDemo(true);
    expect((await sGet("state:msgs", [])).map((m) => m.id),
      "① ce que le reel a ecrit APRES la photographie ne fuit pas dans la demo").toEqual(["demo-only"]);
    setGlobalDemo(false);
    expect(MEM["state:msgs"].map((m) => m.id),
      "② et ce que la demo a ecrit ne remonte pas dans le reel").toEqual(["echt-1", "echt-neu"]);
  });
});

// ============================================================
//  LES CLES DU TERRITOIRE
// ============================================================
describe("R25 · TRANSVERSAL — les cles du territoire : le drapeau global et les cles demo", () => {
  it("CHAINE · le prefixe couvre les SEPT familles d'exploitation, et rien d'autre", () => {
    // La regle tient sur DEUX lignes de storage.js : la liste des familles,
    // puis le garde du double prefixe. On lit les deux, jamais une seule.
    const zeilen = STORAGE_JS.split("\n");
    const i = zeilen.findIndex((l) => l.includes("const inDemoWelt="));
    expect(i > 0, "la regle du prefixe se lit a sa source").toBe(true);
    const ligne = zeilen[i] + zeilen[i + 1];
    for (const familie of ["state:", "plan:", "app:stammdaten$", "chat:", "file:", "foto:", "backup:"])
      expect(ligne.includes(familie), "① la famille « " + familie + " » bascule").toBe(true);
    // Ce qui NE bascule PAS, et qui doit rester dehors : le drapeau lui-meme,
    // les comptes, les preferences. `app:demoglobal` ne matche aucune famille.
    expect(/app:stammdaten\$/.test(ligne),
      "② `app:` n'est PAS une famille — seul `app:stammdaten`, ancre").toBe(true);
    expect(ligne.includes("!key.startsWith(GLOBAL_DEMO_PREFIX)"),
      "③ et le garde du double prefixe (`demo:demo:`) est la").toBe(true);
  });

  it("le drapeau n'est dans AUCUNE sauvegarde : restaurer une photo d'hier ne rallume pas une demo", () => {
    expect(BACKUP_KEYS.includes(GLOBAL_DEMO_KEY),
      "le drapeau global n'est pas une donnee de sauvegarde").toBe(false);
  });
});

// ============================================================
//  LES FRONTIERES NOMMEES — prouvees du cote R25
// ============================================================
describe("R25 · TRANSVERSAL — frontieres nommees, prouvees du cote R25", () => {
  it("R26 (sortie d'usine, sauvegarde, survie) : le RESET est ferme tant que la demo tourne, et il emporte le monde demo", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await expect(werksReset(ADMIN, "master"), "① la porte du reset est fermee pendant la demo")
      .rejects.toThrow("Erst die globale Demo ausschalten — der Reset gilt der echten Welt.");
    await globalDemoDeaktivieren(ADMIN, "master");
    await werksReset(ADMIN, "master");
    expect(Object.keys(MEM).filter((k) => k.startsWith("demo:") && MEM[k] != null),
      "② et une fois ouverte, elle emporte le monde demo avec elle (Wortlaut 41)").toEqual([]);
    // ③ la survie du drapeau : le reset ne le rallume ni ne l'efface.
    expect(MEM[GLOBAL_DEMO_KEY].aktiv, "③ le drapeau reste eteint apres le reset").toBe(false);
  });

  it("R26 (le drapeau au boot) : le drapeau vit hors de tout prefixe et hors de toute sauvegarde — le boot le trouve toujours", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    expect(Object.keys(MEM).filter((k) => k.includes(GLOBAL_DEMO_KEY)),
      "une seule cle, reelle, quel que soit le monde ou l'on se trouve").toEqual([GLOBAL_DEMO_KEY]);
  });

  it("TOUS les Reviere : la demo traverse chaque territoire par la MEME porte — aucun magasin state: de l'app n'a de chemin prive", async () => {
    // La preuve de couverture (« aucun magasin state: n'echappe a la
    // photographie ») est deja tenue par le banc `agenten-r25-dichtigkeit`.
    // Ce qui se mesure ICI est l'autre moitie : ce que la photographie emporte,
    // elle l'emporte en ENTIER — cle par cle, la copie vaut l'original.
    await echteWelt();
    for (const k of BACKUP_KEYS.slice(0, 12)) await sSet(k, { probe: k });
    await globalDemoAktivieren(ADMIN, "master");
    for (const k of BACKUP_KEYS.slice(0, 12))
      expect(MEM["demo:" + k], "la copie de « " + k + " » vaut l'original").toEqual({ probe: k });
  });
});
