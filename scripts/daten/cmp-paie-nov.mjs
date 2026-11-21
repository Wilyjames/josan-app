#!/usr/bin/env node
// ============================================================
//  n° cmp-paie (M8 · NUIT 21.11.2026, demande M6 v71p, OUI M3 ol5c sur la spec) — LA PAIE DE NOVEMBRE, AVANT / APRÈS
//  UN CHANGEMENT DE CODE, EN LECTURE SEULE.
//
//  USAGE (M6 seul lance l'outil contre production ou staging) :
//    node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> [--monde production|staging|pglite] [--monat 2026-11]
//         [--carte f.tsv] [--carte-an k,k] [--carte-aus k,k] [--avant-an k,k] [--avant-aus k,k] [--apres-an k,k] [--apres-aus k,k]
//         [--abzuege] [--montants-local] [--pglite-dir d] [--help]
//    · --monde : d'où viennent les state (défaut staging). production|staging : scripts/v10/balayage/sql-mondes.mjs, deux
//      SELECT gardés (app_state state:/plan:/app:, app_config.read_from) ; pglite : un dossier de données PGlite.
//    · LA CARTE : --carte (TSV « clé<TAB>valeur », ex. carte-prod-1014Z.tsv), sans elle la carte lue dans le monde ;
//      --carte-an/--carte-aus s'appliquent aux DEUX côtés ; --avant-an/--avant-aus et --apres-an/--apres-aus à UN côté
//      (défaut 1 de CTRL : une carte par côté — même sha, une clé AN d'un seul côté → la différence de la clé).
//    · Chaque sha : un git worktree JETABLE (retiré à la fin) ; la MÊME fonction que la paie du mois —
//      src/modules/lohn/lnAbgleichVergleich.js de CE sha (berechneLohnMonat, azkAuszahlungJeMa, bueroLohnMonat), colonne
//      « neu ». L'entrée du calcul passe par STDIN : rien en clair sur disque.
//
//  CE QUI S'IMPRIME (v3, CTRL legj/eq2k, M3 njga/8g2l) : AUCUN MONTANT. Par sha : nombre de lignes MA (Baustelle, Büro),
//  md5 de la liste triée des résultats par ligne (clé = md5 mois|bereich|nom). --abzuege : par sorte (Vorschuss,
//  Kraftstoff, Fuhrpark) le NOMBRE AN / AUS et le md5 de la liste des Abzüge. VERDICT IDENTIQUE / DIFFÉRENT ; si DIFFÉRENT :
//  les NOMS des champs qui diffèrent et leur signe (+ / −), aucune valeur. Les montants SEULEMENT sous --montants-local
//  (affichage terminal pour M6, jamais écrit, jamais au bus).
//  Code de sortie : 0 IDENTIQUE, 1 DIFFÉRENT, 2 usage, 3 « VERDICT : NON / ERREUR — étape · classe · code » (jamais le
//  message d'erreur, jamais IDENTIQUE).
// ============================================================
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, existsSync } from "node:fs";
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
export function rechneSha({ sha = null, wurzel = null, repo = REPO_STD, keys, karte, monat, abzuege = false, karteAus = null }) {   // l'entrée passe par stdin
  const tmp = mkdtempSync(join(tmpdir(), "cmp-paie-"));
  let root = wurzel, wt = null;
  try {
    if (!root) {
      wt = join(tmp, "arbre");
      execFileSync("git", ["-C", repo, "worktree", "add", "-q", "--detach", wt, sha], { stdio: "ignore" });
      root = wt;
      if (!existsSync(join(root, "node_modules"))) symlinkSync(join(repo, "node_modules"), join(root, "node_modules"));
    }
    const r = spawnSync(process.execPath, [join(ICI, "cmp-paie-nov-lauf.mjs"), root], { input: JSON.stringify({ keys, karte, monat, abzuege, karteAus }), encoding: "utf8", stdio: ["pipe", "pipe", "ignore"], env: { ...process.env, TZ: "Europe/Berlin" }, maxBuffer: 64 * 1024 * 1024 });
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

/** Le verdict de deux agrégats : IDENTIQUE si lignes, totaux internes et md5 sont égaux ; sinon DIFFÉRENT et les écarts
 *  (internes : seuls les NOMS des champs et leur signe s'impriment). */
export function vergleich(a, b) {
  const ecarts = {};
  if (a.lignes !== b.lignes) ecarts.lignes = b.lignes - a.lignes;
  for (const f of FELDER) { const d = (b.centimes[f] || 0) - (a.centimes[f] || 0); if (d) ecarts[f] = d; }
  const md5Gleich = a.md5Lignes === b.md5Lignes;
  if (a.abzuege && b.abzuege) for (const sorte of ABZUG_SORTEN) for (const f of ["n", "centimes"]) {
    const d = ((b.abzuege.an[sorte] || {})[f] || 0) - ((a.abzuege.an[sorte] || {})[f] || 0); if (d) ecarts[`abzug.${sorte}.${f}`] = d;
  }
  const abzugMd5Gleich = !(a.abzuege && b.abzuege) || a.abzuege.an.md5 === b.abzuege.an.md5;
  return { verdict: md5Gleich && abzugMd5Gleich && !Object.keys(ecarts).length ? "IDENTIQUE" : "DIFFÉRENT", ecarts, md5Gleich, ...(a.abzuege && b.abzuege ? { abzugMd5Gleich } : {}) };
}

const eur = (c) => (c < 0 ? "-" : "") + Math.floor(Math.abs(c) / 100) + "," + String(Math.abs(c) % 100).padStart(2, "0") + " €";
const zeichen = (d) => (d > 0 ? "+" : "−");
/** Le rapport, texte : AUCUN MONTANT (v3) — lignes, md5, nombres d'Abzüge, noms des champs qui diffèrent et leur signe.
 *  `montants` (--montants-local) : les montants s'ajoutent, pour le terminal de M6 seulement. */
export function bericht({ avant, apres, a, b, v, monde, monat, karteQuelle, montants = false }) {
  const L = [];
  L.push(`cmp-paie ${monat} · monde ${monde} · carte ${karteQuelle}`);
  for (const [nom, sha, x] of [["avant", avant, a], ["après", apres, b]]) {
    L.push(`${nom} ${String(sha).slice(0, 10)} : lignes ${x.lignes} (Baustelle ${x.lignesBaustelle}, Büro ${x.lignesBuero}) · md5 ${x.md5Lignes}`);
    if (x.abzuege) for (const w of ["an", "aus"]) L.push(`  Abzüge ${w.toUpperCase()} : ${ABZUG_SORTEN.map((so) => `${so} ${(x.abzuege[w][so] || {}).n || 0}`).join(" · ")} · md5 ${x.abzuege[w].md5}`);
  }
  L.push(`VERDICT : ${v.verdict}`);
  if (v.verdict === "DIFFÉRENT") {
    const e = Object.entries(v.ecarts).map(([k, d]) => `${k} ${zeichen(d)}`);
    if (!v.md5Gleich) e.push("md5 lignes ≠");
    if (v.abzugMd5Gleich === false) e.push("md5 Abzüge ≠");
    L.push(`champs qui diffèrent : ${e.join(" · ")}`);
  }
  if (montants) {   // --montants-local : terminal seulement
    L.push("--- montants (local, jamais écrit) ---");
    for (const [nom, x] of [["avant", a], ["après", b]]) {
      L.push(`${nom} : ${FELDER.filter((f) => f !== "stunden").map((f) => `${f} ${eur(x.centimes[f] || 0)}`).join(" · ")} · stunden ${((x.centimes.stunden || 0) / 100).toFixed(2)} h`);
      if (x.abzuege) for (const w of ["an", "aus"]) L.push(`  Abzüge ${w.toUpperCase()} : ${ABZUG_SORTEN.map((so) => `${so} ${eur((x.abzuege[w][so] || {}).centimes || 0)}`).join(" · ")}`);
    }
  }
  return L.join("\n");
}

/** Le tout, pour le banc comme pour la ligne de commande. */
export async function cmpPaie({ avant, apres, monde = "staging", monat = "2026-11", karte = null, an = [], aus = [], avantAn = [], avantAus = [], apresAn = [], apresAus = [], lire = null, pgliteDir = null, db = null, repo = REPO_STD, wurzelAvant = null, wurzelApres = null, abzuege = false, montants = false }) {
  const st = await etappe("lecture", async () => staateLesen(lire || await leserFuer(monde, { pgliteDir, db })));
  const basis = karte || st.karte;
  // une carte PAR CÔTÉ (défaut 1 de CTRL) ; AUS d'un côté = ses clés AN à l'essai retirées (Abzüge AN contre AUS)
  const seite = (sAn, sAus) => ({ an: karteVariante(basis, { an: [...an, ...sAn], aus: [...aus, ...sAus] }), aus: karteVariante(basis, { aus: [...an, ...sAn, ...aus, ...sAus] }) });
  const kA = seite(avantAn, avantAus), kB = seite(apresAn, apresAus);
  const a = await etappe("calcul avant", () => rechneSha({ sha: avant, wurzel: wurzelAvant, repo, keys: st.keys, karte: kA.an, monat, abzuege, karteAus: kA.aus }));
  const b = await etappe("calcul après", () => rechneSha({ sha: apres, wurzel: wurzelApres, repo, keys: st.keys, karte: kB.an, monat, abzuege, karteAus: kB.aus }));
  const v = await etappe("comparaison", () => vergleich(a, b));
  const n = (x) => x.length;
  const quelle = (karte ? "fichier" : "lue dans le monde") + ` (deux côtés +${n(an)}/−${n(aus)} ; avant +${n(avantAn)}/−${n(avantAus)} ; après +${n(apresAn)}/−${n(apresAus)})`;
  return { a, b, v, text: bericht({ avant, apres, a, b, v, monde, monat, karteQuelle: quelle, montants }) };
}

// ---- ligne de commande ----
export const USAGE = `usage : node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> [--monde production|staging|pglite] [--monat 2026-11]
        [--carte f.tsv] [--carte-an k,k] [--carte-aus k,k] [--avant-an k,k] [--avant-aus k,k] [--apres-an k,k] [--apres-aus k,k]
        [--abzuege] [--montants-local] [--pglite-dir d] [--help]
  Lecture seule (SELECT) ; sortie : lignes, md5, verdict, champs qui diffèrent et leur signe — aucun nom, aucun maId, aucune ligne.
  AUCUN MONTANT hors --montants-local (affichage terminal, jamais écrit).
  Cartes : --carte-an/--carte-aus pour les deux côtés ; --avant-an/--avant-aus, --apres-an/--apres-aus pour un seul côté.
  Sortie : 0 IDENTIQUE · 1 DIFFÉRENT · 2 usage · 3 NON / ERREUR (jamais lu comme IDENTIQUE) : « étape · classe · code CMP-E1…E9 »,
  jamais le message d'erreur (E1 lecture, E2 calcul avant, E3 calcul après, E4 comparaison, E9 autre).
  --abzuege : Abzüge par sorte (Vorschuss, Kraftstoff, Fuhrpark), NOMBRE AN / AUS et md5 (AUS = clés AN à l'essai retirées).
  CONDITION DE M3 POUR LE LANCEMENT : le 1er lancement se fait sur STAGING, même sha deux fois → doit dire IDENTIQUE,
  avant toute autre comparaison. Aucun montant hors --montants-local.`;
const MIT_WERT = new Set(["--monde", "--monat", "--carte", "--carte-an", "--carte-aus", "--avant-an", "--avant-aus", "--apres-an", "--apres-aus", "--pglite-dir"]);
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
      avantAn: liste(o["--avant-an"]), avantAus: liste(o["--avant-aus"]), apresAn: liste(o["--apres-an"]), apresAus: liste(o["--apres-aus"]),
      pgliteDir: o["--pglite-dir"] || null, abzuege: o.flags.has("--abzuege"), montants: o.flags.has("--montants-local") });
    console.log(r.text);
    process.exit(r.v.verdict === "IDENTIQUE" ? 0 : 1);
  } catch (e) {
    console.log(fehlerZeile(e));   // F3 : étape, classe, code — jamais le message
    process.exit(3);
  }
}
