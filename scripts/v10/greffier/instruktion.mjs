// ============================================================
//  V10 · L'INSTRUCTION DES DOSSIERS ET LA PROPAGATION (concept 6.2).
//
//  « Le magistrat ne cherche plus : il recoit. » Deux gestes :
//
//  instruisDossier("R01") : compile le DOSSIER INSTRUIT d'un Revier —
//  le texte du dossier, ses revendications de la table de repartition,
//  les clauses du Wortlaut citees LUES VERBATIM a la source (jamais
//  copiees dans une seconde autorite), les faits ouverts des registres
//  qui le concernent, l'etat des organes. Un seul fichier, pret.
//
//  propageEntscheidung(nnn) : une decision de Wilfrid tombe (entree
//  Wortlaut nnn) — qui doit etre rejoue ? Le Revier qui revendique la
//  clause, les dossiers qui la citent, les bancs qui la portent. La
//  liste est DRESSEE, jamais executee : executer appartient au moteur,
//  dont le concept s'elabore avec Wilfrid.
// ============================================================

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { offeneEintraege, REGISTER } from "./register.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const lire = (p) => readFileSync(join(repo, p), "utf8");

// ---- le Wortlaut, lu verbatim par ses marques [→ (n) ----
export function clauseVerbatim(nummer) {
  const s = lire("docs/ANFORDERUNGEN-WORTLAUT.md");
  const marque = `[→ (${nummer})`;
  const i = s.indexOf(marque);
  if (i < 0) return null;
  const j = s.indexOf("[→ (", i + marque.length);
  return s.slice(i, j < 0 ? Math.min(s.length, i + 6000) : j).trimEnd();
}

// ---- la table de repartition, inversee par Revier ----
function revendicationsDe(revier) {
  const z = JSON.parse(lire("docs/AUTOPILOT/V10/ZUTEILUNG.json"));
  const mienne = {};
  for (const [famille, table] of Object.entries(z)) {
    const liste = Object.entries(table).filter(([, r]) => r === revier).map(([k]) => k);
    if (liste.length) mienne[famille] = liste;
  }
  return mienne;
}

export function instruisDossier(revier) {
  const nom = revier.toUpperCase().replace(/^R(\d)$/, "R0$1");
  const cheminDossier = `docs/AUTOPILOT/V10/DOSSIERS/${nom}.md`;
  if (!existsSync(join(repo, cheminDossier))) throw new Error(`Dossier introuvable : ${cheminDossier}`);
  const dossier = lire(cheminDossier);
  const revend = revendicationsDe(nom.replace(/^R0/, "R"));

  // Les clauses citees par le dossier ET revendiquees a la table.
  const citees = new Set([...(revend.wortlaut || [])]);
  for (const m of dossier.matchAll(/Wortlaut\s+(?:n[°o]\s*)?(\d{1,3})/g)) citees.add(m[1]);
  const clauses = [...citees].sort((a, b) => a - b)
    .map((n) => ({ n, texte: clauseVerbatim(n) })).filter((c) => c.texte);

  // Les faits ouverts des registres qui nomment ce Revier.
  const faits = {};
  for (const reg of Object.keys(REGISTER)) {
    const miens = offeneEintraege(reg).filter((e) => (e.revier || "") === nom.replace(/^R0/, "R") || (e.revier || "") === nom);
    if (miens.length) faits[reg] = miens;
  }

  // L'etat des organes, tel que leurs derniers rapports le disent.
  const organe = (p) => { try { return JSON.parse(lire(p)); } catch { return null; } };
  const porte = organe("docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
  const oeil = organe("docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json");

  const parts = [];
  parts.push(`# DOSSIER INSTRUIT · ${nom} — compile le ${new Date().toISOString().slice(0, 16).replace("T", " ")}`);
  parts.push("");
  parts.push("Compile par le Greffier (zero token). Le texte du dossier fait foi ;");
  parts.push("les clauses sont lues VERBATIM a la source au moment de la compilation.");
  parts.push("");
  parts.push("## L'etat des organes au moment de l'instruction");
  parts.push("");
  parts.push(`Porte : ${porte ? porte.verdict + " (" + String(porte.joue_le).slice(0, 16) + ")" : "aucun lauf"}.`);
  parts.push(`Oeil : ${oeil ? oeil.verdict + " (" + String(oeil.joue_le).slice(0, 16) + ")" : "aucun lauf"}.`);
  parts.push("");
  parts.push("## Les revendications de la table de repartition");
  parts.push("");
  for (const [fam, liste] of Object.entries(revend))
    parts.push(`${fam} : ${liste.join(", ")}`);
  if (!Object.keys(revend).length) parts.push("(aucune revendication a la table)");
  parts.push("");
  if (Object.keys(faits).length) {
    parts.push("## Les faits OUVERTS des registres qui nomment ce Revier");
    parts.push("");
    for (const [reg, liste] of Object.entries(faits))
      for (const e of liste)
        parts.push(`${e.id} (${reg}) : ${JSON.stringify(e).slice(0, 200)}`);
    parts.push("");
  }
  parts.push("## Les clauses du Wortlaut, verbatim");
  parts.push("");
  for (const c of clauses) { parts.push(c.texte); parts.push(""); }
  parts.push("## Le dossier, verbatim");
  parts.push("");
  parts.push(dossier.trimEnd());
  parts.push("");

  const sortie = join(repo, "docs", "AUTOPILOT", "V10", "INSTRUIT");
  mkdirSync(sortie, { recursive: true });
  const fichier = join(sortie, `${nom}.md`);
  writeFileSync(fichier, parts.join("\n"), "utf8");
  return { fichier: `docs/AUTOPILOT/V10/INSTRUIT/${nom}.md`, clauses: clauses.length, faits };
}

export function propageEntscheidung(nummer) {
  const n = String(nummer);
  const z = JSON.parse(lire("docs/AUTOPILOT/V10/ZUTEILUNG.json"));
  const revier = (z.wortlaut || {})[n] || null;

  // Les dossiers qui citent la clause.
  const dossiers = [];
  const dd = join(repo, "docs", "AUTOPILOT", "V10", "DOSSIERS");
  for (const f of readdirSync(dd)) {
    if (!f.endsWith(".md")) continue;
    const t = readFileSync(join(dd, f), "utf8");
    if (new RegExp(`Wortlaut\\s+(?:n[°o]\\s*)?${n}(?!\\d)`).test(t)) dossiers.push(f.replace(".md", ""));
  }

  // Les bancs qui portent la clause (le code livre, jamais les archives).
  let bancs = [];
  try {
    const brut = execSync(`git grep -l "Wortlaut ${n}" -- src`, { cwd: repo, encoding: "utf8" });
    bancs = brut.split("\n").filter(Boolean);
  } catch { /* zero resultat */ }

  return {
    entscheidung: n,
    revier,
    dossiers_a_rejouer: dossiers,
    bancs_et_code: bancs,
    clause: (clauseVerbatim(n) || "(clause introuvable)").split("\n")[0],
  };
}
