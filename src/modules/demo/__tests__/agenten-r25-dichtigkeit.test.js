// ============================================================
//  R25 — DEMO-MODUS : LE MONDE PARALLELE ET SON ETANCHEITE
//  (TEST 96, Wortlaut 42 / 41 / 41bis / 68 — REVIERE.md l.164)
//
//  CE QUI A FAIT NAITRE CE BANC. Le monde parallele de la Demo globale est
//  tenu par UNE ligne de storage.js:59 — un prefixe `demo:` colle devant
//  chaque cle d'exploitation — et par UNE photographie (demo/global.js:50-80)
//  au moment ou le master leve le drapeau. Deux mecaniques, donc deux
//  frontieres : celle des CLES (qui bascule, qui reste reel) et celle du
//  TEMPS (ce que la photographie emporte, ce qu'elle laisse). Le banc
//  szenario.27c couvre la premiere a fond : ecrire en demo ne touche pas le
//  reel. Il ne couvre PAS la seconde : ce que le monde demo garde ENTRE deux
//  branchements, ni ce qui arrive quand le drapeau LOCAL et le drapeau
//  SERVEUR ne disent pas la meme chose.
//
//  CE QUI EST MESURE ICI, jamais suppose : chaque test lit ou ecrit par les
//  fonctions reelles (`globalDemoAktivieren`, `werksReset`, `sammleBackup`)
//  et regarde le magasin brut `MEM` — la ou le prefixe est visible — pour
//  dire de QUEL cote du mur la donnee a atterri. Aucun defaut n'est deduit
//  d'une lecture de code seule : les deux tests de CHAINE le disent dans
//  leur en-tete et epinglent le texte de la source.
//
//  Les `it.fails` PASSENT aujourd'hui parce que leur assertion echoue ; le
//  jour ou quelqu'un repare, ils rougissent et on les retourne en `it`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, istGlobalDemo } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, globalDemoStatus,
  werksReset, GLOBAL_DEMO_KEY, WERKSRESET_BACKUP_KEY,
} from "../global.js";
import { sammleBackup } from "../../../lib/backup.js";

const ADMIN = "Administrator";
const GLOBAL_JS = fileURLToPath(new URL("../global.js", import.meta.url));
const BACKUP_JS = fileURLToPath(new URL("../../../lib/backup.js", import.meta.url));

/** Un monde REEL minimal, tel qu'une entreprise en production l'aurait. */
async function echteWeltAufbauen() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("plan:index", ["03.08-09.08"]);
  await sSet("plan:week:03.08-09.08", { tag: "03.08-09.08", blocks: [{ echt: true }] });
  await sSet("state:ln", { "03.08-09.08|0|0": { fileId: "f-echt" } });
  await sSet("state:msgs", [{ id: "echt-1", text: "echte Nachricht" }]);
  await sSet("state:eventlog", []);
  await sSet("foto:ma-anna", "avatar-echt");
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);          // tout se joue en memoire — aucun reseau
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  A6 / A14 — LA REPETITION ET LES DEUX DRAPEAUX
// ============================================================
describe("R25 · le drapeau LOCAL et le drapeau SERVEUR peuvent diverger", () => {
  // 02.09.2026 — decision de Wilfrid, les 245 : ce fait-la a ete mesure, puis
  // REFUTE, et la refutation tient. La divergence des deux drapeaux est reelle
  // (la garde de `werksReset` lit le drapeau SERVEUR, global.js:204-205, ses
  // ecritures suivent le drapeau LOCAL, storage.js:59), mais le scenario des
  // deux masters n'a AUCUN CHEMIN : la seule porte applicative du Werksreset
  // est le bouton de la DiagnoseView, et ce bouton est ferme par
  // `istGlobalDemo()` — le drapeau LOCAL, celui-la meme auquel obeissent les
  // ecritures. Tant que la page se croit en demo, le bouton est gris ; quand
  // elle n'y est plus, les deux drapeaux disent la meme chose sous elle.
  // La consigne du 02.09 pour ce cas : le code ne bouge pas, la preuve devient
  // un test SAIN qui epingle la porte. Le jour ou quelqu'un retire ce
  // `disabled`, ce test rougit et le defaut redevient atteignable.
  it("la porte du Werksreset est fermee par le drapeau LOCAL — celui auquel obeissent ses ecritures : la divergence des deux drapeaux n'a pas de chemin (CHAINE)", async () => {
    // ① MESURE — dans l'etat divergent lui-meme, le mur tient : ce qu'une
    // ecriture du reset toucherait part dans `demo:`, le reel ne bouge pas.
    // C'est ce qui rend la porte necessaire, et c'est ce que la porte ferme.
    await echteWeltAufbauen();
    setGlobalDemo(true);                            // la page de B est encore en demo
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false });  // le serveur, lui, dit « eteint »
    expect((await globalDemoStatus()).aktiv, "le serveur dit bien : eteint").toBe(false);
    expect(istGlobalDemo(), "la page, elle, est encore en demo").toBe(true);
    await sSet("state:msgs", []);                   // l'ecriture-type du reset
    expect(MEM["demo:state:msgs"], "① elle atterrit dans le monde parallele").toEqual([]);
    expect(MEM["state:msgs"], "② et le reel garde ses saisies")
      .toEqual([{ id: "echt-1", text: "echte Nachricht" }]);

    // ② CHAINE — pourquoi le texte de la source et non un rendu : la porte est
    // un attribut JSX d'un composant d'un AUTRE module ; le monter demanderait
    // un DOM et tout l'arbre de la Diagnose. Ce qui est epingle ici est
    // exactement ce qui ferme le chemin : le nombre de portes, le nom du
    // drapeau lu, et le `disabled` du bouton qui appelle `resetStarten`.
    const racine = path.join(process.cwd(), "src");
    const dateien = [];
    const gehen = (d) => {
      for (const e of readdirSync(d)) {
        if (e === "__tests__" || e === "node_modules") continue;
        const p = path.join(d, e);
        if (statSync(p).isDirectory()) gehen(p);
        else if (/\.(js|jsx)$/.test(e)) dateien.push(p);
      }
    };
    gehen(racine);
    // Un APPEL, pas la declaration (`export async function werksReset(`).
    const ruft = (src) => [...src.matchAll(/(\w+)\s+werksReset\s*\(/g)]
      .some((m) => m[1] !== "function");
    const rufer = dateien.filter((f) => ruft(readFileSync(f, "utf8")));
    expect(rufer.map((f) => path.basename(f)), "③ une seule porte applicative")
      .toEqual(["DiagnoseView.jsx"]);
    const view = readFileSync(rufer[0], "utf8");
    expect(/const\s+demoAn\s*=\s*istGlobalDemo\(\)/.test(view),
      "④ la vue lit le drapeau LOCAL — le meme que les ecritures").toBe(true);
    const aufruf = view.indexOf("onClick={resetStarten}");
    const knopf = view.slice(view.lastIndexOf("<button", aufruf), aufruf);
    expect(/disabled=\{[^}]*demoAn/.test(knopf),
      "⑤ et le bouton du Werksreset est ferme par ce meme drapeau").toBe(true);
  });

  it.fails("rallumer la demo DEUX FOIS ecrit la seconde trace dans le journal de la demo — le Verlauf reel ne sait pas qu'on a rebranche", async () => {
    // NAISSANCE DU FAIT. Allumer la demo est une decision REELLE : le banc
    // szenario.27c (A8) l'exige et le prouve pour le premier clic.
    // `globalDemoAktivieren` (global.js:81) appelle `logEreignis` AVANT
    // `setGlobalDemo(true)` — juste pour cela. Mais quand la demo est DEJA
    // allumee (double-clic, F5 puis re-clic, deuxieme onglet du master), le
    // drapeau local vaut deja `true` a l'entree de la fonction : le
    // `logEreignis` part alors dans `demo:state:eventlog`.
    //
    // SCENARIO CONCRET : le master clique « Demo einschalten », l'ecran ne
    // repond pas assez vite (DiagnoseView:457 n'a qu'un `busy6` local, pas
    // de verrou partage), il reclique. Deux branchements, une seule trace.
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    expect((MEM["state:eventlog"] || []).filter((e) => e.aktion === "demo_global_an"),
      "① le premier clic est trace dans le journal REEL").toHaveLength(1);

    await globalDemoAktivieren(ADMIN, "master");    // le second clic
    const echt = (MEM["state:eventlog"] || []).filter((e) => e.aktion === "demo_global_an");
    const inDerDemo = (MEM["demo:state:eventlog"] || []).filter((e) => e.aktion === "demo_global_an");
    expect(inDerDemo.length, "② la seconde trace existe — dans le monde demo").toBeGreaterThan(1);
    expect(echt, "③ CE QUI EST FAUX : le journal REEL doit porter les DEUX branchements")
      .toHaveLength(2);
  });
});

// ============================================================
//  A6 / A10 — CE QUE LE MONDE PARALLELE GARDE ENTRE DEUX BRANCHEMENTS
// ============================================================
describe("R25 · la photographie ne remplace que ce qui existe dans le reel", () => {
  it("un magasin absent du reel garde les donnees de la demo PRECEDENTE — le nouveau monde parallele s'ouvre avec les tests d'hier", async () => {
    // NAISSANCE DU FAIT. global.js:89-90 promet : « L'espace demo: reste en
    // place (le prochain branchement le re-photographie) ». La copie, elle,
    // est conditionnelle : `if (v != null) { await sSet("demo:" + k, v); }`
    // (global.js:53). Une cle qui n'existe PAS dans le reel n'est donc pas
    // re-photographiee : elle est SAUTEE, et la valeur laissee par la demo
    // precedente survit. Le banc szenario.27c (B10) ne mesure que le cas
    // inverse — une cle qui existe des deux cotes.
    //
    // SCENARIO CONCRET : `state:projekte` n'a jamais servi en production.
    // Pendant la demo de lundi, un testeur cree deux projets bidons. Mardi,
    // le master rebranche la demo pour une formation : les deux projets
    // bidons sont toujours la, presentes comme la photographie du reel.
    await echteWeltAufbauen();
    expect(MEM["state:projekte"], "① le reel n'a jamais eu de projets").toBeUndefined();

    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:projekte", [{ id: "p-test-lundi", name: "Projekt Bidon" }]);
    await globalDemoDeaktivieren(ADMIN, "master");

    await globalDemoAktivieren(ADMIN, "master");   // mardi : on rebranche
    expect(await sGet("state:projekte", []),
      "② CE QUI EST FAUX : la demo doit repartir du reel, donc vide").toEqual([]);
  });

  it.fails("une semaine creee en demo survit au rebranchement en ORPHELINE — hors de l'index, mais toujours dans le magasin", async () => {
    // NAISSANCE DU FAIT. La photographie du plan (global.js:57-62) parcourt
    // `plan:index` du REEL et n'ecrit que les semaines de cet index. Une
    // semaine nee dans la demo n'est dans aucun index reel : au
    // rebranchement, `demo:plan:index` est ecrase par l'index reel, et
    // `demo:plan:week:<tag>` reste, plus reference par rien, jusqu'a la fin
    // des temps. A10 : « rien ne survit a son parent sans le dire ».
    //
    // SCENARIO CONCRET : pendant une demo, on planifie la semaine
    // « 99.99-99.99 ». Deux branchements plus tard, elle est toujours en
    // base, invisible a l'ecran, et repart dans chaque sauvegarde du monde
    // demo comme si elle etait de la donnee.
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("plan:index", ["03.08-09.08", "99.99-99.99"]);
    await sSet("plan:week:99.99-99.99", { tag: "99.99-99.99", blocks: [{ demo: true }] });
    await globalDemoDeaktivieren(ADMIN, "master");
    await globalDemoAktivieren(ADMIN, "master");

    expect(await sGet("plan:index", []), "① l'index demo est bien re-photographie")
      .toEqual(["03.08-09.08"]);
    expect(MEM["demo:plan:week:99.99-99.99"],
      "② CE QUI EST FAUX : la semaine sans index ne doit pas survivre").toBeUndefined();
  });

  it.fails("la SORTIE D'USINE laisse le monde demo intact — les donnees de test survivent dans demo: (Wortlaut 41)", async () => {
    // NAISSANCE DU FAIT. Wortlaut 41 : « tout est neuf, aucune entree… tout
    // ce que j'ai mis fictivement pour tester doit être geloscht ».
    // `werksReset` (global.js:181-263) vide 60 magasins, les blobs, le plan
    // — tous dans le REEL. Aucune de ses lignes ne touche l'espace `demo:`.
    // Et comme la re-photographie saute les cles nulles (test precedent),
    // ce qui y dort n'est pas non plus nettoye au prochain branchement.
    //
    // SCENARIO CONCRET : la recette se fait en demo globale (c'est le but de
    // la demo). Le master eteint la demo, lance la sortie d'usine, livre
    // l'app « comme sortie d'usine ». Les messages, chats et pieces jointes
    // de la recette sont toujours en base sous `demo:`, et reapparaissent
    // entiers a la premiere demo suivante.
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-recette", text: "Testnachricht" }]);
    await sSet("state:fileindex", ["f-recette"]);
    await sSet("file:f-recette", { name: "Test.pdf", data: "BBB" });
    await globalDemoDeaktivieren(ADMIN, "master");

    await werksReset(ADMIN, "master");
    expect(MEM["state:msgs"], "① le reel est bien vide").toEqual([]);
    expect(MEM["demo:file:f-recette"],
      "② CE QUI EST FAUX : la piece jointe de recette survit dans le monde demo").toBeUndefined();
  });
});

// ============================================================
//  A1 / A15 — LA FIDELITE DE LA PHOTOGRAPHIE
// ============================================================
describe("R25 · ce que la photographie oublie", () => {
  it.fails("les photos de profil des DISPO disparaissent en demo — seuls les avatars des Mitarbeiter sont photographies", async () => {
    // NAISSANCE DU FAIT. Deux familles d'avatars vivent sous `foto:` :
    // celle des Mitarbeiter (`foto:<ma.id>`, App.jsx:9964) et celle des
    // comptes Dispo (`foto:` + `dpAvatarId(email)`, App.jsx:8183, qui rend
    // un identifiant « d:… »). La photographie de la demo (global.js:77-80)
    // ne parcourt que `sd.mitarbeiter` : les avatars « d:… » ne sont jamais
    // copies. Meme trou dans `sammleBackup` (backup.js:146-148).
    //
    // SCENARIO CONCRET : le master allume la demo pour montrer l'app a un
    // client. Les vignettes de toute la Disposition sont vides — alors que
    // le n°68 exige que la demo tourne « comme en conditions NORMALES ».
    await echteWeltAufbauen();
    await sSet("foto:d:anna", "avatar-dispo-echt");
    await globalDemoAktivieren(ADMIN, "master");

    expect(await sGet("foto:ma-anna", null), "① l'avatar du Mitarbeiter est la").toBe("avatar-echt");
    expect(await sGet("foto:d:anna", null),
      "② CE QUI EST FAUX : l'avatar du compte Dispo aussi").toBe("avatar-dispo-echt");
  });

  it.fails("une sauvegarde prise PENDANT la demo ne se distingue en rien d'une vraie — restauree, elle injecte le monde de test en production", async () => {
    // NAISSANCE DU FAIT. `backup:` fait partie des prefixes bascules
    // (storage.js:59) : pendant la demo, une sauvegarde se LIT dans le monde
    // parallele et s'ECRIT dans le monde parallele — l'isolement est bon. Ce
    // qui manque, c'est le NOM du monde d'origine. `sammleBackup`
    // (backup.js:152-158) rend `{ app, typ, version, erstelltAm, wochen,
    // schluessel, keys }` : aucun champ ne dit d'ou vient la photo, et
    // `backupPruefen` (backup.js:265) ne regarde que `app` et `typ`.
    //
    // SCENARIO CONCRET : le master telecharge une sauvegarde pendant une
    // demo (le bouton du cockpit Diagnose ne se desactive pas). Trois
    // semaines plus tard, incident en production, il restaure « la
    // sauvegarde du 2 septembre » : `backupWiederherstellen` l'accepte, et
    // ecrit les donnees de test par-dessus l'exploitation.
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-only", text: "nur in der Demo" }]);

    const bk = await sammleBackup();
    expect(bk.keys["state:msgs"], "① la sauvegarde porte bien le contenu de la DEMO")
      .toEqual([{ id: "demo-only", text: "nur in der Demo" }]);
    expect(bk.demo,
      "② CE QUI EST FAUX : rien dans le fichier ne dit qu'il vient du monde demo").toBe(true);
  });
});

// ============================================================
//  A7 — LA PANNE : DEBRANCHER QUAND L'ECRITURE NE PASSE PAS (CHAINE)
// ============================================================
describe("R25 · debrancher est un acte en deux temps (test de CHAINE — le texte de la source)", () => {
  it.fails("globalDemoDeaktivieren baisse le drapeau LOCAL avant l'ecriture durable et ne le releve jamais si elle echoue", () => {
    // POURQUOI UN TEST DE CHAINE ICI, et non un test de logique : la panne a
    // prouver est l'ECHEC de `sSet` sur le drapeau. `global.js` importe
    // `sSet` directement depuis `storage.js` ; le faire echouer demanderait
    // de remplacer le module de stockage pour tout le fichier, ce qui
    // fabriquerait un monde qui n'existe pas. Le fait se lit donc dans
    // l'ordre des lignes, et c'est cet ORDRE qui est epingle.
    //
    // CE QUI EST MESURE : le corps de `globalDemoDeaktivieren`
    // (global.js:91-98) fait `setGlobalDemo(false)` (ligne 93) PUIS
    // `await sSet(GLOBAL_DEMO_KEY, …)` (ligne 94), sans `try`/`catch`. Si
    // l'ecriture jette — hors ligne, session morte (n°339), collision
    // n°428 — la page repasse dans le monde REEL alors que le drapeau
    // serveur dit encore « demo » : ce navigateur ecrit en production ce
    // que tous les autres ecrivent dans la copie. L'activation, elle, echoue
    // dans le bon sens (le drapeau local ne se leve qu'apres l'ecriture,
    // global.js:83-84) : l'asymetrie est le defaut.
    const src = readFileSync(GLOBAL_JS, "utf8");
    const i = src.indexOf("export async function globalDemoDeaktivieren");
    expect(i, "la fonction doit exister").toBeGreaterThan(-1);
    const corps = src.slice(i, src.indexOf("\n}", i));
    const posLocal = corps.indexOf("setGlobalDemo(false)");
    const posDurable = corps.indexOf("sSet(GLOBAL_DEMO_KEY");
    expect(posLocal, "① le drapeau local est bien baisse ici").toBeGreaterThan(-1);
    expect(posDurable, "② l'ecriture durable est bien la").toBeGreaterThan(-1);
    // Le seul `catch` du corps couvre `queryClient.invalidateQueries()`, pas
    // le drapeau : on exige donc nommement l'un des deux remedes.
    expect(posLocal > posDurable || /setGlobalDemo\(true\)/.test(corps),
      "③ CE QUI EST FAUX : soit l'ecriture durable passe d'abord, soit un rattrapage releve le drapeau")
      .toBe(true);
  });
});

// ============================================================
//  CE QUI EST SAIN — mesure aussi, et elle protege
// ============================================================
describe("R25 · ce qui tient (protection)", () => {
  it("les deux interrupteurs restent au master seul, et le refus le dit", async () => {
    await expect(globalDemoAktivieren("Lohn", "lohn")).rejects.toThrow(/Nur der Administrator/);
    await expect(globalDemoDeaktivieren("Chefin", "chefin")).rejects.toThrow(/Nur der Administrator/);
    await expect(werksReset("Chefin", "chefin")).rejects.toThrow(/Nur der Administrator/);
    expect(istGlobalDemo(), "un refus ne bascule rien").toBe(false);
  });

  it("le drapeau et les preferences d'interface restent REELS pendant la demo (sinon on ne pourrait plus sortir)", async () => {
    await sSet("app:ui", { theme: "hell" });
    setGlobalDemo(true);
    await sSet(GLOBAL_DEMO_KEY, { aktiv: true, von: ADMIN });
    expect(MEM["demo:" + GLOBAL_DEMO_KEY], "le drapeau ne prend pas le prefixe").toBeUndefined();
    expect(MEM["demo:app:ui"], "app:ui non plus").toBeUndefined();
    expect(await sGet("app:ui", null)).toEqual({ theme: "hell" });
  });

  it("une sauvegarde ecrite pendant la demo n'ecrase pas la sauvegarde du reel", async () => {
    await sSet(WERKSRESET_BACKUP_KEY, { echt: true });
    setGlobalDemo(true);
    await sSet(WERKSRESET_BACKUP_KEY, { demo: true });
    setGlobalDemo(false);
    expect(await sGet(WERKSRESET_BACKUP_KEY, null), "le prefixe couvre bien backup:")
      .toEqual({ echt: true });
  });

  it("le Werksreset refuse bien quand le drapeau SERVEUR est leve", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: true, von: ADMIN });
    await expect(werksReset(ADMIN, "master")).rejects.toThrow(/Erst die globale Demo ausschalten/);
  });

  it("CHAINE · tout ce que la sortie d'usine vide est dans la portee de la sauvegarde (l'acte reste reversible)", () => {
    const listeAus = (src, name) => {
      const i = src.indexOf(name);
      const s = src.indexOf("[", i);
      let tiefe = 0, j = s;
      for (; j < src.length; j++) {
        if (src[j] === "[") tiefe++;
        else if (src[j] === "]" && --tiefe === 0) break;
      }
      return [...src.slice(s, j + 1).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    };
    const g = readFileSync(GLOBAL_JS, "utf8");
    const b = readFileSync(BACKUP_JS, "utf8");
    const geleert = listeAus(g, "KOMPLETT_LEEREN");
    const gesichert = [...listeAus(b, "STATE_KEYS ="), ...listeAus(b, "ZUSATZ_BACKUP_KEYS")];
    expect(geleert.length, "la portee du reset n'est pas vide").toBeGreaterThan(50);
    expect(geleert.filter((k) => !gesichert.includes(k)),
      "vide sans etre sauvegarde = perte seche").toEqual([]);
  });

  it("CHAINE · aucun magasin state: de l'app n'echappe a la photographie de la demo", () => {
    // La photographie parcourt BACKUP_KEYS (global.js:51). Un magasin
    // `state:` cree par un module neuf et oublie dans cette liste ouvrirait
    // VIDE en demo — c'est exactement le defaut JOSAN-P1-019, referme le
    // 06.08. Ce banc empeche sa reouverture.
    const racine = path.join(process.cwd(), "src");
    const dateien = [];
    const gehen = (d) => {
      for (const e of readdirSync(d)) {
        if (e === "__tests__" || e === "node_modules") continue;
        const p = path.join(d, e);
        if (statSync(p).isDirectory()) gehen(p);
        else if (/\.(js|jsx)$/.test(e)) dateien.push(p);
      }
    };
    gehen(racine);
    const benutzt = new Set();
    for (const f of dateien)
      for (const m of readFileSync(f, "utf8").matchAll(/"(state:[a-zA-Z0-9_]+)"/g))
        benutzt.add(m[1]);
    const b = readFileSync(BACKUP_JS, "utf8");
    const gesichert = new Set([...b.matchAll(/"(state:[a-zA-Z0-9_]+)"/g)].map((m) => m[1]));
    expect(benutzt.size, "des magasins state: ont bien ete trouves").toBeGreaterThan(40);
    expect([...benutzt].filter((k) => !gesichert.has(k)),
      "magasin jamais photographie → module vide en demo globale").toEqual([]);
  });
});
