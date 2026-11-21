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
//  --abzuege (condition 2 de M3, f42p) : en plus, les Abzüge du mois par sorte (Vorschuss, Kraftstoff, Fuhrpark) —
//  nombre et somme au centime, par la porte du Lohn-Monat de chaque sha (lohn/logic.js#abzuegeJeMitarbeiter), carte AN
//  (telle que donnée, --carte-an posées) contre AUS (les clés de --carte-an retirées) ; dans le verdict (AN, avant/après).
//  Code de sortie : 0 IDENTIQUE, 1 DIFFÉRENT, 2 usage, 3 erreur — une erreur imprime « VERDICT : NON / ERREUR »,
//  jamais IDENTIQUE (condition 3 de M3).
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
export const ABZUG_SORTEN = ["Vorschuss", "Kraftstoff", "Fuhrpark", "andere"];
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
export function rechneSha({ sha = null, wurzel = null, repo = REPO_STD, keys, karte, monat, abzuege = false, karteAus = null }) {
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
    writeFileSync(ein, JSON.stringify({ keys, karte, monat, abzuege, karteAus }));
    const r = spawnSync(process.execPath, [join(ICI, "cmp-paie-nov-lauf.mjs"), root, ein], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, TZ: "Europe/Berlin" }, maxBuffer: 64 * 1024 * 1024 });
    const zeile = String(r.stdout || "").split("\n").reverse().find((l) => l.startsWith("@@CMP-PAIE@@"));
    const laufFehler = (klasse) => Object.assign(new Error("calcul en erreur"), { klasse });   // la classe du processus de calcul, jamais son message
    if (!zeile) throw laufFehler("KeinErgebnis");
    const agg = JSON.parse(zeile.slice("@@CMP-PAIE@@".length));
    if (agg.fehler) throw laufFehler(agg.klasse);
    if (abzuege) for (const w of ["an", "aus"]) if (!agg.abzuege || !agg.abzuege[w] || agg.abzuege[w].fehler) throw laufFehler((agg.abzuege && agg.abzuege[w] && agg.abzuege[w].klasse) || "KeinErgebnis");
    return agg;
  } finally {
    if (wt) { try { execFileSync("git", ["-C", repo, "worktree", "remove", "--force", wt], { stdio: "ignore" }); } catch { /* déjà parti */ } }
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** F3 (13:25Z) — UNE ERREUR SANS DONNÉE. Le message d'une erreur (JSON, calcul, porte SQL) peut citer une valeur, un nom ou
 *  un montant : il ne sort JAMAIS. Ce qui sort : l'étape, le nom de classe, un code fixe. Le message complet reste en
 *  mémoire (`cause`), n'est écrit nulle part. */
export const ETAPPEN = { lecture: "CMP-E1", "calcul avant": "CMP-E2", "calcul après": "CMP-E3", comparaison: "CMP-E4", autre: "CMP-E9" };
const klasseVon = (e) => { const n = (e && e.klasse) || (e && e.constructor && e.constructor.name) || (e && e.name) || typeof e; return /^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(String(n)) ? String(n) : "Error"; };
export class CmpFehler extends Error {
  constructor(etappe, ursache) {
    const e = ETAPPEN[etappe] ? etappe : "autre";
    super(`étape ${e} · ${klasseVon(ursache)} · code ${ETAPPEN[e]}`, { cause: ursache });
    this.name = "CmpFehler"; this.etappe = e; this.klasse = klasseVon(ursache); this.code = ETAPPEN[e];
  }
}
/** La seule ligne d'erreur que l'outil imprime. */
export function fehlerZeile(e) {
  const f = e instanceof CmpFehler ? e : new CmpFehler("autre", e);
  return `VERDICT : NON / ERREUR — étape ${f.etappe} · ${f.klasse} · code ${f.code}`;
}
const etappe = async (name, fn) => { try { return await fn(); } catch (e) { throw e instanceof CmpFehler ? e : new CmpFehler(name, e); } };

/** Le verdict de deux agrégats : IDENTIQUE si lignes, sommes et md5 sont égaux ; sinon DIFFÉRENT et les écarts. */
export function vergleich(a, b) {
  const ecarts = {};
  if (a.lignes !== b.lignes) ecarts.lignes = b.lignes - a.lignes;
  for (const f of FELDER) { const d = (b.centimes[f] || 0) - (a.centimes[f] || 0); if (d) ecarts[f] = d; }
  const md5Gleich = a.md5Lignes === b.md5Lignes;
  if (a.abzuege && b.abzuege) for (const sorte of ABZUG_SORTEN) for (const f of ["n", "centimes"]) {
    const d = ((b.abzuege.an[sorte] || {})[f] || 0) - ((a.abzuege.an[sorte] || {})[f] || 0); if (d) ecarts[`abzug.${sorte}.${f}`] = d;
  }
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
  for (const [nom, x] of [["avant", a], ["après", b]]) if (x.abzuege) {
    const t = (w) => ABZUG_SORTEN.map((so) => `${so} ${(x.abzuege[w][so] || {}).n || 0} / ${eur((x.abzuege[w][so] || {}).centimes || 0)}`).join(" · ");
    const d = ABZUG_SORTEN.map((so) => { const dn = ((x.abzuege.an[so] || {}).n || 0) - ((x.abzuege.aus[so] || {}).n || 0), dc = ((x.abzuege.an[so] || {}).centimes || 0) - ((x.abzuege.aus[so] || {}).centimes || 0); return `${so} ${dn >= 0 ? "+" : ""}${dn} / ${dc >= 0 ? "+" : ""}${eur(dc)}`; }).join(" · ");
    L.push(`Abzüge ${nom} — AN : ${t("an")}`); L.push(`Abzüge ${nom} — AUS : ${t("aus")}`); L.push(`Abzüge ${nom} — AN−AUS : ${d}`);
  }
  L.push(`VERDICT : ${v.verdict}`);
  if (v.verdict === "DIFFÉRENT") {
    const e = Object.entries(v.ecarts).map(([k, d]) => (k === "lignes" || k.endsWith(".n") ? `${k} ${d > 0 ? "+" : ""}${d}` : k === "stunden" ? `stunden ${d > 0 ? "+" : ""}${(d / 100).toFixed(2)} h` : `${k} ${d > 0 ? "+" : ""}${eur(d)}`));
    L.push(`écarts agrégés : ${e.length ? e.join(" · ") : "aucune somme ne bouge, la répartition par ligne change (md5)"}`);
  }
  return L.join("\n");
}

/** Le tout, pour le banc comme pour la ligne de commande. */
export async function cmpPaie({ avant, apres, monde = "staging", monat = "2026-11", karte = null, an = [], aus = [], lire = null, pgliteDir = null, db = null, repo = REPO_STD, wurzelAvant = null, wurzelApres = null, abzuege = false }) {
  const st = await etappe("lecture", async () => staateLesen(lire || await leserFuer(monde, { pgliteDir, db })));
  const basis = karte || st.karte;
  const k = karteVariante(basis, { an, aus });
  const karteAus = karteVariante(basis, { aus: [...an, ...aus] });   // AUS : les clés à l'essai retirées
  const a = await etappe("calcul avant", () => rechneSha({ sha: avant, wurzel: wurzelAvant, repo, keys: st.keys, karte: k, monat, abzuege, karteAus }));
  const b = await etappe("calcul après", () => rechneSha({ sha: apres, wurzel: wurzelApres, repo, keys: st.keys, karte: k, monat, abzuege, karteAus }));
  const v = await etappe("comparaison", () => vergleich(a, b));
  return { a, b, v, text: bericht({ avant, apres, a, b, v, monde, monat, karteQuelle: (karte ? "fichier" : "lue dans le monde") + (an.length || aus.length ? ` (+an ${an.length}, -aus ${aus.length})` : "") }) };
}

// ---- ligne de commande ----
export const USAGE = `usage : node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> [--monde production|staging|pglite] [--monat 2026-11]
        [--carte f.tsv] [--carte-an k,k] [--carte-aus k,k] [--abzuege] [--pglite-dir d] [--help]
  Lecture seule (SELECT), agrégats seuls (aucun nom, aucun maId, aucune ligne individuelle).
  Sortie : 0 IDENTIQUE · 1 DIFFÉRENT · 2 usage · 3 NON / ERREUR (jamais lu comme IDENTIQUE) : « étape · classe · code CMP-E1…E9 »,
  jamais le message d'erreur (E1 lecture, E2 calcul avant, E3 calcul après, E4 comparaison, E9 autre).
  --abzuege : Abzüge par sorte (Vorschuss, Kraftstoff, Fuhrpark), nombre et somme, carte AN contre AUS (clés de --carte-an).
  CONDITIONS DE M3 (f42p) POUR LE LANCEMENT :
   1. les sorties vont sur le BUS, jamais dans le dépôt ;
   4. le 1er lancement se fait sur STAGING, même sha deux fois → doit dire IDENTIQUE, avant toute autre comparaison.`;
const MIT_WERT = new Set(["--monde", "--monat", "--carte", "--carte-an", "--carte-aus", "--pglite-dir"]);
export function argumente(args) {
  const o = { pos: [], flags: new Set() };
  for (let i = 0; i < args.length; i++) {
    if (MIT_WERT.has(args[i])) { o[args[i]] = args[i + 1]; i++; } else if (args[i].startsWith("--")) o.flags.add(args[i]); else o.pos.push(args[i]);
  }
  return o;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const o = argumente(process.argv.slice(2));
  const [avant, apres] = o.pos;
  if (o.flags.has("--help")) { console.log(USAGE); process.exit(0); }
  if (!avant || !apres) { console.error(USAGE); process.exit(2); }
  const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
  try {
    const kf = o["--carte"];
    const r = await cmpPaie({ avant, apres, monde: o["--monde"] || "staging", monat: o["--monat"] || "2026-11",
      karte: kf ? karteAusTsv(readFileSync(kf, "utf8")) : null, an: liste(o["--carte-an"]), aus: liste(o["--carte-aus"]),
      pgliteDir: o["--pglite-dir"] || null, abzuege: o.flags.has("--abzuege") });
    console.log(r.text);
    process.exit(r.v.verdict === "IDENTIQUE" ? 0 : 1);
  } catch (e) {
    console.log(fehlerZeile(e));   // F3 : étape, classe, code — jamais le message
    process.exit(3);
  }
}
