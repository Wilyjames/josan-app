// ============================================================
//  LAUF 4 · K3 (l'oracle) — LA CLEF DE L'ÉMETTEUR : qui porte la garde, et
//  qui ne la reçoit jamais.
//
//  CE QUI L'A FAIT NAÎTRE (15.10.2026). La file de M4
//  (`BEFUNDE-M4-PART-D-APP.jsonl`) porte une famille entière de rouges
//  d'idempotence — `D-IDEM-PATRON`, `D-IDEM-SANS-GARDE`, `D-IDEM-CREATION` —
//  marquée « BLOQUÉ sur la forme du correctif ». En servant cette file sur une
//  clef d'argent de l'oracle (`bueroRepository.eintragen`, rapport §18), j'ai
//  mesuré que la forme N'EST PLUS la question : elle a été tranchée par
//  Wilfrid le 14.10 — forme (a), `clientRequestId` frappée par l'ÉMETTEUR — et
//  elle est DÉJÀ POSÉE dans une partie des portes.
//
//  CE QUE CET OUTIL MESURE, et pourquoi il ne récite aucun chiffre : pour
//  chaque porte encore ouverte dans la file, il LIT le corps de la porte à son
//  propre `ort` et cherche la garde ; puis il LIT qui frappe la clef — les
//  gestes du Drehbuch et l'adaptateur de l'appelant du banc. Le trou qu'il
//  nomme est précis : UNE PORTE QUI PORTE LA GARDE ET NE REÇOIT JAMAIS DE
//  CLEF, c'est une garde inerte, et un doublon payé en silence.
//
//  POURQUOI UN OUTIL ET PAS UN BANC. Le nombre de portes gardées va CHANGER à
//  chaque correctif, dans les deux sens : un banc qui l'épinglerait rougirait
//  au premier progrès, sans qu'aucun défaut existe — exactement le faux témoin
//  que la coordination m'a appris à ne plus écrire. L'outil, lui, SORT 1 tant
//  qu'une garde reste inerte, et 0 le jour où plus aucune ne l'est.
//
//  CE QU'IL NE DIT PAS, et il faut le lire avant de s'en servir : il lit du
//  TEXTE, pas un comportement. « Garde posée » veut dire que le corps de la
//  porte nomme `clientRequestId`, pas que la garde mord — pour `eintragen` et
//  `kfzKostenSpeichern` le mordant est prouvé au banc
//  (`src/__tests__/lauf4/k3-buero-idem-befund.test.js`), pour les seize autres
//  il reste à prouver une par une. Et le remède qu'il propose est une RÈGLE
//  pour l'appelant du banc (lot K2), que ce fichier n'écrit pas.
//
//    node scripts/v10/lauf4/k3-clef-emetteur.mjs
//    node scripts/v10/lauf4/k3-clef-emetteur.mjs --json
//
//  Code de sortie : 0 si aucune garde n'est inerte, 1 sinon.
// ============================================================
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..");
const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const FILE = join(LAUF4, "BEFUNDE-M4-PART-D-APP.jsonl");
const DREHBUCH = join(LAUF4, "drehbuch");
const AUFRUFER = join(RACINE, "scripts", "v10", "lauf4", "banc", "aufrufer.mjs");

/** Le nom du champ de la clef : l'idiome de la maison, un seul pour toutes. */
const CLEF = "clientRequestId";
/** Les familles de la file qui relèvent de cette garde. */
const FAMILLES = /^D-IDEM-(PATRON|SANS-GARDE|CREATION)$/;

const lignes = (p) => (existsSync(p) ? readFileSync(p, "utf8").split("\n") : null);
const cache = new Map();
const lire = (p) => { if (!cache.has(p)) cache.set(p, lignes(p)); return cache.get(p); };

/**
 * LE CORPS D'UNE PORTE, ET RIEN QUE LUI.
 *
 * LA PREMIÈRE VERSION ÉTAIT FAUSSE ET JE LA DIS, parce que l'erreur est
 * instructive : je coupais le fichier sur `\n  async <nom>` en gardant le
 * morceau 0. Or la déclaration de la porte EST un `async <nom>(` : le morceau 0
 * était donc ce qui PRÉCÈDE la porte, vide ou presque. Le balayage a rendu
 * « sans garde » pour deux portes dont j'avais lu la garde de mes yeux dix
 * minutes plus tôt. UN OUTIL QUI CONTREDIT UNE LECTURE DIRECTE EST L'OUTIL QUI
 * A TORT : on cherche donc la déclaration PAR SON NOM autour de la ligne que la
 * file nomme, et on s'arrête à la déclaration SUIVANTE.
 */
export function gardeDe(ort, nom) {
  // `ort` peut s'écrire « façade X.js:n, corps Y.js:m » : le corps est le DERNIER.
  const m = [...String(ort).matchAll(/([^\s,]+\.js):(\d+)/g)];
  if (!m.length) return { etat: "ort sans fichier" };
  const f = join(RACINE, m[m.length - 1][1]);
  const no = Number(m[m.length - 1][2]) - 1;
  const L = lire(f);
  if (!L) return { etat: "fichier absent" };
  const decl = new RegExp(`(^|[^a-zA-Z])${nom}\\s*\\(`);
  let debut = -1;
  // ±150 ET NON ±40 : les `ort` de la file sont parfois une FAÇADE ou une ligne
  // voisine — `fahrzeugDokumentAnlegen` est annoncé à :984 et déclaré à :1038. Le prix
  // de la fenêtre large est qu'un homonyme pourrait être attrapé : c'est pourquoi
  // l'outil REND la ligne qu'il a retenue, pour qu'on puisse le vérifier.
  for (let d = 0; d <= 150 && debut < 0; d++)
    for (const i of [no - d, no + d]) {
      if (i < 0 || i >= L.length) continue;
      if (decl.test(L[i])) { debut = i; break; }
    }
  if (debut < 0) return { etat: "déclaration non retrouvée" };
  let fin = L.length;
  for (let i = debut + 1; i < Math.min(L.length, debut + 400); i++)
    if (/^\s{0,4}(async\s+)?[a-zA-Z_$][\w$]*\s*\(.*\)\s*\{\s*$/.test(L[i])
      || /^\s{0,2}(export\s+)?(async\s+)?function\s/.test(L[i])) { fin = i; break; }
  const texte = L.slice(debut, fin).join("\n");
  return { etat: texte.includes(CLEF) ? "garde" : "sans garde",
    ligne: debut + 1, longueur: fin - debut };
}

/** Qui frappe la clef : les gestes du Drehbuch, porte par porte. */
export function gestesParPorte(dir = DREHBUCH) {
  const parTor = new Map();
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    let j; try { j = JSON.parse(readFileSync(join(dir, f), "utf8")); } catch { continue; }
    const liste = Array.isArray(j) ? j : (j.gesten || j.schritte || j.eintraege || []);
    if (!Array.isArray(liste)) continue;
    for (const g of liste) {
      if (!g.tor) continue;
      if (!parTor.has(g.tor)) parTor.set(g.tor, { gestes: 0, avecClef: 0 });
      const o = parTor.get(g.tor);
      o.gestes++;
      if (JSON.stringify(g.eingabe || {}).includes(CLEF)) o.avecClef++;
    }
  }
  return parTor;
}

/** Et l'adaptateur de l'appelant : en frappe-t-il une pour cette porte ? */
export function adaptateurDe(src, tor) {
  const i = src.indexOf(`"${tor}"`);
  if (i < 0) return "pas d'adaptateur";
  return src.slice(i, i + 900).includes(CLEF) ? "adaptateur avec clef" : "adaptateur sans clef";
}

export function mesurer() {
  const brut = readFileSync(FILE, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const ouverts = brut.filter((x) => x.defaut && FAMILLES.test(x.defaut) && !x.clos);
  const parTor = gestesParPorte();
  const src = readFileSync(AUFRUFER, "utf8");
  const portes = ouverts.map((x) => {
    const nom = x.tor.includes(".") ? x.tor.split(".").pop() : x.tor;
    const g = gardeDe(x.ort, nom);
    const d = parTor.get(x.tor) || { gestes: 0, avecClef: 0 };
    const a = adaptateurDe(src, x.tor);
    const recoitUneClef = d.avecClef > 0 || a === "adaptateur avec clef";
    return { tor: x.tor, defaut: x.defaut, ort: x.ort, rouges: x.gestes || 0,
      garde: g.etat, gardeLigne: g.ligne || null,
      gestes: d.gestes, gestesAvecClef: d.avecClef, adaptateur: a,
      inerte: g.etat === "garde" && d.gestes > 0 && !recoitUneClef };
  });
  const somme = (f) => portes.filter(f).reduce((s, p) => s + p.rouges, 0);
  return { portes,
    total: { portes: portes.length, rouges: somme(() => true) },
    gardees: { portes: portes.filter((p) => p.garde === "garde").length, rouges: somme((p) => p.garde === "garde") },
    sansGarde: { portes: portes.filter((p) => p.garde === "sans garde").length, rouges: somme((p) => p.garde === "sans garde") },
    illisibles: portes.filter((p) => !["garde", "sans garde"].includes(p.garde)),
    inertes: { portes: portes.filter((p) => p.inerte).length, rouges: somme((p) => p.inerte) },
  };
}

const m = mesurer();
if (process.argv.includes("--json")) {
  console.log(JSON.stringify(m, null, 1));
} else {
  for (const p of [...m.portes].sort((a, b) => b.rouges - a.rouges)) {
    console.log(`${String(p.rouges).padStart(3)} ${(p.inerte ? "GARDE INERTE" : p.garde.toUpperCase()).padEnd(14)}`
      + ` ${p.adaptateur.padEnd(21)} gestes ${String(p.gestes).padStart(3)} dont clef ${p.gestesAvecClef}`
      + `  ${p.defaut.padEnd(18)} ${p.tor}${p.gardeLigne ? ` (lu à :${p.gardeLigne})` : ""}`);
  }
  console.log(`\nFAMILLE D-IDEM encore ouverte : ${m.total.portes} portes, ${m.total.rouges} gestes rouges`);
  console.log(` garde DÉJÀ POSÉE dans l'app : ${m.gardees.portes} portes, ${m.gardees.rouges} gestes`);
  console.log(` encore SANS garde           : ${m.sansGarde.portes} portes, ${m.sansGarde.rouges} gestes`);
  if (m.illisibles.length) console.log(` non lisibles par cet outil  : ${m.illisibles.length} portes (${m.illisibles.map((p) => p.tor).join(", ")})`);
  console.log(` GARDE INERTE — posée, jamais reçue de clef : ${m.inertes.portes} portes, ${m.inertes.rouges} gestes`);
  console.log(`\nLA RÈGLE QUI LES COUVRE TOUTES, chez l'appelant du banc (lot K2, que je ne touche pas) :`);
  console.log(`  pour toute porte dont le corps nomme \`${CLEF}\`, passer`);
  console.log(`  \`${CLEF}: eingabe.${CLEF} || \\\`banc:\${ctx.geste.id}\\\`\``);
  console.log(`  — un seul champ pour les ${m.gardees.portes} portes, c'est l'idiome de la maison ;`);
  console.log(`  et \`banc:<id du geste>\` est la bonne clef pour DOUBLE CLICK et IDEMPOTENCE,`);
  console.log(`  qui rejouent LE MÊME geste, tandis que deux gestes différents gardent des clefs différentes.`);
}
process.exit(m.inertes.portes ? 1 : 0);
