// ============================================================
//  LAUF 4 · RENFORT CONVERSION · LA TÊTE D'UN ÉCRAN PREND L'ID DE SA VUE.
//  (Mobilisation du 12.10.2026 ; juge : scripts/v10/lauf4/ecran/pruefen.mjs.)
//
//  LE DÉFAUT, MESURÉ. Dans la table FAKTEN (scripts/v10/lauf4/kontrollen.mjs,
//  lot K4), le champ `schirm` d'une porte écrit le CHEMIN HUMAIN, dont la tête
//  est le libellé du menu : « QR-Verfolgung › Prüfung › ✓ Freigeben », « Statistik
//  › Kosten-Zuordnung », « Zuordnung › Historie › ✎ Periode bearbeiten ». Le
//  juge de l'écran lit cette tête comme une ADRESSE, et la refuse : « n'est ni
//  un id de vue, ni un titre de vue », ou « est une SECTION du menu ».
//
//  LA CORRECTION N'INVENTE RIEN : la même entrée porte DÉJÀ l'id de la vue
//  dans son champ `ansicht` (matverfolgung, statzuord, fzzuord…), posé par le
//  lot K4. Cet outil met cet id en tête et garde les volets du chemin humain,
//  qui disent la section et le bouton. Chaque réécriture est VÉRIFIÉE par
//  `schirmForm` avant d'être posée ; ce qui ne se résout pas n'est pas écrit.
//
//  CE QU'IL NE TOUCHE JAMAIS :
//   · une entrée sans `ansicht` : il n'y a pas d'écran à nommer, et un écran
//     ne s'invente pas (ces portes n'ont aucun appelant dans l'app : elles
//     relèvent d'un marquage « non jouable à l'écran », pas d'une adresse) ;
//   · les portes nommées dans `INTOUCHABLE` (verwaltungRepository.dokumentAnfordern,
//     le geste #54, famille 9 d'après-test : ordre de la coordination).
//
//  APRÈS LUI, LE GÉNÉRATEUR SE RELANCE (les jours sont engendrés, jamais
//  édités à la main) :
//    node scripts/v10/lauf4/ecran/schirme-kopf-nach-ansicht.mjs --tag 2026-11-30 --ecrire
//    node scripts/v10/lauf4/kontrollen.mjs
//  ATTENTION, MESURÉ : les contrôles d'une porte ne tombent pas tous le jour
//  de son `tag` (un essai « après la clôture » est daté d'un autre jour).
//  Corriger les portes de trois jours a donc réécrit QUATRE fichiers-jours.
//  C'est le même défaut corrigé là aussi, pas un débordement de sens, mais il
//  se dit avant de fondre.
//
//  Sans --ecrire : essai à blanc, il ne touche rien.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FAKTEN } from "../kontrollen.mjs";
import { RACINE } from "../geste-schema.mjs";
import { schirmForm } from "./seite.mjs";

const FICHIER = join(RACINE, "scripts", "v10", "lauf4", "kontrollen.mjs");
const INTOUCHABLE = ["verwaltungRepository.dokumentAnfordern"];

const args = process.argv.slice(2);
const tags = args.flatMap((a, i) => (a === "--tag" ? [args[i + 1]] : [])).filter(Boolean);
const ecrire = args.includes("--ecrire");

export function planen(jours = tags) {
  const plan = [], laisses = [];
  for (const [porte, f] of Object.entries(FAKTEN)) {
    if (jours.length && !jours.includes(f.tag)) continue;
    if (!schirmForm(f.schirm, { profil: f.akteur }).fehlt) continue;
    if (INTOUCHABLE.includes(porte)) { laisses.push([porte, "porte intouchable (geste #54)"]); continue; }
    const vue = String(f.ansicht || "").trim();
    if (!vue) { laisses.push([porte, "aucune ansicht : pas d'écran à nommer"]); continue; }
    if (schirmForm(vue, { profil: f.akteur }).fehlt) { laisses.push([porte, `ansicht « ${vue} » ne se résout pas`]); continue; }
    const volets = String(f.schirm).split("›").slice(1).map((x) => x.trim()).filter(Boolean);
    const neuf = [vue, ...volets].join(" › ");
    if (schirmForm(neuf, { profil: f.akteur }).fehlt) { laisses.push([porte, "la réécriture ne se résout pas"]); continue; }
    plan.push({ porte, tag: f.tag, alt: f.schirm, neuf });
  }
  return { plan, laisses };
}

const { plan, laisses } = planen();
const lignes = readFileSync(FICHIER, "utf8").split("\n");
let poses = 0;
for (const p of plan) {
  const i = lignes.findIndex((l) => l.startsWith(`  "${p.porte}": {`));
  const alt = `"schirm":${JSON.stringify(p.alt)}`;
  if (i < 0 || !lignes[i].includes(alt)) { laisses.push([p.porte, "entrée ou champ schirm introuvable sur sa ligne"]); continue; }
  lignes[i] = lignes[i].replace(alt, `"schirm":${JSON.stringify(p.neuf)}`);
  poses++;
  process.stdout.write(`${p.tag} | ${p.porte}\n   ${p.alt}\n→  ${p.neuf}\n`);
}
if (ecrire && poses) writeFileSync(FICHIER, lignes.join("\n"));
process.stdout.write(`\n${poses} tête(s) prise(s) de leur ansicht${ecrire ? " ET ÉCRITE(S)" : " (essai à blanc)"} ; ${laisses.length} laissée(s) :\n`);
for (const [p, r] of laisses) process.stdout.write(`   ${p} : ${r}\n`);
