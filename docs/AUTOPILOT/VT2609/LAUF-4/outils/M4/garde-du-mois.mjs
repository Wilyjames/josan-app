// ============================================================
//  M4 · QUELLE GARDE DE MOIS CHAQUE PORTE APPELLE-T-ELLE VRAIMENT ?
//
//  POURQUOI, ET C'EST UN ROUGE À MOI. `RAPPORTS/M4-CLOSED-MONTH.md` ① accuse
//  ONZE portes de n'appeler « AUCUN garde de mois », sur la foi d'une LISTE DE
//  NOMS ÉCRITE À LA MAIN : `monatSperrePruefen`, `monatsWache`, `wennOffen`,
//  `istGeschlossen`, `monatGesperrt`. D2 a montré que `lnManagementRepository.neuZuordnen`
//  a bien une garde — elle s'appelle **`lnMonatVerriegelt`**, et ce nom n'est
//  PAS dans ma liste. Mon propre moteur citait déjà `rechnungMonatVerriegelt`
//  ailleurs : **mon rapport et mon moteur se contredisaient, et j'ai publié
//  onze accusations sur le rapport.**
//
//  ET L'AVERTISSEMENT DE D2 EST LE CŒUR : vérifier le NOM sur LES DIX AUTRES
//  avant d'en « corriger » une seule, sinon une liste incomplète fabrique dix
//  fausses accusations. On ne corrige donc pas la liste : ON LA SUPPRIME.
//
//  LA MÉTHODE : le corps de chaque porte est lu, TOUS ses appels sont relevés,
//  et le VOCABULAIRE DES GARDES SORT DES DONNÉES (tout appel dont le nom porte
//  monat/verriegel/sperre/gesperrt/geschlossen/wache/offen). Aucune liste
//  d'avance : l'outil rend ce qu'il a lu, et nomme ce qu'il n'a pas pu lire.
//
//  Lecture seule, et comptes de lecture d'abord : SORT À 1 si un corps de porte
//  n'est pas lisible — un « aucune garde » rendu par un lecteur aveugle
//  ressemble trait pour trait à un « aucune garde » du monde.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

const g = JSON.parse(readFileSync(join(RACINE, "src/diagnose/gate-sweep.json"), "utf8"));
/** Le vocabulaire n'est pas une liste de gardes : c'est un FILET à mots. */
const MOT_DE_GARDE = /monat|verriegel|sperre|gesperrt|geschlossen|wache|offen|abgeschlossen/i;
const DECLARE = [
  /^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(/,
  /^\s*(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(/,
  /^\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{/,
  /^\s*(?:async\s+)?(\w+)\s*\(/,
];

const cache = new Map();
const lire = (f) => {
  if (cache.has(f)) return cache.get(f);
  const p = join(RACINE, f);
  const v = existsSync(p) ? readFileSync(p, "utf8").split("\n") : null;
  cache.set(f, v); return v;
};

/** Le corps d'une déclaration : de sa ligne jusqu'à l'équilibre des accolades. */
function corpsEntier(a, i0) {
  let acc = 0, demarre = false, fin = i0;
  for (let i = i0; i < Math.min(a.length, i0 + 400); i++) {
    for (const c of a[i]) {
      if (c === "{") { acc++; demarre = true; }
      else if (c === "}") acc--;
    }
    fin = i;
    if (demarre && acc <= 0) return { lignes: a.slice(i0, fin + 1), de: i0 + 1, a: fin + 1 };
  }
  return demarre ? { lignes: a.slice(i0, fin + 1), de: i0 + 1, a: fin + 1, nonFerme: true } : null;
}

/** Toutes les déclarations d'un nom dans un fichier (façade ET corps). */
function declarationsDe(a, nom) {
  const out = [];
  for (let i = 0; i < a.length; i++) {
    for (const r of DECLARE) {
      const m = r.exec(a[i]);
      if (m && (m[1] === nom || m[1].toLowerCase().endsWith(nom.toLowerCase()))) { out.push(i); break; }
    }
  }
  return out;
}

const vu = { portesAvecClosedMonth: 0, corpsLus: 0, corpsIllisibles: [] };
const parPorte = [];
const vocabulaire = new Map();

for (const t of g.tore || []) {
  if (!(t.kontrollen || {})["CLOSED MONTH"]) continue;
  vu.portesAvecClosedMonth++;
  const f = t.datei, z = Number(t.zeile);
  const a = f ? lire(f) : null;
  if (!a) { vu.corpsIllisibles.push({ porte: t.porte, pourquoi: `fichier illisible : ${f}` }); continue; }
  const nom = String(t.porte).split(".").pop();
  const sites = declarationsDe(a, nom);
  if (!sites.length) { vu.corpsIllisibles.push({ porte: t.porte, pourquoi: `aucune déclaration de « ${nom} » dans ${f}` }); continue; }
  // TOUTES les déclarations du nom : la façade ET le corps (leçon des 197 façades).
  const appels = new Map();
  const ou = [];
  for (const s of sites) {
    const c = corpsEntier(a, s);
    if (!c) continue;
    ou.push(`${f}:${c.de}-${c.a}`);
    for (const l of c.lignes) {
      for (const m of l.matchAll(/([A-Za-z_][\w.]*)\s*\(/g)) {
        const n = m[1].split(".").pop();
        appels.set(n, (appels.get(n) || 0) + 1);
      }
    }
  }
  vu.corpsLus++;
  const gardes = [...appels.keys()].filter((n) => MOT_DE_GARDE.test(n) && n !== nom).sort();
  for (const n of gardes) vocabulaire.set(n, (vocabulaire.get(n) || 0) + 1);
  parPorte.push({ porte: t.porte, modul: t.modul || null,
    registre: ((t.kontrollen["CLOSED MONTH"] || {}).stand) || null,
    banc: (((t.kontrollen["CLOSED MONTH"] || {}).banc) || {}).stand || null,
    corps: ou, gardesAppelees: gardes });
}

// LA LISTE QUE MON RAPPORT UTILISAIT, confrontée au vocabulaire MESURÉ.
const MA_LISTE_DU_RAPPORT = ["monatSperrePruefen", "monatsWache", "wennOffen", "istGeschlossen", "monatGesperrt"];
const mesuré = [...vocabulaire.keys()].sort();
const queMaListeIgnorait = mesuré.filter((n) => !MA_LISTE_DU_RAPPORT.includes(n));
const deMaListeJamaisVue = MA_LISTE_DU_RAPPORT.filter((n) => !vocabulaire.has(n));

const sansAucuneGarde = parPorte.filter((p) => !p.gardesAppelees.length);
const faits = {
  _quoi: "QUELLE GARDE DE MOIS CHAQUE PORTE APPELLE-T-ELLE VRAIMENT ? Mesuré le 15.10.2026 par M4, après le rouge de D2 sur mon rapport CLOSED MONTH ①.",
  _pourquoi: "Mon rapport accusait ONZE portes sur une LISTE DE NOMS écrite à la main. Une liste incomplète fabrique autant de fausses accusations qu'elle ignore de noms. Le vocabulaire sort donc des données.",
  ceQueLeLecteurVoit: { ...vu, corpsIllisibles: vu.corpsIllisibles.length },
  laListeDeMonRapport: MA_LISTE_DU_RAPPORT,
  vocabulaireMESURE: mesuré,
  QUE_MA_LISTE_IGNORAIT: queMaListeIgnorait,
  deMaListeJAMAIS_VUE_DANS_UN_CORPS: deMaListeJamaisVue,
  portesSansAucuneGardeDeMois: sansAucuneGarde.map((p) => ({ porte: p.porte, registre: p.registre, banc: p.banc, corps: p.corps })),
  parPorte,
  corpsIllisibles: vu.corpsIllisibles,
};
const ecarts = [];
if (vu.corpsIllisibles.length) ecarts.push(`${vu.corpsIllisibles.length} portes dont le CORPS n'a pas pu être lu : aucun « sans garde » ne vaut pour elles`);
if (!vu.corpsLus) ecarts.push("aucun corps lu : le lecteur est aveugle");
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "LECTEUR NON PROUVÉ — l'accusation ne vaut pas" : "LECTEUR PROUVÉ — l'accusation peut être portée";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
