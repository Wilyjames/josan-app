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
//   P7  après un déploiement : SCHIRM --produktion, le verdict.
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
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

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

const suite = [
  // Le périmètre du lint est le code LIVRÉ (src, scripts, fonctions
  // serveur) : les brouillons d'archive de la campagne v6 sous
  // docs/AUTOPILOT/local ne partent pas en production et ne gardent pas
  // la Porte (mesuré au premier lauf : deux brouillons y étaient rouges).
  () => etape("P1 eslint (code livré)", "npx", ["eslint", "src", "scripts"]),
  () => etape("P2 vitest (suite complète)", "npx", ["vitest", "run"]),
  () => etape("P3 build", "npm", ["run", "build"]),
  () => etape("P4 l'Œil (matrice vs référentiel)", "node", ["scripts/v10/oeil/oeil.mjs", "--serveur"]),
  () => etape("P5 SCHIRM (ticket local)", "node", ["scripts/v10/schirm/schirm.mjs", "--serveur"]),
];
let vert = true;
for (const s of suite) { if (!s()) { vert = false; break; } }

if (vert && DEPLOY) {
  vert = etape("P6a deploy-guard", "node", ["scripts/deploy-guard.mjs", "produktion"])
      && etape("P6b wrangler deploy", "npx", ["wrangler", "deploy"])
      && etape("P7 SCHIRM (verdict production)", "node", ["scripts/v10/schirm/schirm.mjs", "--produktion"]);
  if (!vert) rapport.verdict = "ROUGE";
}

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, "PORTE-LETZTER-LAUF.json"), JSON.stringify(rapport, null, 2));
console.log(`\nPORTE: ${rapport.verdict}${rapport.verdict === "VERTE" && !DEPLOY ? " — prêt à déployer (relancer avec --deploy)" : ""}`);
console.log("Rapport: docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
process.exitCode = rapport.verdict === "VERTE" ? 0 : 1;
