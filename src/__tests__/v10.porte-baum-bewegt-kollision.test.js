// ============================================================
//  V10 · LA MOITIE MANQUANTE DE LA REGLE DE COLLISION (02.09)
//
//  Le 28.08 a paye DEUX rouges fantomes le meme soir, et la Porte les
//  nomme tous deux en tete de `porte.mjs` :
//    (1) « vitest rouge sur un test qu'un worker ECRIVAIT (vert deux
//        minutes plus tard, sans qu'une ligne bouge) » ;
//    (2) « eslint rouge en ENOENT sur un script JETABLE cree puis
//        supprime pendant le lint ».
//  Mais la signature ecrite, `KOLLISION`, est un motif de TEXTE : elle
//  n'attrape que des accidents de LECTURE (ENOENT, EBUSY, verrou
//  Windows). Le cas (1) n'en produit aucun — il rend une assertion
//  ratee, un texte parfaitement ordinaire. La garde promettait donc
//  deux cas et n'en tenait qu'un.
//
//  MESURE DU 02.09 QUI L'A PAYE (fait K-0105, « la Porte est ROUGE au
//  rejeu de cadence », mis de cote cinq fois) : Porte de 13:30:33Z, P2
//  vitest ROUGE, aucune reprise au rapport, sur l'assertion du banc
//  n429 qui veut lire « ausstehendeSchreibungen().length » dans
//  OfflineLeiste.jsx. Or cette chaine est presente et dans HEAD et
//  dans l'arbre de travail : l'assertion n'etait pas falsifiable par
//  le code, seulement par la LECTURE du fichier pendant qu'un worker
//  vivant le reecrivait (mtime 13:37:56Z, en pleine marche P2). Rejoue
//  seul a 13:41:34Z, sans qu'une ligne bouge : 11/11 VERT. Un
//  deploiement sain est reste bloque.
//
//  LA SIGNATURE MANQUANTE N'EST PAS DANS LE TEXTE, ELLE EST DANS LE
//  SOL. La question juste n'est pas « l'erreur ressemble-t-elle a une
//  collision ? » — un texte ne le dira jamais — mais « l'arbre a-t-il
//  bouge PENDANT que je mesurais ? ». C'est un fait, pas une
//  ressemblance : on l'empreinte avant la marche, on le relit apres.
//
//  ET LA DOCTRINE NE BOUGE PAS D'UN POUCE : un vrai defaut echoue DEUX
//  fois. La reprise reste UNE, elle s'ecrit au rapport, et le motif de
//  TEXTE reste aussi etroit qu'au 28.08 (le banc de v10.moteur le
//  garde : une assertion ratee n'est jamais, a elle seule, une
//  collision). Ce banc ajoute une garde ORTHOGONALE, il n'en desserre
//  aucune.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, appendFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { abdruck, gewandert } = await import("../../scripts/v10/porte/baumbewegung.mjs");

// ------------------------------------------------------------
//  UNIT — un depot JETABLE, a nous seuls. Surtout pas le depot reel :
//  six workers y ecrivent, et une mesure qui bouge sous le banc est
//  exactement le defaut que ce banc juge.
// ------------------------------------------------------------
describe("baumbewegung UNIT — l'empreinte mesure un fait, pas une ressemblance", () => {
  let repo;
  const git = (...args) => spawnSync("git", args, { cwd: repo, encoding: "utf8", shell: false });

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), "josan-baum-"));
    git("init", "--initial-branch=main");
    git("config", "user.email", "banc@josan.test");
    git("config", "user.name", "Banc");
    mkdirSync(join(repo, "src"), { recursive: true });
    mkdirSync(join(repo, "docs", "AUTOPILOT", "V10"), { recursive: true });
    writeFileSync(join(repo, "src", "deja.js"), "export const a = 1;\n");
    writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "OEIL-LETZTER-LAUF.json"), "{}\n");
    git("add", "-A");
    git("commit", "-m", "socle du banc");
  });
  afterAll(() => { try { rmSync(repo, { recursive: true, force: true }); } catch { /* Windows garde parfois la main */ } });

  it("un arbre qui ne bouge pas ne declenche RIEN — sinon toute marche rouge se rejouerait", () => {
    const vorher = abdruck(repo);
    expect(gewandert(repo, vorher)).toEqual([]);
  });

  it("un fichier de code ECRIT pendant la mesure est nomme — le cas (1) du 28.08", () => {
    const vorher = abdruck(repo);
    writeFileSync(join(repo, "src", "neu.jsx"), "export default function X() { return null; }\n");
    expect(gewandert(repo, vorher)).toContain("src/neu.jsx");
  });

  it("un fichier DEJA modifie, modifie une SECONDE fois, bouge encore", () => {
    // Le piege : la ligne de `git status` est identique avant et apres
    // (« M src/deja.js » les deux fois). Comparer les listes de noms ne
    // verrait rien. C'est le cas du 02.09 : OfflineLeiste.jsx etait deja
    // sale quand P2 a commence, et le worker l'a REECRIT en cours de route.
    writeFileSync(join(repo, "src", "deja.js"), "export const a = 2;\n");
    const vorher = abdruck(repo);
    appendFileSync(join(repo, "src", "deja.js"), "export const b = 3;\n");
    expect(gewandert(repo, vorher)).toContain("src/deja.js");
  });

  it("un fichier SUPPRIME pendant la mesure bouge aussi — le cas (2) du 28.08", () => {
    writeFileSync(join(repo, "src", "fluechtig.mjs"), "// une sonde d'un instant\n");
    const vorher = abdruck(repo);
    rmSync(join(repo, "src", "fluechtig.mjs"));
    expect(gewandert(repo, vorher)).toContain("src/fluechtig.mjs");
  });

  it("ce que la marche ECRIT elle-meme ne compte pas — sinon P4 et P5 se rejoueraient toujours", () => {
    // L'Oeil et SCHIRM deposent leur rapport pendant leur propre marche,
    // et les captures tombent a la racine. Une garde qui compte les
    // sorties de la marche comme un mouvement de l'arbre se declencherait
    // a chaque rouge de P4/P5 : elle ne mesurerait plus rien.
    const vorher = abdruck(repo);
    writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "OEIL-LETZTER-LAUF.json"), '{"verdict":"ROUGE"}\n');
    writeFileSync(join(repo, "v10-capture-du-banc.jpeg"), "pas vraiment une image");
    expect(gewandert(repo, vorher)).toEqual([]);
  });

  it("le NAVIGATEUR de la marche ne compte pas — son couloir vit sous scripts/", () => {
    // 02.09, la moitie oubliee de la meme regle. Le commentaire d'en-tete
    // ecarte deja `docs/` parce que les marches y ECRIVENT leur rapport.
    // Mais P4 (l'Œil) et P5 (SCHIRM) ecrivent AILLEURS aussi : leur
    // Chrome pose un profil de COULOIR. Mesure du jour : UNE page de
    // josan-cockpit.de chargee dans un couloir neuf fait bouger 176
    // fichiers. La garde se serait declenchee sur tout rouge de P4/P5 —
    // exactement le « elle ne mesurerait plus rien » que l'en-tete
    // interdit pour docs/.
    //
    // TROISIEME MAIN : le pool pose ce couloir HORS de l'arbre
    // (~/JosanV10/couloirs/, profil-couloir.mjs l.34) — les 209 fichiers
    // trouves sous scripts/ venaient de la sonde, qui avait donne a
    // Chrome un chemin RELATIF. Ce banc garde donc un cas qui n'arrive
    // que par accident, et c'est exprement : le jour ou une sonde y
    // retombe, la garde ne doit pas se retourner contre P4/P5.
    const cookies = join(repo, "scripts", "v10", "couloirs", "profil-R01", "Default");
    mkdirSync(cookies, { recursive: true });
    writeFileSync(join(cookies, "Cookies"), "avant");
    const vorher = abdruck(repo);
    writeFileSync(join(cookies, "Cookies"), "apres, le navigateur a vecu");
    writeFileSync(join(cookies, "Cache-nouveau"), "ne");
    expect(gewandert(repo, vorher)).toEqual([]);
  });

  it("un JETABLE ne compte pas non plus — la Porte ne le linte deja plus", () => {
    // eslint.config.js ecarte `scripts/v10/tmp` ET `**/_tmp-*` ou qu'ils
    // vivent (n400). Un fichier qu'aucune marche ne LIT ne peut pas
    // rougir une marche : le compter n'apporterait que du faux, et six
    // workers en ecrivent sans arret pendant une Porte.
    mkdirSync(join(repo, "scripts", "v10", "oeil"), { recursive: true });
    const vorher = abdruck(repo);
    writeFileSync(join(repo, "scripts", "v10", "oeil", "_tmp-check-protokoll.mjs"), "// un instant\n");
    expect(gewandert(repo, vorher)).toEqual([]);
  });

  it("mais du VRAI code sous scripts/ compte toujours — on n'a rien desserre", () => {
    // Le risque de la correction ci-dessus est d'ecarter trop large.
    // `scripts/` reste dans le perimetre : seuls le navigateur et les
    // jetables en sortent, nommement.
    mkdirSync(join(repo, "scripts", "v10", "porte"), { recursive: true });
    const vorher = abdruck(repo);
    writeFileSync(join(repo, "scripts", "v10", "porte", "regel.mjs"), "export const a = 1;\n");
    expect(gewandert(repo, vorher)).toContain("scripts/v10/porte/regel.mjs");
  });

  it("git muet ne fait pas taire la garde : l'ignorance se DIT, elle ne se devine pas", () => {
    // Un depot inexistant : `git status` echoue. On ne peut alors rien
    // affirmer. Le repli est celui de la Porte (« une optimisation qui
    // echoue doit couter du temps, jamais de la couverture ») : on
    // declare l'ignorance, l'appelant rejouera et l'ECRIRA.
    expect(gewandert(join(repo, "nexiste-pas"), new Map())).toBeNull();
  });

  // ------------------------------------------------------------
  //  02.09, QUATRIEME MAIN — LE TRAVAIL QUI ENTRE ET SORT ENTRE LES DEUX
  //  EMPREINTES. Mesure du soir meme, sur la Porte de cadence : elle a
  //  rougi sur P2 pendant qu'un fichier neuf etait ecrit PUIS COMMITE
  //  avant la fin de la marche. Au debut, il n'existait pas ; a la fin, il
  //  etait commite, donc absent de `git status` — deux empreintes
  //  identiques, et la garde aveugle. Le rouge a ete impute a
  //  l'application ; le banc rejoue seul passait.
  //
  //  Une garde qui compare deux INSTANTS ne voit pas ce qui traverse
  //  l'INTERVALLE. La TETE, elle, ne revient pas en arriere.
  // ------------------------------------------------------------
  it("un commit PENDANT la mesure est un mouvement, meme si git status revient au meme", () => {
    const vorher = abdruck(repo);
    writeFileSync(join(repo, "src", "neuf.js"), "export const a = 1;");
    spawnSync("git", ["add", "-A"], { cwd: repo, encoding: "utf8" });
    spawnSync("git", ["commit", "-m", "travail entre deux empreintes", "--no-gpg-sign"], { cwd: repo, encoding: "utf8" });
    const bouge = gewandert(repo, vorher);
    // git status est revenu au meme etat : sans la TETE, la liste serait vide
    expect(bouge).toContain("HEAD");
  });

  it("l'empreinte porte la TETE, et sa valeur est la vraie", () => {
    const e = abdruck(repo);
    const tete = spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8" });
    expect(e.get("HEAD")).toBe((tete.stdout || "").trim());
  });
});

// ------------------------------------------------------------
//  KETTE — la garde est BRANCHEE dans la Porte. Une regle juste que
//  rien n'appelle quand le fait arrive est le defaut du 09.08.
// ------------------------------------------------------------
describe("baumbewegung KETTE — la Porte s'en sert, et la doctrine tient", () => {
  const P = readFileSync(join(RACINE, "scripts/v10/porte/porte.mjs"), "utf8");

  it("la Porte empreinte l'arbre AVANT la marche et le relit APRES un echec", () => {
    expect(P, "l'empreinte est prise avant de lancer la commande").toMatch(/abdruck\(repo\)[\s\S]{0,600}spawnSync/);
    expect(P, "et relue quand la marche a echoue").toMatch(/gewandert\(repo/);
  });

  it("un arbre qui a bouge est un motif de reprise, au meme titre que le texte", () => {
    // 03.09 — le rejeu de n436/n437 a ajoute DEUX faits a cette condition
    // (le sol de P4 emprunte, le banc rouge qui lance un processus) et la
    // distance a d'abord grandi au-dela des 400 que ce banc et le ㊻ de
    // v10.moteur lisent. On n'a PAS elargi la borne : le calcul du motif
    // est sorti dans `signatur`, et le declencheur reste voisin de son
    // geste. Une reprise dont la cause s'eloigne du second lancer est une
    // reprise qu'on ne relit plus.
    expect(P).toMatch(/KOLLISION\.test[\s\S]{0,400}spawnSync/);
    expect(P, "le mouvement du sol declenche aussi").toMatch(/KOLLISION\.test\([^)]*\)\s*\|\|\s*bewegt/);
  });

  it("03.09 — les deux faits du rejeu (n436, n437) entrent dans la MEME condition", () => {
    // Ils ne sont pas des motifs de texte : le sol emprunte est un port qui
    // REPONDAIT, le banc a processus est une source qu'on a LUE. Les trois
    // faits partagent l'unique reprise de `etape` — la doctrine ne bouge pas.
    const corps = P.slice(P.indexOf("function etape("), P.indexOf("console.log(`PORTE V10"));
    expect(corps, "n437 : le banc rouge lance un processus").toMatch(/prozess\.mit\.length/);
    expect(corps, "n436 : le sol de P4 etait emprunte").toMatch(/zusatzSignatur/);
  });

  it("la reprise NOMME les fichiers qui ont bouge — une garde muette redevient un soupcon", () => {
    expect(P).toMatch(/gewandert:/);
    expect(P, "et l'ignorance de git se dit aussi").toMatch(/attribution/);
  });

  it("la reprise reste UNE — un vrai defaut echoue deux fois", () => {
    // La garde ne doit pas devenir une boucle : deux `spawnSync` dans
    // `etape`, pas trois, et aucune repetition conditionnelle.
    const corps = P.slice(P.indexOf("function etape("), P.indexOf("console.log(`PORTE V10"));
    expect(corps.match(/spawnSync\(/g)).toHaveLength(2);
    expect(corps, "aucune boucle de reprise").not.toMatch(/while\s*\(|for\s*\(/);
  });

  it("le motif de TEXTE reste aussi etroit qu'au 28.08 — rien n'est desserre", () => {
    // Ce banc AJOUTE une garde, il n'en elargit aucune. Une assertion
    // ratee, a elle seule, n'est toujours pas une collision.
    const ligne = (P.match(/const KOLLISION = .*/) || [""])[0];
    expect(ligne).toContain("ENOENT");
    const K = new RegExp(ligne.slice(ligne.indexOf("/") + 1, ligne.lastIndexOf("/")), "i");
    expect(K.test("AssertionError: expected 5 to be 4")).toBe(false);
    expect(K.test("Error: ENOENT: no such file or directory, open 'x.mjs'")).toBe(true);
  });
});
