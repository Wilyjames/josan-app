#!/usr/bin/env node
// ============================================================
//  RETEST 3.5 · role_permissions-Abgleich (Koordinator, #20 issuecomment-6465912685 / -6465931645).
//  NUR PGlite. Die Staging-/Prod-Werte (Anzahl + md5-Präfix je Rolle über die
//  sortierten Permissions, Komma-getrennt) stehen in den Kommentaren und sind
//  hier abgeschrieben; kein Zugriff auf Staging/Prod.
//   ① Repo-Soll (alle Migrationen, ohne seed) je Rolle gegen Staging (nach 3.5).
//   ② 3.4-Stand (Basis 2168e92e2, w4 alt, ohne seed) je Rolle gegen Prod (vor 3.5).
//   Abweichende Rollen: Suche der Zeilen-Differenz (bis 3 Zeilen hinzu ODER weg)
//   über alle bekannten Rechte, bis Anzahl UND md5 stimmen.
//   ③ Prod rekonstruiert (3.4-Stand ± gefundene Zeilen) → die 22 einspielen →
//      Vorhersage je Rolle, gegen Repo-Soll.
//    node scripts/retest35/rp-abgleich.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const W4 = "20261028030000_w4_rechte_einheit.sql";
const BASIS = "2168e92e2";
const NEU = new Set(execSync(`git diff --name-only --diff-filter=A ${BASIS} HEAD -- supabase/migrations/`, { encoding: "utf8" })
  .split("\n").filter(Boolean).map((f) => path.basename(f)));
const alt = ohneSupabaseExtension(execSync(`git show ${BASIS}:supabase/migrations/${W4}`, { encoding: "utf8", maxBuffer: 64 << 20 }));
const datei = (f) => ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"));

const parse = (s) => Object.fromEntries(s.split("·").map((x) => x.trim().split(/\s+/)).map(([r, n, h]) => [r, { n: Number(n), h }]));
const STAGING = parse("administrator 306 18fe702b70 · einsatzleiter 146 b5b92944de · einsatzplaner 34 d2c6b72d9e · fahrgemeinschaft 59 7bfbb9c761 · fuhrpark 72 481718fe64 · geschaeftsfuehrung 280 25589eecf6 · kraftstoff 72 2149164b03 · ln_manager 74 728f047d36 · lohn 93 9655d56c88 · materialwirtschaft 57 51feffe030 · projektmanager 57 6065fe3f41 · qualitaetsmanagement 149 d374c2f9e3 · statistiker 77 637579fb63 · teamleiter 172 0247f06169 · unterkunft 57 7c0795f08f · verwaltung 109 61e7fc2cc3");
const PROD_VOR = parse("administrator 305 9c0915e8a0 · einsatzleiter 153 889f345701 · einsatzplaner 37 5d88b25830 · fahrgemeinschaft 61 a22fbf11e8 · fuhrpark 74 ba5947cdef · geschaeftsfuehrung 279 a677efac73 · kraftstoff 74 2fe9f69c4c · ln_manager 76 c3f039cd90 · lohn 96 c7aad85f36 · materialwirtschaft 60 bea228fcd1 · projektmanager 60 9405c6e997 · qualitaetsmanagement 149 d374c2f9e3 · statistiker 80 4bc8b3c2c4 · teamleiter 178 bb0702dba6 · unterkunft 60 5ffc4fadf5 · verwaltung 110 8c6be71cdf");

// Sortierung: Postgres-Kollation der Plattform (en_US.UTF-8) ≠ Byte-Ordnung. Wir prüfen beide.
const coll = new Intl.Collator("en-US");
const SORT = { c: (a, b) => (a < b ? -1 : a > b ? 1 : 0), en: (a, b) => coll.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0) };
const h10 = (perms, s) => crypto.createHash("md5").update([...perms].sort(SORT[s]).join(",")).digest("hex").slice(0, 10);

async function bauen({ w4Alt, mitNeuen }) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const alle = await migrationsReihenfolge(MIG);
  for (const f of alle.filter((x) => !NEU.has(x))) await db.exec(f === W4 && w4Alt ? alt : datei(f));
  if (mitNeuen) for (const f of alle.filter((x) => NEU.has(x))) await db.exec(datei(f));
  return db;
}
async function rp(db) {
  const m = {};
  for (const r of (await db.query("select rolle::text r, permission p from public.role_permissions")).rows) (m[r.r] ??= new Set()).add(r.p);
  return m;
}
async function universum(db) {
  return (await db.query("select recht p from public.rechte_katalog union select permission from public.role_permissions")).rows.map((r) => r.p);
}

// Sucht ±k Zeilen (k ≤ 3), damit (Anzahl, md5) passt.
function suchen(basis, ziel, uni, s) {
  const d = ziel.n - basis.size;
  if (d === 0) return h10(basis, s) === ziel.h ? { plus: [], minus: [] } : null;
  if (Math.abs(d) > 3) return null;
  const pool = d > 0 ? uni.filter((p) => !basis.has(p)) : [...basis];
  const k = Math.abs(d);
  const rek = (start, gewaehlt) => {
    if (gewaehlt.length === k) {
      const set = new Set(basis);
      for (const p of gewaehlt) d > 0 ? set.add(p) : set.delete(p);
      return h10(set, s) === ziel.h ? [...gewaehlt] : null;
    }
    for (let i = start; i < pool.length; i++) { const r = rek(i + 1, [...gewaehlt, pool[i]]); if (r) return r; }
    return null;
  };
  const r = rek(0, []);
  return r ? (d > 0 ? { plus: r, minus: [] } : { plus: [], minus: r }) : null;
}
function abgleich(name, ist, ziel, uni) {
  const out = { sortierung: null, rollen: {} };
  for (const s of ["en", "c"]) {
    const gleich = Object.keys(ziel).filter((r) => (ist[r]?.size || 0) === ziel[r].n && h10(ist[r] || [], s) === ziel[r].h);
    if (!out.sortierung || gleich.length > out.gleich.length) Object.assign(out, { sortierung: s, gleich });
  }
  const s = out.sortierung;
  for (const r of Object.keys(ziel)) {
    const b = ist[r] || new Set();
    const e = { soll: { n: b.size, h: h10(b, s) }, ziel: ziel[r] };
    if (!(b.size === ziel[r].n && e.soll.h === ziel[r].h)) e.diff = suchen(b, ziel[r], uni, s) || "nicht in ±3 Zeilen auflösbar";
    out.rollen[r] = e;
  }
  console.log(`${name}: Sortierung ${s}, gleich ${out.gleich.length}/16; ` + Object.entries(out.rollen).filter(([, e]) => e.diff)
    .map(([r, e]) => `${r} ${e.soll.n}→${e.ziel.n} ${typeof e.diff === "string" ? e.diff : "+" + e.diff.plus.join("+") + (e.diff.minus.length ? " −" + e.diff.minus.join("−") : "")}`).join(" | "));
  return out;
}

const DROLE = { administrator: "master", geschaeftsfuehrung: "chefin", materialwirtschaft: "material", ln_manager: "lnb", qualitaetsmanagement: "qm" };
for (const r of ["teamleiter", "einsatzleiter", "einsatzplaner", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lohn", "projektmanager", "statistiker", "unterkunft", "verwaltung"]) DROLE[r] ??= r;
let KATALOG_STD = [];
const bericht = {};
const repo = await bauen({ w4Alt: false, mitNeuen: true });
const RP_REPO = await rp(repo), UNI = await universum(repo);
const st34 = await bauen({ w4Alt: true, mitNeuen: false });
const RP_34 = await rp(st34);
for (const p of await universum(st34)) if (!UNI.includes(p)) UNI.push(p);
KATALOG_STD = (await st34.query("select recht p, coalesce(standard, '{}') std from public.rechte_katalog")).rows;
await st34.close();

bericht.staging = abgleich("① Staging vs Repo-Soll", RP_REPO, STAGING, UNI);
bericht.prodVor = abgleich("② Prod vor 3.5 vs 3.4-Stand", RP_34, PROD_VOR, UNI);

// ②b Ungelöste Rollen: Verlauf ihrer Rechte über die 3.4-Migrationen. Pool = alles, was die Rolle
//     irgendwann hielt und im 3.4-Stand nicht mehr hält (eine Migration nahm es weg) ; Suche bis k = 10.
{
  const offen = Object.entries(bericht.prodVor.rollen).filter(([, e]) => typeof e.diff === "string").map(([r]) => r);
  if (offen.length) {
    const db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
    const je = Object.fromEntries(offen.map((r) => [r, new Map()]));   // permission → letzte Migration, die es WEGNAHM
    let vorher = Object.fromEntries(offen.map((r) => [r, new Set()]));
    for (const f of (await migrationsReihenfolge(MIG)).filter((x) => !NEU.has(x))) {
      await db.exec(f === W4 ? alt : datei(f));
      let jetzt;
      try { jetzt = await rp(db); } catch { continue; }
      for (const r of offen) {
        const n = jetzt[r] || new Set();
        for (const p of vorher[r]) if (!n.has(p)) je[r].set(p, f.split("_")[0]);
        for (const p of n) je[r].delete(p);
        vorher[r] = n;
      }
    }
    await db.close();
    const s = bericht.prodVor.sortierung;
    bericht.prodVorVerlauf = {};
    for (const r of offen) {
      const pool = [...je[r].keys()];
      const k = PROD_VOR[r].n - RP_34[r].size;
      let treffer = null;
      const rek = (start, gew) => {
        if (treffer) return;
        if (gew.length === k) { const set = new Set([...RP_34[r], ...gew]); if (h10(set, s) === PROD_VOR[r].h) treffer = [...gew]; return; }
        for (let i = start; i < pool.length && !treffer; i++) rek(i + 1, [...gew, pool[i]]);
      };
      if (k > 0 && k <= 10 && pool.length <= 40) rek(0, []);
      // Zweite Hypothese: Rechte, deren Katalog-Standard die Rolle nennt (rechte_katalog.standard), die
      // role_permissions aber nicht trägt; dritte: alle Rechte gleicher Art (schreiben.*, ansicht.* …), solange C(pool,k) ≤ 3e7.
      const hyp = [];
      const std = KATALOG_STD.filter((x) => x.std.includes(DROLE[r]) && !RP_34[r].has(x.p)).map((x) => x.p);
      hyp.push(["katalog-standard", std]);
      for (const art of ["schreiben.", "ansicht.", ""]) hyp.push([art || "alle", UNI.filter((p) => p.startsWith(art) && !RP_34[r].has(p))]);
      const C = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };
      for (const [name, pl] of hyp) {
        if (treffer || !(k > 0 && C(pl.length, k) <= 3e7)) { console.log(`②b ${r}: Hypothese ${name}: Pool ${pl.length}${treffer ? "" : " (zu groß)"}`); continue; }
        pool.splice(0, pool.length, ...pl); rek(0, []);
        console.log(`②b ${r}: Hypothese ${name}: Pool ${pl.length}, ${treffer ? "TREFFER" : "kein Treffer"}`);
        if (treffer) { je[r] = new Map(treffer.map((p) => [p, name])); break; }
      }
      bericht.prodVorVerlauf[r] = { k, pool: Object.fromEntries(je[r]), treffer };
      if (treffer) bericht.prodVor.rollen[r].diff = { plus: treffer, minus: [], quelle: Object.fromEntries(treffer.map((p) => [p, je[r].get(p)])) };
      console.log(`②b ${r}: k=${k}, Pool ${pool.length}, Treffer ${treffer ? treffer.map((p) => p + "(weg in " + je[r].get(p) + ")").join(", ") : "keiner"}`);
    }
  }
}

// ③ Prod rekonstruieren und die 22 darauf spielen.
const geloest = Object.values(bericht.prodVor.rollen).every((e) => !e.diff || typeof e.diff !== "string");
bericht.prodRekonstruiert = geloest;
if (geloest) {
  const db = await bauen({ w4Alt: true, mitNeuen: false });
  const s = bericht.prodVor.sortierung;
  for (const [r, e] of Object.entries(bericht.prodVor.rollen)) {
    if (!e.diff) continue;
    for (const p of e.diff.plus) await db.query("insert into public.role_permissions (rolle, permission) values ($1::public.rolle, $2) on conflict do nothing", [r, p]);
    for (const p of e.diff.minus) await db.query("delete from public.role_permissions where rolle = $1::public.rolle and permission = $2", [r, p]);
  }
  const vor = await rp(db);
  for (const r of Object.keys(PROD_VOR)) if (h10(vor[r] || [], s) !== PROD_VOR[r].h) throw new Error("Rekonstruktion stimmt nicht: " + r);
  for (const f of (await migrationsReihenfolge(MIG)).filter((x) => NEU.has(x))) await db.exec(datei(f));
  const nach = await rp(db);
  bericht.prodNach = {};
  for (const r of Object.keys(PROD_VOR)) {
    const a = vor[r] || new Set(), b = nach[r] || new Set(), soll = RP_REPO[r] || new Set();
    bericht.prodNach[r] = { n: b.size, h: h10(b, s), weg: [...a].filter((p) => !b.has(p)), dazu: [...b].filter((p) => !a.has(p)),
      gegenRepo: { mehr: [...b].filter((p) => !soll.has(p)), weniger: [...soll].filter((p) => !b.has(p)) } };
  }
  bericht.prodNachSumme = Object.values(bericht.prodNach).reduce((a, x) => a + x.n, 0);
  await db.close();
  for (const [r, x] of Object.entries(bericht.prodNach))
    console.log(`③ ${r} ${x.n} ${x.h} · weg ${x.weg.length} dazu ${x.dazu.length} · vs Repo +${x.gegenRepo.mehr.join("+") || 0} −${x.gegenRepo.weniger.join("−") || 0}`);
  console.log(`③ Prod nach den 22: ${bericht.prodNachSumme} Zeilen`);
}
bericht.repoSumme = Object.values(RP_REPO).reduce((a, x) => a + x.size, 0);
await repo.close();
fs.writeFileSync(path.join(ROOT, "docs", "AUTOPILOT", "RETEST35", "rp-abgleich.json"), JSON.stringify(bericht, null, 1) + "\n");
