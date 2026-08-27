// ============================================================
//  V10 · LA PORTE — plus rien n'entre en production sans preuve
//  (KONZEPT-V10.md, chapitre 6.1). Elle rejoue le patrimoine entier,
//  dans l'ordre, et s'arrête au premier rouge : un build qui casse une
//  preuve NE PART PAS. Le défaut du 12.08 (un build rouge parti en
//  production) devient physiquement impossible.
//
//  Les étapes, sérielles :
//   P1  eslint, propre ;
//   P2  la suite vitest COMPLÈTE (bancs de campagne + banc génératif) ;
//   P3  le build, code de sortie lu sans tube (la leçon du 12.08) ;
//   P4  l'Œil : la matrice contre le référentiel, lois L1..L4 ;
//   P5  SCHIRM en local : le ticket ;
//   P6  SEULEMENT avec --deploy : deploy-guard puis wrangler deploy ;
//   P7  après un déploiement : SCHIRM --produktion — sur les surfaces
//       qu'il JOUE réellement, et il dit lesquelles il saute (n373).
//
//  Sans --deploy, la Porte s'arrête après P5 : « VERTE, prêt à
//  déployer ». Elle n'invente aucun droit : elle exécute la discipline
//  que la campagne payait à la main.
//
//  Usage :
//    node scripts/v10/porte/porte.mjs             (contrôle, sans envoi)
//    node scripts/v10/porte/porte.mjs --deploy    (contrôle puis envoi)
// ============================================================
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const DEPLOY = process.argv.includes("--deploy");

const rapport = { joue_le: new Date().toISOString(), mode: DEPLOY ? "DEPLOY" : "CONTROLE", etapes: [], verdict: "VERTE" };

function etape(nom, commande, args, options = {}) {
  const debut = Date.now();
  process.stdout.write(`  ${nom} ... `);
  const r = spawnSync(commande, args, {
    cwd: repo, shell: true, encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024, ...options,
  });
  const duree = Math.round((Date.now() - debut) / 1000);
  const ok = r.status === 0;
  const queue = ((r.stdout || "") + (r.stderr || "")).split("\n").filter(Boolean).slice(-8).join("\n");
  rapport.etapes.push({ nom, ok, exit: r.status, duree_s: duree, queue: queue.slice(0, 2000) });
  console.log(ok ? `vert (${duree}s)` : `ROUGE (exit ${r.status}, ${duree}s)`);
  if (!ok) {
    rapport.verdict = "ROUGE";
    console.log("  --- dernières lignes ---");
    console.log(queue.split("\n").map((l) => "  | " + l).join("\n"));
  }
  return ok;
}

console.log(`PORTE V10 — ${rapport.mode} — ${rapport.joue_le}`);

// KONZEPT-MOTEUR (fige 27.08), couloir D : la Porte est la SEULE voie
// build/deploy — elle prend la fenetre de mesure (SCHLEUSE_MESS) pour
// toute sa course, et les couloirs A/B/C du moteur se suspendent
// pendant qu'un build change sous eux. Sans moteur en marche, le
// verrou est libre et ne coute rien. Un verrou orphelin se reprend en
// le disant (la regle du 24h/24 : un moteur mort ne condamne rien).
const { nimmWennFrei, gib } = await import("../moteur/schleuse.mjs");
const mess = await nimmWennFrei("MESS", "porte");
if (!mess.genommen) {
  console.error("PORTE: la fenetre de mesure ne s'est pas liberee — abandon propre.");
  process.exit(3);
}
if (mess.verwaist) console.log(`  (verrou orphelin repris : ${mess.grund})`);
process.on("exit", () => { try { gib("MESS", "porte"); } catch { /* rien */ } });

// ============================================================
//  n373 (27.08) — « VERDICT PRODUCTION » ETAIT UN MOT PLUS GRAND QUE
//  SA MESURE (la famille du n368 : un mot sans son sujet).
//
//  La Porte appelait SCHIRM sans --profil. Or une sonde `braucht:
//  "sitzung"` sans profil ne rougit pas : elle est SAUTEE, avec son
//  motif, et le rapport reste VERT. Au 27.08, quatre des huit sondes
//  sont des sondes d'ecran authentifie — Nachweis, Lohn-Monat,
//  Stundenloehne, Konditionen : TOUTE la paie. Ce correctif NOMME (la
//  marche dit ce qu'elle a joue et ce qu'elle a saute) — geste
//  toujours actif pour toute sonde qui resterait sautee.
//
//  Wortlaut 180 (Q20, branche b, 27.08 soir) — LE PROFIL EST BRANCHE.
//  Rendu possible par le Wortlaut 179 : la sonde qui portait n371 en
//  assertion rouge VOULUE porte desormais le SOLL correct (Urlaub non
//  paye hors Vollzeit EST la regle, Buero compris) et repasse au vert
//  d'elle-meme. Brancher --profil ne ferme donc plus la Porte sur rien.
// ============================================================
const PROFIL_V10 = join(homedir(), "JosanV10", "profil");
function schirmBefund(marche) {
  let r;
  try { r = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", "SCHIRM-LETZTER-LAUF.json"), "utf8")); }
  catch { return; }
  const saut = (r.sondes || []).filter((s) => s.verdict === "UEBERSPRUNGEN");
  const joue = (r.sondes || []).length - saut.length;
  const compte = { marche, mode: r.mode, gespielt: joue, uebersprungen: saut.map((s) => ({ sonde: s.nom, motif: s.motif })) };
  rapport.schirm_befund = [...(rapport.schirm_befund || []), compte];
  if (saut.length) {
    console.log(`     ↳ ${joue} sonde(s) jouee(s), ${saut.length} SAUTEE(S) — cette marche ne mesure PAS :`);
    // La sonde porte son nom sous `nom` (schirm.mjs) : `sonde` n'existe
    // que dans le releve remonte au rapport ci-dessus. Le premier jet
    // imprimait quatre « undefined » — un correctif sur les mots sans
    // sujet qui, lui-meme, ne nommait personne.
    for (const s of saut) console.log(`        · ${s.nom} — ${s.motif}`);
  } else {
    console.log(`     ↳ ${joue} sonde(s) jouee(s), aucune sautee.`);
  }
}

const suite = [
  // Le périmètre du lint est le code LIVRÉ (src, scripts, fonctions
  // serveur) : les brouillons d'archive de la campagne v6 sous
  // docs/AUTOPILOT/local ne partent pas en production et ne gardent pas
  // la Porte (mesuré au premier lauf : deux brouillons y étaient rouges).
  () => etape("P1 eslint (code livré)", "npx", ["eslint", "src", "scripts"]),
  () => etape("P2 vitest (suite complète)", "npx", ["vitest", "run"]),
  () => etape("P3 build", "npm", ["run", "build"]),
  () => etape("P4 l'Œil (matrice vs référentiel)", "node", ["scripts/v10/oeil/oeil.mjs", "--serveur"]),
  () => { const ok = etape("P5 SCHIRM (ticket local)", "node", ["scripts/v10/schirm/schirm.mjs", "--serveur"]); schirmBefund("P5"); return ok; },
];
let vert = true;
for (const s of suite) { if (!s()) { vert = false; break; } }

if (vert && DEPLOY) {
  vert = etape("P6a deploy-guard", "node", ["scripts/deploy-guard.mjs", "produktion"])
      && etape("P6b wrangler deploy", "npx", ["wrangler", "deploy"])
      && (() => { const ok = etape("P7 SCHIRM (production, ecrans authentifies compris — voir le detail)", "node", ["scripts/v10/schirm/schirm.mjs", "--produktion", "--profil", PROFIL_V10]); schirmBefund("P7"); return ok; })();
  if (!vert) rapport.verdict = "ROUGE";
}

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, "PORTE-LETZTER-LAUF.json"), JSON.stringify(rapport, null, 2));
console.log(`\nPORTE: ${rapport.verdict}${rapport.verdict === "VERTE" && !DEPLOY ? " — prêt à déployer (relancer avec --deploy)" : ""}`);
console.log("Rapport: docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
process.exitCode = rapport.verdict === "VERTE" ? 0 : 1;
