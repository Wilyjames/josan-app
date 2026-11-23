// R9-1059 G9 + TÉMOIN (M8, 23.11 19:0xZ, condition M3 f2a5) — copie de g9.mjs (M8.r2) — staging, paie 2026-11, ma:homonym_kein_namensrueckfall AUS vs AN, PAR LIGNE, ANONYME.
// usage : node g9.mjs <racine-007d> --monde staging        (lecture : sql-mondes, "begin transaction read only; SELECT; rollback;")
//         node g9.mjs <racine-007d> --stdin < {keys,karte}  (entrée déjà lue)
// SORTIE : P1, P2… (ordre = md5 du nom), oui/non, heures à 0,01. AUCUN nom, AUCUN montant en euros, rien écrit sur disque.
// Le calcul de chaque variante tourne dans un processus à part (TZ=Europe/Berlin), entrée par STDIN, comme cmp-paie-nov-lauf.
import { spawnSync } from "node:child_process"; import { readFileSync } from "node:fs"; import { createHash } from "node:crypto";
import { pathToFileURL, fileURLToPath } from "node:url"; import { join } from "node:path";
const [racine, mode] = process.argv.slice(2); const MONAT = "2026-11", KEY = "ma:homonym_kein_namensrueckfall";
const imp = (p) => import(pathToFileURL(join(racine, p)).href);
const md5 = (s) => createHash("md5").update(String(s)).digest("hex"); const C = (x) => Math.round((+x || 0) * 100);
if (mode === "--lauf") {   // un calcul : stdin {keys, karte} → lignes {n (nom, mémoire seulement), b, st, az}
  const { keys, karte } = JSON.parse(readFileSync(0, "utf8")); for (const m of ["log", "info", "warn", "error", "debug"]) console[m] = () => {};
  try {
    const B = await imp("src/data/backendFlag.js").catch(() => null); if (B && B._readFromFuerBank) B._readFromFuerBank({ ...karte });
    const K = await imp("src/lib/schalterKarte.js"); K.schalterLeserSetzen(() => ({ ...karte }));
    const { lnAbgleichVergleich } = await imp("src/modules/lohn/lnAbgleichVergleich.js");
    const z = lnAbgleichVergleich({ keys, monate: [MONAT] }).zeilen.filter((x) => x.monat === MONAT).map((x) => ({ n: x.name, b: x.bereich, st: C(x.stundenNeu), az: C(x.bruttoNeu) + C(x.vmaNeu) }));
    process.stdout.write("\n@@G9@@" + JSON.stringify(z) + "\n"); process.exit(0);
  } catch (e) { process.stdout.write("\n@@G9@@" + JSON.stringify({ fehler: (e && e.constructor && e.constructor.name) || "Error" }) + "\n"); process.exit(3); }
}
const lauf = (keys, karte) => {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), racine, "--lauf"], { input: JSON.stringify({ keys, karte }), encoding: "utf8", stdio: ["pipe", "pipe", "ignore"], env: { ...process.env, TZ: "Europe/Berlin" }, maxBuffer: 256 << 20 });
  const l = String(r.stdout || "").split("\n").reverse().find((x) => x.startsWith("@@G9@@")); const v = l ? JSON.parse(l.slice(6)) : { fehler: "KeinErgebnis" };
  if (v.fehler) throw new Error("calcul : " + v.fehler); return v;
};
const parse = (v) => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };
let keys, karte, lire = null;
if (mode === "--monde") {
  const { sql } = await imp("scripts/v10/balayage/sql-mondes.mjs");
  lire = async (q) => { if (!/^select\s/i.test(q.trim()) || /;/.test(q)) throw new Error("lecture seule : un SELECT"); return sql(process.argv[4], `begin transaction read only; ${q}; rollback;`); };
  keys = {}; for (const r of (await lire("select key, value from public.app_state where key like 'state:%' or key like 'plan:%' or key like 'app:%'")) || []) keys[r.key] = parse(r.value);
  const k = await lire("select value from public.app_config where key = 'read_from'"); karte = (k && k[0] && parse(k[0].value)) || {};
} else ({ keys, karte } = JSON.parse(readFileSync(0, "utf8")));
const { namensSchluessel } = await imp("src/lib/format.js"); const ns = (x) => namensSchluessel(String(x || ""));
const aus = { ...karte }; delete aus[KEY]; const an = { ...karte, [KEY]: "an" };
const A = lauf(keys, aus), N = lauf(keys, an);
const idx = (L) => new Map(L.map((z) => [z.b + "|" + z.n, z]));
const iA = idx(A), iN = idx(N); const alle = [...new Set([...iA.keys(), ...iN.keys()])].sort((x, y) => (md5(x) < md5(y) ? -1 : 1));
const P = new Map(alle.map((k, i) => [k, "P" + (i + 1)]));
const geaendert = alle.filter((k) => { const a = iA.get(k), n = iN.get(k); return !a || !n || a.st !== n.st || a.az !== n.az; });
// fiches du même nom : vivants + sortis (app:stammdaten)
const sd = keys["app:stammdaten"] || {}; const fichen = [];
for (const m of sd.mitarbeiter || []) if (m && m.name) fichen.push({ id: String(m.id), n: ns(m.name), lebend: true });
for (const [id, e] of Object.entries(sd.austritte || {})) if (e && e.name) fichen.push({ id: String(id), n: ns(e.name), lebend: false });
const fichenVon = (name) => fichen.filter((f) => f.n === ns(name));
// Q3 : les cellules du mois portant ce nom ET le maId d'une AUTRE fiche du même nom → vidées, calcul AUS
const { unpackWeek } = await imp("src/lib/woche.js");
const ohneFremd = (name) => {
  const ids = new Set(fichenVon(name).map((f) => f.id)); let n = 0; const k2 = { ...keys };
  for (const t of keys["plan:index"] || []) { const w0 = keys["plan:week:" + t]; if (!w0) continue;
    const w = structuredClone(w0.blocks && w0.blocks[0] && w0.blocks[0].days ? w0 : unpackWeek(w0));
    for (const b of w.blocks || []) for (const r of b.pers || []) for (const c of r.perDay || []) { if (!c) continue;
      const ab = String(c.abgerechnet || "").trim(), gm = String(c.gemeldet || "").trim();
      const eff = ab ? { n: ab, id: String(c.abMaId || "").trim() } : { n: gm, id: String(c.maId || "").trim() };
      if (eff.n && ns(eff.n) === ns(name) && eff.id && ids.has(eff.id)) c._fiche = eff.id; }
    k2["plan:week:" + t] = w; }
  return { k2, ids };
};
const h = (ct) => (ct / 100).toFixed(2);
const out = [`G9 1059 · staging · ${MONAT} · lignes AUS ${A.length} / AN ${N.length} · lignes qui changent : ${geaendert.length}`];
for (const k of geaendert) {
  const a = iA.get(k), n = iN.get(k); const name = k.slice(k.indexOf("|") + 1); const fs = fichenVon(name);
  const dSt = (n ? n.st : 0) - (a ? a.st : 0), dAz = (n ? n.az : 0) - (a ? a.az : 0);
  // fiche de la ligne = celle qui... la ligne est par nom : on teste chaque fiche du nom comme « soi », les autres = « autre »
  let q3 = "n/a (nom unique)";
  if (fs.length > 1) {
    const res = [];
    for (const soi of fs) {
      const { k2 } = ohneFremd(name); let leer = 0;
      for (const t of keys["plan:index"] || []) { const w = k2["plan:week:" + t]; if (!w || !w.blocks) continue;
        for (const b of w.blocks) for (const r of b.pers || []) for (const c of r.perDay || []) if (c && c._fiche) { if (c._fiche !== soi.id) { c.gemeldet = ""; c.abgerechnet = ""; leer++; } delete c._fiche; } }
      const V = lauf(k2, aus); const v = V.find((x) => x.b + "|" + x.n === k); const zellen = (a ? a.st : 0) - (v ? v.st : 0);
      res.push(`soi=${soi.lebend ? "vivante" : "sortie"} : cellules de l'autre ${leer}, heures ${h(zellen)} h, écart ${h(Math.abs(-dSt - zellen))} h → ${-dSt === zellen ? "OUI" : "NON"}`);
    }
    q3 = res.join(" | ");
  }
  out.push(`${P.get(k)} (${a ? a.b : n.b}) : heures ${dSt > 0 ? "+" : dSt < 0 ? "−" : "="}${h(Math.abs(dSt))} h · argent ${dAz > 0 ? "GAGNE" : dAz < 0 ? "perd" : "="} · homonyme ${fs.length > 1 ? "OUI" : "NON"} (${fs.length} fiche(s) : ${fs.filter((f) => f.lebend).length} vivante(s), ${fs.filter((f) => !f.lebend).length} sortie(s)) · Q3 ${q3}`);
}
// TÉMOIN (condition M3 f2a5) : TEMOIN=P8,… → la ligne nommée par son P#, heures AUS et AN, homonyme oui/non. Aucun nom, aucun montant.
for (const p of String(process.env.TEMOIN || "").split(",").filter(Boolean)) {
  const k = [...P.entries()].find(([, v]) => v === p)?.[0];
  if (!k) { out.push(`TÉMOIN ${p} : absent`); continue; }
  const a = iA.get(k), n = iN.get(k); const fs = fichenVon(k.slice(k.indexOf("|") + 1));
  out.push(`TÉMOIN ${p} (${a ? a.b : n.b}) : heures AUS ${h(a ? a.st : 0)} h · AN ${h(n ? n.st : 0)} h · ${(a ? a.st : 0) === (n ? n.st : 0) ? "ÉGALES" : "DIFFÉRENTES"} · argent ${(a ? a.az : 0) === (n ? n.az : 0) ? "=" : "≠"} · homonyme ${fs.length > 1 ? "OUI" : "NON"}`);
}
const gagnants = geaendert.filter((k) => { const a = iA.get(k), n = iN.get(k); return (n ? n.st : 0) > (a ? a.st : 0) || (n ? n.az : 0) > (a ? a.az : 0); });
out.push(`Q4 gagnants : ${gagnants.length ? gagnants.map((k) => { const nm = k.slice(k.indexOf("|") + 1); const pert = geaendert.filter((j) => j !== k && ns(j.slice(j.indexOf("|") + 1)) === ns(nm)); return `${P.get(k)} (homonyme de ${pert.map((j) => P.get(j)).join(",") || "personne qui perd"})`; }).join(" ; ") : "aucun"}`);
// Q5 : inventées / copie — indices sans valeur
if (lire) {
  const cols = await lire("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'app_state'");
  const ts = (cols || []).map((c) => c.column_name).filter((c) => /(_at|datum|zeit)$/.test(c));
  for (const c of ts) { const r = await lire(`select min(${c})::text as mi, max(${c})::text as ma, count(*)::int as n from public.app_state`); out.push(`Q5 app_state.${c} : min ${r[0].mi} · max ${r[0].ma} · ${r[0].n} lignes`); }
}
let seed = ""; try { seed = readFileSync(join(racine, "supabase/seed.sql"), "utf8").toLowerCase(); } catch {}
const noms = [...new Set(fichen.map((f) => f.n))]; const imSeed = noms.filter((n) => n && seed.includes(n.toLowerCase())).length;
out.push(`Q5 noms de fiches : ${noms.length} · présents dans supabase/seed.sql : ${imSeed} · plan:index semaines ${(keys["plan:index"] || []).length} · clés app_state lues ${Object.keys(keys).length}`);
console.log(out.join("\n"));
