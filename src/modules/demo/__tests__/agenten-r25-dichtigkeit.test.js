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
//  ETAT AU 03.09.2026 — LES SIX DEFAUTS SONT REFERMES, LE BANC N'A PLUS UN
//  SEUL `it.fails`. Trois l'ont ete cette nuit par cet agent (la trace du
//  second branchement + la photographie qui se lisait elle-meme ; les avatars
//  des acces Disposition, en demo comme en sauvegarde ; l'ordre des deux
//  drapeaux au debranchement), trois la veille par d'autres (`demoRaumLeeren`
//  a l'ouverture et au Werksreset — Q44 ; le champ `welt` d'une sauvegarde et
//  la porte qui le lit — Q43/K-1525). Chaque preuve retournee garde le recit
//  de la mesure d'origine : ce qui a ete vu, et ce qui a change.
//
//  DEUX TESTS LISENT LE TEXTE DE LA SOURCE (les « CHAINE ») : ils enlevent
//  d'abord les commentaires. Une reparation raconte l'ancien etat juste
//  au-dessus du nouveau — un `indexOf` nu retrouverait l'ancien ordre dans le
//  recit et croirait le defaut encore la.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, istGlobalDemo } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, globalDemoStatus,
  werksReset, GLOBAL_DEMO_KEY, WERKSRESET_BACKUP_KEY,
} from "../global.js";
import { sammleBackup, backupPruefen } from "../../../lib/backup.js";
import { dpAvatarId } from "../../../lib/roles.js";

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
  // 02.09.2026 — decision de Proprietaire, les 245 : ce fait-la a ete mesure, puis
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

  it("REGLE (Q2) — rallumer la demo DEJA allumee ne refait RIEN : une trace, et le monde demo survit", async () => {
    // NAISSANCE DU FAIT. Le master clique « Demo einschalten », l ecran ne
    // repond pas assez vite (DiagnoseView n a qu un busy local, pas de verrou
    // partage), il reclique. Mesure du 02.09 : le drapeau local valait deja vrai
    // a l entree, le logEreignis partait dans demo:state:eventlog — le
    // journal REEL ne portait qu un branchement sur deux — et la photographie se
    // lisait ELLE-MEME, donc le second clic EFFACAIT le monde parallele au lieu
    // de le refaire.
    //
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q2). Les deux lectures refermaient le
    // defaut ; il a choisi la porte IDEMPOTENTE : tant que le drapeau DURABLE
    // dit « aktiv », le second clic ne fait RIEN. La demo en cours continue, ce
    // qui a ete saisi dedans survit, et une seule decision est tracee — parce
    // qu il n y a eu qu un seul branchement.
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    expect((MEM["state:eventlog"] || []).filter((e) => e.aktion === "demo_global_an"),
      "① le premier clic est trace dans le journal REEL").toHaveLength(1);

    // quelqu un travaille DANS la demo entre les deux clics
    MEM["demo:state:msgs"] = [{ id: "demo-1", text: "waehrend der Demo getippt" }];

    const zweiter = await globalDemoAktivieren(ADMIN, "master");    // le second clic
    expect(zweiter && zweiter.schonAktiv, "② le second clic se declare sans effet").toBe(true);
    expect((MEM["state:eventlog"] || []).filter((e) => e.aktion === "demo_global_an"),
      "③ et il ne trace RIEN de plus : un branchement, une trace").toHaveLength(1);
    expect(MEM["demo:state:msgs"],
      "④ ce qui a ete saisi PENDANT la demo survit au second clic")
      .toEqual([{ id: "demo-1", text: "waehrend der Demo getippt" }]);
    expect(istGlobalDemo(), "⑤ et la page est bien restee en demo").toBe(true);
  });});

// ============================================================
//  A6 / A10 — CE QUE LE MONDE PARALLELE GARDE ENTRE DEUX BRANCHEMENTS
// ============================================================
describe("R25 · la photographie ne remplace que ce qui existe dans le reel", () => {
  it("REPARE — un magasin absent du reel s'ouvre VIDE en demo : le monde parallele repart de zero avant d'etre re-photographie", async () => {
    // NAISSANCE DU FAIT. global.js promettait : « L'espace demo: reste en
    // place (le prochain branchement le re-photographie) ». La copie, elle,
    // etait conditionnelle : `if (v != null) { await sSet("demo:" + k, v); }`.
    // Une cle qui n'existe PAS dans le reel n'etait donc pas re-photographiee :
    // elle etait SAUTEE, et la valeur laissee par la demo precedente survivait.
    // Le banc szenario.27c (B10) ne mesure que le cas inverse — une cle qui
    // existe des deux cotes.
    //
    // REPARE le 02.09.2026 (agents) : `demoRaumLeeren()` ouvre desormais
    // `globalDemoAktivieren`, et la copie n'est plus conditionnelle.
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
      "② la demo repart du reel, donc vide").toEqual([]);
  });

  it("REPARE — une semaine creee en demo ne survit pas au rebranchement : l'espace demo est vide AVANT d'etre re-photographie", async () => {
    // NAISSANCE DU FAIT. La photographie du plan parcourt `plan:index` du REEL
    // et n'ecrit que les semaines de cet index. Une semaine nee dans la demo
    // n'est dans aucun index reel : au rebranchement, `demo:plan:index` etait
    // ecrase par l'index reel, et `demo:plan:week:<tag>` restait, plus
    // reference par rien, jusqu'a la fin des temps. A10 : « rien ne survit a
    // son parent sans le dire ».
    //
    // SCENARIO CONCRET : pendant une demo, on planifie la semaine
    // « 99.99-99.99 ». Deux branchements plus tard, elle est toujours en
    // base, invisible a l'ecran, et repart dans chaque sauvegarde du monde
    // demo comme si elle etait de la donnee.
    //
    // REPARE le 02.09.2026 (agents) : `demoRaumLeeren()` suit `demo:plan:index`
    // — donc l'index de la demo PRECEDENTE, orphelines comprises — avant que la
    // nouvelle photographie n'ecrase cet index.
    //
    // COMMENT L'ABSENCE S'ECRIT ICI : le magasin n'a pas d'API de suppression,
    // `sSet(k, null)` EST l'effacement (storage.js), et `sGet` rend alors le
    // defaut de l'appelant. La preuve regarde donc les deux : la valeur brute
    // du magasin (`null`, plus l'objet d'hier) et ce que l'app en lit.
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("plan:index", ["03.08-09.08", "99.99-99.99"]);
    await sSet("plan:week:99.99-99.99", { tag: "99.99-99.99", blocks: [{ demo: true }] });
    await globalDemoDeaktivieren(ADMIN, "master");
    await globalDemoAktivieren(ADMIN, "master");

    expect(await sGet("plan:index", []), "① l'index demo est bien re-photographie")
      .toEqual(["03.08-09.08"]);
    expect(MEM["demo:plan:week:99.99-99.99"],
      "② la semaine sans index n'a pas survecu — le magasin ne porte plus que l'effacement").toBeNull();
    expect(await sGet("plan:week:99.99-99.99", null),
      "③ et l'app ne lit plus rien a cette semaine").toBeNull();
  });

  it("REPARE — la SORTIE D'USINE emporte AUSSI le monde demo : rien de la recette ne survit sous demo: (Wortlaut 41)", async () => {
    // NAISSANCE DU FAIT. Wortlaut 41 : « tout est neuf, aucune entree… tout
    // ce que j'ai mis fictivement pour tester doit être geloscht ».
    // `werksReset` vidait 60 magasins, les blobs, le plan — tous dans le REEL.
    // Aucune de ses lignes ne touchait l'espace `demo:`. Et comme la
    // re-photographie sautait les cles nulles (test precedent), ce qui y
    // dormait n'etait pas non plus nettoye au prochain branchement.
    //
    // SCENARIO CONCRET : la recette se fait en demo globale (c'est le but de
    // la demo). Le master eteint la demo, lance la sortie d'usine, livre
    // l'app « comme sortie d'usine ». Les messages, chats et pieces jointes
    // de la recette sont toujours en base sous `demo:`, et reapparaissent
    // entiers a la premiere demo suivante.
    //
    // REPARE le 02.09.2026 (agents, Q44) : `werksReset` appelle
    // `demoRaumLeeren()` et compte ce qu'il a vide dans sa trace (`demo: n`).
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-recette", text: "Testnachricht" }]);
    await sSet("state:fileindex", ["f-recette"]);
    await sSet("file:f-recette", { name: "Test.pdf", data: "BBB" });
    await globalDemoDeaktivieren(ADMIN, "master");

    await werksReset(ADMIN, "master");
    expect(MEM["state:msgs"], "① le reel est bien vide").toEqual([]);
    expect(MEM["demo:file:f-recette"],
      "② la piece jointe de recette ne survit plus dans le monde demo").toBeNull();
    expect(MEM["demo:state:msgs"], "③ ni les messages de la recette").toBeNull();
    expect(await sGet("demo:file:f-recette", null),
      "④ et plus rien ne se lit a cette clef").toBeNull();
  });
});

// ============================================================
//  A1 / A15 — LA FIDELITE DE LA PHOTOGRAPHIE
// ============================================================
describe("R25 · ce que la photographie oublie", () => {
  it("REPARE — les photos de profil des DISPO partent aussi en demo, et dans la sauvegarde", async () => {
    // NAISSANCE DU FAIT. Deux familles d'avatars vivent sous `foto:` :
    // celle des Mitarbeiter (`foto:<ma.id>`) et celle des comptes Dispo
    // (`foto:` + `dpAvatarId(email)`, App.jsx KontoView, qui rend un
    // identifiant « d:… »). La photographie de la demo ne parcourait que
    // `sd.mitarbeiter` : les avatars « d:… » n'etaient jamais copies. Meme
    // trou dans `sammleBackup`.
    //
    // SCENARIO CONCRET : le master allume la demo pour montrer l'app a un
    // client. Les vignettes de toute la Disposition sont vides — alors que
    // le n°68 exige que la demo tourne « comme en conditions NORMALES ».
    //
    // REPARE le 03.09.2026 (agents) : les deux chemins parcourent desormais
    // `state:dispoprofiles` — l'INDEX de ces comptes. C'est le seul qui
    // existe (aucune API de listage de cles) et il est complet : l'ecran
    // Disposition y inscrit chaque acces des l'entree (roles.js
    // `dispoEintragFaellig` : « l'ABSENCE de fiche s'ecrit dans tous les
    // cas »), et la photo ne se televerse que depuis KontoView — donc apres
    // cette inscription. Le test monte donc le monde par ce chemin-la.
    const EM = "anna@josan.de";
    await echteWeltAufbauen();
    await sSet("state:dispoprofiles", { [EM]: { email: EM, drole: "einsatzleiter", name: "Anna" } });
    await sSet("foto:" + dpAvatarId(EM), "avatar-dispo-echt");
    const bkEcht = await sammleBackup();
    await globalDemoAktivieren(ADMIN, "master");

    expect(await sGet("foto:ma-anna", null), "① l'avatar du Mitarbeiter est la").toBe("avatar-echt");
    expect(await sGet("foto:" + dpAvatarId(EM), null),
      "② l'avatar du compte Dispo aussi").toBe("avatar-dispo-echt");
    expect(MEM["demo:foto:d:anna@josan.de"],
      "③ et il a bien atterri dans le monde parallele, pas lu a travers le mur")
      .toBe("avatar-dispo-echt");
    expect(bkEcht.keys["foto:" + dpAvatarId(EM)],
      "④ la sauvegarde l'emporte aussi — sinon une restauration rendrait la Dispo sans vignettes")
      .toBe("avatar-dispo-echt");
  });

  it("REPARE — une sauvegarde prise PENDANT la demo DIT d'ou elle vient, et la porte du reel la refuse", async () => {
    // NAISSANCE DU FAIT. `backup:` fait partie des prefixes bascules
    // (storage.js) : pendant la demo, une sauvegarde se LIT dans le monde
    // parallele et s'ECRIT dans le monde parallele — l'isolement etait bon.
    // Ce qui manquait, c'etait le NOM du monde d'origine : `sammleBackup`
    // rendait `{ app, typ, version, erstelltAm, wochen, schluessel, keys }`,
    // aucun champ ne disait d'ou venait la photo, et `backupPruefen` ne
    // regardait que `app` et `typ`.
    //
    // SCENARIO CONCRET : le master telecharge une sauvegarde pendant une
    // demo (le bouton du cockpit Diagnose ne se desactive pas). Trois
    // semaines plus tard, incident en production, il restaure « la
    // sauvegarde du 2 septembre » : `backupWiederherstellen` l'acceptait, et
    // ecrivait les donnees de test par-dessus l'exploitation.
    //
    // REPARE le 02.09.2026 (agents, Q43 / K-1525) : la photo porte `welt`, et
    // `backupPruefen` refuse une photo `welt:"demo"` quand le monde courant
    // n'est pas la demo. CE QUE CE BANC PEUT MESURER, ET CE QU'IL NE PEUT
    // PAS : il tourne tout entier en `setDemo(true)` (le monde memoire, aucun
    // reseau), donc `aktuelleWelt()` y vaut « demo » de toute facon — la
    // VALEUR du champ ne discrimine rien ici. Ce qui discrimine, c'est la
    // GARDE : on la joue drapeaux baisses (elle ne touche pas au magasin), sur
    // la vraie photo puis sur la meme photo dite « reelle ».
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "demo-only", text: "nur in der Demo" }]);

    const bk = await sammleBackup();
    expect(bk.keys["state:msgs"], "① la sauvegarde porte bien le contenu de la DEMO")
      .toEqual([{ id: "demo-only", text: "nur in der Demo" }]);
    expect(bk.welt, "② et le fichier DIT qu'il vient du monde demo").toBe("demo");

    setGlobalDemo(false); setDemo(false);      // la production, trois semaines plus tard
    try {
      expect(backupPruefen(bk), "③ la porte du reel refuse la photo de la demo")
        .toMatch(/DEMO/);
      expect(backupPruefen({ ...bk, welt: "real" }),
        "④ et c'est bien ce champ qu'elle lit — une photo du reel passe").toBeNull();
    } finally { setDemo(true); }
  });
});

// ============================================================
//  A7 — LA PANNE : DEBRANCHER QUAND L'ECRITURE NE PASSE PAS (CHAINE)
// ============================================================
describe("R25 · debrancher est un acte en deux temps (test de CHAINE — le texte de la source)", () => {
  it("REPARE — globalDemoDeaktivieren ecrit le drapeau DURABLE avant de baisser le drapeau local", () => {
    // POURQUOI UN TEST DE CHAINE ICI, et non un test de logique : la panne a
    // prouver est l'ECHEC de `sSet` sur le drapeau. `global.js` importe
    // `sSet` directement depuis `storage.js` ; le faire echouer demanderait
    // de remplacer le module de stockage pour tout le fichier, ce qui
    // fabriquerait un monde qui n'existe pas. Le fait se lit donc dans
    // l'ordre des lignes, et c'est cet ORDRE qui est epingle.
    //
    // CE QUI ETAIT MESURE : le corps de `globalDemoDeaktivieren` faisait
    // `setGlobalDemo(false)` PUIS `await sSet(GLOBAL_DEMO_KEY, …)`, sans
    // `try`/`catch`. Si l'ecriture jette — hors ligne, session morte (n°339),
    // collision n°428 — la page repassait dans le monde REEL alors que le
    // drapeau serveur disait encore « demo » : ce navigateur ecrivait en
    // production ce que tous les autres ecrivaient dans la copie.
    // L'activation, elle, echouait deja dans le bon sens (le drapeau local ne
    // se leve qu'apres l'ecriture) : l'asymetrie etait le defaut.
    //
    // REPARE le 03.09.2026 (agents) : les deux lignes sont echangees. C'etait
    // sans danger — `app:demoglobal` ne fait partie d'aucun prefixe bascule
    // (storage.js `inDemoWelt`), et le banc le mesure plus bas (« le drapeau
    // ne prend pas le prefixe ») : l'ecriture vise le REEL dans les deux sens.
    //
    // LES COMMENTAIRES NE COMPTENT PAS. Ce test lit du TEXTE : la reparation
    // raconte l'ancien ordre juste au-dessus du nouveau, et un `indexOf` nu
    // trouverait l'ancien nom dans le recit. On lit donc le CODE seul.
    const ohneKommentare = (s) => s
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/(^|\n)\s*\/\/[^\n]*/g, "$1");
    const src = readFileSync(GLOBAL_JS, "utf8");
    const i = src.indexOf("export async function globalDemoDeaktivieren");
    expect(i, "la fonction doit exister").toBeGreaterThan(-1);
    const corps = ohneKommentare(src.slice(i, src.indexOf("\n}", i)));
    // 03.09.2026 (batterie R25) — LA FONCTION A DEUX CHEMINS DEPUIS QUE
    // L'EXTINCTION EST IDEMPOTENTE (A6). Le chemin court — le drapeau durable
    // dit deja « eteint » — baisse le drapeau LOCAL et rend la main sans rien
    // ecrire : il n'y a la aucune ecriture qui puisse echouer, et ce
    // `setGlobalDemo(false)`-la est justement le filet qui ramene au monde reel
    // une page restee du mauvais cote. Ce qui est epingle reste ce qu'il etait :
    // dans le chemin qui ECRIT, l'ecriture durable passe avant le drapeau local.
    const posDurable = corps.indexOf("sSet(GLOBAL_DEMO_KEY");
    expect(posDurable, "② l'ecriture durable est bien la").toBeGreaterThan(-1);
    const posLocal = corps.indexOf("setGlobalDemo(false)", posDurable);
    expect(posLocal, "① le drapeau local est bien baisse apres elle").toBeGreaterThan(-1);
    // ④ LE CHEMIN COURT, epingle lui aussi : il ne doit JAMAIS rendre la main
    // sans avoir baisse le drapeau local (ce serait le defaut A7 rouvert).
    const kurz = corps.slice(0, posDurable);
    expect(kurz.includes("schonAus") && kurz.includes("setGlobalDemo(false)"),
      "④ le retour anticipe ramene la page au monde reel avant de rendre la main").toBe(true);
    expect(posDurable, "③ et elle passe AVANT : tant qu'elle n'a pas abouti, la page "
      + "reste du meme cote du mur que ce que le serveur raconte aux autres")
      .toBeLessThan(posLocal);
  });

  it("REPARE — l'activation ne laisse jamais la page en REEL si la photographie echoue (CHAINE)", () => {
    // L'AUTRE MOITIE DE LA MEME LOI. Pour tenir sa promesse (« photographier
    // AVANT de lever le drapeau »), `globalDemoAktivieren` BAISSE desormais le
    // drapeau local a l'entree — sinon un second clic photographiait la copie
    // elle-meme (premier test de ce banc). Baisser un drapeau, c'est prendre
    // le risque de l'autre sens : si la photographie jette, la page se
    // croirait REELLE pendant que le serveur dit « demo ». Le rattrapage est
    // donc exige nommement — meme raison que le test precedent, meme lecture
    // du code seul (les commentaires ne comptent pas).
    const ohneKommentare = (s) => s
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/(^|\n)\s*\/\/[^\n]*/g, "$1");
    const src = readFileSync(GLOBAL_JS, "utf8");
    const i = src.indexOf("export async function globalDemoAktivieren");
    expect(i, "la fonction doit exister").toBeGreaterThan(-1);
    const corps = ohneKommentare(src.slice(i, src.indexOf("\n}", i)));
    expect(/setGlobalDemo\(false\)/.test(corps),
      "① le drapeau local est baisse avant la photographie").toBe(true);
    expect(/catch\s*\([^)]*\)\s*\{[\s\S]*setGlobalDemo\(\s*\w+\s*\)[\s\S]*throw/.test(corps),
      "② et un echec le remet a sa valeur d'avant, puis remonte le refus").toBe(true);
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
    // M13, 04.12 (016386a208, diag:fehler_zaehler) : lib/fehlerZaehler.js porte KV_PRAEFIXE, le MIROIR des PRÉFIXES de clés
    // que le serveur admet (client_fehler_ziel_pruefen, 20261130040000) — une liste de mots, pas des magasins. Ce bloc,
    // et lui seul, est ôté avant la lecture ; un vrai magasin qu'il nomme est encore vu ailleurs dans le code.
    const PRAEFIX_BLOCK = /export const KV_PRAEFIXE = Object\.freeze\(\[[\s\S]*?\]\);/;
    let praefixBlockGesehen = false;
    for (const f of dateien) {
      let text = readFileSync(f, "utf8");
      if (/[\\/]lib[\\/]fehlerZaehler\.js$/.test(f)) { praefixBlockGesehen = PRAEFIX_BLOCK.test(text); text = text.replace(PRAEFIX_BLOCK, ""); }
      for (const m of text.matchAll(/"(state:[a-zA-Z0-9_]+)"/g))
        benutzt.add(m[1]);
    }
    expect(praefixBlockGesehen, "le bloc des préfixes ôté est bien celui de lib/fehlerZaehler.js").toBe(true);
    const b = readFileSync(BACKUP_JS, "utf8");
    const gesichert = new Set([...b.matchAll(/"(state:[a-zA-Z0-9_]+)"/g)].map((m) => m[1]));
    expect(benutzt.size, "des magasins state: ont bien ete trouves").toBeGreaterThan(40);
    // 08.10.2026, chaine 14, clause 480 : deux litteraux sont des PREFIXES
    // de famille (les tranches de jour du journal archive), pas des magasins.
    // La photographie les copie par `archivScheiben` ; on ne les excuse qu a
    // condition que cette passe existe dans global.js, et seulement eux.
    // 12.10.2026 · n°484 : un TROISIEME prefixe de famille, et par la meme
    // raison. La fenetre vive s ecrit desormais elle aussi par tranches de
    // jour (`state:eventlog_tag_<jour>`, lib/verlauf.js) : `state:eventlog` ne
    // porte plus que le jour en cours. La photographie les copie par
    // `liveScheiben` ; comme pour l archive, on ne les excuse qu a condition
    // que cette passe existe dans global.js.
    const FAMILIEN = ["state:eventlog_archiv_", "state:eventlog_archiv_tag_",
      "state:eventlog_tag_"];
    const g = readFileSync(GLOBAL_JS, "utf8");
    expect(g, "la photographie de la demo copie les tranches du journal archive")
      .toMatch(/await archivScheiben\(\);[\s\S]{0,300}for \(const z of zeilen\) \{ await sSet\("demo:" \+ z\.key/);
    expect(g, "la photographie de la demo copie les tranches de la fenetre vive")
      .toMatch(/await liveScheiben\(\);[\s\S]{0,300}for \(const z of zeilen\) \{ await sSet\("demo:" \+ z\.key/);
    for (const k of FAMILIEN) benutzt.delete(k);
    expect([...benutzt].filter((k) => !gesichert.has(k)),
      "magasin jamais photographie → module vide en demo globale").toEqual([]);
  });
});
