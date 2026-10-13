// ============================================================
//  LAUF 4 · LE DÉTECTEUR DE COMPTEURS EN DUR NEUFS.
//
//  LA LOI QUI L'IMPOSE : une famille déclarée close se rouvre si sa règle
//  n'est pas dans une GARDE. Celle des compteurs en dur a été fermée DEUX
//  fois — au train 9, puis par la clôture des 149 conversions PLAN_TAG,
//  « zéro conversion restante » — et un compteur neuf est quand même
//  apparu (`ecran-probe` ③, un geste écarté par un autre lot a fait
//  rougir une assertion qui comparait un littéral à un corpus relu). Les
//  trois étages ont été appliqués comme des CONVERSIONS, jamais posés
//  comme une GARDE : rien n'empêchait le suivant.
//
//  CE FICHIER REPREND, SANS LA RÉÉCRIRE À CÔTÉ, l'algorithme déjà posé et
//  auto-vérifié par K9 (src/__tests__/lauf4/ecran-befehle.test.js ⑮, « LA
//  GARDE DE LA FAMILLE »), scopée à ses treize fichiers « ecran-* ». Celui-
//  ci couvre LE RESTE de src/__tests__/lauf4 — la famille entière, pas une
//  seconde mesure indépendante du même symptôme.
//
//  CE QUI MORD : `expect(...).toBe(N)` / `.toEqual(N)` / `.toHaveLength(N)`
//  avec N à deux chiffres ou plus, OU N dans 2..9 — zéro et un sont des
//  LOIS (« aucune faute », « exactement un résultat »), jamais chiffrés —
//  ET SEULEMENT quand cette ligne cite, PAR SON NOM, une variable posée
//  par l'appel D'UN LECTEUR DU CORPUS RÉEL (liesDrehbuch(), sans argument
//  ou avec `undefined` — le dossier réel par défaut ; `liesDrehbuch(dir)`,
//  avec un dossier donné par LE BANC lui-même, ne compte pas : c'est un
//  gabarit de synthèse, jamais un corpus).
//
//  CE QUI NE MORD JAMAIS, nommé plutôt que caché : `toBeGreaterThanOrEqual`
//  / `toBeLessThanOrEqual` (des PLANCHERS et des PLAFONDS, le troisième
//  étage du triage, EXPRESSÉMENT autorisés — une garde qui mord sur eux ne
//  serait gardée par personne) ; une comparaison entre deux valeurs
//  calculées (`toBe(r.anzahl)`) puisque rien n'y est un littéral ; et les
//  lecteurs appelés avec un argument explicite (fixture de synthèse).
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = join(ICI, "..", "..", "..");
export const BANCS = join(RACINE, "src", "__tests__", "lauf4");

/** Les noms de lecteurs du corpus RÉEL, vérifiés un par un dans ce dépôt :
 *  chacun lit l'app/le Drehbuch/un registre quand on l'appelle SANS
 *  argument (ou `undefined`), et une fixture de synthèse quand on lui en
 *  donne un. La liste de K9 (ecran-*) ; jamais une devinette : chaque nom
 *  a été lu dans son fichier avant d'entrer ici. */
export const LESER_NOMS = [
  "liesDrehbuch", "inventarLesen", "katalogLesen", "p5TuerenLesen",
  "tabellenMessen", "probeTag", "probeFenster", "leseplanBauen",
];
// LES LECTEURS AJOUTÉS CETTE NUIT (M7) PRENNENT UN OBJET POUR AUTRE CHOSE
// QU'UN DÉFAUT : `erzeugeKontrollen({ sweep, fakten })` et `balayer({...})`
// REÇOIVENT une surcharge du catalogue ou des dossiers, pas une option qui
// laisse le réel en place (vérifié : c'est exactement comme ça que le
// banc de l'invariant du motif vide a cassé une clé exprès). Un objet
// passé à CES noms-là est donc une fixture, jamais le corpus réel — seuls
// `()` et `(undefined)` comptent pour eux.
export const LESER_NOMS_STRICTS = ["erzeugeKontrollen", "invariantenLesen", "balayer"];
const LESER = new RegExp(`\\b(${LESER_NOMS.join("|")})\\s*\\(\\s*(\\)|\\{|undefined)`);
const LESER_STRICT = new RegExp(`\\b(${LESER_NOMS_STRICTS.join("|")})\\s*\\(\\s*(\\)|undefined)`);
const LESER_FENSTER = /\bpruefeFenster\s*\(\s*(\)|undefined)/;
// ZÉRO ET UN SONT DES LOIS : seuls deux et au-delà chiffrent.
const ZAHL = /\b(toBe|toEqual|toHaveLength)\(\s*-?(\d{2,}|[2-9])\b/;

/** Les littéraux de corpus trouvés dans UN texte de banc. Même algorithme
 *  que K9 (ecran-befehle.test.js ⑮), étendu à la liste de lecteurs
 *  ci-dessus. `fichier` n'est qu'un nom pour le rapport. */
export function scan(fichier, inhalt) {
  const fautes = [];
  const zeilen = inhalt.split("\n");
  let imBlock = false, draussen = [], blockZeile = 0;
  for (const [i, z] of zeilen.entries()) {
    const code = z.replace(/\/\/.*$/, "");
    if (/^\s*it\(/.test(code)) { imBlock = true; draussen = []; blockZeile = i + 1; }
    if (!imBlock) continue;
    if (LESER.test(code) || LESER_STRICT.test(code) || LESER_FENSTER.test(code)) {
      const m = /(?:const|let|var)\s*(?:\{([^}]*)\}|([A-Za-z_$][\w$]*))\s*=/.exec(code);
      if (m) for (const nom of (m[1] || m[2]).split(",")) {
        const n2 = nom.split(":").pop().trim();
        if (n2) draussen.push(n2);
      }
    }
    if (!/^\s*expect\(/.test(code)) continue;
    if (!draussen.length || !ZAHL.test(code)) continue;
    if (!draussen.some((nom) => new RegExp(`\\b${nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(code))) continue;
    fautes.push(`${fichier}:${i + 1} (épreuve ouverte l. ${blockZeile}) : ${code.trim().slice(0, 110)}`);
  }
  return fautes;
}

/** Le balayage complet de src/__tests__/lauf4 — la famille ENTIÈRE, K9
 *  comprise : deux lectures indépendantes du même fichier, par deux gardes
 *  qui ne se parlent pas, sont la redondance qu'on ne supprime jamais. */
export function balayerCompteurs(dossier = BANCS) {
  return readdirSync(dossier).filter((n) => n.endsWith(".test.js")).sort()
    .flatMap((datei) => scan(datei, readFileSync(join(dossier, datei), "utf8")));
}

function main() {
  const fautes = balayerCompteurs();
  if (!fautes.length) { console.log("LAUF 4 · détecteur de compteurs neufs : 0 trouvé."); return; }
  console.log(`LAUF 4 · détecteur de compteurs neufs : ${fautes.length} trouvé(s).\n`);
  for (const f of fautes) console.log(`  ${f}`);
  process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
