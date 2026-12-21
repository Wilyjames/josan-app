#!/usr/bin/env node
// ============================================================
//  C2-403-SCAN (F46, COORDINATION 2, 18.12.2026) — QUI REÇOIT 403/401, SANS TOUCHER LA PROD.
//
//  ① Lecture statique du front (src/**, sans bancs, sans les fichiers de paie : ils ne sont JAMAIS ouverts) :
//     chaque supabase.rpc("…") et chaque .from("…") (hors storage.from), avec fichier:ligne et opérations
//     (select / insert / upsert / update / delete). Un nom de fonction SQL écrit en littéral dans un fichier qui
//     appelle rpc (enveloppe rpc(name, …), listes de noms) compte aussi (« indirect »).
//  ② Jugement contre les migrations, telles quelles : le monde PGlite de src/__tests__/m2-s-droits/_welt.js
//     (toutes les migrations, le seed, les droits de prod de supabase/baseline/rollenrechte-produktion.json,
//     privilèges par défaut de la plateforme). Toutes les clés read_from citées par les migrations y sont mises
//     « an » (sinon une clé AUS répond 55000 avant la garde, et la garde reste invisible ; --schalter=welt garde
//     l'état du monde).
//  ③ Pour chaque compte (15 profils Dispo, compte connecté sans profil, Mitarbeiter, anon) :
//     RPC → l'appel réel, arguments NULL, dans une transaction annulée ; table → droit de table (GRANT) par
//     opération, SELECT réel (RLS), et la WITH CHECK des policies INSERT évaluée sur une ligne vide.
//     42501 pour un compte connecté = 403 ; pour anon = 401 (règle de PostgREST).
//  Options (C2-403-C2, 19.12) : --branche=<ref> lit le front dans une ref git (le monde reste celui de l'arbre de
//  travail : ses migrations) ; --gegen=<ref> ne garde que le front AJOUTÉ par rapport à cette ref (appels nouveaux + appels des
//  fichiers que la branche se met à importer, voir frontNeu).
//  Sortie : JSON (--json=fichier) et rapport markdown (--md=fichier). Aucun appel réseau, aucune écriture hors
//  des fichiers demandés.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { istPaie } from "../lib/paie-pfad.mjs";   // I173 : liste complète, insensible à la casse

// ---------- ① le front ----------
/** Fichiers de paie : jamais ouverts (PROMPT-COMPTE-2 §2). Testé sur le CHEMIN seulement. */
export function istLohnPfad(p) {
  const s = p.split(path.sep).join("/");
  const b = s.split("/").pop();
  return /^lohn/i.test(b) || /(^|\/)src\/lib\/lohn/.test(s) || /(^|\/)src\/modules\/lohn\//.test(s)
    || b === "AbwesenheitenView.jsx" || /(^|\/)src\/lib\/woche\.js$/.test(s) || b === "vertretungQuelle.js" || b === "lohnPruefung.js" || b === "maLohnSicht.js"   // I154j : maLohnSicht.js manquait
    || istPaie(s) || /(^|\/)lohn/i.test(s);   // I173 : src/modules/Lohn/… (casse) aussi ; liste complète de scripts/lib/paie-pfad.mjs
}
const istBank = (s) => /(^|\/)(__tests__|__mocks__|test|tests)\//.test(s) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(s);

export function frontDateien(root) {
  const aus = [];
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(root, p).split(path.sep).join("/");
      if (e.isDirectory()) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; if (istBank(rel + "/")) continue; gehen(p); continue; }
      if (!/\.(m?js|jsx|tsx?)$/.test(e.name) || istBank(rel) || istLohnPfad(rel)) continue;
      aus.push(rel);
    }
  };
  gehen(path.join(root, "src"));
  return aus.sort();
}

const zeileVon = (txt, i) => txt.slice(0, i).split("\n").length;
const OPS = ["select", "insert", "upsert", "update", "delete"];

/** Appels d'un texte source. fnNamen : Set des fonctions SQL (pour les références indirectes), ou null ;
 *  tabNamen : Set des tables/vues (pour `.from(variable)`), ou null. */
export function aufrufeAusText(datei, txt, fnNamen = null, tabNamen = null) {
  const aus = [];
  const direkt = new Set();
  for (const m of txt.matchAll(/\.rpc\(\s*(["'`])([A-Za-z_][A-Za-z0-9_]*)\1/g)) {
    aus.push({ art: "rpc", name: m[2], datei, zeile: zeileVon(txt, m.index), weg: "direkt" });
    direkt.add(m.index + m[0].indexOf(m[2]) - 1);
  }
  if (fnNamen && /\brpc\b/.test(txt)) {
    for (const m of txt.matchAll(/(["'`])([a-z_][a-z0-9_]*)\1/g)) {
      if (!fnNamen.has(m[2]) || !m[2].includes("_") || direkt.has(m.index)) continue;
      const vor = txt.slice(Math.max(0, m.index - 8), m.index);
      if (/\.from\(\s*$/.test(vor)) continue;
      aus.push({ art: "rpc", name: m[2], datei, zeile: zeileVon(txt, m.index), weg: "indirekt" });
    }
  }
  // C2-403-C2 (19.12) : `.from(variable)` (ex. geldAuftrag.js `client.from(tabelle).select(…)`) — un nom de TABLE écrit en
  // littéral dans ce fichier compte (« indirekt »), opérations = celles qui suivent les `.from(variable)` du fichier.
  if (tabNamen && /\.from\(\s*[A-Za-z_$][\w$]*\s*\)/.test(txt)) {
    const vops = new Set();
    for (const v of txt.matchAll(/\.from\(\s*[A-Za-z_$][\w$]*\s*\)/g)) {
      if (/storage\s*\.\s*$|Array\s*\.\s*$|Object\s*\.\s*$|Buffer\s*\.\s*$/.test(txt.slice(Math.max(0, v.index - 12), v.index))) continue;
      for (const o of txt.slice(v.index, v.index + 200).matchAll(/\.(select|insert|upsert|update|delete)\(/g)) vops.add(o[1]);
    }
    if (vops.size) for (const m of txt.matchAll(/(["'`])([a-z_][a-z0-9_]*)\1/g)) {
      if (!tabNamen.has(m[2]) || /\.from\(\s*$/.test(txt.slice(Math.max(0, m.index - 8), m.index))) continue;
      aus.push({ art: "tabelle", name: m[2], datei, zeile: zeileVon(txt, m.index), weg: "indirekt", ops: [...vops].sort(), spalten: null });
    }
  }
  for (const m of txt.matchAll(/\.from\(\s*(["'`])([A-Za-z_][A-Za-z0-9_]*)\1\s*\)/g)) {
    const vor = txt.slice(Math.max(0, m.index - 40), m.index);
    if (/storage\s*$|storage\s*\.\s*$/.test(vor) || /storage[\s\S]{0,40}$/.test(vor) && /\.storage\b/.test(vor)) continue;
    let rest = txt.slice(m.index + m[0].length, m.index + m[0].length + 600);
    const schnitt = rest.search(/\.from\(|;\s*\n|\n\s*\n/);
    if (schnitt >= 0) rest = rest.slice(0, schnitt);
    const ops = [...new Set([...rest.matchAll(/\.(select|insert|upsert|update|delete)\(/g)].map((x) => x[1]))];
    const sel = rest.match(/^\s*\.select\(\s*(["'`])([^"'`]*)\1/);
    aus.push({ art: "tabelle", name: m[2], datei, zeile: zeileVon(txt, m.index), weg: "direkt", ops: ops.length ? ops : ["select"], spalten: sel ? sel[2] : null });
  }
  return aus;
}

export function frontAufrufe(root, fnNamen = null, tabNamen = null) {
  const aus = [];
  for (const rel of frontDateien(root)) aus.push(...aufrufeAusText(rel, fs.readFileSync(path.join(root, rel), "utf8"), fnNamen, tabNamen));
  return aus;
}

// ---------- ①bis le front d'une BRANCHE git (C2-403-C2, 19.12) ----------
/** Les fichiers du front d'une ref git (mêmes filtres : sans bancs, sans paie — le filtre passe AVANT toute lecture). */
export function frontDateienRef(root, ref) {
  const out = execFileSync("git", ["ls-tree", "-r", "--name-only", ref, "--", "src"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
  return out.split("\n").filter(Boolean)
    .filter((rel) => /\.(m?js|jsx|tsx?)$/.test(rel) && !istBank(rel) && !istLohnPfad(rel) && !rel.split("/").some((d) => d === "node_modules" || d.startsWith(".")))
    .sort();
}
/** Le texte de chaque fichier d'une ref, lu par `git cat-file --batch` (un seul processus). */
function texteRef(root, ref, dateien) {
  if (!dateien.length) return new Map();
  const roh = execFileSync("git", ["cat-file", "--batch"], { cwd: root, input: dateien.map((d) => `${ref}:${d}`).join("\n") + "\n", maxBuffer: 1 << 30 });
  const m = new Map();
  let i = 0;
  for (const d of dateien) {
    const nl = roh.indexOf(10, i);
    const kopf = roh.slice(i, nl).toString("utf8");
    const g = kopf.match(/ blob (\d+)$/);
    if (!g) throw new Error(`git cat-file : ${kopf}`);
    const n = Number(g[1]);
    m.set(d, roh.slice(nl + 1, nl + 1 + n).toString("utf8"));
    i = nl + 1 + n + 1;
  }
  return m;
}
/** Les appels du front d'une ref git. */
export function frontAufrufeRef(root, ref, fnNamen = null, tabNamen = null) {
  const dateien = frontDateienRef(root, ref);
  const t = texteRef(root, ref, dateien);
  const aus = [];
  for (const rel of dateien) aus.push(...aufrufeAusText(rel, t.get(rel), fnNamen, tabNamen));
  return aus;
}
/** Les imports relatifs d'un texte (statiques et `import()`), résolus dans `bekannt` (Set des fichiers de la ref). */
export function importeAusText(datei, txt, bekannt) {
  const aus = new Set();
  for (const m of txt.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.[^"']+)\1/g)) {
    const basis = path.posix.normalize(path.posix.join(path.posix.dirname(datei), m[2]));
    const z = [basis, `${basis}.js`, `${basis}.jsx`, `${basis}.mjs`, `${basis}/index.js`, `${basis}/index.jsx`].find((x) => bekannt.has(x));
    if (z) aus.add(z);
  }
  return aus;
}
/** Le client réseau lui-même : l'importer ne fait partir que les appels écrits dans le fichier qui l'importe (déjà lus). */
export const CLIENT = new Set(["src/supabase.js"]);
/** Le front AJOUTÉ par une branche (`neu`) par rapport à `alt` :
 *  ① les appels nouveaux des fichiers du front (même fichier, même cible, même chemin, ligne ignorée) ;
 *  ② les appels des fichiers DÉJÀ là que la branche se met à importer (import nouveau dans un fichier ajouté ou modifié) :
 *     ils partent désormais aussi depuis le code de la branche (chemin « import ← fichier »). La paie n'est jamais ouverte. */
export function frontNeu(root, neu, alt, fnNamen = null, tabNamen = null) {
  const dn = frontDateienRef(root, neu), da = frontDateienRef(root, alt);
  const tn = texteRef(root, neu, dn), ta = texteRef(root, alt, da);
  const bn = new Set(dn), ba = new Set(da);
  const geaendert = dn.filter((f) => !ba.has(f) || ta.get(f) !== tn.get(f));
  const gs = new Set(geaendert);
  const aN = [], aA = [];
  for (const f of geaendert) aN.push(...aufrufeAusText(f, tn.get(f), fnNamen, tabNamen));
  for (const f of geaendert) if (ba.has(f)) aA.push(...aufrufeAusText(f, ta.get(f), fnNamen, tabNamen));
  const aus = neueAufrufe(aN, aA);
  const ziele = new Map();
  for (const f of geaendert) {
    const vorher = ba.has(f) ? importeAusText(f, ta.get(f), ba) : new Set();
    for (const z of importeAusText(f, tn.get(f), bn)) if (!gs.has(z) && !vorher.has(z) && !istLohnPfad(z) && !CLIENT.has(z)) { if (!ziele.has(z)) ziele.set(z, f); }
  }
  for (const [z, von] of ziele) for (const a of aufrufeAusText(z, tn.get(z), fnNamen, tabNamen)) aus.push({ ...a, weg: `import ← ${von}` });
  return { aufrufe: aus, dateien: geaendert, importe: [...ziele.keys()].sort() };
}
/** Clé d'un appel sans numéro de ligne : un appel déplacé dans son fichier n'est pas « nouveau ». */
export const aufrufSchluessel = (a) => `${a.art}:${a.name}:${a.datei}:${a.weg}:${(a.ops || []).slice().sort().join("+")}`;
/** Les appels de `neu` absents de `alt` (même fichier, même cible, même chemin) : ce que la branche AJOUTE. */
export function neueAufrufe(neu, alt) {
  const vorher = new Set(alt.map(aufrufSchluessel));
  return neu.filter((a) => !vorher.has(aufrufSchluessel(a)));
}

// ---------- ② les comptes ----------
export const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
/** Les 16 comptes connectés (15 profils du bureau + compte sans profil) + Mitarbeiter ; anon pour le 401. */
export const KONTEN_SCAN = [...BUERO, "ohne", "ma"];

/** Le code HTTP que PostgREST rend pour un SQLSTATE (seulement ce qui nous intéresse). */
export function httpVon(code, konto) {
  if (code === "42501" || code === "28000") return konto === "anon" ? 401 : 403;
  return null;
}

/** La cause d'un refus 42501, d'après le message et le contexte PL/pgSQL. */
export function ursache(e) {
  const msg = String(e?.message || "");
  const where = String(e?.where || "");
  if (/permission denied for function/i.test(msg)) return { typ: "grant", text: msg };
  if (/permission denied for (table|relation|view|sequence|schema)/i.test(msg)) return { typ: where ? "grant-innen" : "grant", text: msg };
  if (/row-level security/i.test(msg)) return { typ: "rls", text: msg };
  const fn = [...where.matchAll(/function ([\w.]+)\(/g)].map((x) => x[1]);
  return { typ: "garde", text: msg, garde: fn.length ? fn[0] : null };
}

/** Résume un vecteur {konto: {http, ...}} : qui est refusé. */
export function urteil(proKonto) {
  const ab = (ks) => ks.filter((k) => proKonto[k]?.http === 403);
  const bueroAb = ab(BUERO);
  const nichtBuero = ab(["ohne", "ma"]);
  let klasse;
  if (bueroAb.length === BUERO.length) klasse = "alle";            // refus pour tout le bureau : droit manquant, ou garde qui dépend des arguments
  else if (bueroAb.length) klasse = "profil";                       // refus pour une partie du bureau : la garde lit le profil
  else if (nichtBuero.length) klasse = "nur-buero";                 // le bureau passe, Mitarbeiter / sans profil refusés
  else klasse = "frei";
  return { klasse, abgelehnt: [...bueroAb, ...nichtBuero], anon401: proKonto.anon?.http === 401 };
}

// ---------- ③ le jugement dans le monde PGlite ----------
const lit = (x) => "'" + String(x).replace(/'/g, "''") + "'";
const qi = (x) => '"' + String(x).replace(/"/g, '""') + '"';

export async function schalterAn(db, root) {
  const keys = new Set();
  const dir = path.join(root, "supabase", "migrations");
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".sql")) continue;
    for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/->>\s*'([a-z0-9_]+:[a-z0-9_.:-]+)'/gi)) keys.add(m[1]);
  }
  const obj = Object.fromEntries([...keys].map((k) => [k, "an"]));
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
                  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify(obj)]);
  return keys.size;
}

async function alsKonto(db, konten, name, fn) {
  if (name === "anon") {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set role anon");
  } else {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konten[name].sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
  }
  return fn();   // le rôle et les claims tombent avec le rollback de versuch() (une erreur avortée ne doit pas en masquer une autre)
}
async function versuch(db, fn) {
  try { await db.exec("begin"); }
  catch { await db.exec("rollback").catch(() => {}); await db.exec("rollback").catch(() => {}); await db.exec("begin"); }   // un appel précédent a laissé une transaction avortée
  try { await fn(); return { code: "ok" }; }
  catch (e) { return { code: e.code || "?", e }; }
  finally {
    try { await db.exec("rollback"); } catch { /* déjà annulée */ }
    await db.exec("reset role").catch(() => {});
    await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {});
  }
}

export async function rpcPruefen(db, konten, name, kontenListe) {
  const ov = (await db.query(`select p.oid::int as oid, p.pronargs as n, p.pronargdefaults as d, p.prokind as k,
      coalesce(array(select format_type(t, null) from unnest(p.proargtypes) t), '{}') as typen,
      pg_get_function_identity_arguments(p.oid) as sig
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1 order by p.pronargs`, [name])).rows;
  if (!ov.length) return { fehlt: true, proKonto: {} };
  const f = ov[0];
  const args = f.typen.slice(0, f.n - f.d).map((t) => `null::${t}`).join(", ");
  const sql = f.k === "p" ? `call public.${qi(name)}(${args})` : `select * from public.${qi(name)}(${args})`;
  const proKonto = {};
  for (const k of [...kontenListe, "anon"]) {
    const r = await versuch(db, () => alsKonto(db, konten, k, () => db.exec(sql)));
    const http = httpVon(r.code, k);
    proKonto[k] = { code: r.code, http, ...(http ? { ursache: ursache(r.e) } : {}) };
  }
  return { sig: f.sig, ueberladen: ov.length > 1, proKonto };
}

const PRIV = { select: ["SELECT"], insert: ["INSERT"], upsert: ["INSERT", "UPDATE"], update: ["UPDATE"], delete: ["DELETE"] };

export async function tabellePruefen(db, konten, name, ops, spalten, kontenListe) {
  const reg = (await db.query("select to_regclass($1) is not null as da", [`public.${name}`])).rows[0].da;
  if (!reg) return { fehlt: true, proKonto: {} };
  const rls = (await db.query("select c.relrowsecurity as rls, c.relkind as kind from pg_class c where c.oid = to_regclass($1)", [`public.${name}`])).rows[0];
  const insPol = (await db.query(`select policyname, roles::text[] as roles, with_check from pg_policies where schemaname = 'public' and tablename = $1 and cmd in ('INSERT', 'ALL') and permissive = 'PERMISSIVE'`, [name])).rows;
  const colOk = spalten && /^[\sA-Za-z0-9_,]+$/.test(spalten) && !/\*/.test(spalten) ? spalten.split(",").map((c) => c.trim()).filter(Boolean) : null;
  const proKonto = {};
  for (const k of [...kontenListe, "anon"]) {
    const rolle = k === "anon" ? "anon" : "authenticated";
    const fehlen = [];
    let spaltenweise = false;
    for (const op of ops) for (const p of PRIV[op] || ["SELECT"]) {
      const r = (await db.query("select has_table_privilege($1, $2, $3) as t, (case when $3 = 'DELETE' then false else has_any_column_privilege($1, $2, $3) end) as s", [rolle, `public.${name}`, p])).rows[0];
      if (r.t) continue;
      if (!r.s) { fehlen.push(p); continue; }
      if (!(p === "SELECT" && colOk)) spaltenweise = true;   // droit par colonne : les colonnes du front ne sont pas lisibles ici, on n'affirme rien
    }
    let code = "ok"; let ursacheV = null;
    if (fehlen.length) { code = "42501"; ursacheV = { typ: "grant", text: `kein ${[...new Set(fehlen)].join("/")} auf public.${name} für ${rolle}` }; }
    else if (spaltenweise) { proKonto[k] = { code: "?", http: null, hinweis: "Spaltenrechte, Spalten nicht statisch lesbar" }; continue; }
    else if (ops.includes("select")) {
      const cols = colOk ? colOk.map(qi).join(", ") : "*";
      const r = await versuch(db, () => alsKonto(db, konten, k, () => db.exec(`select ${cols} from public.${qi(name)} limit 1`)));
      if (r.code === "42501") { code = "42501"; ursacheV = ursache(r.e); }
    }
    if (code === "ok" && (ops.includes("insert") || ops.includes("upsert")) && rls?.rls) {
      const pol = insPol.filter((p) => p.roles.some((r) => r === "public" || r === rolle));
      if (!pol.length) { code = "42501"; ursacheV = { typ: "rls", text: `RLS an, keine INSERT-Policy für ${rolle}` }; }
      else {
        let irgendeine = false;
        for (const p of pol) {
          if (!p.with_check) { irgendeine = true; break; }
          const r = await versuch(db, () => alsKonto(db, konten, k, async () => {
            const x = await db.query(`select coalesce((${p.with_check}), false) as ok from (select 1) d left join public.${qi(name)} on false`);
            if (x.rows[0].ok) throw Object.assign(new Error("ok"), { code: "OK" });
          }));
          if (r.code === "OK") { irgendeine = true; break; }
        }
        if (!irgendeine) { code = "42501"; ursacheV = { typ: "rls", text: `INSERT-Policy (${pol.map((p) => p.policyname).join(", ")}) lässt eine Zeile ohne Daten nicht zu` }; }
      }
    }
    const http = httpVon(code, k);
    proKonto[k] = { code, http, ...(http ? { ursache: ursacheV } : {}) };
  }
  // Un refus RLS d'INSERT qui touche TOUT le bureau dépend des données de la ligne (propriétaire, clé) : on ne l'affirme pas.
  const ins = Object.entries(proKonto).filter(([, v]) => v.ursache?.typ === "rls" && /ohne Daten/.test(v.ursache.text)).map(([k]) => k);
  if (BUERO.every((b) => ins.includes(b))) for (const k of ins) proKonto[k] = { code: "?", http: null, hinweis: "INSERT hängt von den Daten ab" };
  return { rls: !!rls?.rls, proKonto };
}

/** Priorité : P1 = lecture refusée à une partie des comptes, appelée depuis du code partagé (src/lib, src/data, src/hooks,
 *  App) — elle part seule, sans geste (le cas de la prod du 18.12) ; P2 = autre lecture refusée ; P3 = écriture (un geste,
 *  que l'écran ne montre d'ordinaire qu'aux profils qui ont le droit). */
export const LESEN = /(^|_)(lesen|liste|status|laden|holen|get|lage|uebersicht|offen|zaehlen|sehen|stand|karte|abrufen|meldungen|protokoll|konten|kandidaten|heute|pruefen|abfragen|suche|suchen)($|_)/;
export function prioritaet(a) {
  const lese = a.art === "tabelle" ? a.ops.every((o) => o === "select") : LESEN.test(a.name);
  if (!lese) return "P3";
  const geteilt = a.orte.some((o) => /^src\/(lib|data|hooks)\/|^src\/(legacy\/)?App\.jsx/.test(o));
  return geteilt ? "P1" : "P2";
}

/** Le correctif SQL proposé pour un appel refusé. */
export function korrektur(a) {
  const u = Object.values(a.proKonto).find((v) => v.http === 403)?.ursache || Object.values(a.proKonto).find((v) => v.http)?.ursache;
  if (!u) return "—";
  const wer = a.urteil.abgelehnt;
  if (a.art === "rpc") {
    if (u.typ === "grant") return `grant execute on function public.${a.name}(${a.sig || ""}) to authenticated;`;
    if (u.typ === "grant-innen") return `-- ${u.text} : grant auf das Objekt an authenticated, oder public.${a.name} als security definer`;
    if (a.urteil.klasse === "nur-buero") return `-- Garde ${u.garde || ""} (« ${u.text} ») : für ${wer.join(", ")} leer antworten statt 42501 (z. B. \`if cardinality(public.zwilling_konto_profile(auth.uid())) = 0 then return '{}'::jsonb; end if;\` vor der Garde), oder im Client nicht rufen`;
    if (a.urteil.klasse === "alle") return `-- Garde ${u.garde || ""} (« ${u.text} ») für ALLE, mit Argumenten NULL : mit echten Argumenten prüfen, bevor etwas geändert wird`;
    return `-- Garde ${u.garde || ""} (« ${u.text} ») : Profile ${wer.join(", ")} ergänzen, wenn sie diesen Aufruf brauchen (Recht in role_permissions bzw. Profilliste der Garde)`;
  }
  if (u.typ === "grant") return `grant ${a.ops.map((o) => (o === "upsert" ? "insert, update" : o)).join(", ")} on public.${a.name} to authenticated;`;
  if (u.typ === "rls") return `create policy ${a.name}_insert_buero on public.${a.name} for insert to authenticated with check (/* Profile ${wer.join(", ")} */ true);`;
  return `-- ${u.text}`;
}

// ---------- ④ les gardes client déclarées (ROUGES 403, 18.12) ----------
/** src/lib/fix403-gardes.json : les appels arrêtés côté client quand le profil n'a pas le droit (clé fix:403_rest_1218).
 *  Un 403 du monde PGlite sur une de ces cibles n'atteint pas le serveur : la cible est comptée « gardée côté client ». */
export const GARDEN_DATEI = "src/lib/fix403.js";
export function clientGarden(root = process.cwd()) {
  const f = path.join(root, "src", "lib", "fix403-gardes.json");
  if (!fs.existsSync(f)) return [];
  return (JSON.parse(fs.readFileSync(f, "utf8")).gardes || []).map((g) => ({ art: g.art, name: g.name, ops: g.ops || null, ort: g.ort || null }));
}
/** Gardée = même cible ET chaque lieu d'appel dans le fichier déclaré (un appel ajouté ailleurs, sans garde, ressort). */
export function istClientGarde(ziel, garden) {
  return garden.some((g) => g.art === ziel.art && g.name === ziel.name && (!g.ops || [...g.ops].sort().join("+") === [...(ziel.ops || [])].sort().join("+"))
    && (!g.ort || (ziel.orte || []).every((o) => o.startsWith(g.ort + ":"))));
}

/** Vrai si un compte a reçu 54001 (« stack depth limit exceeded ») : le monde PGlite est épuisé (C2-403-RELANCE-N2). */
export function erschoepft(r) {
  try { return Object.values((r && r.proKonto) || {}).some((v) => v && v.code === "54001"); } catch { return false; }
}

export async function scannen({ root = process.cwd(), db, welt = null, konten, schalter = "an", nur = null, branche = null, gegen = null, log = () => {} } = {}) {
  const fnNamen = new Set((await db.query("select distinct p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'")).rows.map((r) => r.proname));
  if (schalter === "an") log(`clés read_from mises « an » : ${await schalterAn(db, root)}`);
  // --branche=ref : le front lu dans la ref git (pas l'arbre de travail) ; --gegen=ref : seulement les appels AJOUTÉS par rapport à cette ref.
  const tabNamen = new Set((await db.query("select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'public' and c.relkind in ('r', 'v', 'm', 'p')")).rows.map((r) => r.relname));
  let front = null;
  let aufrufe;
  if (gegen) { front = frontNeu(root, branche || "HEAD", gegen, fnNamen, tabNamen); aufrufe = front.aufrufe; log(`front ajouté : ${front.dateien.length} fichiers, ${front.importe.length} imports nouveaux, ${aufrufe.length} appels`); }
  else aufrufe = branche ? frontAufrufeRef(root, branche, fnNamen, tabNamen) : frontAufrufe(root, fnNamen, tabNamen);
  aufrufe = aufrufe.filter((a) => a.datei !== GARDEN_DATEI);   // C2-INT (union) : la liste déclarée des gardes nomme les cibles : ce n'est pas un appel
  if (nur) aufrufe = aufrufe.filter((a) => nur.includes(a.name));
  const ziele = new Map();
  for (const a of aufrufe) {
    const key = a.art === "rpc" ? `rpc:${a.name}` : `tab:${a.name}:${[...a.ops].sort().join("+")}:${a.spalten || ""}`;
    if (!ziele.has(key)) ziele.set(key, { art: a.art, name: a.name, ops: a.ops, spalten: a.spalten, orte: [] });
    ziele.get(key).orte.push(`${a.datei}:${a.zeile}${a.weg === "indirekt" ? " (indirekt)" : a.weg.startsWith("import") ? ` (${a.weg})` : ""}`);
  }
  const ergebnis = [];
  const garden = clientGarden(root);
  let i = 0;
  for (const z of ziele.values()) {
    i++; if (i % 100 === 0) log(`${i}/${ziele.size}`);
    if (process.env.C2_403_SPUR) log(`… ${z.art} ${z.name}`);
    const pruefe = () => (z.art === "rpc" ? rpcPruefen(db, konten, z.name, KONTEN_SCAN) : tabellePruefen(db, konten, z.name, z.ops, z.spalten, KONTEN_SCAN));
    let r;
    try { r = await pruefe(); }
    catch (e) {
      // PGlite reste parfois bloqué dans une transaction avortée après une longue série d'appels : on rebâtit le monde, on rejoue la cible.
      if (!welt) throw e;
      log(`monde rebâti (${z.art} ${z.name} : ${e.code || e.message})`);
      db = await welt();
      if (schalter === "an") await schalterAn(db, root);
      r = await pruefe();
    }
    // C2-403-RELANCE-N2 (I73) : un 54001 rendu pour UN compte (sans que la cible lève) = monde PGlite épuisé, pas un verdict :
    // on rebâtit et on rejoue la cible une fois (banc c2-403-erschoepft). Un 54001 qui reste sur un monde neuf est gardé.
    if (welt && erschoepft(r)) {
      log(`monde rebâti (${z.art} ${z.name} : 54001 pour ${Object.entries(r.proKonto).filter(([, v]) => v?.code === "54001").map(([k]) => k).join(", ")})`);
      db = await welt();
      if (schalter === "an") await schalterAn(db, root);
      r = await pruefe();
    }
    const e = { ...z, ...r };
    e.urteil = r.fehlt ? { klasse: "fehlt", abgelehnt: [], anon401: false } : urteil(r.proKonto);
    e.korrektur = korrektur(e);
    e.prio = ["frei", "fehlt"].includes(e.urteil.klasse) ? null : prioritaet(e);
    if (e.prio && istClientGarde(e, garden)) { e.clientGarde = true; e.prio = null; }   // ROUGES 403 : arrêté côté client, sans appel
    ergebnis.push(e);
  }
  return { aufrufe: aufrufe.length, ziele: ergebnis, ...(front ? { front: { dateien: front.dateien.length, importe: front.importe } } : {}) };
}

// ---------- le rapport ----------
const KL = { "alle": "refusé à tout le bureau", "profil": "refusé à une partie du bureau", "nur-buero": "bureau seulement (Mitarbeiter / sans profil refusés)" };
export function bericht(res, meta = {}) {
  const geschuetzt = res.ziele.filter((e) => e.clientGarde);
  const z = res.ziele.filter((e) => !e.clientGarde);
  const zaehl = (k) => z.filter((e) => e.urteil.klasse === k).length;
  const L = [];
  L.push("# AUDIT-403 — appels du front qui rendraient 403 ou 401", "");
  L.push(`Outil : \`node scripts/c2-403/scan.mjs\` (C2-403-SCAN, F46). Base : ${meta.basis || "?"}. Généré : ${meta.wann || "?"}.`, "");
  L.push("Méthode : lecture statique du front (paie jamais ouverte), puis chaque appel essayé par compte dans le monde PGlite de toutes les migrations (`src/__tests__/m2-s-droits/_welt.js`, droits de prod), clés read_from « an ». 403 = SQLSTATE 42501 d'un compte connecté ; 401 = le même refus pour anon. Arguments NULL : un refus « pour tous » peut venir des arguments, il est classé à part (« à vérifier »).", "");
  L.push("## Chiffres", "");
  L.push(`- appels lus dans le front : ${res.aufrufe} ; cibles distinctes : ${z.length} (RPC ${z.filter((e) => e.art === "rpc").length}, tables ${z.filter((e) => e.art === "tabelle").length})`);
  L.push(`- bureau seulement (Mitarbeiter et/ou compte sans profil reçoivent 403) : ${zaehl("nur-buero")}`);
  L.push(`- refusé à une partie du bureau : ${zaehl("profil")}`);
  L.push(`- refusé à tout le bureau (droit manquant ou arguments) : ${zaehl("alle")}`);
  L.push(`- cible absente des migrations (404, pas 403) : ${zaehl("fehlt")}`);
  L.push(`- gardé côté client (src/lib/fix403-gardes.json, clé fix:403_rest_1218 : pas d'appel sans le droit) : ${geschuetzt.length}${geschuetzt.length ? " — " + geschuetzt.map((e) => (e.art === "rpc" ? "rpc " : "") + e.name).join(", ") : ""}`);
  L.push(`- 401 pour anon : ${z.filter((e) => e.urteil.anon401).length} (normal pour tout appel fait après la connexion)`, "");
  const KURZ = { master: "mst", chefin: "GF", teamleiter: "TL", einsatzleiter: "EL", unterkunft: "UK", fahrgemeinschaft: "FG", statistiker: "St", projektmanager: "PM", lohn: "LB", kraftstoff: "KS", fuhrpark: "FP", verwaltung: "VW", material: "MW", lnb: "LN", qm: "QM", ohne: "ohne", ma: "MA" };
  const p1 = z.filter((e) => e.prio === "P1" && e.urteil.klasse !== "alle");
  L.push(`- P1 (lecture qui part seule depuis du code partagé, refusée à une partie des comptes) : ${p1.length}`, "");
  L.push("Lecture des priorités : **P1** = lecture appelée depuis src/lib, src/data, src/hooks ou App, refusée à une partie des comptes : elle part sans geste, c'est le cas de la prod du 18.12 ; **P2** = autre lecture refusée (dans un écran, souvent réservé) ; **P3** = écriture (geste ; l'écran ne la montre d'ordinaire qu'aux profils qui ont le droit : un 403 n'y est un défaut que si l'écran l'offre au profil refusé).", "");
  L.push("Abréviations : mst Administrator, GF Geschäftsführung, TL Teamleiter, EL Einsatzleitung, UK Unterkunft, FG Fahrgemeinschaft, St Statistiker, PM Projektmanager, LB Lohnbuchhaltung, KS Kraftstoff, FP Fuhrpark, VW Verwaltung, MW Materialwirtschaft, LN LN-Management, QM Qualitätsmanagement, ohne = connecté sans profil, MA = Mitarbeiter.", "");
  const sorte = (a, b) => (a.prio || "P9").localeCompare(b.prio || "P9") || a.name.localeCompare(b.name);
  const abschnitte = [["p1", "À traiter d'abord : P1", p1], ...["nur-buero", "profil", "alle"].map((k) => [k, KL[k], z.filter((e) => e.urteil.klasse === k)])];
  for (const [, titel, roh] of abschnitte) {
    const liste = [...roh].sort(sorte);
    L.push(`## ${titel} (${liste.length})`, "");
    if (!liste.length) { L.push("Aucun.", ""); continue; }
    L.push("| prio | appel | fichier:ligne | profils 403 | cause | correctif SQL proposé |", "|---|---|---|---|---|---|");
    for (const e of liste) {
      const u = Object.values(e.proKonto).find((v) => v.http === 403)?.ursache;
      const ruf = e.art === "rpc" ? `rpc ${e.name}` : `${e.name} (${e.ops.join("+")})`;
      const orte = e.orte.slice(0, 3).join("<br>") + (e.orte.length > 3 ? `<br>(+${e.orte.length - 3})` : "");
      const cause = u ? `${u.typ}${u.garde ? " " + u.garde : ""} : ${String(u.text).replace(/\|/g, "/").slice(0, 120)}` : "?";
      L.push(`| ${e.prio || ""} | ${ruf} | ${orte} | ${e.urteil.abgelehnt.map((x) => KURZ[x] || x).join(" ")} | ${cause} | ${String(e.korrektur).replace(/\|/g, "/")} |`);
    }
    L.push("");
  }
  return L.join("\n");
}

// ---------- ligne de commande ----------
async function main() {
  const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] ?? true] : [a, true]; }));
  const root = process.cwd();
  const { weltAufbauen, KONTEN } = await import(pathToFileURL(path.join(root, "src/__tests__/m2-s-droits/_welt.js")).href);
  const t0 = Date.now();
  const db = await weltAufbauen();
  console.error(`monde PGlite : ${Date.now() - t0} ms`);
  const res = await scannen({ root, db, welt: weltAufbauen, konten: KONTEN, schalter: arg.schalter || "an", nur: arg.nur ? String(arg.nur).split(",") : null,
    branche: typeof arg.branche === "string" ? arg.branche : null, gegen: typeof arg.gegen === "string" ? arg.gegen : null, log: (s) => console.error(s) });
  const meta = { basis: arg.basis || "", wann: new Date().toISOString() };
  if (arg.json) fs.writeFileSync(arg.json, JSON.stringify({ meta, ...res }, null, 1));
  const md = bericht(res, meta);
  if (arg.md) fs.writeFileSync(arg.md, md + "\n"); else console.log(md);
  console.error(`fini : ${res.ziele.length} cibles, ${Date.now() - t0} ms`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(e); process.exit(1); });
