// ============================================================
//  LAUF 4 · RECALER LES ANCRES DU REGISTRE DES INVARIANTS.
//  14.10.2026 · lot D1, pour l'étape 3 du train.
//
//  POURQUOI CET INSTRUMENT EXISTE. Corriger un défaut d'app décale les lignes
//  des fichiers corrigés, et quatre bancs d'instrument rougissent alors. Trois
//  se referment tout seuls : la CHAÎNE du train (étape 4) refabrique
//  `kontrollen.mjs`, la table des liens et l'extraction des ancres. Le
//  quatrième, non — `INVARIANTEN-LAUF-4.json` est tenu À LA MAIN par
//  conception, parce que le moteur des invariants a pour PREMIÈRE PROMESSE de
//  n'écrire rien (`invarianten/index.mjs`, mesurée par son banc). L'étape 3 du
//  train disait donc « puis compare à la main `INVARIANTEN-LAUF-4.json` » :
//  une comparaison de mémoire, sur plus de trente ancres, à chaque train qui
//  porte une correction d'app. Ce n'est pas tenable, et ce n'est pas mécanique.
//
//  CE QU'IL RECALE, ET POURQUOI CE N'EST PAS « REMONTER UN CHIFFRE ». Dans ce
//  registre, l'ANCRE est la preuve — un bout de texte qui doit se lire à la
//  ligne citée, à trois lignes près — et la LIGNE n'est qu'un POINTEUR vers
//  elle. Faire suivre le pointeur au texte retrouvé garde la preuve VRAIE ;
//  c'est le laisser en arrière qui mentirait. Le banc du registre le dit
//  lui-même : « un décalage d'une ligne n'est pas un mensonge, vingt-deux en
//  est un ». On ne touche jamais à l'ancre, qui est le fait ; seulement au
//  pointeur, qui est dérivé.
//
//  IL NE DEVINE JAMAIS. Trois issues, et deux sur trois sont des REFUS nommés.
//   · L'ancre se lit encore dans sa fenêtre            → on n'y touche pas.
//   · Elle se lit AILLEURS, à un SEUL endroit          → le pointeur la suit,
//     et la ligne proposée est RE-VÉRIFIÉE par la règle avant d'être
//     acceptée : l'instrument ne s'autorise rien qu'il ne prouve.
//   · Elle a disparu, ou elle se lit à PLUSIEURS endroits → REFUS, avec son
//     motif et ses candidates. Une ancre disparue veut dire que le code ne
//     promet plus ce qu'il promettait : c'est un vrai constat, qui a un
//     propriétaire — le lot qui a bougé la ligne. Le deviner l'effacerait, et
//     c'est exactement le faux vert que ce registre est là pour empêcher.
//
//  USAGE
//    node scripts/v10/lauf4/recale-invarianten.mjs --controle ; echo $?
//        ne touche à rien. Sort 1 s'il reste une ancre à déplacer ou un refus.
//    node scripts/v10/lauf4/recale-invarianten.mjs ; echo $?
//        recale et ÉCRIT le registre. Sort 1 s'il reste un refus — un refus ne
//        s'écrit pas, il se raconte.
//
//  Le banc : `src/__tests__/lauf4/d1-03-recale-invarianten.test.js`. Le cœur
//  est PUR et prend son lecteur de fichiers en argument : il se mesure sans
//  disque, et la règle de fenêtre y est épinglée sur ses deux bords.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HIER = dirname(fileURLToPath(import.meta.url));
export const REGISTER_PFAD = join(HIER, "..", "..", "..",
  "docs", "AUTOPILOT", "VT2609", "LAUF-4", "INVARIANTEN-LAUF-4.json");

/** La tolérance du registre, en lignes. Elle est NOMMÉE et pas écrite en
 *  chiffre dans le code : la même valeur vit dans le banc du registre
 *  (`invarianten-register.test.js`), et une constante se renomme en cassant
 *  son appelant là où un 3 nu se serait tu. */
export const ANKER_TOLERANZ = 3;

/** La fenêtre que le registre juge : la ligne citée, plus ou moins la
 *  tolérance, rendue comme un TEXTE — une ancre a le droit de courir sur
 *  plusieurs lignes, et la lire ligne à ligne l'aurait coupée en deux. */
export function fensterTraegt(lignes, zeile, anker) {
  if (!Array.isArray(lignes)) return false;
  const z = Number(zeile);
  if (!Number.isFinite(z)) return false;
  const von = Math.max(0, z - 1 - ANKER_TOLERANZ);
  const bis = z + ANKER_TOLERANZ;
  return lignes.slice(von, bis).join("\n").includes(String(anker));
}

/** Toutes les lignes (1-indexées) où l'ancre COMMENCE, dans l'ordre. */
function fundstellen(lignes, anker) {
  const texte = lignes.join("\n");
  const a = String(anker);
  const out = [];
  let i = -1;
  while ((i = texte.indexOf(a, i + 1)) >= 0) {
    // Le numéro de ligne, c'est le nombre de sauts avant l'occurrence.
    let n = 1;
    for (let k = 0; k < i; k++) if (texte[k] === "\n") n++;
    out.push(n);
  }
  return out;
}

/**
 *  UNE FAÇADE DE DÉLÉGATION N'EST PAS LA PORTE.
 *
 *  15.10.2026 — APPORTÉ PAR LA COORDINATRICE, DEUX FOIS MESURÉ SUR LE TRAIN.
 *  L'instrument a buté deux fois sur « async mitarbeiterEntfernt » présent
 *  DEUX FOIS dans un même fichier (verwaltung `:1009` et `:3157`, fuhrpark
 *  `:886` et `:1452`) et il a rendu « ambigue » au lieu de choisir. C'était
 *  la bonne conduite — tant qu'il n'avait pas de quoi trancher SANS DEVINER.
 *  Elle a mesuré la différence : le premier porte LE CORPS, le second est une
 *  FAÇADE d'une ligne (`return kv.<le même nom>(…)`).
 *
 *  CE QUI REND CE CHOIX MESURABLE, ET NON DEVINÉ. Le critère n'est PAS « le
 *  corps est court » — une implémentation d'une ligne est une vraie
 *  implémentation, et `return antraegeEntfallenLassen({…})` promet quelque
 *  chose. Le critère est que **l'unique instruction du corps rappelle le nom
 *  de la fonction elle-même** : une porte qui renvoie à son propre nom sur un
 *  autre objet ne promet rien par elle-même, elle renvoie à celle qui promet.
 *
 *  ET ON NE DISSOUT UNE AMBIGUÏTÉ QUE S'IL RESTE EXACTEMENT UNE CANDIDATE
 *  QUI PROMET. Deux corps → refus. Zéro corps → refus. « Le plus proche »
 *  n'est jamais choisi : ce serait deviner, et c'est le refus de deviner qui
 *  fait la valeur de cet outil.
 *
 *  @param lignes  les lignes du fichier.
 *  @param n       le numéro de ligne (1-based) de la candidate.
 */
export function delegationsFassade(lignes, n) {
  const kopf = String((lignes || [])[n - 1] || "");
  const name = (kopf.match(/(?:^|[^\w$.])(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(/) || [])[1];
  if (!name) return false;
  const auf = kopf.indexOf("{");
  if (auf < 0) return false;                      // la ligne n'ouvre aucun corps
  const stuecke = [kopf.slice(auf + 1)];
  // On s'arrête à la première accolade fermante en tête de ligne : pour une
  // façade c'est exactement sa fin, et pour un vrai corps un arrêt précoce ne
  // peut que CONFIRMER qu'il n'est pas une façade (le texte lu commence par
  // autre chose qu'un `return` de son propre nom).
  for (let i = n; i < lignes.length && stuecke.length < 40; i++) {
    if (/^\s*\}/.test(String(lignes[i]))) break;
    stuecke.push(String(lignes[i]));
  }
  const korpus = stuecke.join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n").map((l) => l.replace(/\/\/.*$/, "").trim()).filter(Boolean)
    .join(" ").replace(/[}\s,]+$/, "").trim();
  if (korpus.split(";").filter((x) => x.trim()).length !== 1) return false;
  return new RegExp("^return\\s+[^;]*\\b" + echappe(name) + "\\s*\\(").test(korpus);
}

/**
 *  LE CŒUR, PUR.
 *
 *  @param register   le registre lu (`{ invarianten: [...] }`), JAMAIS muté.
 *  @param lireDatei  (chemin) → tableau de lignes, ou `null` si le fichier
 *      n'est pas là. Un fichier absent est SAUTÉ et pas refusé : le registre
 *      couvre plusieurs arbres, et l'absence n'est pas un mensonge.
 *  @returns {{geprueft:number, intakt:number,
 *      deplacees:{id,datei,von,nach,anker}[],
 *      refus:{id,datei,zeile,anker,grund,kandidaten}[]}}
 */
export function recaler(register, lireDatei) {
  const deplacees = [], refus = [];
  let geprueft = 0, intakt = 0;
  const cache = new Map();
  const lignesDe = (p) => {
    if (!cache.has(p)) cache.set(p, lireDatei(p) || null);
    return cache.get(p);
  };

  for (const inv of (register && register.invarianten) || []) {
    for (const x of [...(inv.schreiber || []), ...(inv.leser || [])]) {
      if (!x || !x.anker) continue;                 // l'ancre est facultative
      const datei = String(x.datei || "");
      const lignes = lignesDe(datei);
      if (!lignes) continue;                        // arbre sans ce fichier
      geprueft++;
      const anker = String(x.anker);
      if (fensterTraegt(lignes, x.zeile, anker)) { intakt++; continue; }

      const trouvees = fundstellen(lignes, anker);
      if (trouvees.length === 0) {
        refus.push({ id: inv.id, datei, zeile: Number(x.zeile),
          anker, grund: "introuvable", kandidaten: [] });
        continue;
      }
      let retenues = trouvees;
      if (trouvees.length > 1) {
        // Les façades de délégation ne PROMETTENT rien : elles ne lèvent
        // l'ambiguïté que s'il reste exactement une candidate qui promet.
        const echte = trouvees.filter((z) => !delegationsFassade(lignes, z));
        if (echte.length !== 1) {
          refus.push({ id: inv.id, datei, zeile: Number(x.zeile),
            anker, grund: "ambigue", kandidaten: trouvees });
          continue;
        }
        retenues = echte;
      }
      const nach = retenues[0];
      // LA RE-VÉRIFICATION. On ne s'autorise la nouvelle ligne que si elle
      // passe la règle du registre — une ancre très longue pourrait sortir de
      // la fenêtre depuis son propre début, et mieux vaut un refus qu'un
      // pointeur qu'on croit juste.
      if (!fensterTraegt(lignes, nach, anker)) {
        refus.push({ id: inv.id, datei, zeile: Number(x.zeile),
          anker, grund: "hors-fenetre", kandidaten: trouvees });
        continue;
      }
      deplacees.push({ id: inv.id, datei, von: Number(x.zeile), nach, anker });
    }
  }
  return { geprueft, intakt, deplacees, refus };
}

/** L'échappement des méta-caractères — UNE seule fois pour ce fichier
 *  (S-072 : deux règles pour un seul fait divergent toujours). Déclaré ici,
 *  utilisé aussi par `delegationsFassade` plus haut : la lecture se fait à
 *  l'APPEL, jamais à l'évaluation du module. */
const echappe = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 *  POSE LES LIGNES RECALÉES — DANS LE TEXTE, ET PAS PAR `JSON.stringify`.
 *
 *  POURQUOI. Ce registre est tenu À LA MAIN, par le lot M7, et il est formaté
 *  à la main : deux clés sur une même ligne en tête, des blocs groupés par
 *  invariant. Le relire et le réécrire par `JSON.stringify` le reformaterait
 *  EN ENTIER — un diff de mille lignes sur le fichier d'un autre lot, où les
 *  trois nombres qui changent vraiment seraient introuvables, et où la revue
 *  ne pourrait plus rien voir. On ne touche donc QUE les chiffres, par leur
 *  triplet (`datei`, `zeile`, `anker`), et pas un octet de plus.
 *
 *  LE MÊME TRIPLET PEUT SERVIR DEUX INVARIANTS (`BESTAETIGUNG-FINGERPRINT` et
 *  `BESTAETIGUNG-HAT-SUBJEKT` citent la même ligne avec la même ancre) : on
 *  remplace donc TOUTES ses occurrences, et on dédoublonne les ordres pour ne
 *  pas compter deux fois.
 *
 *  @returns {{texte:string, poses:number}}
 */
export function anwendenImText(texte, deplacees) {
  let out = texte, poses = 0;
  const vus = new Set();
  for (const d of deplacees) {
    const cle = `${d.datei}\u0000${d.von}\u0000${d.anker}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    const re = new RegExp(
      `("datei":\\s*${echappe(JSON.stringify(d.datei))},\\s*"zeile":\\s*)`
      + `${d.von}(\\s*,\\s*"anker":\\s*${echappe(JSON.stringify(d.anker))})`, "g");
    out = out.replace(re, (_, avant, apres) => { poses++; return avant + d.nach + apres; });
  }
  return { texte: out, poses };
}

/** La date du jour, pour `nachgefuehrtAm` — le registre dit contre quel arbre
 *  ses lignes ont été vérifiées, et une date qui ne bouge pas le ferait
 *  mentir. */
export const heuteIso = (d = new Date()) => d.toISOString().slice(0, 10);

/** Repose `nachgefuehrtAm`, et `stand` SEULEMENT si on le lui donne : le
 *  script ne connaît ni le numéro du train ni la tête que la poseuse va
 *  pousser, et inventer ce texte serait pire que le laisser vieux en le
 *  disant. */
export function metaImText(texte, { datum = null, stand = null } = {}) {
  let out = texte;
  if (datum) out = out.replace(/("nachgefuehrtAm":\s*)"[^"]*"/, `$1${JSON.stringify(datum)}`);
  if (stand) out = out.replace(/("stand":\s*)"[^"]*"/, `$1${JSON.stringify(stand)}`);
  return out;
}

// ------------------------------------------------------------
//  LE CLI — court, et il dit tout au code de sortie nu.
// ------------------------------------------------------------
if (process.argv[1] && process.argv[1].endsWith("recale-invarianten.mjs")) {
  const controle = process.argv.includes("--controle");
  const register = JSON.parse(readFileSync(REGISTER_PFAD, "utf8"));
  const surDisque = (p) => (existsSync(p) ? readFileSync(p, "utf8").split("\n") : null);
  const r = recaler(register, surDisque);

  console.log(`ancres jugees ${r.geprueft}, intactes ${r.intakt}, `
    + `a deplacer ${r.deplacees.length}, refus ${r.refus.length}`);
  for (const d of r.deplacees) console.log(`  ~ ${d.id} ${d.datei}:${d.von} -> ${d.nach}`);
  for (const x of r.refus) {
    console.log(`  ! ${x.id} ${x.datei}:${x.zeile} ${x.grund}`
      + (x.kandidaten.length ? ` candidates ${x.kandidaten.join(",")}` : "")
      + ` << ${x.anker.split("\n")[0].slice(0, 70)} >>`);
  }

  if (controle) {
    // Un contrôle ne touche à rien, et il est rouge dès qu'il reste du travail.
    process.exit(r.deplacees.length || r.refus.length ? 1 : 0);
  }
  if (r.deplacees.length) {
    const i = process.argv.indexOf("--stand");
    const stand = i >= 0 ? process.argv[i + 1] : null;
    const brut = readFileSync(REGISTER_PFAD, "utf8");
    const { texte, poses } = anwendenImText(brut, r.deplacees);
    const final = metaImText(texte, { datum: heuteIso(), stand });

    // LA RELECTURE AVANT D'ÉCRIRE. Le texte doit rester du JSON valide, et le
    // registre relu doit n'avoir PLUS RIEN à déplacer : l'instrument ne se
    // croit pas sur parole, il se mesure.
    let relu;
    try { relu = JSON.parse(final); }
    catch (e) { console.log(`REFUS : le texte recale n est plus du JSON (${e.message})`); process.exit(1); }
    const apres = recaler(relu, surDisque);
    if (apres.deplacees.length) {
      console.log(`REFUS : apres recalage il reste ${apres.deplacees.length} ancre(s) a deplacer`);
      process.exit(1);
    }
    writeFileSync(REGISTER_PFAD, final);
    console.log(`registre ecrit : ${poses} pointeur(s) recale(s), relecture a 0 a deplacer`);
    if (!stand) console.log("note : \"stand\" n est PAS repose "
      + "(--stand \"<hash> (train <n>)\" pour le faire) ; \"nachgefuehrtAm\" l est");
  }
  // UN REFUS NE S'ÉCRIT PAS, IL SE RACONTE : il appartient au lot qui a bougé
  // la ligne, et le train le nomme dans son message.
  process.exit(r.refus.length ? 1 : 0);
}
