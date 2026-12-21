// ============================================================
//  M2.t-serveur · T17 (12.11.2026) — PREUVE EIN des portes e42_42 et e42_43, profil par profil.
//  Les deux portes existent (20261111424200, 20261111424300, AUS en prod). Ce banc établit, sur le
//  monde de la matrice RLS (droits de PRODUCTION, 19 comptes), CE QUE CHAQUE PROFIL PERD quand A
//  les passe EIN, et le compare à ce que disent les fiches docs/schalter/*.md (section « Preuve EIN »).
//    e42_42 : compte × table miroir dont l'écriture REST (insert/update/delete) se ferme.
//    e42_43 : compte × clé du KV que le compte CRÉAIT par la table sans la LIRE.
//  Bancs du concept : « REST sur miroir refusé » et « Teamleiter sur state:monatsabschluss refusé ».
//  Côté client : aucun écrivain des 9 tables miroir dans src/ (hors bancs).
//  DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, SPALTEN } from "../m2-s-droits/_welt.js";
import { katalog, saeen, messen, kvSchluessel } from "../m2-s-droits/_matrice.js";

const T = ["ma_dokumente", "dokument_typen", "urlaub_konto", "medizinisch_zugriffe", "ma_verfuegbarkeit",
  "einsatz_kontrollen", "psa_quittungen", "wochenplan_versand", "bestaetigung_erinnerungen"];
const KONTO = SPALTEN.filter((s) => s !== "anon");
const schreibt = (z) => z.split("/").slice(1).some((c) => /(^|→)(T|P)/.test(c));
const R = { m: { aus: {}, ein: {} }, k: { aus: {}, ein: {}, lesbar: {} } };
let db;

async function spiegel(ziel) {
  const kat = (await katalog(db)).filter((r) => T.includes(r.t));
  for (const r of kat) for (const sp of SPALTEN) ziel[`${sp}|${r.t}`] = (await messen(db, r, sp));
}
async function anlegen(ziel, keys, mitLesbar) {
  for (const sp of KONTO) for (const k of keys) {
    await db.exec("begin");
    try {
      await db.query("delete from public.app_state where key = $1", [k]);
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[sp].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      if (mitLesbar) R.k.lesbar[`${sp}|${k}`] = (await db.query("select public.app_state_lesbar($1) l", [k])).rows[0].l;
      await db.exec("savepoint s");
      try { await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, '{}', 1, now())", [k]); ziel[`${sp}|${k}`] = "ok"; }
      catch (e) { ziel[`${sp}|${k}`] = e.code || "?"; }
    } finally { await db.exec("rollback"); }
  }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set max_stack_depth = '400MB'");
  await saeen(db, await katalog(db));
  const keys = await kvSchluessel(db);
  await spiegel(R.m.aus);
  await anlegen(R.k.aus, keys, true);
  await db.exec("update public.app_state_c15_schalter set scharf = true where tuer in ('e42_42', 'e42_43')");
  await spiegel(R.m.ein);
  await anlegen(R.k.ein, keys, false);
}, 900000);
afterAll(async () => { await db?.close(); });

/** e42_42 : « compte → tables » dont l'écriture se ferme, trié. */
function spiegelVerlust() {
  const v = {};
  for (const id of Object.keys(R.m.aus)) {
    const z = (o) => { const x = o[id]; return `${x.L}/${x.I}/${x.M}/${x.S}`; };
    if (schreibt(z(R.m.aus)) && !schreibt(z(R.m.ein))) { const [sp, t] = id.split("|"); (v[sp] ||= []).push(t); }
  }
  return Object.fromEntries(Object.entries(v).sort().map(([s, l]) => [s, l.sort()]));
}
/** e42_43 : « compte → clés » créées sans lecture, refusées à EIN, trié. */
function kvVerlust() {
  const v = {};
  for (const id of Object.keys(R.k.aus)) if (R.k.aus[id] === "ok" && R.k.ein[id] !== "ok") { const [sp, k] = id.split("|"); (v[sp] ||= []).push(k); }
  return Object.fromEntries(Object.entries(v).sort().map(([s, l]) => [s, l.sort()]));
}
/** La liste « Preuve EIN » d'une fiche : lignes « - `compte` : `a`, `b` ». */
function fiche(name) {
  const t = fs.readFileSync(path.join(process.cwd(), "docs/schalter", name), "utf8");
  const ab = t.indexOf("## Preuve EIN");
  if (ab < 0) return null;
  const teil = t.slice(ab, t.indexOf("\n## ", ab + 5) < 0 ? undefined : t.indexOf("\n## ", ab + 5));
  const out = {};
  for (const m of teil.matchAll(/^- `([a-z0-9]+)` : (.+)$/gm)) out[m[1]] = [...m[2].matchAll(/`([^`]+)`/g)].map((x) => x[1]).sort();
  return Object.fromEntries(Object.entries(out).sort());
}

describe("T17 · e42_42 — REST sur miroir refusé", () => {
  it("porte EIN : aucun compte n'écrit plus une table miroir en direct", () => {
    const offen = Object.entries(R.m.ein).filter(([, x]) => schreibt(`${x.L}/${x.I}/${x.M}/${x.S}`)).map(([id]) => id);
    expect(offen).toEqual([]);
  });
  it("la lecture ne bouge pour personne", () => {
    for (const id of Object.keys(R.m.aus)) expect(R.m.ein[id].L, id).toBe(R.m.aus[id].L);
  });
  it("les profils touchés sont ceux de la fiche spiegel-nur-trigger.md (section Preuve EIN)", () => {
    const v = spiegelVerlust();
    console.log("T17 e42_42 profils touchés :", JSON.stringify(v));
    expect(Object.keys(v).length).toBeGreaterThan(0);
    expect(fiche("spiegel-nur-trigger.md")).toEqual(v);
  });
  it("aucun écrivain des 9 tables miroir dans le client (src/, hors bancs)", () => {
    const fichiers = [];
    const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!/__tests__|node_modules/.test(e.name)) lauf(p); } else if (/\.(jsx?|mjs|tsx?)$/.test(e.name) && !/\.test\./.test(e.name)) fichiers.push(p); } };
    lauf(path.join(process.cwd(), "src"));
    const treffer = [];
    const re = new RegExp(`from\\(\\s*["'\`](${T.join("|")})["'\`]\\s*\\)[^;]{0,400}?\\.(insert|update|upsert|delete)\\(`, "g");
    for (const f of fichiers) { const s = fs.readFileSync(f, "utf8"); for (const m of s.matchAll(re)) treffer.push(`${path.relative(process.cwd(), f)} : ${m[1]}.${m[2]}`); }
    expect(treffer).toEqual([]);
  });
});

describe("T17 · e42_43 — Teamleiter sur state:monatsabschluss refusé", () => {
  it("porte AUS (aujourd'hui) le Teamleiter crée la clé sans la lire ; EIN : 42501", () => {
    const id = "teamleiter|state:monatsabschluss";
    expect(R.k.lesbar[id]).toBe(false);
    expect(R.k.aus[id]).toBe("ok");
    expect(R.k.ein[id]).toBe("42501");
  });
  it("seules les créations sans lecture se ferment : rien d'autre ne change", () => {
    const abw = [];
    for (const id of Object.keys(R.k.aus)) {
      const soll = R.k.aus[id] === "ok" && !R.k.lesbar[id] ? "42501" : R.k.aus[id];
      if (R.k.ein[id] !== soll) abw.push(`${id} : ${R.k.ein[id]} (attendu ${soll})`);
    }
    expect(abw).toEqual([]);
  });
  it("les profils touchés sont ceux de la fiche einfuegen-nur-lesbar.md (section Preuve EIN)", () => {
    const v = kvVerlust();
    console.log("T17 e42_43 profils touchés :", JSON.stringify(v));
    expect(fiche("einfuegen-nur-lesbar.md")).toEqual(v);
  });
});
