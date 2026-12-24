// =============================================================================
// scripts/migrations-pose-n/audit.mjs — audit de la CHAÎNE des migrations d'une pose (fenêtre DOSSIER, 19.12.2026)
// =============================================================================
// Lecture seule : git (ls-tree, cat-file) sur des refs du dépôt. Aucune base, aucun réseau, aucun fichier de paie lu
// (seuls supabase/migrations, supabase/rollback, les deux listes de bancs, ETAT-CIBLE et la liste de wache1).
//
// La pose = l'arbre --base (par défaut HEAD) + les migrations des branches --mit <ref> (celles qui ne sont pas dans la base).
// « Nouvelles » = les migrations de la pose dont la version n'est pas au registre de prod
// (supabase/baseline/manifest-produktion.json, champ migrationen, lu à la base).
// Pour chaque nouvelle migration M, dans l'ordre officiel (tri + VORHER, scripts/lib/migrations-bootstrap.mjs) :
//   ordre     M trie après la dernière version de prod ; version unique dans la pose
//   inverse   supabase/rollback/<M>_inverse.sql existe (dans la ref d'origine de M)
//   corps     chaque fonction que M (re)définit : si une migration PRÉCÉDENTE de la pose la définit, l'inverse de M rend le
//             corps IMMÉDIATEMENT précédent à l'octet (espaces de fin de ligne ignorés) ; sinon l'inverse la retire (drop)
//   SANS_AUCH M redéfinit une fonction d'avant → M est dans SANS_AUCH (g6-inverse-gardes) — indice, le banc g6 tranche
//   NACH      M est dans NACH (vertretung-pglite)
//   ETAT      chaque clé read_from lue par M a son entrée dans docs/schalter/ETAT-CIBLE.json
//   KLASSE    chaque table créée par M a sa ligne tabellen_klassen dans M (ou SPAETER_KLASSIERT de wache1)
//   R33       aucun texte « concept:v2_ » dans M (garde r33 ② / ④)
// Les listes (NACH, SANS_AUCH, ETAT-CIBLE) sont lues à la base ET à la ref d'origine de M : « manque à la base » seul
// = à unir à la fusion ; « manque à l'origine » = défaut du propriétaire.
//
// --rejouer (PGlite en mémoire, aucune base réelle) : la chaîne entière est jouée dans l'ordre ; avant chaque nouvelle M on relève
// toutes les fonctions de public (pg_get_functiondef + droits), on joue M, puis l'inverse de M DANS UNE TRANSACTION annulée :
// chaque fonction que M a changée doit revenir à son état d'avant M, celle que M a créée doit disparaître, et l'inverse ne
// touche rien d'autre. C'est la preuve qui vaut pour les migrations qui réécrivent leurs corps par `execute` (texte invisible).
//
// Usage :
//   node scripts/migrations-pose-n/audit.mjs [--base <ref>] [--mit <ref>]... [--rejouer] [--md <fichier>]
// Sortie : le rapport Markdown (stdout, ou --md) ; code 1 s'il reste un défaut.
// =============================================================================
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { istPaie, istPaieMigration, anwendenOhneLesen } from "../paie-garde.mjs";
import { VORHER, SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const BASE = opt("--base") || "HEAD";
const MIT = args.flatMap((a, i) => (a === "--mit" ? [args[i + 1]] : []));
const MD = opt("--md");
const REJOUER = args.includes("--rejouer");

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
const sha = (ref) => git("rev-parse", "--short=10", ref).trim();
// Garde de paie (19.12, COORD 07:14Z) : une migration de paie (nom qui contient « lohn », scripts/paie-garde.mjs) est écartée par son
// NOM avant tout cat-file : son texte n'est ni lu ni audité. Au --rejouer seulement, elle est APPLIQUÉE (anwendenOhneLesen) pour
// bâtir le schéma ; son texte va droit à PGlite et n'entre dans aucun point du rapport.
const paieMigs = new Map();   // name → { blob, ref } (migrations de paie, hors relevé)
let paieInverse = 0;
function baum(ref, dir) {
  return git("ls-tree", "-r", ref, "--", dir).split("\n").filter(Boolean).map((l) => {
    const [kopf, pfad] = l.split("\t"); return { blob: kopf.split(" ")[2], pfad, name: pfad.split("/").pop() };
  }).filter((x) => !istPaie(x.pfad) && !istPaieMigration(x.pfad) || (merkePaie(ref, dir, x), false));
}
function merkePaie(ref, dir, x) {
  if (!x.name.endsWith(".sql")) return;
  if (dir === "supabase/migrations") { if (!paieMigs.has(x.name)) paieMigs.set(x.name, { blob: x.blob, ref }); } else paieInverse++;
}
function lesenViele(blobs) {
  if (!blobs.length) return [];
  const out = execFileSync("git", ["cat-file", "--batch"], { input: blobs.join("\n") + "\n", maxBuffer: 1 << 30 });
  const res = []; let p = 0;
  for (let i = 0; i < blobs.length; i++) {
    const nl = out.indexOf(10, p); const kopf = out.subarray(p, nl).toString(); const size = Number(kopf.split(" ")[2]);
    res.push(out.subarray(nl + 1, nl + 1 + size).toString("utf8")); p = nl + 1 + size + 1;
  }
  return res;
}
const autorCache = new Map();
/** Auteur et commit qui ont AJOUTÉ le fichier sur la ref (git log --diff-filter=A) : « nom @sha ». */
const autor = (ref, pfad) => { const k = `${ref}|${pfad}`; if (!autorCache.has(k)) { let a = ""; try { a = git("log", "--diff-filter=A", "--format=%an @%h", "-1", ref, "--", pfad).trim(); } catch { a = ""; } autorCache.set(k, a || "?"); } return autorCache.get(k); };
const datei = (ref, pfad) => { try { return git("show", `${ref}:${pfad}`); } catch { return null; } };

// ---------- la pose ----------
const quellen = [BASE, ...MIT];
const migs = new Map(); const rollbacks = new Map();   // name → { text, ref }
for (const ref of quellen) {
  for (const [dir, ziel] of [["supabase/migrations", migs], ["supabase/rollback", rollbacks]]) {
    const b = baum(ref, dir).filter((x) => x.name.endsWith(".sql") && !ziel.has(x.name));
    const t = lesenViele(b.map((x) => x.blob));
    b.forEach((x, i) => ziel.set(x.name, { text: t[i], ref }));
  }
}
const alle = [...migs.keys()].sort();
const ordnung = alle.filter((f) => !Object.values(VORHER).flat().includes(f)).flatMap((f) => (VORHER[f] ? [...[VORHER[f]].flat(), f] : [f]));
// la chaîne COMPLÈTE (paie comprise, par le nom seul) : seulement pour l'ordre du rejeu
const kette = (() => { const a = [...new Set([...migs.keys(), ...paieMigs.keys()])].sort();
  return a.filter((f) => !Object.values(VORHER).flat().includes(f)).flatMap((f) => (VORHER[f] ? [...[VORHER[f]].flat(), f] : [f])); })();
const version = (f) => f.split("_")[0];
const prodListe = JSON.parse(datei(BASE, "supabase/baseline/manifest-produktion.json")).migrationen.map(String);
const prod = new Set(prodListe);
const prodMax = [...prod].sort().pop();
const neu = ordnung.filter((f) => !prod.has(version(f)));

// ---------- fonctions ----------
/** Toutes les définitions de fonctions d'un texte SQL : [{ key, name, text }] (text = de « create » au « ; » qui suit le corps). */
function funktionen(sql) {
  const res = []; const re = /create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?("?[\w]+"?)\s*\(/gi; let m;
  while ((m = re.exec(sql))) {
    const start = m.index; let i = re.lastIndex, tiefe = 1;
    while (i < sql.length && tiefe) { if (sql[i] === "(") tiefe++; else if (sql[i] === ")") tiefe--; i++; }
    const argsText = sql.slice(re.lastIndex, i - 1);
    const tag = /\bas\s+(\$[\w]*\$)/i.exec(sql.slice(i)); if (!tag) continue;
    const bodyStart = i + tag.index + tag[0].length; const ende = sql.indexOf(tag[1], bodyStart); if (ende < 0) continue;
    const semi = sql.indexOf(";", ende + tag[1].length);
    const text = sql.slice(start, semi < 0 ? sql.length : semi + 1);
    const name = m[1].replace(/"/g, "").toLowerCase();
    res.push({ key: `${name}(${typen(argsText)})`, name, text });
    re.lastIndex = semi < 0 ? sql.length : semi + 1;
  }
  return res;
}
// Alias de types PostgreSQL : sans eux, « (p int) » et « (p integer) » faisaient deux fonctions (580000 / 640000, 19.12).
const ALIAS = { int: "integer", int4: "integer", int8: "bigint", int2: "smallint", bool: "boolean", float8: "double precision", float4: "real",
  "character varying": "varchar", timestamptz: "timestamp with time zone", decimal: "numeric" };
function typen(a) {
  const teile = []; let t = 0, cur = "";
  for (const c of a) { if (c === "(") t++; if (c === ")") t--; if (c === "," && !t) { teile.push(cur); cur = ""; } else cur += c; }
  if (cur.trim()) teile.push(cur);
  return teile.map((x) => {
    let s = x.replace(/\s+default\s+[\s\S]*$/i, "").replace(/\s*=\s*[\s\S]*$/, "").trim().toLowerCase();
    s = s.replace(/^(inout|in|out|variadic)\s+/, "");
    const w = s.split(/\s+/);
    const typWort = /^(text|int|integer|bigint|smallint|uuid|jsonb?|bool(ean)?|date|numeric|timestamptz|timestamp|time|interval|real|double|char|varchar|character|bytea|public\.|record|anyelement|setof)/;
    if (w.length > 1 && !typWort.test(w[0])) w.shift();
    return ALIAS[w.join(" ")] || w.join(" ");   // int = integer, bool = boolean… : une même fonction, une seule clé
  }).join(",");
}
const norm = (t) => t.split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").trim();
const ohneKommentare = (sql) => sql.replace(/--[^\n]*/g, "");

// définition la plus récente de chaque fonction, en avançant dans l'ordre
const zuletzt = new Map();   // key → { mig, text }
const befunde = []; const defekte = []; const aTrancher = [];
// Indices SANS_AUCH tranchés à la main par le banc g6 (pas des défauts) : migration → raison.
const GEPRUEFT = Object.freeze({
  "20261218470000_abwesenheit_fremd_maid.sql": "g6-inverse-gardes vert sans elle (10/10 UTC+Berlin sur n-essai 2dabda9b7e, 19.12) : app_state_ma_eintrag_eigen vient de W4 (20261027035900/050000), hors du monde int5/int6 que SANS_AUCH protège ; son inverse rend l'état d'avant (rejeu).",
});
const listeAus = (txt, anfang) => {
  if (!txt) return null; const i = txt.indexOf(anfang); if (i < 0) return null;
  const ende = txt.indexOf("];", i); return new Set([...txt.slice(i, ende).matchAll(/"(\d{14}_[\w-]+\.sql)"/g)].map((x) => x[1]));
};
const etatSchluessel = (txt) => { try { return new Set(JSON.parse(txt).eintraege.filter((e) => e.quelle === "read_from").map((e) => e.cle)); } catch { return null; } };
const r33Cache = new Map();
const r33Liste = (ref) => { if (!r33Cache.has(ref)) r33Cache.set(ref, new Set([...(datei(ref, "src/modules/v2/recette/__tests__/r33-recette-pglite.test.js") || "").matchAll(/datei:\s*"(\d{14}_[\w-]+\.sql)"/g)].map((x) => x[1]))); return r33Cache.get(ref); };
const NACH_PFAD = "src/modules/tagesbericht/__tests__/vertretung-pglite.test.js";
const G6_PFAD = "src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js";
const ETAT_PFAD = "docs/schalter/ETAT-CIBLE.json";
const listen = new Map();
const listenVon = (ref) => {
  if (!listen.has(ref)) listen.set(ref, {
    nach: listeAus(datei(ref, NACH_PFAD), "const NACH = ["), sans: listeAus(datei(ref, G6_PFAD), "const SANS_AUCH = ["),
    etat: etatSchluessel(datei(ref, ETAT_PFAD)),
    spaeter: new Set([...(datei(ref, "src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js") || "").matchAll(/^\s+(\w+):\s*"\d{14}_/gm)].map((x) => x[1])),
  });
  return listen.get(ref);
};
const B = listenVon(BASE);
const versionen = new Map(); for (const f of kette) versionen.set(version(f), [...(versionen.get(version(f)) || []), f]);

const alleDefs = new Map();
indexAlle();
for (const f of ordnung) {
  const m = migs.get(f); const istNeu = !prod.has(version(f));
  const defs = funktionen(ohneKommentare(m.text));
  if (istNeu) {
    const o = listenVon(m.ref); const zeile = { mig: f, ref: m.ref, punkte: [] };
    const fehler = (art, text, wer = `${autor(m.ref, "supabase/migrations/" + f)} (${m.ref === BASE ? "base" : m.ref.replace("origin/", "")})`) => { zeile.punkte.push(`✗ ${art} : ${text}`); defekte.push({ mig: f, art, text, wer }); };
    const ok = (art, text) => zeile.punkte.push(`✓ ${art}${text ? " : " + text : ""}`);
    // ordre
    if (version(f) > prodMax) ok("ordre", `après ${prodMax} (prod)`); else fehler("ordre", `version ${version(f)} ≤ dernière de prod ${prodMax} : ne se pose pas dans l'ordre`);
    if (versionen.get(version(f)).length > 1) fehler("ordre", `version partagée : ${versionen.get(version(f)).join(", ")}`);
    // inverse
    const invName = f.replace(/\.sql$/, "_inverse.sql"); const inv = rollbacks.get(invName);
    if (!inv) fehler("inverse", `${invName} absent`);
    else {
      const invDefs = funktionen(ohneKommentare(inv.text)); const invSql = ohneKommentare(inv.text).toLowerCase();
      for (const d of defs) {
        const vor = zuletzt.get(d.key);
        if (vor) {
          const rueck = invDefs.filter((x) => x.key === d.key);
          if (!rueck.length && new RegExp(`rename\\s+to\\s+"?${d.name}"?\\b`).test(invSql)) zeile.punkte.push(`· corps : ${d.key} rendue par RENOMMAGE (corps d'avant gardé sous un autre nom) — non comparable à l'octet ici, le banc de la migration tranche`);
          else if (!rueck.length) fehler("corps", `${d.key} redéfinie (précédent : ${vor.mig}) mais l'inverse ne la rend pas`);
          else if (norm(rueck[rueck.length - 1].text) !== norm(vor.text)) {
            const gleich = [...(alleDefs.get(d.key) || [])].filter((x) => x.mig !== f && norm(x.text) === norm(rueck[rueck.length - 1].text)).map((x) => x.mig);
            fehler("corps", `${d.key} : l'inverse ne rend pas le corps immédiatement précédent (${vor.mig})${gleich.length ? ` — il rend celui de ${gleich.join(", ")}` : " — corps inconnu de la chaîne"}`);
          } else ok("corps", `${d.key} ← ${vor.mig}`);
        } else if (!new RegExp(`drop\\s+function\\s+(if\\s+exists\\s+)?(public\\.)?"?${d.name}"?\\b`).test(invSql)) {
          zeile.punkte.push(`· corps : ${d.key} née ici, LAISSÉE par l'inverse — à trancher (g6 N3 BLEIBEN), pas compté comme défaut`); aTrancher.push({ mig: f, text: `${d.key} née ici, laissée par l'inverse` });
        } else ok("corps", `${d.key} née ici, retirée par l'inverse`);
      }
    }
    // SANS_AUCH (indice)
    const redef = defs.filter((d) => zuletzt.has(d.key));
    if (redef.length) {
      const inO = o.sans && o.sans.has(f); const inB = B.sans && B.sans.has(f);
      if (inO && inB) ok("SANS_AUCH", `redéfinit ${redef.map((d) => d.name).join(", ")}`);
      else if (inO) fehler("SANS_AUCH", "dans la liste de sa branche, pas encore à la base (à unir à la fusion)", "fusion (COORD)");
      else zeile.punkte.push(`· SANS_AUCH : absente (redéfinit ${redef.map((d) => d.name).join(", ")}) — indice seulement, g6-inverse tranche`);
    }
    // NACH (24.12 : la liste se calcule dans vertretung-pglite ; seule une base d'avant porte encore une liste écrite)
    if (o.nach || B.nach) { const inO = o.nach && o.nach.has(f); const inB = B.nach && B.nach.has(f);
      if (inO && inB) ok("NACH"); else if (inO) fehler("NACH", "dans NACH de sa branche, pas à la base (à unir à la fusion)", "fusion (COORD)"); else fehler("NACH", "absente de NACH (vertretung-pglite)"); }
    // ETAT-CIBLE
    const keys = [...new Set([...ohneKommentare(m.text).matchAll(/value\s*->>\s*'([^']+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((x) => x[1]))];
    for (const k of keys) {
      const inO = o.etat && o.etat.has(k); const inB = B.etat && B.etat.has(k);
      if (inO && inB) ok("ETAT", k); else if (inO) fehler("ETAT", `${k} : entrée sur sa branche, pas à la base (à unir à la fusion)`, "fusion (COORD)"); else fehler("ETAT", `${k} lue par la migration, sans entrée ETAT-CIBLE`);
    }
    // tabellen_klassen
    const tabellen = [...ohneKommentare(m.text).matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?(\w+)\s*\(/gi)].map((x) => x[1].toLowerCase());
    for (const t of tabellen) {
      const klassiert = new RegExp(`tabellen_klassen[\\s\\S]{0,600}?'${t}'`, "i").test(m.text) || o.spaeter.has(t) || B.spaeter.has(t);
      if (klassiert) ok("KLASSE", t); else fehler("KLASSE", `table ${t} créée sans ligne tabellen_klassen`);
    }
    // R33
    if (/concept:v2_/.test(ohneKommentare(m.text))) {
      const nO = r33Liste(m.ref), nB = r33Liste(BASE);
      if (nO.has(f) && nB.has(f)) ok("R33", "lit une clé concept:v2_, nommée dans la liste de r33-recette");
      else if (nO.has(f)) fehler("R33", "nommée dans r33-recette sur sa branche, pas à la base (à unir à la fusion)", "fusion (COORD)");
      else fehler("R33", "lit une clé concept:v2_ sans être nommée dans la liste de src/modules/v2/recette/__tests__/r33-recette-pglite.test.js");
    }
    befunde.push(zeile);
  }
  for (const d of defs) zuletzt.set(d.key, { mig: f, text: d.text });
}
// index de toutes les définitions (pour nommer le corps rendu par erreur) — rempli en seconde passe si nécessaire
function indexAlle() {
  for (const f of ordnung) for (const d of funktionen(ohneKommentare(migs.get(f).text))) {
    if (!alleDefs.has(d.key)) alleDefs.set(d.key, []); alleDefs.get(d.key).push({ mig: f, text: d.text });
  }
}

// ---------- rejeu (PGlite) ----------
const rejeu = { lief: false, zeilen: [], defekte: [], trancher: [], fehler: null };
if (REJOUER) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { pgcrypto } = await import("@electric-sql/pglite/contrib/pgcrypto");
  const db = new PGlite({ extensions: { pgcrypto } });
  const SNAP = `select p.oid::regprocedure::text as sig, pg_get_functiondef(p.oid) as def, coalesce(p.proacl::text, '') as acl
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind in ('f', 'p')`;
  const snap = async () => new Map((await db.query(SNAP)).rows.map((r) => [r.sig, `${r.def}\n-- acl ${r.acl}`]));
  const diff = (a, b) => [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).sort();
  try {
    await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
    for (const f of kette) {
      if (paieMigs.has(f)) {   // migration de paie : appliquée sans être lue (texte → PGlite, jamais gardé ni comparé)
        try { await db.exec(ohneSupabaseExtension(anwendenOhneLesen(() => lesenViele([paieMigs.get(f).blob])[0]))); }
        catch { throw new Error(`la migration de paie ${f} échoue au rejeu (message du moteur non repris : garde de paie)`); }
        if (!prod.has(version(f))) rejeu.zeilen.push({ mig: f, geaendert: "hors relevé (paie)", punkte: [] });
        continue;
      }
      const sql = ohneSupabaseExtension(migs.get(f).text);
      if (prod.has(version(f))) { await db.exec(sql); continue; }
      const vor = await snap();
      try { await db.exec(sql); } catch (e) { rejeu.defekte.push({ mig: f, art: "rejeu", text: `la migration échoue : ${String(e.message).split("\n")[0]}` }); throw e; }
      const nach = await snap(); const geaendert = diff(vor, nach);
      const inv = rollbacks.get(f.replace(/\.sql$/, "_inverse.sql"));
      const zeile = { mig: f, geaendert: geaendert.length, punkte: [] };
      // SANS_AUCH vu au rejeu (redéfinitions par execute, invisibles au texte) : seulement si le texte n'en voyait aucune
      const redefRejeu = geaendert.filter((k) => vor.has(k));
      if (redefRejeu.length && !funktionen(ohneKommentare(migs.get(f).text)).some((d) => (alleDefs.get(d.key) || []).some((x) => x.mig < f))) {
        const o = listenVon(migs.get(f).ref); const inO = o.sans && o.sans.has(f); const inB = B.sans && B.sans.has(f);
        if (inO && !inB) rejeu.defekte.push({ mig: f, art: "SANS_AUCH", text: `redéfinit (rejeu) ${redefRejeu.length} fonction(s) ; dans la liste de sa branche, pas à la base (à unir à la fusion)`, fusion: true });
        else if (!inO && GEPRUEFT[f]) zeile.punkte.push(`✓ SANS_AUCH non requis : ${GEPRUEFT[f]}`);
        else if (!inO) rejeu.trancher.push({ mig: f, text: `redéfinit (rejeu) ${redefRejeu.join(", ")} sans être dans SANS_AUCH — indice, g6-inverse tranche` });
      }
      if (!inv) { zeile.punkte.push("pas d'inverse"); rejeu.zeilen.push(zeile); continue; }
      await db.exec("begin");
      try {
        await db.exec(ohneSupabaseExtension(inv.text)); const zurueck = await snap();
        for (const k of geaendert) {
          if (!vor.has(k)) { if (zurueck.has(k)) { zeile.punkte.push(`· ${k} née ici, laissée`); rejeu.trancher.push({ mig: f, text: `${k} née ici, laissée par l'inverse (rejeu)` }); } }
          else if (!zurueck.has(k)) rejeu.defekte.push({ mig: f, art: "rejeu", text: `${k} : l'inverse la retire alors qu'elle existait avant` });
          else if (zurueck.get(k) !== vor.get(k)) {
            const nurAcl = zurueck.get(k).split("\n-- acl ")[0] === vor.get(k).split("\n-- acl ")[0];
            rejeu.defekte.push({ mig: f, art: "rejeu", text: `${k} : l'inverse ne rend pas l'état immédiatement précédent (${nurAcl ? "droits seuls" : "corps"})` });
          }
        }
        const fremd = diff(nach, zurueck).filter((k) => !geaendert.includes(k));
        for (const k of fremd) rejeu.defekte.push({ mig: f, art: "rejeu", text: `${k} : l'inverse la change alors que la migration n'y touche pas` });
      } catch (e) { rejeu.defekte.push({ mig: f, art: "rejeu", text: `l'inverse échoue : ${String(e.message).split("\n")[0]}` }); }
      finally { await db.exec("rollback"); }
      rejeu.zeilen.push(zeile);
    }
    rejeu.lief = true;
  } catch (e) { rejeu.fehler = String(e.message).split("\n")[0]; }
  await db.close();
  for (const d of rejeu.defekte) defekte.push(d.fusion ? { ...d, wer: "fusion (COORD)" } : { ...d, wer: `${autor(migs.get(d.mig).ref, "supabase/migrations/" + d.mig)} (${migs.get(d.mig).ref === BASE ? "base" : migs.get(d.mig).ref.replace("origin/", "")})` });
  for (const t of rejeu.trancher) aTrancher.push(t);
}

// ---------- rapport ----------
function rapport() {
  const z = [];
  z.push("# Chaîne des migrations de la pose n — audit (fenêtre DOSSIER, 19.12.2026)", "");
  z.push(`Généré par \`node scripts/migrations-pose-n/audit.mjs ${args.filter((a) => a !== "--md" && a !== MD).join(" ")}\` (lecture git seule, aucune base, aucun réseau).`, "");
  z.push(`- Base : \`${BASE}\` @ ${sha(BASE)}`);
  for (const r of MIT) z.push(`- + branche \`${r}\` @ ${sha(r)}`);
  z.push(`- Prod : registre \`supabase/baseline/manifest-produktion.json\` (à la base) — ${prod.size} versions, dernière **${prodMax}**.`);
  z.push(`- Nouvelles (hors registre de prod), dans l'ordre de pose : **${neu.length}**`, "");
  { const np = [...paieMigs.keys()].filter((f) => !prod.has(version(f))).sort();
    z.push(`- Hors relevé (garde de paie) : ${paieMigs.size} migrations de paie et ${paieInverse} inverses de paie, non lus, non audités (nom seul)${np.length ? ` — dont nouvelles : ${np.map((f) => `\`${f}\``).join(", ")}` : " — aucune nouvelle"}.`, ""); }
  z.push("| # | Migration | Origine | Défauts |", "|---|---|---|---|");
  befunde.forEach((b, i) => z.push(`| ${i + 1} | \`${b.mig}\` | ${b.ref === BASE ? "base" : b.ref.replace("origin/", "")} | ${b.punkte.filter((p) => p.startsWith("✗")).length || "—"} |`));
  if (REJOUER) {
    z.push("", "## Rejeu PGlite (inverse de chaque nouvelle migration, dans une transaction annulée)", "");
    if (rejeu.fehler) z.push(`**Rejeu interrompu** : ${rejeu.fehler}`, "");
    z.push(rejeu.lief ? `Chaîne entière jouée (${kette.length} migrations, dont ${paieMigs.size} de paie appliquées sans être lues).` : "Chaîne non terminée.", "");
    z.push("| Migration | Fonctions changées par la migration | Défauts au rejeu |", "|---|---|---|");
    for (const r of rejeu.zeilen) z.push(`| \`${r.mig}\` | ${r.geaendert} | ${rejeu.defekte.filter((d) => d.mig === r.mig).length || "—"} |`);
  }
  z.push("", "## Défauts (propriétaire)", "");
  if (!defekte.length) z.push("Aucun.");
  else { z.push("« fusion (COORD) » = l'élément est sur la branche de la migration, il manque seulement à la base : à unir à la fusion. Sinon : l'auteur du commit qui a ajouté la migration.", "");
    z.push("| Migration | Point | Défaut | À faire par |", "|---|---|---|---|"); for (const d of defekte) z.push(`| \`${d.mig}\` | ${d.art} | ${d.text.replace(/\|/g, "\\|")} | ${d.wer} |`); }
  z.push("", "## À trancher (pas comptés comme défauts)", "");
  if (!aTrancher.length) z.push("Rien."); else for (const t of aTrancher) z.push(`- \`${t.mig}\` : ${t.text}`);
  z.push("", "## Tranchés (banc g6)", "");
  for (const [m, t] of Object.entries(GEPRUEFT)) if (ordnung.includes(m)) z.push(`- \`${m}\` : ${t}`);
  z.push("", "## Détail par migration", "");
  for (const b of befunde) { z.push(`### ${b.mig}`, ""); for (const p of b.punkte) z.push(`- ${p.replace(/\|/g, "\\|")}`); z.push(""); }
  return z.join("\n") + "\n";
}
const md = rapport();
if (MD) writeFileSync(MD, md); else process.stdout.write(md);
process.exitCode = defekte.length ? 1 : 0;
