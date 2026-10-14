// ============================================================
//  VT2609 · LES 28 SOIRS DE L'ORACLE — l'instrument de la mission de K3.
//
//  Le concept du LAUF 4 (§2) porte un rouge dont K3 est propriétaire :
//  « Oracle : 3 soirs fermés sur 28 », à mener à 28 sur 28. Ce fichier ne
//  raconte pas ce chiffre : il le MESURE, et il sort 1 tant qu'il n'est pas
//  28, pour qu'aucun soir ne puisse se dire fermé sans l'être.
//
//  CE QU'EST UN SOIR FERMÉ, et qui le décide : `bilan.mjs` (l'outil du
//  bilan quotidien) et lui seul. Sa fonction `orakelAusVergleich` juge, pour
//  un jour, les gestes qui CITENT l'oracle (`erwartet.werte[].orakel`) et
//  que le banc a pu jouer ; le soir est fermé si aucun n'est classé A, il
//  est ouvert si l'un l'est, et il n'est NI l'un NI l'autre si aucun geste
//  du jour ne cite l'oracle (`geschlossen: null`, « rien à juger »).
//  La règle est IMPORTÉE, jamais recopiée : si le bilan change d'avis sur
//  ce qu'est un soir fermé, cet instrument change avec lui.
//
//  LE TROISIÈME ÉTAT EST LE FOND DU ROUGE, et c'est ce que la mesure a
//  trouvé : les soirs qui manquent ne sont pas FAUX, ils sont MUETS. Un
//  oracle qu'aucun geste ne cite ne peut pas se fermer, même juste au
//  centime. L'instrument compte donc les trois états séparément et nomme
//  les jours muets, parce que « 3 sur 28 » et « 3 fermés, 4 ouverts, 21
//  muets » ne demandent pas le même travail.
//
//    node src/__tests__/vt2609/welt/_orakel-28-abende.mjs
//    node src/__tests__/vt2609/welt/_orakel-28-abende.mjs --json
//
//  Code de sortie : 0 si les 28 soirs sont fermés, 1 sinon.
// ============================================================
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { orakelAusVergleich } from "../../../../scripts/v10/lauf4/bilan.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..", "..");
const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const DREHBUCH = join(LAUF4, "drehbuch");
const ORAKEL = join(ICI, "orakel.json");

/** Les jours du Drehbuch, lus au dossier : jamais une liste écrite en dur. */
export function tageLesen() {
  const jours = new Set();
  for (const f of readdirSync(DREHBUCH)) {
    const m = /^(\d{4}-\d{2}-\d{2})\./.exec(f);
    if (m) jours.add(m[1]);
  }
  return [...jours].sort();
}

/** Les citations d'oracle d'un jour, lues aux gestes du Drehbuch. */
export function zitateLesen(tag) {
  let gesten = 0, zitate = 0;
  const pfade = new Set();
  for (const f of readdirSync(DREHBUCH).filter((x) => x.startsWith(`${tag}.`) && x.endsWith(".json"))) {
    const d = JSON.parse(readFileSync(join(DREHBUCH, f), "utf8"));
    for (const g of (Array.isArray(d) ? d : d.gesten || [])) {
      gesten++;
      for (const w of (g.erwartet && g.erwartet.werte) || []) {
        if (!w || !w.orakel) continue;
        zitate++; pfade.add(String(w.orakel));
      }
    }
  }
  return { gesten, zitate, pfade: [...pfade].sort() };
}

/**
 * Les valeurs que l'oracle porte POUR CE SOIR : le jalon quotidien des 21
 * jours du lauf (`tagesJalon.tage`) et celui des jours d'hiver
 * (`winterJalon.tage`). C'est la matière d'un soir : elle existe pour les
 * 28 jours, et c'est pourquoi un soir muet est un défaut de citation, pas
 * un défaut d'oracle.
 */
export function jalonLesen(orakel, tag) {
  const t = (orakel.tagesJalon && orakel.tagesJalon.tage && orakel.tagesJalon.tage[tag]) || null;
  const w = (orakel.winterJalon && orakel.winterJalon.tage && orakel.winterJalon.tage[tag]) || null;
  const q = t ? "tagesJalon" : w ? "winterJalon" : null;
  const v = t || w;
  return { quelle: q, zaehler: v ? Object.keys(v).length : 0 };
}

/** Un soir : son état au sens du bilan, ses citations, son jalon. */
export function abendMessen(tag, orakel) {
  const datei = join(LAUF4, `VERGLEICH-${tag}.json`);
  const zit = zitateLesen(tag);
  const jalon = jalonLesen(orakel, tag);
  if (!existsSync(datei)) return { tag, stand: "SANS-VERGLEICH", ...zit, jalon, banc: null, a: [] };
  const v = JSON.parse(readFileSync(datei, "utf8"));
  const o = orakelAusVergleich(v.gesten);
  const banc = o && o.banc;
  const stand = !banc ? "SANS-FORME"
    : banc.geschlossen === true ? "FERME"
      : banc.geschlossen === false ? "OUVERT" : "MUET";
  // Les gestes qui tiennent un soir ouvert : ceux qui citent l'oracle et
  // que le comparateur classe A. On les NOMME, avec le chemin cité et le
  // motif du banc, parce qu'un soir ouvert se corrige à la cause.
  const a = (v.gesten || [])
    .filter((e) => e && e.klasse === "A" && e.orakel && Array.isArray(e.orakel.werte)
      && e.orakel.werte.some((w) => w && w.orakel))
    .map((e) => ({
      id: e.id,
      pfade: e.orakel.werte.filter((w) => w.orakel).map((w) => w.orakel),
      gefunden: e.orakel.werte.filter((w) => w.orakel).every((w) => w.orakelGefunden === true),
      verdict: e.banc && e.banc.verdict,
      motif: String(e.motif || "").slice(0, 200),
    }));
  return { tag, stand, ...zit, jalon, banc, a };
}

export function messen() {
  const orakel = JSON.parse(readFileSync(ORAKEL, "utf8"));
  const abende = tageLesen().map((t) => abendMessen(t, orakel));
  const zaehle = (s) => abende.filter((a) => a.stand === s).length;
  return {
    tage: abende.length,
    ferme: zaehle("FERME"),
    ouvert: zaehle("OUVERT"),
    muet: zaehle("MUET"),
    ohneForm: zaehle("SANS-FORME") + zaehle("SANS-VERGLEICH"),
    gestenA: abende.reduce((n, a) => n + a.a.length, 0),
    jalonFehlt: abende.filter((a) => !a.jalon.quelle).map((a) => a.tag),
    abende,
  };
}

function main() {
  const m = messen();
  if (process.argv.includes("--json")) {
    process.stdout.write(`${JSON.stringify(m, null, 1)}\n`);
  } else {
    for (const a of m.abende) {
      const q = `${a.jalon.quelle || "SANS-JALON"}/${a.jalon.zaehler}`;
      console.log(`${a.tag} ${a.stand.padEnd(8)} gestes=${String(a.gesten).padStart(4)} citations=${String(a.zitate).padStart(2)} jalon=${q.padEnd(16)} A=${a.a.length}`);
    }
    for (const a of m.abende.filter((x) => x.a.length)) {
      console.log(`--- ${a.tag} : les gestes qui tiennent ce soir ouvert`);
      for (const g of a.a) console.log(`  ${g.id}\n    cite ${g.pfade.join(", ")} (trouvé: ${g.gefunden})\n    ${g.verdict} · ${g.motif}`);
    }
    console.log(`ORACLE: fermé ${m.ferme} sur ${m.tage} ; ouvert ${m.ouvert} ; muet ${m.muet} ; sans forme ${m.ohneForm} ; gestes A ${m.gestenA}`);
    if (m.jalonFehlt.length) console.log(`JALON ABSENT: ${m.jalonFehlt.join(" ")}`);
  }
  // Le verdict est le code de sortie, et il ne se lit pas au texte : tant
  // qu'un seul soir n'est pas fermé, cet instrument est ROUGE.
  return m.ferme === m.tage && m.tage > 0 ? 0 : 1;
}

if (process.argv[1] && process.argv[1].endsWith("_orakel-28-abende.mjs")) process.exit(main());
