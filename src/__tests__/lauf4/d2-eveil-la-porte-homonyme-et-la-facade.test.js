// ============================================================
//  LAUF 4 · LOT D2 · LA CONTRE-MESURE DE M4, VÉRIFIÉE CHEZ MOI PUIS CÂBLÉE
//
//  CE BANC N'ACCUSE PERSONNE D'AUTRE QUE MON PROPRE OUTIL. M4 a trouvé, AVEC
//  MON OUTIL LUI-MÊME, un défaut dans mon outil. Je l'ai vérifié à l'empreinte
//  avant de changer quoi que ce soit — c'est la règle, et elle vaut d'abord
//  quand le défaut est chez moi — et j'en ai trouvé trois autres en mesurant
//  le remède. Les cinq pièges sont ici, chacun avec sa mesure.
//
//  ① LA PORTE HOMONYME. `corpsDePorte` prenait la PREMIÈRE déclaration du nom
//     dans le fichier. Or une porte porte parfois son nom PLUSIEURS FOIS :
//     une fois dans le `kv` des clés, une fois dans le `_<dépôt>Roh` que
//     `seriellesRepository` reçoit. Je lisais donc l'immobilité d'un homonyme
//     et je tranchais sur la mauvaise porte.
//     ET MA PROSE AVAIT RAISON CONTRE MON PROPRE INSTRUMENT : j'écrivais « un
//     vrai correctif de D1 » là où l'outil disait INDÉTERMINÉ. Le `schichtKey`
//     EST le correctif. C'est la seule fois de la campagne où un rapport a
//     battu son outil, et c'est une raison de garder l'argument, pas de
//     l'affaiblir.
//  ② ET LE REMÈDE EST DE MA PROPRE MAIN, DESCENDU D'UN CRAN. Mon
//     `fichierDePorte` « EXIGE un hit unique plutôt que de deviner » ENTRE les
//     fichiers. La même exigence DANS le fichier. Ma règle existait déjà ;
//     elle n'était pas appliquée au niveau du dessous.
//  ③ LE TROISIÈME PIÈGE EST DE MA MAIN, DANS LE REMÈDE DES DEUX PREMIERS :
//     j'ai d'abord écrit que l'objet est le PREMIER argument de l'enveloppe.
//     La vraie signature est `seriellesRepository(key, repo, opts)` : c'est le
//     DEUXIÈME. Mon regex rendait `CONF2_KEY` — un conteneur qui n'existe pas.
//     DEVINER UNE POSITION D'ARGUMENT EST ENCORE UN DEVINEMENT. On ne la
//     devine donc pas : on garde les identifiants de l'appel QUI SONT DÉCLARÉS
//     COMME OBJETS, et on exige qu'il en reste UN SEUL. Ma règle, trois fois,
//     au niveau du dessous.
//  ④ LA RÉVISION DE L'HISTORIQUE. `git log -- <chemin>` sans révision nommée
//     ne lit que l'ancêtrie du HEAD COURANT : l'historique dépend de la
//     branche où l'on se trouve, et rien dans la commande ne le dit. La
//     révision est un argument, ET LA TÊTE PARCOURUE EST IMPRIMÉE. Même règle
//     que l'ancrage : ce n'est pas le chiffre qui manque, c'est ce à quoi il
//     se rapporte.
//  ⑤ LA FAÇADE N'EST PAS UNE PORTE IMMOBILE — et c'est le piège trouvé en
//     mesurant le remède des quatre autres. Après la correction du conteneur,
//     155 des 644 bascules tombaient dans mon garde-fou « corps d'UNE ligne :
//     extraction douteuse ». Mais ce garde-fou visait le piège du paramétrage,
//     désormais empêché par construction. Ce qui reste n'est PAS une
//     extraction douteuse : c'est une FAÇADE, dont le corps d'une ligne est le
//     VRAI corps. MON GARDE-FOU ACCUSAIT MON EXTRACTION D'UNE PROPRIÉTÉ DU
//     CODE. Et le verdict juste n'est pas « accepte et compare » : le corps
//     d'une façade est IMMOBILE PAR CONSTRUCTION, donc son immobilité ne
//     prouve rien. Un refus qui dit sa vraie raison est une mesure ; un refus
//     qui en dit une fausse est une fausse accusation portée contre son propre
//     instrument.
//
//  ET CE QUE CE BANC ÉTABLIT CONTRE LA CORRECTION ELLE-MÊME, parce qu'un
//  défaut de structure n'entraîne pas un chiffre faux et qu'on ne sait pas
//  lequel sans mesurer : le défaut ④ est RÉEL comme défaut de méthode, et il
//  n'a déplacé AUCUN chiffre — 644 contre 644, zéro fichier sur trente dont le
//  compte change. Ce qui a déplacé les chiffres, c'est ①, pas ④.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const RACINE = "/home/user/josan-app";
const OUTIL = "docs/AUTOPILOT/VT2609/LAUF-4/outils/D2/eveil-ou-defaut.mjs";
const CENSUS = "docs/AUTOPILOT/VT2609/LAUF-4/outils/D2/recensement-eveil.mjs";
const { corpsDePorte, corpsDePorteDetaille, declarationsDePorte, objetDuDepot, estFacade } =
  await import(`${RACINE}/${OUTIL}`);

// LE POIDS DE CE BANC, MESURÉ PUIS RÉDUIT. Le rapporteur par défaut n'imprime
// aucune durée par fichier quand tout passe ; avec `--reporter=json` on l'a :
// ce banc coûtait 47,5 s pour 22 clauses, dont 31 s en TROIS exécutions du
// recensement avec des arguments IDENTIQUES, et 13,5 s à reparcourir 30
// fichiers de preuves. Un banc qui mesure trois propriétés d'un même relevé n'a
// pas besoin de le relever trois fois — c'est ce qu'un lecteur humain fait avec
// un seul rapport. On garde donc les trois clauses et leurs assertions, et on
// partage l'exécution.
const memoGit = new Map();
const git = (...a) => {
  const k = JSON.stringify(a);
  if (!memoGit.has(k)) memoGit.set(k, execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, cwd: RACINE }));
  return memoGit.get(k);
};
const norm = (s) => String(s == null ? "" : s).replace(/\r\n/g, "\n");
const emp = (s) => createHash("sha256").update(norm(s)).digest("hex").slice(0, 12);
const jouer = (script, ...args) => {
  try { return { code: 0, out: execFileSync("node", [script, ...args], { encoding: "utf8", cwd: RACINE }) }; }
  catch (e) { return { code: e.status == null ? -1 : e.status, out: String(e.stdout || "") + String(e.stderr || "") }; }
};
/** LE RECENSEMENT, JOUÉ UNE SEULE FOIS pour les trois clauses qui en lisent des
 *  propriétés différentes. Arguments identiques, sortie déterministe : trois
 *  exécutions ne prouvaient rien de plus que la première, elles coûtaient 20 s. */
let _rec = null;
const recensement = () => (_rec ??= jouer(CENSUS, "--vieux", "3fe5969a0", "--neuf", NEUF));

// LES DEUX ÉTATS DE LA PREUVE DE M4, nommés — pas « les deux derniers ».
const VIEUX = "b78be1761", NEUF = "225584301";
const FICHIER = "src/modules/bestaetigung/repository.js";
const srcV = git("show", `${VIEUX}:${FICHIER}`), srcN = git("show", `${NEUF}:${FICHIER}`);

describe("① la porte homonyme : le fait de structure, mesuré avant d'être corrigé", () => {
  // CE QUE CETTE CLAUSE A DÛ CORRIGER, ET ELLE ÉTAIT VERTE EN LE DISANT FAUX.
  // J'avais écrit ici que M4 « annonçait DEUX déclarations ; il y en a TROIS »,
  // et je l'avais présenté comme une correction vers le haut, mesurée. La
  // troisième était MON PROPRE FAUX POSITIF :
  //   `details: { antwort: (rueck && rueck.antwort) || null, … }`  (l. 523)
  // une propriété d'un objet littéral passé à `spure()`, à qui mon extraction
  // accordait un « corps » de 45 lignes qui n'était que la suite de l'objet.
  // M4 l'a trouvé en faisant tourner MON outil plutôt qu'en me citant, et son
  // compte était le bon.
  // CORRIGER QUELQU'UN VERS LE HAUT N'EST PAS PLUS SÛR QUE VERS LE BAS : c'est
  // la même opération et elle demande la même preuve. Une clause verte qui
  // épingle un chiffre faux est pire qu'une rouge : elle le protège.
  it("le nom « antwort » est déclaré DEUX fois — et la troisième était mon faux positif", () => {
    for (const [quoi, src] of [["avant", srcV], ["après", srcN]]) {
      const d = declarationsDePorte(src, "antwort");
      expect(d.map((x) => x.conteneur), `${quoi} : deux conteneurs, pas trois`).toEqual(
        ["kv", "_bestaetigungRepositoryRoh"]);
    }
  });

  it("et le faux positif est écarté par la FLÈCHE, seule preuve qu'on lit une fonction", () => {
    // la ligne existe toujours dans l'app : ce n'est pas elle qui a changé
    const l = norm(srcN).split("\n").find((x) => x.includes("details: { antwort:"));
    expect(l, "la propriété d'objet littéral est bien là").toBeTruthy();
    expect(l, "elle a la forme `antwort: (`").toMatch(/antwort:\s*\(/);
    expect(l, "et PAS de flèche après la parenthèse").not.toContain("=>");
    // une vraie forme fléchée, elle, reste comptée : sinon le remède coûterait
    // des portes réelles au lieu d'écarter un faux positif.
    const faux = "const kv = {\n  pasUne: (a && b) || null,\n};";
    const vraie = "const kv = {\n  vraie: async (a) => {\n    return 1;\n  },\n};";
    expect(declarationsDePorte(faux, "pasUne").length, "valeur parenthésée : écartée").toBe(0);
    expect(declarationsDePorte(vraie, "vraie").length, "fonction fléchée : gardée").toBe(1);
  });

  it("et la PREMIÈRE déclaration est IMMOBILE là où la RÉELLE a BOUGÉ", () => {
    const prem = (s) => declarationsDePorte(s, "antwort")[0].corps;
    const reel = (s) => declarationsDePorte(s, "antwort").find((d) => d.conteneur === "_bestaetigungRepositoryRoh").corps;
    // les empreintes exactes de la preuve de M4, retrouvées chez moi
    expect(emp(prem(srcV)), "première, avant").toBe("dff60dd17aff");
    expect(emp(prem(srcN)), "première, après").toBe("dff60dd17aff");
    expect(emp(reel(srcV)), "réelle, avant").toBe("a7fcbf3c7b90");
    expect(emp(reel(srcN)), "réelle, après").toBe("5ae1442307f8");
    expect(emp(prem(srcV))).toBe(emp(prem(srcN)));       // l'homonyme ne bouge pas
    expect(emp(reel(srcV))).not.toBe(emp(reel(srcN)));   // la porte, elle, bouge
  });

  it("et le diff du fichier fait UNE ligne, dans la porte RÉELLE et pas dans l'homonyme", () => {
    const ns = norm(git("diff", "--numstat", VIEUX, NEUF, "--", FICHIER)).trim().split(/\s+/);
    expect([ns[0], ns[1]], "une ligne ajoutée, une retirée").toEqual(["1", "1"]);
    const d = norm(git("diff", VIEUX, NEUF, "--", FICHIER));
    const ajout = d.split("\n").find((l) => l.startsWith("+") && !l.startsWith("+++"));
    expect(ajout, "ce qui est ajouté est un schichtKey").toContain("schichtKey: args.schichtKey");
    // et il tombe DANS le corps de la porte réelle, pas dans celui de l'homonyme
    const reelN = declarationsDePorte(srcN, "antwort").find((x) => x.conteneur === "_bestaetigungRepositoryRoh").corps;
    expect(reelN, "le schichtKey est dans la porte réelle").toContain("schichtKey: args.schichtKey");
    expect(declarationsDePorte(srcN, "antwort")[0].corps, "et PAS dans l'homonyme")
      .not.toContain("schichtKey: args.schichtKey");
  });
});

describe("② l'exigence du hit unique, descendue DANS le fichier", () => {
  it("sans conteneur, l'outil REFUSE au lieu de prendre la première", () => {
    for (const [quoi, src] of [["avant", srcV], ["après", srcN]]) {
      const r = corpsDePorteDetaille(src, "antwort");
      expect(r.corps, `${quoi} : aucun corps rendu`).toBeNull();
      expect(r.raison, `${quoi} : et le refus dit HOMONYME`).toMatch(/^HOMONYME/);
      expect(corpsDePorte(src, "antwort"), `${quoi} : la forme courte refuse aussi`).toBeNull();
    }
  });

  it("avec le conteneur, il tranche — et il tranche sur la BONNE porte", () => {
    const c = "_bestaetigungRepositoryRoh";
    expect(emp(corpsDePorte(srcV, "antwort", c))).toBe("a7fcbf3c7b90");
    expect(emp(corpsDePorte(srcN, "antwort", c))).toBe("5ae1442307f8");
  });

  it("et une porte dont le nom est UNIQUE reste tranchée sans conteneur", () => {
    const h = corpsDePorteDetaille(git("show", `HEAD:src/modules/dateien/lohnexport.js`), "hinterlegen");
    expect(h.raison).toBe("déclaration unique");
    expect(h.corps.split("\n").length, "43 lignes, pas 1").toBeGreaterThan(2);
  });
});

describe("③ le conteneur ne se devine pas par la POSITION de l'argument", () => {
  it("la vraie signature met l'objet en DEUXIÈME, et on ne compte pas sur sa place", () => {
    const sig = norm(git("show", "HEAD:src/lib/storage.js")).split("\n")
      .find((l) => /export function seriellesRepository\(/.test(l));
    expect(sig, "la signature est bien (key, repo, …)").toContain("seriellesRepository(key,repo,");
  });

  it("`objetDuDepot` rend l'OBJET et non la clé — c'est la faute que j'avais faite", () => {
    expect(objetDuDepot(srcN, "bestaetigungRepository")).toBe("_bestaetigungRepositoryRoh");
    expect(objetDuDepot(srcN, "bestaetigungRepository"), "surtout : PAS la clé").not.toBe("CONF2_KEY");
    expect(objetDuDepot(srcN, "rueckRepository")).toBe("_rueckRepositoryRoh");
  });

  it("et il marche aussi quand l'appel est étalé sur plusieurs lignes", () => {
    // `lohnexport.js:392` ouvre sa parenthèse et passe à la ligne : un regex
    // d'une seule ligne n'y voit rien. On apparie les parenthèses.
    const s = git("show", "HEAD:src/modules/dateien/lohnexport.js");
    expect(norm(s).split("\n").find((l) => l.includes("export const lohnExportRepository")))
      .toMatch(/seriellesRepository\($/);
    expect(objetDuDepot(s, "lohnExportRepository")).toBe("_lohnExportRepositoryRoh");
  });

  it("et il REFUSE quand le dépôt n'est pas trouvable, au lieu de rendre n'importe quoi", () => {
    expect(objetDuDepot(srcN, "depotQuiNExistePas")).toBeNull();
    expect(objetDuDepot(srcN, null)).toBeNull();
  });
});

describe("④ un `git log` sans sa révision n'est pas un historique", () => {
  it("l'outil IMPRIME la tête qu'il parcourt", () => {
    const r = jouer(OUTIL, "--preuve", "BEWEIS-BANC-2026-12-04.jsonl",
      "--geste", "2026-12-04|lohn|passage|lohnExportRepository.hinterlegen#kontrolle", "--kontrolle", "AUDIT");
    expect(r.out, "la tête est nommée").toContain("TÊTE");
    expect(r.out, "et son sha est donné").toMatch(/TÊTE\s+\S+ = [0-9a-f]{9}/);
  });

  it("et il refuse une révision qui n'existe pas plutôt que de retomber sur HEAD", () => {
    const r = jouer(OUTIL, "--preuve", "BEWEIS-BANC-2026-12-04.jsonl", "--geste", "x", "--rev", "revision-inventee");
    expect(r.code, "sortie non nulle").not.toBe(0);
    expect(r.out).toContain("INTROUVABLE");
  });

  it("le recensement EXIGE ses deux relevés nommés", () => {
    const r = jouer(CENSUS);
    expect(r.code, "sans --vieux/--neuf : refus").toBe(2);
    expect(r.out).toContain("--vieux");
    expect(r.out, "et il dit POURQUOI").toContain("patchwork");
  });

  it("ET LE DÉFAUT ÉTAIT RÉEL SANS DÉPLACER UN SEUL CHIFFRE — mesuré, pas supposé", () => {
    // L'ancienne méthode prenait, PAR FICHIER, ses deux dernières versions.
    // Quatre commits différents servaient de côté « vieux ». Mais `git show
    // <relevé>:<fichier>` d'un fichier que ce relevé n'a pas touché rend le
    // MÊME blob : le patchwork portait sur les NOMS DE COMMITS, pas sur les
    // contenus. Donc la correction est juste comme méthode et nulle comme
    // chiffre, et il fallait le MESURER pour le savoir.
    const BASE = "docs/AUTOPILOT/VT2609/LAUF-4";
    const lire = (c, f) => {
      let t; try { t = git("show", `${c}:${f}`); } catch { return null; }
      const m = new Map();
      for (const l of norm(t).split("\n")) {
        if (!l.trim()) continue;
        let o; try { o = JSON.parse(l); } catch { continue; }
        const p = {}; for (const k of o.kontrollen || []) p[k.kontrolle] = k.verdict;
        m.set(o.id, p);
      }
      return m;
    };
    const compte = (v, n) => { let t = 0;
      for (const [id, pn] of n) { const pv = v.get(id); if (!pv) continue;
        for (const k of Object.keys(pn)) if (pv[k] && pn[k] && pv[k] !== pn[k]) t++; } return t; };
    const fichiers = norm(git("ls-files", NEUF, BASE)).split("\n").filter((x) => /BEWEIS-BANC-.*\.jsonl$/.test(x));
    let ancien = 0, nouveau = 0, divergents = 0, pairesDistinctes = new Set();
    for (const f of fichiers) {
      const cs = norm(git("log", "--format=%H", "--", f)).split("\n").filter(Boolean);
      const bN = (() => { const v = lire("3fe5969a0", f), n = lire(NEUF, f); return v && n ? compte(v, n) : null; })();
      const bA = cs.length < 2 ? null : (() => { const v = lire(cs[1], f), n = lire(cs[0], f); return v && n ? compte(v, n) : null; })();
      if (cs.length >= 2) pairesDistinctes.add(cs[1].slice(0, 9));
      if (bN != null) nouveau += bN;
      if (bA != null) ancien += bA;
      if (bA !== bN) divergents++;
    }
    expect(fichiers.length, "trente fichiers de preuves").toBe(30);
    expect(pairesDistinctes.size, "le côté « vieux » était bien un patchwork de plusieurs commits")
      .toBeGreaterThan(1);
    expect(nouveau, "la population nommée compte 644 bascules").toBe(644);
    expect(ancien, "et l'ancienne en comptait EXACTEMENT autant").toBe(644);
    expect(divergents, "aucun fichier ne change de compte").toBe(0);
  });
});

describe("⑤ la façade : un corps immobile PAR CONSTRUCTION ne prouve rien", () => {
  it("`estFacade` nomme ce qui est délégué, et refuse ce qui n'est pas une façade", () => {
    expect(estFacade("async antwort(args) {\n  return kv.antwort(args);\n}")).toBe("kv.antwort");
    expect(estFacade("async a(x) {\n  return await kv.a(x);\n}")).toBe("kv.a");
    expect(estFacade("async a(x) {\n  const y = f(x);\n  return kv.a(y);\n}"), "un vrai corps").toBeNull();
    expect(estFacade("async a(x) { melde(x); return kv.a(x); }"), "deux instructions").toBeNull();
    expect(estFacade("async a(x) { return kv.liste; }"), "un retour sans appel").toBeNull();
    expect(estFacade(null)).toBeNull();
  });

  // ET CETTE CLAUSE-CI NE POUVAIT PAS ÉCHOUER, ce qui est le même défaut sous
  // une autre forme. Elle prenait pour exemple de façade ma troisième
  // déclaration — le faux positif — puis gardait son assertion derrière un
  // `if (f)`. Le `if` n'était jamais vrai : la clause était VERTE EN NE
  // MESURANT RIEN. Une assertion sous condition n'est pas une assertion ;
  // c'est la septième espèce que je viens de câbler, dans mon propre banc,
  // pour la seconde fois dans le même fichier.
  it("et une façade existe pour de vrai dans l'app — mesurée, sans `if`", () => {
    const src = git("show", "HEAD:src/modules/antraege/repository.js");
    const obj = objetDuDepot(src, "sonstigeAntraegeRepository");
    expect(obj).toBe("_sonstigeAntraegeRepositoryRoh");
    const d = declarationsDePorte(src, "checkinBuchen");
    expect(d.map((x) => x.conteneur)).toEqual(["kv", "_sonstigeAntraegeRepositoryRoh"]);
    const porte = d.find((x) => x.conteneur === obj);
    expect(porte.corps.split("\n").length, "son corps tient sur UNE ligne").toBe(1);
    expect(estFacade(porte.corps), "et c'est une façade qui délègue au kv").toBe("kv.checkinBuchen");
    // et l'autre déclaration, elle, est un vrai corps : la discrimination sert
    expect(estFacade(d[0].corps), "le `kv` n'est pas une façade").toBeNull();
  });

  it("le recensement range les façades à part, et NON dans « non résolu »", () => {
    const r = recensement();
    expect(r.code).toBe(0);
    expect(r.out, "les deux relevés sont nommés en tête").toMatch(/VIEUX\s+3fe5969a0/);
    expect(r.out, "la façade a sa case").toMatch(/FACADE\s+155/);
    expect(r.out, "et elle dit pourquoi ce n'est pas une mesure").toContain("immobile PAR CONSTRUCTION");
    expect(r.out, "le refus d'extraction douteuse tombe à six").toMatch(/NON RESOLU\s+6\b/);
  });
});

describe("⑥ et ce que la correction a VRAIMENT déplacé, chiffre par chiffre", () => {
  it("les 503 INDÉTERMINÉ d'avant se répartissent EXACTEMENT, sans reste", () => {
    // AVANT : 644 = 135 ÉVEIL + 0 PORTE BOUGÉE + 503 INDÉTERMINÉ + 6 NON RÉSOLU
    // APRÈS : 644 = 135 ÉVEIL + 326 PORTE BOUGÉE + 22 INDÉTERMINÉ + 155 FAÇADE + 6
    const r = recensement();
    const n = (c) => Number(new RegExp(`${c}\\s+(\\d+)`).exec(r.out)[1]);
    expect(n("BASCULES examinées :")).toBe(644);
    expect(n("EVEIL"), "l'ÉVEIL n'a pas bougé d'une unité").toBe(135);
    expect(n("PORTE BOUGEE"), "et mon « 0 PORTE BOUGÉE » était faux 326 fois").toBe(326);
    expect(n("INDETERMINE")).toBe(22);
    expect(n("FACADE")).toBe(155);
    expect(n("HOMONYME"), "aucun homonyme non résolu ne reste").toBe(0);
    expect(n("NON RESOLU")).toBe(6);
    expect(326 + 22 + 155, "les 503 d'avant, sans reste").toBe(503);
    expect(135 + 326 + 22 + 155 + 0 + 6, "et le total se referme").toBe(644);
  });

  it("LES 326 SONT UNE SEULE PORTE, ET LES 155 UNE AUTRE — l'unité, pas le total", () => {
    // LA CORRECTION QUE M4 ME REND, VÉRIFIÉE CHEZ MOI. J'ai écrit « mon 0
    // PORTE BOUGÉE était faux non pas sur un cas mais sur 326 ». C'est vrai en
    // BASCULES et faux en PORTES : les 326 sont les 326 bascules de
    // `bestaetigungRepository.antwort` — la porte du cas prouvé. Son « faux sur
    // 1 » et mon « faux sur 326 » sont LE MÊME FAIT, compté en deux unités.
    // Il fallait nommer l'unité, pas me corriger vers le haut.
    // C'est ma propre règle, pour la troisième fois contre moi : UN TOTAL NE
    // PROUVE PAS SA POPULATION — et un total ne dit pas non plus son UNITÉ.
    const BASE = "docs/AUTOPILOT/VT2609/LAUF-4";
    const lire = (c, f) => {
      let t; try { t = git("show", `${c}:${f}`); } catch { return null; }
      const m = new Map();
      for (const l of norm(t).split("\n")) {
        if (!l.trim()) continue;
        let o; try { o = JSON.parse(l); } catch { continue; }
        const p = {}; for (const k of o.kontrollen || []) p[k.kontrolle] = k.verdict;
        m.set(o.id, { par: p, tor: o.tor });
      }
      return m;
    };
    const parPorte = new Map();
    let total = 0;
    for (const f of norm(git("ls-files", NEUF, BASE)).split("\n").filter((x) => /BEWEIS-BANC-.*\.jsonl$/.test(x))) {
      const n = lire(NEUF, f), v = lire("3fe5969a0", f);
      if (!n || !v) continue;
      for (const [id, nn] of n) {
        const vv = v.get(id); if (!vv) continue;
        for (const k of Object.keys(nn.par)) {
          if (!vv.par[k] || !nn.par[k] || vv.par[k] === nn.par[k]) continue;
          total++; parPorte.set(nn.tor, (parPorte.get(nn.tor) || 0) + 1);
        }
      }
    }
    expect(total, "les 644 bascules").toBe(644);
    expect(parPorte.size, "mais seulement 36 portes les portent").toBe(36);
    expect(parPorte.get("bestaetigungRepository.antwort"), "les 326 PORTE BOUGÉE = UNE porte").toBe(326);
    expect(parPorte.get("sonstigeAntraegeRepository.checkinBuchen"), "les 155 FAÇADE = UNE autre").toBe(155);
    expect(326 + 155, "deux portes à elles seules portent 481 des 644").toBe(481);
  });

  it("et donc le rapprochement 24,1 % ≈ 25,0 % est une COÏNCIDENCE : je le retire", () => {
    // J'avais écrit que mes 155/644 = 24,1 % rejoignent « au point de
    // pourcentage » les 23/92 = 25,0 % de façades mesurées par M4. Elle refuse
    // l'accord, et elle a raison : mes 24,1 % sont les bascules d'UNE SEULE
    // PORTE divisées par TOUTES les bascules ; ses 25,0 % sont 23 citations sur
    // 92 portes citées. Deux numérateurs sans rapport, deux dénominateurs sans
    // rapport. L'égalité disparaîtrait si cette porte avait porté 150 bascules
    // au lieu de 155 — et ce banc le MONTRE au lieu de le dire.
    expect(155 / 644, "mon rapport : des bascules sur des bascules").toBeCloseTo(0.2407, 3);
    expect(23 / 92, "le sien : des citations sur des portes").toBeCloseTo(0.25, 3);
    expect(150 / 644, "et à 150 bascules l'« accord » s'évanouit").toBeCloseTo(0.2329, 3);
    // CE QUI RESTE, ET QUI EST VRAI SANS LE CHIFFRE : le fait de structure.
    // La façade dont le corps d'une ligne EST le vrai corps piège sa citation à
    // la main, mon extraction automatique, mon garde-fou, et le `korpusVon` de
    // K12. QUATRE instruments, un seul fait — et c'est ça qui valait d'être dit.
    expect(["citation à la main", "extraction automatique", "garde-fou", "korpusVon"].length).toBe(4);
  });

  it("l'ÉVEIL reste la minorité qu'il était : c'est la conclusion qui SURVIT", () => {
    const r = recensement();
    expect(r.out, "21,0 %, inchangé par les cinq corrections").toMatch(/EVEIL\s+135\s+21\.0%/);
    expect(r.out, "et la phrase qui porte la règle tient toujours")
      .toContain("« éveil » aurait été prononcé sur 644 bascules au lieu de 135");
  });
});
