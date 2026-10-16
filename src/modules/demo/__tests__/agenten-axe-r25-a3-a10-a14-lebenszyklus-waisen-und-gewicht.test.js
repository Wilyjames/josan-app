// ============================================================
//  R25 · BATTERIE DU 03.09.2026 — A3 (le cycle de vie), A10 (orphelins et
//  cascades) et A14 (le poids).
//
//  CE QUE CES TROIS AXES ONT EN COMMUN : ils ne se mesurent pas sur UN
//  geste mais sur une VIE entiere du monde parallele — allume, peuple,
//  visite, eteint, rallume — et sur ce que cette vie LAISSE derriere elle
//  des deux cotes du mur. Un banc qui n'ouvre la demo qu'une fois ne peut
//  rien en dire : tous les tests d'ici jouent au moins deux cycles.
//
//  LE MOYEN DE MESURE, dit une fois pour tout le fichier : `MEM` est le
//  magasin brut ; `demo:` y est visible. « Vivant » veut dire : la cle
//  existe ET sa valeur n'est pas `null` — `demoRaumLeeren` efface en
//  ecrivant `null`, il n'existe pas d'API de suppression de cle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, globalDemoStatus,
  demoRaumLeeren, werksReset, GLOBAL_DEMO_KEY,
} from "../global.js";

const ADMIN = "Administrator";

async function echteWelt() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("plan:index", ["03.08-09.08"]);
  await sSet("plan:week:03.08-09.08", { tag: "03.08-09.08", blocks: [{ echt: true }] });
  await sSet("state:msgs", [{ id: "echt-1", text: "echte Nachricht" }]);
  await sSet("state:chatindex", ["k-echt"]);
  await sSet("chat:konv:k-echt", { msgs: [{ t: "echt" }] });
  await sSet("state:fileindex", ["f-echt"]);
  await sSet("file:f-echt", "BLOB-ECHT");
  await sSet("foto:ma-anna", "avatar-echt");
  await sSet("state:eventlog", []);
}

/** Les cles VIVANTES du monde parallele (valeur non nulle). */
const demoLebt = () => Object.keys(MEM)
  .filter((k) => k.startsWith("demo:") && MEM[k] != null);
/** Les cles vivantes du monde REEL. */
const echtLebt = () => Object.keys(MEM)
  .filter((k) => !k.startsWith("demo:") && MEM[k] != null);
const abdruck = (keys) => Object.fromEntries(keys.map((k) => [k, JSON.stringify(MEM[k])]));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  A3 — LE CYCLE DE VIE
// ============================================================
describe("R25 · A3 — allume, peuple, visite, eteint : ce que chaque etape laisse", () => {
  it("A3 · les quatre etapes, mesurees l'une apres l'autre — et l'extinction ne rend RIEN au reel que ce qu'il avait", async () => {
    await echteWelt();
    // Les deux cles que ce territoire ecrit VOLONTAIREMENT dans le reel — la
    // trace (A13) et le drapeau (42) — sortent de la comparaison : ce qui est
    // mesure ici est ce que la VISITE laisse, pas ce que le branchement dit.
    const ohneEigene = (k) => !k.startsWith("state:eventlog") && k !== GLOBAL_DEMO_KEY;
    const reelAmAnfang = abdruck(echtLebt().filter(ohneEigene));

    // ① ALLUME — le monde parallele nait de la photographie du reel.
    expect(demoLebt().length, "① avant : aucun monde parallele").toBe(0);
    const r = await globalDemoAktivieren(ADMIN, "master");
    expect(r.kopiert > 0, "② le branchement dit combien de magasins il a emportes").toBe(true);
    expect(demoLebt().length > 0, "③ le monde parallele existe").toBe(true);
    expect((await globalDemoStatus()).aktiv, "④ et le drapeau durable le dit a tous").toBe(true);

    // ② PEUPLE — la photographie a emporte le contenu, pas seulement les cles.
    expect(await sGet("state:msgs", null), "⑤ le visiteur ouvre la demo sur le monde du reel")
      .toEqual([{ id: "echt-1", text: "echte Nachricht" }]);
    expect(await sGet("file:f-echt", null), "⑥ pieces jointes comprises").toBe("BLOB-ECHT");
    expect(await sGet("foto:ma-anna", null), "⑦ avatars compris").toBe("avatar-echt");

    // ③ VISITE — on y travaille comme dans l'app reelle (n°92).
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "demo-1", text: "nur in der Demo" }]);
    await sSet("plan:index", ["03.08-09.08", "99.99-99.99"]);
    await sSet("plan:week:99.99-99.99", { tag: "99.99-99.99", blocks: [{ demo: true }] });
    expect((await sGet("state:msgs", [])).length, "⑧ la demo enregistre").toBe(2);

    // ④ ETEINT — le reel revient INTACT, au caractere pres (TEST 96).
    await globalDemoDeaktivieren(ADMIN, "master");
    expect((await globalDemoStatus()).aktiv, "⑨ le drapeau est retombe").toBe(false);
    expect(abdruck(echtLebt().filter(ohneEigene)),
      "⑩ et le monde reel est celui d'avant, cle par cle").toEqual(reelAmAnfang);
    // La regle DITE par la source : l'espace demo: reste en place, le prochain
    // branchement le re-photographie. On l'epingle, sinon « eteint » serait
    // ambigu : ce qui reste n'est pas oublie, il est CONDAMNE au rebranchement.
    expect(MEM["demo:state:msgs"], "⑪ l'espace demo: survit a l'extinction (la regle dite)")
      .toEqual([{ id: "echt-1" }, { id: "demo-1", text: "nur in der Demo" }]);

    // ⑤ RALLUME — et la condamnation s'execute.
    await globalDemoAktivieren(ADMIN, "master");
    expect(await sGet("state:msgs", null), "⑫ le nouveau monde repart du reel")
      .toEqual([{ id: "echt-1", text: "echte Nachricht" }]);
  });

  it("A3 · un cycle complet ne cree AUCUNE cle reelle neuve hors la trace et le drapeau", async () => {
    await echteWelt();
    const vorher = new Set(echtLebt());
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:showroom", [{ id: "sr-demo" }]);
    await sSet("state:projekte", [{ id: "p-demo" }]);
    await globalDemoDeaktivieren(ADMIN, "master");
    const neu = echtLebt().filter((k) => !vorher.has(k));
    // (`state:eventlog` existait deja — la trace du branchement s'y AJOUTE,
    // elle ne cree pas de magasin. La seule cle neuve est donc le drapeau.)
    //
    // 12.10.2026 · n°484 — et le COMPTEUR de la trace, pour la meme raison que
    // la trace elle-meme : le titre de ce cas dit « hors la trace et le
    // drapeau », et `state:eventlog_stand` est au journal vif ce que
    // `state:eventlog_archiv_stand` est a l'archive depuis la clause 480 — le
    // total de sa fenetre, ecrit par `logEreignis` et par personne d'autre
    // (lib/verlauf.js). Ce que ce cas garde n'a pas bouge : AUCUN MAGASIN
    // D'EXPLOITATION neuf. On nomme donc la famille du journal en entier, et
    // la ligne suivante exige que rien d'autre ne se soit glisse avec elle.
    expect(neu.filter((k) => !k.startsWith("state:eventlog")),
      "la seule cle reelle neuve d'un cycle complet est le drapeau")
      .toEqual([GLOBAL_DEMO_KEY]);
    expect(neu.filter((k) => k.startsWith("state:eventlog")),
      "et de la famille du journal, le seul membre neuf est le compteur de la fenetre")
      .toEqual(["state:eventlog_stand"]);
  });
});

// ============================================================
//  A10 — ORPHELINS ET CASCADES
// ============================================================
describe("R25 · A10 — ce que la demo cree ne survit ni en orphelin, ni dans le reel", () => {
  it("A10 · trois familles nees en demo (semaine, conversation, piece jointe) meurent avec leur index au rebranchement", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    // Le visiteur cree : une semaine, une conversation, une piece jointe.
    await sSet("plan:index", ["03.08-09.08", "99.99-99.99"]);
    await sSet("plan:week:99.99-99.99", { tag: "99.99-99.99" });
    await sSet("state:chatindex", ["k-echt", "k-demo"]);
    await sSet("chat:konv:k-demo", { msgs: [{ t: "demo" }] });
    await sSet("state:fileindex", ["f-echt", "f-demo"]);
    await sSet("file:f-demo", "BLOB-DEMO");
    expect(MEM["demo:plan:week:99.99-99.99"], "① la semaine demo existe").toBeTruthy();

    await globalDemoDeaktivieren(ADMIN, "master");
    await globalDemoAktivieren(ADMIN, "master");   // le rebranchement re-photographie

    // Aucun des trois ne doit rester : ni dans l'index (ils n'y sont plus),
    // ni HORS index (ce serait l'orphelin — invisible mais toujours pese).
    expect(MEM["demo:plan:week:99.99-99.99"], "② la semaine demo ne survit pas").toBeNull();
    expect(MEM["demo:chat:konv:k-demo"], "③ ni la conversation").toBeNull();
    expect(MEM["demo:file:f-demo"], "④ ni la piece jointe").toBeNull();
    // Et ce que le reel avait est bien revenu.
    expect(await sGet("chat:konv:k-echt", null), "⑤ la conversation reelle, elle, est la")
      .toEqual({ msgs: [{ t: "echt" }] });
    expect(await sGet("file:f-echt", null), "⑥ la piece jointe reelle aussi").toBe("BLOB-ECHT");
  });

  it("A10 · AUCUNE reference demo ne survit dans le reel : pas une cle, pas une valeur", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-1", ref: "demo:state:msgs" }]);
    await sSet("state:fileindex", ["f-echt", "f-demo"]);
    await sSet("file:f-demo", "BLOB-DEMO");
    await globalDemoDeaktivieren(ADMIN, "master");

    // ① aucune cle REELLE ne porte le prefixe (le garde du double prefixe).
    expect(echtLebt().filter((k) => k.includes("demo:")), "① aucune cle reelle prefixee").toEqual([]);
    // ② et aucune VALEUR reelle ne cite le monde parallele.
    const zitiert = echtLebt().filter((k) => k !== GLOBAL_DEMO_KEY
      && JSON.stringify(MEM[k]).includes("demo:"));
    expect(zitiert, "② aucune valeur reelle ne pointe vers une cle demo:").toEqual([]);
    // ③ et rien de ce que la demo a cree n'est atteignable par une lecture reelle.
    expect(await sGet("file:f-demo", null), "③ la piece jointe de la demo n'existe pas dans le reel").toBeNull();
    expect(await sGet("state:fileindex", []), "④ ni son entree d'index").toEqual(["f-echt"]);
  });

  it("A10 · REPARE — une piece jointe DESINDEXEE pendant la visite ne survit pas au menage (elle etait orpheline ET immortelle)", async () => {
    // NAISSANCE DU FAIT (03.09, batterie R25). Le menage `demoRaumLeeren` ne
    // suivait que l'index de la DEMO. Le testeur qui supprime dans la demo une
    // piece jointe venue du reel la sort de `demo:state:fileindex` : le blob
    // `demo:file:f-echt` devenait alors introuvable pour le menage, et donc
    // IMMORTEL — il survivait au rebranchement, et surtout a la sortie d'usine,
    // qui promet le contraire (Wortlaut 41). Meme chose pour une conversation
    // et pour une semaine du plan. Les trois index se lisent desormais des
    // deux cotes du mur.
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    expect(MEM["demo:file:f-echt"], "① la photographie a bien copie la piece jointe").toBe("BLOB-ECHT");
    // La visite supprime les trois choses DANS la demo : l'index tombe, le blob reste.
    await sSet("state:fileindex", []);
    await sSet("state:chatindex", []);
    await sSet("plan:index", []);
    expect(MEM["demo:file:f-echt"], "② le blob, lui, est toujours la — desindexe").toBe("BLOB-ECHT");
    await globalDemoDeaktivieren(ADMIN, "master");

    await werksReset(ADMIN, "master");
    expect(MEM["demo:file:f-echt"], "③ le menage l'a retrouve par l'index REEL").toBeNull();
    expect(MEM["demo:chat:konv:k-echt"], "④ la conversation aussi").toBeNull();
    expect(MEM["demo:plan:week:03.08-09.08"], "⑤ et la semaine aussi").toBeNull();
    expect(demoLebt(), "⑥ plus une seule cle demo: vivante").toEqual([]);
  });

  it("A10 · le menage compte une cle UNE fois, meme quand les deux index la nomment tous les deux", async () => {
    // S106-3 (BUGS-947) — CE BANC PROUVAIT SON INTENTION PAR UN DETOUR, et le
    //  detour est tombe avec la correction. Il comparait DEUX menages de suite
    //  (« n === m ») : cela ne tenait que parce que l ancien compte comptait les
    //  cles PARCOURUES, sans regarder si elles existaient — un compte
    //  independant du contenu, donc identique au second tour sur un espace deja
    //  vide. C est precisement ce que S106-3 corrige : le menage ne compte plus
    //  que ce qu il a VRAIMENT efface (meme doctrine que le compte des blobs de
    //  la sortie d usine, « un journal qui exagere ne sert plus a rien le jour
    //  ou il faut le croire »). Le second menage rend donc zero, et c est juste.
    //
    //  L INTENTION, elle, ne bouge pas d un iota et se mesure DIRECTEMENT : une
    //  cle nommee par les DEUX index ne compte qu une fois. Elle est tenue par
    //  le `Set` interne du menage, pas par l idempotence.
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");   // les deux index disent ["f-echt"]
    setGlobalDemo(false);
    const vivantes = demoLebt().length;
    const n = await demoRaumLeeren();
    expect(n, "① il compte ce qu il a efface, pas les cles qu il a parcourues")
      .toBe(vivantes);
    expect(demoLebt(), "② et il n en laisse aucune vivante").toEqual([]);
    const m = await demoRaumLeeren();
    expect(m, "③ un second menage sur un espace vide n efface rien, et le dit")
      .toBe(0);
  });

  it("A10 · la CASCADE de la sortie d'usine emporte le monde demo en entier (Q44, Wortlaut 41)", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-recette" }]);
    await sSet("state:fileindex", ["f-recette"]);
    await sSet("file:f-recette", "BLOB-RECETTE");
    await globalDemoDeaktivieren(ADMIN, "master");
    expect(demoLebt().length > 0, "① avant le reset, le monde de recette dort dans demo:").toBe(true);

    await werksReset(ADMIN, "master");
    expect(demoLebt(), "② apres la sortie d'usine, plus une seule cle demo: vivante").toEqual([]);
  });
});

// ============================================================
//  A14 — LE POIDS
// ============================================================
describe("R25 · A14 — le monde demo peuple, le reel non ralenti", () => {
  it("A14 · trois cycles de suite : le monde parallele ne GROSSIT pas d'un cycle a l'autre", async () => {
    await echteWelt();
    const gewichte = [];
    for (let i = 0; i < 3; i++) {
      await globalDemoAktivieren(ADMIN, "master");
      // Chaque visite depose la meme quantite de travail, plus une trainee
      // propre a elle (une semaine, un fichier) : sans le grand menage de
      // l'ouverture, la trainee du tour precedent s'ajouterait a la suivante.
      await sSet("state:msgs", [{ id: "m" + i }]);
      await sSet("plan:index", ["03.08-09.08", "9" + i + ".99-9" + i + ".99"]);
      await sSet("plan:week:9" + i + ".99-9" + i + ".99", { tag: "w" + i });
      await sSet("state:fileindex", ["f-echt", "fd" + i]);
      await sSet("file:fd" + i, "BLOB-" + i);
      gewichte.push(demoLebt().length);
      await globalDemoDeaktivieren(ADMIN, "master");
    }
    expect(gewichte[1], "① le deuxieme cycle ne pese pas plus que le premier").toBe(gewichte[0]);
    expect(gewichte[2], "② ni le troisieme").toBe(gewichte[0]);
  });

  it("A14 · le poids du reel ne bouge pas d'un cycle : meme nombre de cles vivantes, memes valeurs", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await globalDemoDeaktivieren(ADMIN, "master");
    const nachEins = abdruck(echtLebt().filter((k) => !k.startsWith("state:eventlog") && k !== GLOBAL_DEMO_KEY));
    for (let i = 0; i < 3; i++) {
      await globalDemoAktivieren(ADMIN, "master");
      await sSet("state:msgs", Array.from({ length: 50 }, (_, n) => ({ id: "gross-" + i + "-" + n })));
      await globalDemoDeaktivieren(ADMIN, "master");
    }
    expect(abdruck(echtLebt().filter((k) => !k.startsWith("state:eventlog") && k !== GLOBAL_DEMO_KEY)),
      "trois visites lourdes plus tard, le reel pese exactement pareil").toEqual(nachEins);
  });

  it("A14 · le grand menage de l'espace demo REND SON COMPTE, et il couvre tous les chemins qu'il a ouverts", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:chatindex", ["k-echt", "k-demo"]);
    await sSet("chat:konv:k-demo", { msgs: [] });
    setGlobalDemo(false);                 // on parle au monde reel pour le menage
    const n = await demoRaumLeeren();
    expect(typeof n === "number" && n > 0, "① le menage dit combien de cles il a touchees").toBe(true);
    expect(demoLebt(), "② et il n'en laisse aucune vivante").toEqual([]);
  });
});
