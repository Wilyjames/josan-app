// ============================================================
//  E66 · LA FAMILLE « NAVIGATEUR » DES BANCS, DÉRIVÉE ET NON RECOPIÉE
//
//  POURQUOI CE FICHIER. Le 14.11, un quart de la suite lancé en `vitest run`
//  ordinaire n'a pas rendu son résumé en 50 minutes. Le compteur de tests
//  semblait figé et la charge était tombée à 1 : on pouvait croire à un
//  blocage. Ce n'en était pas un. Les processus enfants pilotaient un Chromium
//  (/opt/pw-browsers/…) : des bancs de rendu reconstruisaient `dist` et
//  parcouraient une matrice de captures (390/1440 px × clair/sombre). L'un
//  d'eux, src/__tests__/sicht-39-d15/sicht-39-d15-browser.test.js, porte sur
//  son `beforeAll` un délai à LUI de 7 200 000 ms — deux heures.
//
//  CES BANCS NE SONT PAS FAITS POUR UN LANCEMENT ORDINAIRE. Celui-là le dit
//  deux fois en tête : « Banc NAVIGATEUR : il ne se lance que par
//  nav37/nav37b, sous le lanceur-piège » et « NAVIGATEUR : nav37/nav37b
//  seuls ». Aucun garde ne les écarte pourtant d'un `vitest run` : ils partent
//  quand même, coûtent des heures de machine, et leur verdict obtenu hors du
//  lanceur ne juge rien.
//
//  CE N'EST PAS « SAUTER UN BANC POUR AVOIR DU VERT ». Les écarter d'une
//  passe de logique, c'est appliquer LEUR propre règle : ils appartiennent à
//  la fenêtre qui tient le contrôle visuel. Leur liste part chez elle ; elle
//  seule a le droit de les jouer, et c'est elle qui en répond.
//
//  LA LISTE EST DÉRIVÉE, JAMAIS FIGÉE. Un fichier de noms recopié vieillit en
//  silence : un banc neuf de cette famille y manquerait et re-bloquerait une
//  passe. Les trois marques se lisent donc dans les fichiers eux-mêmes.
//
//  USAGE
//    node scripts/v10/lauf4/bancs-navigateur.mjs            (la liste)
//    node scripts/v10/lauf4/bancs-navigateur.mjs --warum    (avec le motif)
//    node scripts/v10/lauf4/bancs-navigateur.mjs --exclude  (pour vitest)
// ------------------------------------------------------------
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const EST_BANC = /\.(test|spec)\.(m?jsx?|tsx?)$/;

// ============================================================
//  14.11.2026 · UNE MARQUE SE LIT DANS LE CODE, PAS DANS UNE CHAÎNE CITÉE.
//
//  DÉFAUT MESURÉ (DIAG, en relisant la liste avant de lancer les bancs du
//  registre). `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs
//  .test.jsx` était compté « pilote Chromium (playwright) ». Il n'ouvre aucun
//  navigateur : c'est un recensement, et ses ÉPINGLES citent les lignes
//  d'autres fichiers — « src/modules/maTeamB1/werkzeug/coque-team.cjs :
//  require("playwright") » et vingt-et-une sœurs. Le mot vivait dans une
//  CHAÎNE, en clef d'une liste d'épingles.
//
//  POURQUOI C'EST GRAVE ET PAS COSMÉTIQUE. Cette liste SERT à écarter des
//  bancs d'une passe de logique. Un banc écarté par erreur ne rend plus de
//  verdict, et personne ne le voit : c'est « sauter un banc » sans l'avoir
//  voulu — exactement ce que l'en-tête de ce fichier refuse. Ici le banc
//  écarté est celui du recensement des deux registres de la Diagnose.
//
//  LA RÈGLE. Les deux marques de CODE (la matrice de captures, le pilote)
//  se jugent sur la source DÉSHABILLÉE : commentaires et chaînes retirés.
//  La troisième est une marque d'EN-TÊTE, elle vit dans un commentaire par
//  nature : elle se juge sur le texte brut, comme avant.
//
//  MESURE : 145 bancs avant, 144 après ; une seule sortie, celle nommée
//  ci-dessus, et aucune entrée. Les bancs qui pilotent vraiment un Chromium
//  (sicht-39-d15, nav37/nav37b et leur famille) gardent leur motif — y compris
//  `enveloppe-sondes`, dont le `chromium.launch` vit dans un GABARIT joué en
//  vrai processus : première écriture de cette règle, il sortait avec, et la
//  mesure l'a rattrapé (voir `nackt`).
// ============================================================
/** La source sans ses commentaires ni ses chaînes ORDINAIRES : ce qui tourne.
 *
 *  LES GABARITS (`…`) RESTENT, ET C'EST MESURÉ. `banc-ohne-prod/
 *  enveloppe-sondes.test.js` écrit un script dans un fichier temporaire par un
 *  gabarit, puis le JOUE dans un vrai processus (spawnSync) : son
 *  `chromium.launch` vit donc dans un gabarit et TOURNE pour de bon. Déshabiller
 *  les gabarits l'aurait fait sortir de la famille — un banc qui ouvre vraiment
 *  un Chromium rendu à une passe de logique, l'inverse du but. Un gabarit est du
 *  code en attente ; une chaîne entre guillemets est une citation. */
export function nackt(source) {
  return String(source)
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[^:])\/\/[^\n]*/g, "$1 ")
    .replace(/'(?:\\.|[^'\\\n])*'/g, '""')
    .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
}

/** Les trois marques, dans l'ordre où on les juge. */
export function motifNavigateur(source) {
  const code = nackt(source);
  if (/execFileSync|spawnSync/.test(code) && /--bilder|--breite|--dunkel|--neu-bauen/.test(source)) {
    return "matrice de captures (execFileSync + --bilder/--breite)";
  }
  if (/from ["']playwright["']|require\(["']playwright|chromium\.launch/.test(code)) {
    return "pilote Chromium (playwright)";
  }
  if (/Banc NAVIGATEUR|nav37\/nav37b seuls|NAVIGATEUR *: *nav37/.test(source.slice(0, 4000))) {
    return "en-tête : banc navigateur, nav37 seuls";
  }
  return null;
}

/** Les bancs suivis par git, et pour chacun son motif — ou rien. */
export function famille() {
  const suivis = execFileSync("git", ["ls-files"], { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 28 })
    .split("\n").filter((f) => EST_BANC.test(f));
  const out = [];
  for (const f of suivis) {
    let t;
    try { t = readFileSync(join(RACINE, f), "utf8"); } catch { continue; }
    const motif = motifNavigateur(t);
    if (motif) out.push({ fichier: f, motif });
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = famille();
  if (process.argv.includes("--exclude")) {
    console.log(f.map((x) => `--exclude ${x.fichier}`).join(" "));
  } else if (process.argv.includes("--warum")) {
    for (const x of f) console.log(`${x.fichier}\t${x.motif}`);
    console.error(`${f.length} banc(s) de la famille navigateur.`);
  } else {
    for (const x of f) console.log(x.fichier);
    console.error(`${f.length} banc(s) de la famille navigateur.`);
  }
}
