#!/usr/bin/env node
// ============================================================
//  n° cmp-paie (M8 · NUIT 21.11.2026, demande M6 v71p, OUI M3 ol5c sur la spec) — LA PAIE DE NOVEMBRE, AVANT / APRÈS
//  UN CHANGEMENT DE CODE, EN LECTURE SEULE.
//
//  USAGE (M6 seul lance l'outil contre production ou staging) :
//    node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> [--monde production|staging|pglite]
//         [--monat 2026-11] [--carte <fichier.tsv>] [--carte-an clé,clé] [--carte-aus clé,clé] [--pglite-dir <dossier>]
//    · --monde : d'où viennent les state (défaut : staging). production|staging : par scripts/v10/balayage/sql-mondes.mjs,
//      UN SELECT (clés state:, plan:, app: de public.app_state), aucune écriture, aucun DDL. pglite : un dossier de
//      données PGlite (--pglite-dir), même SELECT.
//    · --carte : la carte des clés (TSV « clé<TAB>valeur », ex. bus travail/M8/NUIT-1121/controle/carte-prod-1014Z.tsv) ;
//      sans --carte : la carte LUE dans le monde (app_config.read_from), même SELECT. --carte-an / --carte-aus : une
//      variante AN/AUS de la carte (les deux sha la reçoivent identique).
//    · Pour chaque sha : un git worktree JETABLE (retiré à la fin), et la MÊME fonction que la paie du mois —
//      src/modules/lohn/lnAbgleichVergleich.js de CE sha (les portes du Lohn-Schirm : berechneLohnMonat,
//      azkAuszahlungJeMa, bueroLohnMonat), colonne « neu », mois --monat (défaut 2026-11).
//
//  CE QUI S'IMPRIME, ET RIEN D'AUTRE : par sha, le nombre de lignes MA (Baustelle / Büro), les sommes au centime
//  (Brutto, Auszahlung = Brutto + VMA, et Stunden, Grundlohn, Zuschläge, Abwesenheiten, Aufstockung, AZK), le md5 de
//  la liste triée des résultats par ligne (clé de ligne = md5 du mois|bereich|nom, jamais le nom) ; puis le VERDICT
//  IDENTIQUE ou DIFFÉRENT avec les écarts agrégés. JAMAIS un nom, un maId en clair, ni une ligne individuelle.
//  LIMITE DITE : la tafel du Lohn-Schirm ne porte pas les Abzüge (Lohnabzüge Kraftstoff, Vorschuss) — « abzuege » est
//  imprimé « non porté par la tafel », pas inventé.
//  Code de sortie : 0 IDENTIQUE, 1 DIFFÉRENT, 2 usage, 3 erreur.
// ============================================================
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, symlinkSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO_STD = resolve(ICI, "..", "..");
export const MONDES = ["production", "staging", "pglite"];
export const SELECT_STATE = "select key, value from public.app_state where key like 'state:%' or key like 'plan:%' or key like 'app:%'";
export const SELECT_KARTE = "select value from public.app_config where key = 'read_from'";
export const FELDER = ["brutto", "auszahlung", "vma", "stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk"];

/** Une requête de cet outil : un SELECT seul, sans écriture ni DDL (garde, avant toute porte). */
export function nurLesen(q) {
  const s = String(q).trim().toLowerCase();
  if (!/^select\s/.test(s) || /;\s*\S/.test(s) || /\b(insert|update|delete|truncate|drop|alter|create|grant|revoke|into|lock|copy|call|do)\b/.test(s.replace(/'[^']*'/g, "''"))) throw new Error("requête refusée (lecture seule) : " + s.slice(0, 60));
  return q;
}

/** La carte d'un TSV « clé<TAB>valeur ». */
export function karteAusTsv(text) {
  const k = {};
  for (const l of String(text).split("\n")) { const i = l.indexOf("\t"); if (i > 0) k[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
  return k;
}
/** La variante AN/AUS : `an` posées à « an », `aus` retirées. */
export function karteVariante(karte, { an = [], aus = [] } = {}) {
  const k = { ...(karte || {}) };
  for (const s of an) k[s] = "an";
  for (const s of aus) delete k[s];
  return k;
}

const parse = (v) => { if (v == null) return null; if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };
/** Les state du monde, et sa carte : rows → { keys, karte }. `lire(q)` rend des lignes { key, value } / { value }. */
export async function staateLesen(lire) {
  const rows = await lire(nurLesen(SELECT_STATE));
  const keys = {};
  for (const r of rows || []) keys[r.key] = parse(r.value);
  const k = await lire(nurLesen(SELECT_KARTE));
  const karte = k && k[0] ? parse(k[0].value) || {} : {};
  return { keys, karte: karte && typeof karte === "object" ? karte : {} };
}

/** La porte de lecture d'un monde. production|staging : sql-mondes (chargé seulement ici) ; pglite : un dossier PGlite
 *  ou une instance passée par le banc (`db`). */
export async function leserFuer(monde, { pgliteDir = null, db = null } = {}) {
  if (!MONDES.includes(monde)) throw new Error("monde inconnu : " + monde);
  if (monde === "pglite") {
    let pg = db;
    if (!pg) { const { PGlite } = await import("@electric-sql/pglite"); pg = new PGlite(pgliteDir); }
    return async (q) => (await pg.query(nurLesen(q))).rows;
  }
  const { sql } = await import("../v10/balayage/sql-mondes.mjs");
  return async (q) => sql(monde, nurLesen(q));
}

/** Le calcul d'un sha : worktree jetable, runner dans un processus à part, rend l'agrégat. `wurzel` (banc) : un
 *  arbre déjà prêt au lieu d'un sha. */
export function rechneSha({ sha = null, wurzel = null, repo = REPO_STD, keys, karte, monat }) {
  const tmp = mkdtempSync(join(tmpdir(), "cmp-paie-"));
  let root = wurzel, wt = null;
  try {
    if (!root) {
      wt = join(tmp, "arbre");
      execFileSync("git", ["-C", repo, "worktree", "add", "-q", "--detach", wt, sha], { stdio: "ignore" });
      root = wt;
      if (!existsSync(join(root, "node_modules"))) symlinkSync(join(repo, "node_modules"), join(root, "node_modules"));
    }
    const ein = join(tmp, "entree.json");
    writeFileSync(ein, JSON.stringify({ keys, karte, monat }));
    const r = spawnSync(process.execPath, [join(ICI, "cmp-paie-nov-lauf.mjs"), root, ein], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, TZ: "Europe/Berlin" }, maxBuffer: 64 * 1024 * 1024 });
    const zeile = String(r.stdout || "").split("\n").reverse().find((l) => l.startsWith("@@CMP-PAIE@@"));
    if (!zeile) throw new Error("le calcul n'a rien rendu (sha " + String(sha || "arbre").slice(0, 10) + ")");
    const agg = JSON.parse(zeile.slice("@@CMP-PAIE@@".length));
    if (agg.fehler) throw new Error("calcul en erreur (sha " + String(sha || "arbre").slice(0, 10) + ") : " + agg.fehler);
    return agg;
  } finally {
    if (wt) { try { execFileSync("git", ["-C", repo, "worktree", "remove", "--force", wt], { stdio: "ignore" }); } catch { /* déjà parti */ } }
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Le verdict de deux agrégats : IDENTIQUE si lignes, sommes et md5 sont égaux ; sinon DIFFÉRENT et les écarts. */
export function vergleich(a, b) {
  const ecarts = {};
  if (a.lignes !== b.lignes) ecarts.lignes = b.lignes - a.lignes;
  for (const f of FELDER) { const d = (b.centimes[f] || 0) - (a.centimes[f] || 0); if (d) ecarts[f] = d; }
  const md5Gleich = a.md5Lignes === b.md5Lignes;
  return { verdict: md5Gleich && !Object.keys(ecarts).length ? "IDENTIQUE" : "DIFFÉRENT", ecarts, md5Gleich };
}

const eur = (c) => (c < 0 ? "-" : "") + Math.floor(Math.abs(c) / 100) + "," + String(Math.abs(c) % 100).padStart(2, "0") + " €";
/** Le rapport, texte : uniquement des agrégats. */
export function bericht({ avant, apres, a, b, v, monde, monat, karteQuelle }) {
  const L = [];
  L.push(`cmp-paie ${monat} · monde ${monde} · carte ${karteQuelle}`);
  for (const [nom, sha, x] of [["avant", avant, a], ["après", apres, b]]) {
    L.push(`${nom} ${String(sha).slice(0, 10)} : lignes ${x.lignes} (Baustelle ${x.lignesBaustelle}, Büro ${x.lignesBuero}) · Brutto ${eur(x.centimes.brutto)} · Auszahlung ${eur(x.centimes.auszahlung)} · VMA ${eur(x.centimes.vma)} · Abzüge : non porté par la tafel · md5 ${x.md5Lignes}`);
  }
  L.push(`VERDICT : ${v.verdict}`);
  if (v.verdict === "DIFFÉRENT") {
    const e = Object.entries(v.ecarts).map(([k, d]) => (k === "lignes" ? `lignes ${d > 0 ? "+" : ""}${d}` : k === "stunden" ? `stunden ${d > 0 ? "+" : ""}${(d / 100).toFixed(2)} h` : `${k} ${d > 0 ? "+" : ""}${eur(d)}`));
    L.push(`écarts agrégés : ${e.length ? e.join(" · ") : "aucune somme ne bouge, la répartition par ligne change (md5)"}`);
  }
  return L.join("\n");
}

/** Le tout, pour le banc comme pour la ligne de commande. */
export async function cmpPaie({ avant, apres, monde = "staging", monat = "2026-11", karte = null, an = [], aus = [], lire = null, pgliteDir = null, db = null, repo = REPO_STD, wurzelAvant = null, wurzelApres = null }) {
  const leser = lire || await leserFuer(monde, { pgliteDir, db });
  const st = await staateLesen(leser);
  const basis = karte || st.karte;
  const k = karteVariante(basis, { an, aus });
  const a = rechneSha({ sha: avant, wurzel: wurzelAvant, repo, keys: st.keys, karte: k, monat });
  const b = rechneSha({ sha: apres, wurzel: wurzelApres, repo, keys: st.keys, karte: k, monat });
  const v = vergleich(a, b);
  return { a, b, v, text: bericht({ avant, apres, a, b, v, monde, monat, karteQuelle: (karte ? "fichier" : "lue dans le monde") + (an.length || aus.length ? ` (+an ${an.length}, -aus ${aus.length})` : "") }) };
}

// ---- ligne de commande ----
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const pos = args.filter((x, i) => !x.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
  const [avant, apres] = pos;
  if (!avant || !apres) { console.error("usage : node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> [--monde production|staging|pglite] [--monat 2026-11] [--carte f.tsv] [--carte-an k,k] [--carte-aus k,k] [--pglite-dir d]"); process.exit(2); }
  const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
  try {
    const kf = opt("--carte");
    const r = await cmpPaie({ avant, apres, monde: opt("--monde") || "staging", monat: opt("--monat") || "2026-11",
      karte: kf ? karteAusTsv(readFileSync(kf, "utf8")) : null, an: liste(opt("--carte-an")), aus: liste(opt("--carte-aus")), pgliteDir: opt("--pglite-dir") || null });
    console.log(r.text);
    process.exit(r.v.verdict === "IDENTIQUE" ? 0 : 1);
  } catch (e) { console.error("cmp-paie : " + String((e && e.message) || e)); process.exit(3); }
}
