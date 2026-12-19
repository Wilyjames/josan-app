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

export const KONTO2 = /-1219\.md$/;
export const KONTO1 = /-121[3-8]\.md$/;
// I107 ④ (19.12) : fiches « -1219 » écrites par le COMPTE 1 (commits REPRISE, lots A2…A52, P, VITESSE 4) — contrôlées avec les
// mêmes règles mais seulement LISTÉES, comme KONTO1 (le compte 2 n'y touche pas). Leurs manques sont dans
// docs/plan-1217/compte2/besoins/I107-fiches-compte1.md (BESOIN COMPTE 1). Liste fermée : une fiche nouvelle en -1219 reste au compte 2.
export const KONTO1_1219 = Object.freeze([
  "concept-v2-buero-listen-1219.md", "fix-planspiel-namen-recht-1219.md", "fix-quellen-widerspruch-1219.md", "fix-schluss-veraltet-1219.md",
  "fix-v2-dossier-garde-1219.md", "fix-v2-eskalation-katalog-1219.md", "fix-v2-leitung-kennung-1219.md", "fix-v2-signal-domaenen-1219.md",
  "fix-v2-signal-was-text-1219.md", "perf-planspiel-vorladen-1219.md",
]);

// mots français courants : une ligne **Profil** qui en contient n'est pas en allemand (le texte entre ` ` est ignoré)
const FRANZ = /\b(le|la|les|du|une|et|pour|qui|sont|aucun|aucune|seulement|écran|profils?\s+du)\b/i;
const DEUTSCH = /\b(kein|keine|nur|und|der|die|das|sieht|jedes?|Bildschirm|Profil|alle|über|sichtbar|Motor)\b/;

function absatz(t, re) {
  const z = t.split("\n");
  const i = z.findIndex((l) => re.test(l));
  if (i < 0) return null;
  const out = [z[i]];
  for (let j = i + 1; j < z.length && z[j].trim() && !/^(\*\*[^*]+\*\*\s*:|#)/.test(z[j]); j++) out.push(z[j]);
  return out.join(" ");
}

export function ficheMaengel(text) {
  const t = String(text);
  const m = [];
  const profil = (t.match(/^\*\*Profil\*\* : (.+)$/m) || [])[1];
  if (!profil) m.push("Profil");
  else {
    const ohneCode = profil.replace(/`[^`]*`/g, "").replace(/[«“„][^»”“]*[»”“]/g, "");
    if (FRANZ.test(ohneCode) || !DEUTSCH.test(ohneCode)) m.push("Profil nicht deutsch");
  }
  if (!/Empfehlung\s*:\s*\**\s*an\b/.test(t)) m.push("Empfehlung: an");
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

export function pruefen(dir = "docs/schalter") {
  const k2 = [], k1 = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const ziel = KONTO1_1219.includes(f) ? k1 : KONTO2.test(f) ? k2 : KONTO1.test(f) ? k1 : null;
    if (!ziel) continue;
    ziel.push({ fiche: f, maengel: ficheMaengel(fs.readFileSync(path.join(dir, f), "utf8")) });
  }
  return { konto2: k2, konto1: k1 };
}

if (process.argv[1] && process.argv[1].endsWith("pruefen.mjs")) {
  const a = process.argv;
  const di = a.indexOf("--dir");
  const { konto2, konto1 } = pruefen(di > 0 ? a[di + 1] : "docs/schalter");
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
