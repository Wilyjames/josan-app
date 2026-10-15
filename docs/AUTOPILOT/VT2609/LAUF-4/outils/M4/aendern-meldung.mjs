// ============================================================
//  M4 · LE GRELOT PARTAGÉ DE `aendern` — POURQUOI LE REGISTRE PROMET
//       UN AVIS À ONZE PORTES DONT HUIT SONT MUETTES.
//
//  CE QUE J'AVAIS ÉCRIT, ET QUI ÉTAIT FAUX. Ma file disait de trois portes du
//  registre des non-conformités : « aucun envoi d'avis dans la porte ». C'est
//  vrai au sens littéral et c'est SANS VALEUR : les trois délèguent toutes au
//  MÊME geste commun, `aendern(id, von, drole, jetzt, machen)`, et ce geste
//  SONNE — `nichtkonformitaeten.js:848`, `if (r.meldung) await melde(…)`.
//  Le registre, lui, avait suivi le délégué AVANT moi : il cite exactement
//  cette ligne 848 pour les onze portes qui passent par `aendern`. C'est la
//  leçon de `belegPruefen`, reçue une seconde fois : UNE PORTE PEUT DÉLÉGUER
//  SON GRELOT, ET « RIEN DANS LE CORPS » NE PROUVE RIEN DU TOUT.
//
//  CE QUI EST VRAIMENT EN CAUSE. Le grelot de `aendern` est CONDITIONNEL :
//  il ne part que si la fonction passée a posé un champ `meldung` dans ce
//  qu'elle rend. Huit des onze portes n'en posent aucun. Le registre attribue
//  donc à toutes les onze le grelot PARTAGÉ du geste commun, sans regarder
//  laquelle le remplit — et c'est là, et nulle part dans l'app, qu'est le
//  défaut.
//
//  LA CONDITION EST RÉFUTABLE, ET C'EST POUR CELA QU'ELLE EST ICI. Si une
//  porte muette PASSAIT le contrôle NOTIFICATION, ou si une porte sonnante
//  ÉCHOUAIT, cet outil sort à 1 et ma conclusion tombe.
//
//  LA LOI DES DEUX COLONNES, VÉRIFIÉE :
//    · LA MAISON DIT POURQUOI — `nichtkonformitaeten.js:644-659`, écrit au
//      site de la seule cloche ajoutée depuis : « c'est ici, et nulle part
//      ailleurs, que quelqu'un apprend qu'une vérification est due » et
//      « LA CLOCHE DIT LE FAIT UNE FOIS, la file porte l'état ». Le critère
//      est donc nommé : sonne l'acte qui met un DEVOIR sur un tiers.
//    · LES SŒURS FONT PAREIL — huit des onze portes du même geste commun
//      sont muettes. Ce n'est pas l'exception, c'est la règle de ce module.
//  Les deux colonnes tiennent : BRUIT DE REGISTRE, pas défaut d'app.
//
//  Lecture seule. Aucun réseau, aucune base, aucun état.
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

const SRC = join(RACINE, "src/lib/audit/nichtkonformitaeten.js");
const REGISTRE = join(RACINE, "src/diagnose/gate-sweep.json");
/** La ligne du grelot partagé, telle que le registre la cite lui-même. */
const LIGNE_DU_GRELOT = 848;

function portesDeAendern() {
  const s = readFileSync(SRC, "utf8").split("\n");
  // Les SITES D'APPEL du geste commun — pas sa déclaration : le filtre exige
  // la parenthèse de la fonction passée, que la déclaration ne porte pas.
  const sites = [];
  s.forEach((l, i) => { if (l.includes("aendern(id, von, drole, jetzt, (")) sites.push(i); });
  const estMethode = (l) => /^\s*async ([a-zA-Z]+)\s*\(/.exec(l);
  return sites.map((i) => {
    let nom = null;
    for (let j = i; j >= Math.max(0, i - 40); j--) { const m = estMethode(s[j]); if (m) { nom = m[1]; break; } }
    let fin = s.length;
    for (let j = i + 1; j < s.length; j++) { if (sites.includes(j) || estMethode(s[j])) { fin = j; break; } }
    return { nom, ligne: i + 1, pose: s.slice(i, fin).join("\n").includes("meldung:") };
  });
}

const portes = portesDeAendern();
const muettes = new Set(portes.filter((p) => !p.pose).map((p) => p.nom));
const sonnantes = new Set(portes.filter((p) => p.pose).map((p) => p.nom));

const g = JSON.parse(readFileSync(REGISTRE, "utf8"));
const promises = [];
for (const t of g.tore || []) {
  const k = ((t.kontrollen || {}).NOTIFICATION) || {};
  if (!String(t.datei || "").endsWith("nichtkonformitaeten.js")) continue;
  if (k.zeile !== LIGNE_DU_GRELOT) continue;
  const nom = String(t.porte).split(".").pop();
  promises.push({ porte: t.porte, nom, muette: muettes.has(nom),
    banc: ((k.banc || {}).stand) || null });
}

const faits = {
  _quoi: "« aucun envoi dans le corps » ne prouve rien : les trois portes délèguent à `aendern`, qui SONNE sous condition. Instruit le 15.10.2026 par M4.",
  source: "src/lib/audit/nichtkonformitaeten.js",
  grelotPartage: `src/lib/audit/nichtkonformitaeten.js:${LIGNE_DU_GRELOT} — if (r.meldung) await melde(r.meldung, r.rolleDesAktes);`,
  portesParAendern: portes.length,
  muettes: [...muettes].sort(),
  sonnantes: [...sonnantes].sort(),
  promisesParLeRegistre: promises.length,
  joueesEtMuettes: promises.filter((p) => p.muette && p.banc && p.banc !== "BLOCKED"),
  joueesEtSonnantes: promises.filter((p) => !p.muette && p.banc && p.banc !== "BLOCKED"),
  jamaisJouees: promises.filter((p) => p.banc === "BLOCKED").map((p) => p.porte),
};

// ---- LA RÉFUTATION. Toute exception sort à 1 et la conclusion tombe. ----
const ecarts = [];
for (const p of faits.joueesEtMuettes) if (p.banc !== "FAIL") ecarts.push(`${p.porte} est MUETTE et le banc dit ${p.banc} (FAIL attendu)`);
for (const p of faits.joueesEtSonnantes) if (p.banc !== "PASS") ecarts.push(`${p.porte} SONNE et le banc dit ${p.banc} (PASS attendu)`);
if (!faits.joueesEtMuettes.length) ecarts.push("aucune porte muette jouée : la condition ne se mesure sur rien");
if (!faits.joueesEtSonnantes.length) ecarts.push("aucune porte sonnante jouée : la séparation n'a pas de contre-exemple");

faits.separation = `${faits.joueesEtMuettes.length} muette(s) jouée(s) → toutes FAIL · ${faits.joueesEtSonnantes.length} sonnante(s) jouée(s) → toutes PASS`;
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "RÉFUTÉE" : "TENUE";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
