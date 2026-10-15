// ============================================================
//  LAUF 4 · K9 · LE CATALOGUE DES RECETTES, PAR FAMILLE (Wortlaut 540, Wortlaut 541).
//
//  QUESTION DE K7, LE 12.10 : un geste à porte sans recette propre, est-ce que
//  le joueur trouve ses pas ailleurs ? Mesure : 877 gestes convertis, 621 sans
//  pas, mais SEIZE familles seulement (`rz-el-schicht` 77 gestes,
//  `rz-ma-schicht` 77, `rz-el-durchfuehrung` 77…). Écrire 621 listes de pas
//  quand le même geste se répète avec d'autres valeurs n'est pas du travail,
//  c'est de la copie. La maison a d'ailleurs toujours fait l'inverse : une
//  recette PAR FAMILLE (`scripts/v10/schirm/proben/rz-el-schicht.schirm.mjs`),
//  nourrie des valeurs du geste.
//
//  CE CATALOGUE DIT DONC LES PAS UNE FOIS PAR FAMILLE, et le geste n'apporte
//  que ses valeurs. Un fichier par famille :
//    scripts/v10/lauf4/ecran/rezepte/<familie>.json
//    {
//      "familie": "rz-el-schicht",
//      "schirm":  "plan",                    l'écran de départ, si le geste n'en dit pas
//      "braucht": ["maId", "baustelle", "von", "bis"],
//      "toren":   ["planungRepository.writeWeekZusammengefuehrt"],
//      "schritte": [ { "warte": "wochenplan.raster" }, { "fuelle": "k2-name", "wert": "$eingabe.maId" } ],
//      "anmerkung": "d'où viennent ces ancres (la recette de la maison, fichier:ligne)"
//    }
//
//  TROIS GARDES, parce qu'un gabarit appliqué à un geste qu'il ne va pas
//  CLIQUERAIT et donc ÉCRIRAIT :
//  1. l'appariement est NOMMÉ, jamais devine : par `rezept.familie` exacte ;
//     à défaut, par `tor` si UNE SEULE famille déclare ce tor (deux : rien) ;
//  2. le gabarit dit ce qu'il EXIGE du geste (`braucht`) ; une valeur qui
//     manque n'est pas remplacée par du vide : le geste est refusé, cause
//     `rezept`, et la valeur manquante est nommée ;
//  3. la preuve porte le gabarit qui a joué (`lu.rezept` = « katalog:<familie> »),
//     pour qu'un rouge se lise contre le bon gabarit.
//
//  Les ancres d'un gabarit se LISENT dans la recette de la maison de cette
//  famille ; elles ne s'inventent pas. Un gabarit faux est pire qu'un gabarit
//  absent : c'est pourquoi ce dossier naît VIDE, et chaque famille y entre
//  avec sa note d'origine.
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { zitiertePfade, leerbarePfade } from "./schritte.mjs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const REZEPTE_DIR = join(dirname(fileURLToPath(import.meta.url)), "rezepte");

/**
 * LA FORME D'UN NOM DE FAMILLE — une seule définition, dans tout le module.
 *
 * 15.10.2026 au soir, décision de la coordination après ma mesure des 75.
 * Cette forme vivait écrite à la main dans `pruefeRezept` seulement, et
 * `rezeptFuerGeste` coupait sur « familie nommée » SANS la consulter : deux
 * fonctions du même fichier lisaient la même chaîne avec deux définitions du
 * mot « famille », et l'instrument refusait comme « famille inconnue » ce que
 * son propre validateur déclare ne pas pouvoir être une famille du tout
 * (`be/mitarbeiter-3.mjs` → « familie invalide »). Un instrument qui définit un
 * mot autrement à deux endroits de lui-même ne mesure ni l'un ni l'autre, donc
 * la forme est ici, exportée, et les trois fonctions la lisent.
 *
 * Le `/` et le `.` sont refusés : c'est ce qui rend la forme d'une famille et
 * celle d'un CHEMIN disjointes, et c'est ce qui permet au discriminant de
 * `rezeptFuerGeste` d'exister. DETTE NOMMÉE (coordination, 15.10) : les deux
 * métiers du champ `rezept.familie` — « quelle famille de gabarits » (ici) et
 * « où vit la recette de la maison » (`outils/K5/gen.mjs:543`, qui y écrit le
 * chemin de la recette) — ne se séparent pour de bon que par un champ à part,
 * et c'est une décision de schéma. Le jour où une recette de la maison
 * s'appellera sans `/` ni `.mjs`, ce discriminant se retrompera.
 */
export const FAMILIEN_FORM = /^[a-z0-9][a-z0-9_-]{0,60}$/i;

/** Vrai si cette chaîne PEUT être une famille du catalogue (forme seule). */
export function istFamilienName(x) {
  return FAMILIEN_FORM.test(String(x || ""));
}

/** Les fautes d'un gabarit (vide = utilisable). */
export function pruefeRezept(r, datei = "") {
  const f = [];
  const nenne = (m) => f.push(`${datei}${datei ? " : " : ""}${m}`);
  if (!r || typeof r !== "object") { nenne("le gabarit n'est pas un objet"); return f; }
  if (!istFamilienName(r.familie)) nenne(`familie invalide : ${r.familie}`);
  if (!Array.isArray(r.schritte) || !r.schritte.length) nenne("schritte est une liste non vide");
  for (const k of ["braucht", "toren"]) if (r[k] !== undefined && !Array.isArray(r[k])) nenne(`${k} est une liste`);
  if (!r.anmerkung) nenne("anmerkung absente : un gabarit dit d'où viennent ses ancres (la recette de la maison, fichier:ligne)");
  return f;
}

/** Lit le catalogue. Rend { rezepte: Map<familie, gabarit>, fehler }.
 *
 *  12.10.2026, K7 — UN DOSSIER NUL N'EST PAS UN DOSSIER VIDE. Le défaut par
 *  paramètre ne prend que pour `undefined` : les deux CLI passaient le `null`
 *  que leur `arg(nom, undefined)` rend quand le drapeau est absent, et
 *  `existsSync(null)` rend `false` sans rien dire. Le catalogue revenait donc
 *  VIDE chaque fois qu'on ne nommait pas `--rezepte`, et le juge accusait
 *  « aucun gabarit ne déclare la porte … » sans l'avoir ouvert. Un dir nul,
 *  vide ou absent vaut maintenant le dossier de la maison ; un chemin DONNÉ
 *  qui n'existe pas rend toujours un catalogue vide, sans faute (c'est ce que
 *  le banc `ecran-rezepte.test.js` mesure). */
export function katalogLesen(dir = REZEPTE_DIR) {
  const rezepte = new Map();
  const fehler = [];
  const ort = dir || REZEPTE_DIR;
  if (!existsSync(ort)) return { rezepte, fehler };
  for (const datei of readdirSync(ort).filter((n) => n.endsWith(".json")).sort()) {
    let r;
    try { r = JSON.parse(readFileSync(join(ort, datei), "utf8")); }
    catch (e) { fehler.push(`${datei} : JSON illisible (${e.message})`); continue; }
    const f = pruefeRezept(r, datei);
    if (f.length) { fehler.push(...f); continue; }
    if (`${r.familie}.json` !== datei) fehler.push(`${datei} : le fichier porte le nom de sa famille (${r.familie}.json)`);
    if (rezepte.has(r.familie)) { fehler.push(`${datei} : famille en double (${r.familie})`); continue; }
    rezepte.set(r.familie, r);
  }
  return { rezepte, fehler };
}

/** Les valeurs qu'un gabarit exige et que le geste ne porte pas. */
export function fehlendeWerte(rezept, geste) {
  const e = (geste && geste.eingabe) || {};
  // `braucht`, PLUS les chemins que les pas du gabarit citent eux-mêmes
  // (`${eingabe.id}`) : son auteur n'a pas à les répéter dans `braucht`, et un
  // gabarit qui cite une valeur absente refuse le geste au lieu de viser une
  // ancre à trou.
  const zitiert = new Set();
  for (const s of rezept.schritte || []) {
    for (const k of Object.keys(s || {})) for (const pfad of zitiertePfade(s[k])) zitiert.add(pfad.split(".")[0]);
  }
  const alle = [...new Set([...(rezept.braucht || []), ...zitiert])];
  // UNE CHAÎNE VIDE N'EST PAS UNE ABSENCE : un contrôle MISSING REASON porte
  // exprès `grund: ""` pour prouver que l'app refuse sans motif. La compter
  // comme manquante faisait tomber ces gestes de jouables à fautifs (mesure
  // de CET, 12.10 au soir).
  //
  // 15.10 au soir — ET UN `null` ÉCRIT DANS UN CHAMP NE L'EST PAS NON PLUS.
  // Même faute d'un étage au-dessus : `null` était compté comme l'absence de
  // la valeur alors que, sur un champ, il EST la valeur — « ce champ doit finir
  // vide ». Le cas qui l'a montré est écrit dans le gabarit lui-même
  // (`rezepte/tor-fuhrparkRepository-einstellungenSpeichern.json`, note
  // « Doute : la variante ok ohne-r2 porte null/null (remise au standard) et
  // tomberait en « exige des valeurs » ») : le RÜCKWEG R2 de cette porte pose
  // 7,5 et 10,5, puis repose les valeurs d'origine PAR LA MÊME PORTE. Sa
  // remise à zéro est le geste, et mon compteur la refusait comme un oubli.
  // Mesuré sur la fenêtre : UN geste change (181 « exige des valeurs » → 180),
  // et c'est exactement celui-là.
  //
  // Le périmètre est celui de `leerbarePfade` : un chemin que les pas ne citent
  // QUE comme la valeur d'un `fuelle`. Ailleurs — une ancre, un `waehle`, une
  // interpolation — `null` ne désigne rien, et reste une absence. Une clef
  // ABSENTE reste une absence partout : seul le `null` écrit vaut une décision.
  const leerbar = leerbarePfade(rezept.schritte || []);
  // (`e[k] === null` dit déjà que la clef EST là : `undefined` couvre l'oubli.)
  return alle.filter((k) => e[k] === undefined || (e[k] === null && !leerbar.has(k)));
}

/**
 * Le gabarit d'un geste. Rend null si aucun ne le réclame, sinon
 * { rezept, quelle, fehlt } : `fehlt` non vide veut dire « ce gabarit est le
 * bon, mais le geste ne porte pas tout ce qu'il exige ».
 */
export function rezeptFuerGeste(geste, katalog) {
  if (!katalog || !katalog.size) return null;
  const familie = geste && geste.rezept && geste.rezept.familie;
  if (familie && katalog.has(familie)) {
    const r = katalog.get(familie);
    return { rezept: r, quelle: `katalog:${r.familie}`, fehlt: fehlendeWerte(r, geste) };
  }
  // LA GARDE, ET SON PÉRIMÈTRE. Un nom de famille inconnu COUPE : le geste a
  // nommé sa recette, et lui en substituer une autre rendrait un verdict
  // fabriqué, vert la plupart du temps. Mesuré sur les 28 jours : retirer cette
  // garde ferait jouer 530 gestes par un gabarit qu'ils n'ont pas demandé, pour
  // n'en débloquer que 75 — la coordination l'a refusé, et elle avait raison.
  //
  // MAIS UN NOM QUI N'A PAS LA FORME D'UNE FAMILLE N'EST PAS UNE FAMILLE
  // INCONNUE : c'est une CITATION, celle de la recette de la maison où vit
  // l'acte métier (`be/<lot>.mjs`, `rz-<recette>`), et `pruefeRezept` refuse
  // cette forme comme famille, donc aucun gabarit ne pourra JAMAIS porter ce
  // nom. Couper dessus, c'était attendre un fichier impossible. Mesure du
  // 15.10 : 858 gestes sur 858 citant un `be/<lot>.mjs` portent un `anker` qui
  // EST une clef GESTE/SAAT du lot nommé — ces citations sont exactes, elles
  // font un autre métier. Elles laissent donc la voie de la porte ouverte ;
  // un nom BIEN FORMÉ et absent du catalogue, lui, coupe toujours.
  if (familie && istFamilienName(familie)) return null;
  const tor = geste && geste.tor;
  if (!tor) return null;
  const kandidaten = [...katalog.values()].filter((r) => (r.toren || []).includes(tor));
  if (kandidaten.length !== 1) return null;                   // deux gabarits pour une porte : on ne choisit pas
  const r = kandidaten[0];
  return { rezept: r, quelle: `katalog:${r.familie} (par la porte ${tor})`, fehlt: fehlendeWerte(r, geste) };
}

/**
 * LE REFUS NOMMÉ, quand un geste du Drehbuch n'a pas de recette d'écran.
 *
 * Demande du dirigeant de la phase F (12.10) : « refus nommé, pas
 * d'improvisation ». Un exécuteur générique qui devine un clic est pire qu'un
 * exécuteur qui s'arrête : il clique dans le monde du test, et son vert ne
 * veut plus rien dire. Il n'y a donc QUE les trois chemins de la §1 du
 * K9-REPONSES, et quand aucun ne mène à des pas, ce refus dit lequel a été
 * essayé, pourquoi il n'a pas abouti, et ce qu'il faut écrire pour qu'il
 * aboutisse. PURE : aucun navigateur, aucune base.
 *
 * Rend { ursache: "rezept", klasse: "I", anker, grund }.
 */
export function rezeptFehlt(geste, katalog = null) {
  const r = (geste && geste.rezept) || {};
  const e = (geste && geste.eingabe) || {};
  const liste = (x) => (Array.isArray(x) && x.length ? "présent" : "absent");
  const essais = [`rezept.schritte ${liste(r.schritte)}`, `eingabe.schritte ${liste(e.schritte)}`];
  const familie = r.familie || null;
  const n = katalog ? katalog.size : 0;
  const familien = katalog ? [...katalog.keys()] : [];
  // LE REFUS DIT CE QUI A ÉTÉ ESSAYÉ, DONC IL SUIT LA GARDE (`rezeptFuerGeste`).
  // Un nom qui n'a pas la forme d'une famille n'a jamais été cherché au
  // catalogue — aucun gabarit ne peut porter ce nom — et la voie de la porte a
  // été essayée pour lui : le refus doit le dire ainsi, au lieu de réclamer un
  // fichier `rezepte/be/<lot>.mjs.json` qui ne pourrait pas être lu.
  const alsFamilie = !!familie && istFamilienName(familie);
  if (!familie) essais.push("rezept.familie non nommée");
  else if (!alsFamilie) {
    essais.push(`« ${familie} » n'a pas la forme d'une famille (ni « / » ni « . ») : lu comme la CITATION`
      + " de la recette de la maison, pas comme un gabarit — la recherche est passée par la porte");
  } else if (!katalog || !katalog.has(familie)) {
    essais.push(`la famille « ${familie} » n'est pas au catalogue (${n} famille(s) chargée(s)${n ? ` : ${familien.join(", ")}` : ""})`);
  }
  const tor = (geste && geste.tor) || null;
  if (!alsFamilie) {
    if (!tor) essais.push("aucune porte : la recherche par la porte ne s'applique pas");
    else {
      const k = katalog ? [...katalog.values()].filter((x) => (x.toren || []).includes(tor)) : [];
      essais.push(k.length === 0
        ? `aucun gabarit ne déclare la porte ${tor}`
        : `${k.length} gabarits déclarent la porte ${tor} (${k.map((x) => x.familie).join(", ")}) : on ne choisit pas`);
    }
  }
  const anker = [...new Set([...(r.anker || []), ...((geste && geste.anker) || [])].filter((a) => typeof a === "string" && a.trim()))];
  const schreiben = alsFamilie
    ? `écrire le gabarit scripts/v10/lauf4/ecran/rezepte/${familie}.json (ses ancres se LISENT dans la recette de la maison de cette famille)`
    : familie
      ? `écrire un gabarit pour la porte ${tor || "(aucune)"} — ses ancres se LISENT dans ${familie}, que le geste cite — ou poser ses pas dans rezept.schritte`
      : "poser rezept.familie sur le geste, ou ses pas dans rezept.schritte";
  return {
    ursache: "rezept", klasse: "I", anker,
    grund: `aucune recette d'écran : ${essais.join(" ; ")}. L'exécuteur générique ne devine pas un geste`
      + " (ni par son id, ni par les mots de son texte, ni par le nom de sa porte, ni en lisant une recette de la maison au vol)"
      + `. À écrire : ${schreiben}.`
      + (anker.length
        ? ` Ses ${anker.length} ancre(s) nommée(s) (${anker.join(", ")}) suffisent au jeu à blanc, pas au jeu réel.`
        : " Et il ne nomme pas une seule ancre : même à blanc, il ne se traverse pas."),
  };
}
