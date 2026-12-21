// C2-FICHEN · lot F32 (18.12.2026) — contrôle des fiches de clé du compte 2 (docs/schalter/*-1219.md).
// Pour chaque fiche, les lignes exigées par docs/plan-1217/compte2/PROMPT-COMPTE-2.md (§2 et §2bis) :
//   1. « **Profil** : … » en allemand (format exact lu par scripts/v2-registre/registre.mjs : /^\*\*Profil\*\* : (.+)$/m) ;
//   2. « Empfehlung: an » (même règle que scripts/c2-registre/c2registre.mjs) ;
//   3. « **Rückweg** : … » (format exact de c2registre.mjs : /^\*\*Rückweg\*\*\s*:\s*(.+)$/m), et son paragraphe dit
//      que clé AUS = app identique ET ce qui reste en base (donnée, stockage, migration…) ;
//   4. « Lohn/Projekte : manuell, auf Wunsch des Chefs » quand la fiche parle de paie ou de projets ;
//   5. les valeurs par défaut (« Valeurs par défaut … » ou « aucune valeur à poser ») avec leur source.
// Les fiches du compte 1 (clés _1213 à _1218) sont contrôlées avec les mêmes règles mais seulement LISTÉES :
// elles ne rendent jamais le contrôle rouge (on n'y touche pas).
// La paie n'est jamais lue : seuls les fichiers docs/schalter/*.md sont ouverts.
// Usage : node scripts/c2-fichen/pruefen.mjs [--check] [--konto1] [--dir <dossier>]
//   --check  : code 1 s'il manque une ligne dans une fiche du compte 2 ;
//   --konto1 : liste aussi les manques des fiches du compte 1.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { istPaie } from "../lib/paie-pfad.mjs";
import { istPaie as istPaieBreit } from "../paie-garde.mjs";   // C2 1219e : règle LARGE (chemin entier)   // I173 : liste complète, insensible à la casse, testée AVANT lecture

export const KONTO2 = /-1219\.md$/;
export const KONTO1 = /-121[3-8]\.md$/;
// Clés OFF VOULUES (décision du Chef, 19.12.2026) : ces fiches seules disent « Empfehlung: aus (Entscheidung Chef) » au lieu de
// « Empfehlung: an ». Liste fermée, par nom de fiche : toute autre fiche garde la règle « Empfehlung: an » ; une fiche listée qui
// dit encore « an » (ou rien) est signalée. Ajouter une fiche ici = décision du Chef, pas un contournement.
// C2-ROUGES-SUITE (21.12) : concept-v2-audit-zwilling-1218.md SORT de la liste — le Chef l'a passée « an » (n°159, 84c53f141db).
export const GEWOLLT_AUS = Object.freeze(["concept-v2-events-factures-1219.md", "concept-v2-zwilling-suite-1218.md"]);
const AUS_CHEF = /Empfehlung\s*:\s*\**\s*aus\s*\(Entscheidung Chef\)/;

// mots français courants : une ligne **Profil** qui en contient n'est pas en allemand (le texte entre ` ` est ignoré)
const FRANZ = /\b(le|la|les|du|une|et|pour|qui|sont|aucun|aucune|seulement|écran|profils?\s+du)\b/i;
const DEUTSCH = /\b(kein|keine|nur|und|der|die|das|sieht|jedes?|Bildschirm|Profil|alle|über|sichtbar|Motor)\b/;

function absatz(t, re) {
  const z = t.split("\n");
  const i = z.findIndex((l) => re.test(l));
  if (i < 0) return null;
  const out = [z[i]];
  for (let j = i + 1; j < z.length && z[j].trim() && !/^(\*\*[^*]+\*\*\s*:|#{1,6}\s)/.test(z[j]); j++) out.push(z[j]);
  return out.join(" ");
}

export function ficheMaengel(text, fiche = null) {
  const t = String(text);
  const m = [];
  const profil = (t.match(/^\*\*Profil\*\* : (.+)$/m) || [])[1];
  if (!profil) m.push("Profil");
  else {
    const ohneCode = profil.replace(/`[^`]*`/g, "").replace(/[«“„][^»”“]*[»”“]/g, "");
    if (FRANZ.test(ohneCode) || !DEUTSCH.test(ohneCode)) m.push("Profil nicht deutsch");
  }
  if (fiche && GEWOLLT_AUS.includes(fiche)) {
    if (!AUS_CHEF.test(t) || /Empfehlung\s*:\s*\**\s*an\b/.test(t)) m.push("Empfehlung: aus (Entscheidung Chef)");
  } else if (!/Empfehlung\s*:\s*\**\s*an\b/.test(t)) m.push("Empfehlung: an");
  const rw = absatz(t, /^\*\*Rückweg\*\*\s*:\s*\S/);
  if (!rw) m.push("**Rückweg**");
  else {
    if (!/identi(que|sch)|inchangé|unverändert|même (sortie|objet)|wie vorher/i.test(rw)) m.push("Rückweg: App identisch");
    if (!/donnée|stockage|migration|base|écrit|Daten|Tabelle|rien n'est (écrit|à défaire)|reste/i.test(rw)) m.push("Rückweg: was in der Datenbank bleibt");
  }
  if (/\b(Lohn|Projekt|Auftr[aä]g|Nachtr[aä]g|Angebot|paie|projet)/i.test(t) && !/Lohn\/Projekte\s*:\s*manuell,\s*auf Wunsch des Chefs/i.test(t)) m.push("Lohn/Projekte : manuell");
  const vorgabe = /valeurs?\s+(par défaut|posées)|Standardwerte|aucune valeur à (poser|régler)|rien à régler|Valeurs posées/i.test(t);
  if (!vorgabe) m.push("Standardwerte");
  else if (!/source|sourcé|Quelle|concept|\.js\b|§\s?\d/i.test(t)) m.push("Standardwerte: Quelle");
  return m;
}

// Décision COORD (19.12, compte2/REPONSES.md) : le compte d'une fiche = l'AUTEUR du commit qui l'a créée
// (`git log --diff-filter=A --format=%an`) : COMPTE2 → règles c2 ; tout autre auteur (REPRISE, Z1, …) → compte 1, listé seulement.
// Le compte 1 crée aussi des fiches -1219 : la date seule ne dit plus le compte. Sans git (clone superficiel, dossier hors dépôt,
// fiche pas encore commitée) : la règle de date (KONTO2/KONTO1), et le script le dit en une ligne (`klassierung`).
export function autorenVon(dir) {
  try {
    const out = execFileSync("git", ["log", "-m", "--diff-filter=A", "--format=@%an", "--name-only", "--", "."], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 });
    const m = new Map(); let wer = null;
    for (const z of out.split("\n")) { if (z.startsWith("@")) wer = z.slice(1); else if (z.trim() && wer) m.set(path.basename(z.trim()), wer); }   // du plus récent au plus ancien : la création la plus ancienne gagne
    return m.size ? m : null;
  } catch { return null; }
}

export function pruefen(dir = "docs/schalter") {
  const k2 = [], k1 = [];
  const autoren = autorenVon(dir);
  let datum = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    if (/lohn/i.test(path.join(dir, f)) || istPaie(path.join(dir, f)) || istPaieBreit(path.join(dir, f))) continue;   // I173 : une fiche lohn-* n'est jamais ouverte (avant tout test) — C2 1219e : « lohn » N'IMPORTE OÙ dans le nom (x-lohn-y.md…)
    if (!KONTO2.test(f) && !KONTO1.test(f)) continue;
    const wer = autoren ? autoren.get(f) : undefined;
    if (!wer) datum++;
    const ziel = wer ? (wer === "COMPTE2" ? k2 : k1) : (KONTO2.test(f) ? k2 : k1);
    if (!ziel) continue;
    ziel.push({ fiche: f, maengel: ficheMaengel(fs.readFileSync(path.join(dir, f), "utf8"), f) });
  }
  return { konto2: k2, konto1: k1, klassierung: datum ? `Klassierung: ${datum} Fichen nach Datum (kein git-Autor)` : "Klassierung: Autor des Erstellungs-Commits" };
}

if (process.argv[1] && process.argv[1].endsWith("pruefen.mjs")) {
  const a = process.argv;
  const di = a.indexOf("--dir");
  const { konto2, konto1, klassierung } = pruefen(di > 0 ? a[di + 1] : "docs/schalter");
  console.log(klassierung);
  const offen2 = konto2.filter((x) => x.maengel.length);
  console.log(`Konto 2 : ${konto2.length} Fichen geprüft, ${offen2.length} mit Mängeln`);
  for (const x of offen2) console.log(`  ${x.fiche} — ${x.maengel.join(" · ")}`);
  if (a.includes("--konto1")) {
    const offen1 = konto1.filter((x) => x.maengel.length);
    const zahl = {};
    for (const x of offen1) for (const m of x.maengel) zahl[m] = (zahl[m] || 0) + 1;
    console.log(`Konto 1 (nur gelistet) : ${konto1.length} Fichen, ${offen1.length} mit Mängeln — ${Object.entries(zahl).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
    for (const x of offen1) console.log(`  ${x.fiche} — ${x.maengel.join(" · ")}`);
  }
  if (a.includes("--check") && offen2.length) process.exit(1);
}
