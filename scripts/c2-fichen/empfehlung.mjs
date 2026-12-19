// C2-FICHES-EMPFEHLUNG (lot I89, compte 2, 19.12.2026) — la règle §2bis COMPLÈTE de PROMPT-COMPTE-2.md sur les fiches du compte 2.
// En plus de pruefen.mjs (Profil allemand, Empfehlung, Rückweg, Lohn/Projekte, valeurs par défaut + source) :
//   E1 « Empfehlung: an » AVEC sa raison (au moins une phrase après le mot) ;
//   E2 la clé est livrée AUS (« AUS par défaut », « livrée AUS »…) ;
//   E3 une fiche qui crée un signal le relie à signalPlan.js (ou le note « BESOIN COMPTE 1 ») ;
//   E4 une valeur par défaut sans source est écrite « Quelle fehlt » (jamais inventée) : accepté, et listé à part.
// Fiche du compte 2 = son PREMIER commit (git log --all --diff-filter=A) est de COMPTE2 ; les autres sont du compte 1 (listées, jamais rouges).
// Ne lit que docs/schalter/*.md (aucun fichier de paie). Usage : node scripts/c2-fichen/empfehlung.mjs [--check] [--dir <d>] [--konto1]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ficheMaengel } from "./pruefen.mjs";

const LOHN_NAME = /lohn|gehalt|geld|projekt|auftrag|auftraege|nachtrag|angebot|rechnung|factur|paie/i;
const QUELLE = /source|sourcé|Quelle|concept\s*§?\s*\d|\.js\b|\.sql\b|\.md\b|§\s?\d/i;
const VORGABE = /valeurs?\s+(par défaut|posées)|Standardwerte|aucune valeur à (poser|régler)|rien à régler|Valeurs posées/i;

/** La raison la plus longue donnée après un « Empfehlung: an » (chaque occurrence, jusqu'à la fin de son paragraphe). */
function empfehlungGrund(t) {
  const z = t.split("\n");
  let best = null;
  z.forEach((l, i) => {
    if (!/Empfehlung\s*:\s*\**\s*an\b/.test(l)) return;
    const out = [l];
    for (let j = i + 1; j < z.length && z[j].trim() && !/^(\*\*[^*]+\*\*\s*:|#)/.test(z[j]); j++) out.push(z[j]);
    const g = out.join(" ").replace(/^.*?Empfehlung\s*:\s*\**\s*an\b\.?\**/, "").replace(/[`*_]/g, "").trim();
    if (best === null || g.length > best.length) best = g;
  });
  return best;
}

export function empfehlungMaengel(text) {
  const t = String(text);
  const m = ficheMaengel(t).filter((x) => x !== "Standardwerte: Quelle");
  const g = empfehlungGrund(t);
  if (g !== null && (g.match(/\p{L}{3,}/gu) || []).length < 4) m.push("Empfehlung ohne Grund");
  if (!/\bAUS\b|livrée\s+\**AUS|AUS par défaut|aus par défaut|Livrée\s*:\s*\**AUS/.test(t)) m.push("ausgeliefert AUS");
  const erzeugt = /(crée|créé|ajoute|nouveau|nouvelle|neue[rns]?)\s[^.\n]{0,40}\bsignal|\bSignaltyp/i.test(t) && !/aucun signal|kein(en)? Signal|ne crée (aucun|pas de) signal|aucun nouveau signal|crée aucun signal/i.test(t);
  if (erzeugt && !/signalPlan/.test(t) && !/BESOIN COMPTE 1/.test(t)) m.push("Signal ohne signalPlan");
  if (VORGABE.test(t) && !QUELLE.test(t) && !/Quelle fehlt/.test(t)) m.push("Standardwerte: Quelle");
  return m;
}

let ersteAutor = null;
/** Une seule lecture de l'historique : pour chaque fiche, l'auteur de son premier ajout (toutes les branches). */
function autorenLesen() {
  const m = new Map();
  let a = "";
  const out = execFileSync("git", ["log", "--all", "--diff-filter=A", "--reverse", "--format=@%an", "--name-only", "--", "docs/schalter/"], { stdio: "pipe", maxBuffer: 1 << 28 }).toString();
  for (const l of out.split("\n")) { if (l.startsWith("@")) a = l.slice(1); else if (l.trim() && !m.has(path.basename(l.trim()))) m.set(path.basename(l.trim()), a); }
  return m;
}
export function besitzer(f) {
  if (!ersteAutor) ersteAutor = autorenLesen();
  return ersteAutor.get(f) === "COMPTE2" ? 2 : 1;
}

export function pruefenAlle(dir = "docs/schalter") {
  const k2 = [], k1 = [];
  for (const f of fs.readdirSync(dir).filter((x) => /-121[3-9]\.md$/.test(x)).sort()) {
    const c2 = besitzer(f) === 2;
    // fiche du compte 1 de paie ou de projets : jamais ouverte (règle du Chef), écartée sur son nom avant lecture
    if (!c2 && LOHN_NAME.test(f)) { k1.push({ fiche: f, maengel: ["nicht geöffnet (Lohn/Projekte)"], quelleFehlt: false }); continue; }
    const t = fs.readFileSync(path.join(dir, f), "utf8");
    (c2 ? k2 : k1).push({ fiche: f, maengel: empfehlungMaengel(t), quelleFehlt: /Quelle fehlt/.test(t) });
  }
  return { konto2: k2, konto1: k1 };
}

if (process.argv[1] && process.argv[1].endsWith("empfehlung.mjs")) {
  const a = process.argv, di = a.indexOf("--dir");
  const { konto2, konto1 } = pruefenAlle(di > 0 ? a[di + 1] : "docs/schalter");
  const offen = konto2.filter((x) => x.maengel.length);
  console.log(`Konto 2 (§2bis) : ${konto2.length} Fichen, ${konto2.length - offen.length} konform, ${offen.length} mit Mängeln`);
  for (const x of offen) console.log(`  ${x.fiche} — ${x.maengel.join(" · ")}`);
  const qf = konto2.filter((x) => x.quelleFehlt).map((x) => x.fiche);
  if (qf.length) console.log(`Quelle fehlt (${qf.length}) : ${qf.join(", ")}`);
  if (a.includes("--konto1")) { const o1 = konto1.filter((x) => x.maengel.length); console.log(`Konto 1 (nur gelistet) : ${konto1.length} Fichen, ${o1.length} mit Mängeln`); for (const x of o1) console.log(`  ${x.fiche} — ${x.maengel.join(" · ")}`); }
  if (a.includes("--check") && offen.length) process.exit(1);
}
