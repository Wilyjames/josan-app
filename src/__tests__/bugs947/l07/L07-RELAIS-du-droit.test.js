// ============================================================
//  BUGS-947 · L07 — UNE SERRURE QUE PERSONNE NE NOURRIT NE FERME RIEN.
//
//  CE QUI L A FAIT NAITRE. La coordination a relaye un piege mesure par le
//  lot L10 : « quand il a ajoute un argument de controle a une porte, 28
//  bancs sont tombes — pas a cause des bancs, mais d un objet de facade qui
//  laissait tomber le quatrieme argument en silence ». J ai donc verifie mes
//  propres portes, une par une, du site d appel jusqu au depot. TROIS
//  demandaient le droit et ne le recevaient JAMAIS :
//
//    · `panneStatusSetzen` (S138-2) — elle lit `patch?.rolle`, et l ecran du
//      Fuhrpark injecte le droit en UN seul endroit, dans une liste de dix
//      portes ou elle ne figurait pas. `fuhrparkRechtFehler(null, …)` rend
//      `null` : la porte laissait tout passer.
//    · `rueckzahlungAnfordern` et `rueckzahlungErledigen` (S152-5) — servies
//      par `aktion`, qui ne passe NI role NI surcharge, alors que
//      `entscheidung` existe exactement pour cela, vingt lignes plus haut.
//
//  Les clauses d origine n avaient pas menti : le DEPOT refuse bien ce qu il
//  recoit, et elles le prouvaient en l appelant en direct. Ce qu elles ne
//  mesuraient pas, c est le chemin — et un chemin coupe rend la serrure
//  decorative en production. Les paquets d avant restent justes ; il
//  manquait le relais.
//
//  CE QUE CES CLAUSES MESURENT, ET POURQUOI ELLES SONT GENERALES. Elles ne
//  visent pas mes trois portes : elles balayent TOUTES les portes de mes
//  modules qui demandent le droit, et exigent que chacune le recoive. La
//  prochaine porte a qui l on ajoutera un controle tombera donc ici, et pas
//  en production.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const KS_DEPOT = lies("src/modules/kraftstoff/repository.js");
const KS_HOOKS = lies("src/modules/kraftstoff/hooks.js");
const FP_DEPOT = lies("src/modules/fuhrpark/repository.js");
const FP_ECRAN = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");

/** Le nom de la methode `async x(...)` qui CONTIENT l offset donne. */
function porteDe(src, offset) {
  const avant = src.slice(0, offset);
  const m = [...avant.matchAll(/\n {2}async (\w+)\s*\(/g)].pop();
  return m ? m[1] : null;
}

/** Les portes d un depot qui appellent l un de ces controles de droit. */
function portesQuiDemandent(src, controles) {
  const noms = new Set();
  for (const c of controles)
    for (const m of src.matchAll(new RegExp("\\b" + c + "\\(", "g"))) {
      // la definition du controle lui-meme n est pas une porte
      if (/function\s*$/.test(src.slice(Math.max(0, m.index - 40), m.index))) continue;
      const n = porteDe(src, m.index);
      if (n) noms.add(n);
    }
  return [...noms].sort();
}

describe("kraftstoff — toute porte qui demande le droit le RECOIT du relais", () => {
  // `aktion` ne passe que `bearbeiter` ; `revision` et `entscheidung`
  // passent `bearbeiter, rolle, schreibRechte`. C est ecrit dans hooks.js, et
  // c est la seule difference entre les trois.
  it("le socle : les trois relais sont bien ce que je crois", () => {
    // corr-g3 P063-F1 (11.11.2026) : RÉÉCRIT AUSSI STRICT. Les trois relais relisent désormais aussi après un REFUS de la
    // porte (deux onglets : « bereits bearbeitet » laissait la carte périmée). La forme épinglée est la nouvelle, mot pour mot ;
    // ce que ce banc garde (qui porte `bearbeiter`, `rolle`, `schreibRechte`, et `...args` en dernier) n'a pas bougé.
    expect(KS_HOOKS).toMatch(/const aktion = \(fn\) => async \(args\) => \{\s*\n\s*let r; try \{ r = await fn\(\{ bearbeiter, \.\.\.args \}\); \} catch \(e\) \{ refresh\(\); throw e; \}/);
    expect(KS_HOOKS).toMatch(/const revision = \(fn\) => async \(args\) => \{\s*\n\s*let r; try \{ r = await fn\(\{ bearbeiter, rolle, schreibRechte, \.\.\.args \}\); \} catch \(e\) \{ refresh\(\); throw e; \}/);
    expect(KS_HOOKS).toMatch(/const entscheidung = \(fn\) => async \(args\) => \{\s*\n\s*let r; try \{ r = await fn\(\{ bearbeiter, rolle, schreibRechte, \.\.\.args \}\); \} catch \(e\) \{ refresh\(\); throw e; \}/);
    // `...args` est pose en DERNIER : un composant qui passe deja son propre
    // `rolle` (BelegPruefung, depuis S147-1) garde la main.
    for (const relais of ["revision", "entscheidung"])
      expect(KS_HOOKS, `${relais} doit laisser le site d appel surcharger`)
        .toMatch(new RegExp("const " + relais + " = [\\s\\S]{0,120}?schreibRechte, \\.\\.\\.args \\}"));
  });

  it("aucune porte gardee n est servie par `aktion`", () => {
    const gardees = portesQuiDemandent(KS_DEPOT, ["entscheidungsRechtFehler", "revisionRechtFehler"]);
    expect(gardees.length, "des portes gardees existent").toBeGreaterThan(8);
    const nus = [];
    for (const porte of gardees) {
      // Le relais de cette porte dans hooks.js, s il y en a un.
      const m = new RegExp("\\n      " + porte + ": (\\w+)\\(").exec(KS_HOOKS);
      if (!m) continue;                       // porte non exposee a un ecran
      if (m[1] === "aktion") {
        // `vorschussFehlend` est le seul cas legitime : son relais
        // DESTRUCTURE `rolle` des arguments pour le passer en 3e position a
        // l ancienne signature du depot. Le droit arrive donc bien.
        if (porte === "vorschussFehlend"
          && /vorschussFehlend: aktion\(\(\{ akteur, rolle, \.\.\.a \}\)/.test(KS_HOOKS)) continue;
        nus.push(porte);
      }
    }
    expect(nus, `ces portes demandent le droit et ne le recoivent pas : ${nus.join(", ")}`).toEqual([]);
  });

  it("les trois portes d argent du releve passent par `entscheidung`", () => {
    for (const porte of ["belegPruefen", "rueckzahlungAnfordern", "rueckzahlungErledigen"])
      expect(KS_HOOKS, `${porte} — une decision d argent porte le droit`)
        .toMatch(new RegExp("\\n      " + porte + ": entscheidung\\("));
    // Et le depot, lui, refuse bien ce qu il recoit (prouve en direct par
    // S151-S153-kraftstoff.test.js) : ici on mesure le CHEMIN.
    for (const porte of ["rueckzahlungAnfordern", "rueckzahlungErledigen"])
      expect(KS_DEPOT, `${porte} garde son controle`)
        .toMatch(new RegExp("async " + porte + "\\([\\s\\S]{0,1600}?entscheidungsRechtFehler\\(rolle, schreibRechte\\)"));
  });
});

describe("fuhrpark — l ecran injecte le droit dans CHAQUE porte gardee", () => {
  it("le socle : l injection existe et se fait en un seul endroit", () => {
    expect(FP_ECRAN).toMatch(/const recht = \{ rolle: drole, schreibRechte \};/);
    expect(FP_ECRAN, "la surcharge vient des Stammdaten, pas d une liste d ecran")
      .toMatch(/const schreibRechte = \(data && data\.stammdaten && data\.stammdaten\.schreibrechte\) \|\| null;/);
  });

  it("aucune porte gardee ne part nue depuis l ecran", () => {
    const gardees = portesQuiDemandent(FP_DEPOT, ["fuhrparkRechtFehler"]);
    expect(gardees.length, "des portes gardees existent").toBeGreaterThan(10);
    // Le bloc d injection : de `const recht =` jusqu a la fin de l objet.
    const i = FP_ECRAN.indexOf("const recht = { rolle: drole, schreibRechte };");
    const bloc = FP_ECRAN.slice(i, FP_ECRAN.indexOf("\n  }, [fpRoh, drole, schreibRechte]);", i));
    expect(bloc.length).toBeGreaterThan(200);
    // Les deux gestes du MITARBEITER restent nus, et c est ecrit sur place :
    // il n a aucun droit d ecriture dans ce module.
    const duMitarbeiter = new Set(["fahrzeugAnfrageStellen", "panneMelden"]);
    const nus = [];
    for (const porte of gardees) {
      if (duMitarbeiter.has(porte)) continue;
      // La porte doit etre appelee dans l ecran ; si elle ne l est pas, c est
      // qu aucun geste d ecran ne la touche, et il n y a rien a injecter.
      if (!new RegExp("fp\\." + porte + "\\(").test(FP_ECRAN)) continue;
      if (!new RegExp("\\n      " + porte + ": \\(a\\) => fpRoh\\." + porte + "\\(").test(bloc)
        && !new RegExp("\\n      " + porte + ": \\(\\w+\\) => fpRoh\\." + porte + "\\(").test(bloc))
        nus.push(porte);
    }
    expect(nus, `ces portes sont appelees par l ecran sans le droit : ${nus.join(", ")}`).toEqual([]);
  });

  it("`panneStatusSetzen` en particulier — elle etait la onzieme, et elle manquait", () => {
    expect(FP_ECRAN).toMatch(/panneStatusSetzen: \(a\) => fpRoh\.panneStatusSetzen\(\{ \.\.\.a, \.\.\.recht \}\),/);
    expect(FP_DEPOT, "et le depot lit bien ce qu on lui envoie")
      .toMatch(/async panneStatusSetzen\(id, patch\) \{[\s\S]{0,1600}?fuhrparkRechtFehler\(patch && patch\.rolle, patch && patch\.schreibRechte\)/);
    // Le relais du hook decoupe l id et laisse le reste au patch : le droit
    // voyage donc dans `patch`, la ou le depot le lit.
    expect(lies("src/modules/fuhrpark/hooks.js"))
      .toMatch(/panneStatusSetzen: aktion\(\(\{ id, \.\.\.p \}\) => fuhrparkRepository\.panneStatusSetzen\(id, p\)\)/);
  });
});
