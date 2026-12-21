// ============================================================
//  T15 · MASQUAGE DES TIERS DANS LES PREUVES (CONSIGNES-SIM5.md §7).
//  « Aucune preuve ne doit montrer une personne autre que les cinq salariés
//  du jeu : le staging porte des fiches RÉELLES importées. »
//  Ce script remplace, dans les preuves du lot t15, tout nom de personne
//  tiers par un pseudonyme STABLE (même tiers = même pseudonyme partout,
//  pour que les recoupements restent vérifiables), et masque l'adresse
//  personnelle lue dans le Verlauf.
//  Il ne masque JAMAIS : les cinq identités du jeu, un montant, une colonne,
//  un statut, un motif — rien de ce qui porte une preuve.
//  La table de correspondance n'est PAS écrite dans le dépôt.
// ============================================================
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { privatLesen } from "../../../../../../scripts/privat/namen.mjs";

const T15_PRIVAT = privatLesen("t15-tiers");

const RUN = join(import.meta.dirname, "..", "..");
const CINQ = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

// Les noms tiers, lus dans le relevé de menu du staging (liste réelle).
function tiersConnus() {
  const noms = new Set();
  const dir = join(RUN, "evidence", "t15-recon");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const j = JSON.parse(readFileSync(join(dir, f), "utf8"));
    for (const m of j.menu || []) {
      // les entrées « AM\nAlice Muster » de MITARBEITER-ANSICHT
      const mm = /^[A-ZÀ-Ÿ][A-ZÀ-Ÿ]?\n(.+)$/.exec(m.texte || "");
      if (mm && mm[1].trim().includes(" ")) noms.add(mm[1].trim());
    }
  }
  for (const c of CINQ) noms.delete(c);
  return [...noms];
}

const tiers = tiersConnus();
// pseudonyme stable, par ordre alphabétique : reproductible d'une passe à l'autre
tiers.sort();
const table = new Map(tiers.map((n, i) => [n, `TIERS-${String(i + 1).padStart(3, "0")}`]));

// Tiers vus dans les preuves mais absents du menu (orthographes de l'app).
// 16.11.2026 · NOMS-3f : ces noms et l'adresse ne sont plus dans le dépôt :
// privat/noms/t15-tiers.json ({ tiers, mails }, non suivi). Absent : arrêt clair.
for (const [n, p] of T15_PRIVAT.tiers) table.set(n, p);

const fichiers = [];
(function marcher(d) {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) marcher(p);
    else if (/\.(json|csv|md)$/.test(e)) fichiers.push(p);
  }
})(join(RUN, "evidence"));
fichiers.push(join(RUN, "REMESURE-25-10", "TRANSVERSAUX-ORACLES", "RENDU.md"));
fichiers.push(join(RUN, "REMESURE-25-10", "TRANSVERSAUX-ORACLES", "VERDICTS.json"));

let totalRemp = 0, touches = 0;
for (const f of fichiers) {
  if (!f.includes(`${join("evidence", "t15-")}`.slice(0, -1)) && !f.includes("TRANSVERSAUX-ORACLES")) continue;
  let s = readFileSync(f, "utf8");
  const avant = s;
  // les noms les plus longs d'abord : « Prénom Nom X » avant « Nom X »
  for (const n of [...table.keys()].sort((a, b) => b.length - a.length)) {
    if (!s.includes(n)) continue;
    const n2 = s.split(n).length - 1;
    s = s.split(n).join(table.get(n));
    totalRemp += n2;
  }
  // l'adresse personnelle lue dans le Verlauf
  for (const [a, r] of T15_PRIVAT.mails) s = s.split(a).join(r);
  if (s !== avant) { writeFileSync(f, s); touches++; }
}
console.log(`tiers connus du menu : ${tiers.length} (+3 orthographes de l'app)`);
console.log(`fichiers réécrits    : ${touches} / ${fichiers.length}`);
console.log(`occurrences masquées : ${totalRemp}`);
console.log(`les cinq du jeu sont PRÉSERVÉS : ${CINQ.join(", ")}`);
