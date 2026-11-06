// Relecture adverse reprise 2 — sondes du relecteur (DONNÉES INVENTÉES, aucune connexion).
// R1 : app_state_lese_urteil avant/après 150400 (×2), toutes clés de la matrice × tous comptes, S1 AUS et EIN.
// R2 : attributs de la fonction enveloppée (langage, definer, volatilité, search_path, droits).
// R3 : MJ-A — dispo_anzeige_vorname contre personName du client, corpus ; push du groupe sans « @ ».
// R4 : zuruecknehmen — ce qui reste lisible après retrait.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { personName } from "../../lib/roles.js";

const rvlog = (...a) => fs.appendFileSync("/tmp/claude-0/-home-user-josan-app/1c752f25-faf0-5af6-a145-973807c90d32/scratchpad/logs/rv2-out.txt", a.join(" ") + "\n");
const S1_EIN = "20261103180290_s1_schalter_ein.sql";
const M400 = "20261106150400_dispoteam_dispomsgs_garde.sql";
const uid = (i) => `00000000-0000-4000-8000-00000rv2${String(i).padStart(4, "0")}`.replace("00000rv2", "0000a2b2");
const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const KONTEN = Object.fromEntries([
  ...DROLES.map((d, i) => [d, { sub: uid(i + 1), role: "disposition", drole: d, email: `${d}@rv2.test`, name: "Vor " + d }]),
  ["ohne_drole", { sub: uid(30), role: "disposition", drole: null, email: "od@rv2.test" }],
  ["ma", { sub: uid(40), role: "mitarbeiter", maId: "rv2-ma", name: "Anna Arndt", email: "ma@rv2.test" }],
  ["ohne_profil", { sub: uid(42), email: "ohne@rv2.test" }],
  ["deaktiviert", { sub: uid(43), role: "disposition", drole: "master", aus: true, email: "aus@rv2.test" }],
  ["test_dispo", { sub: uid(44), role: "disposition", drole: "teamleiter", email: "p-dispo@josan-test.invalid" }],
  ["test_master", { sub: uid(45), role: "disposition", drole: "master", email: "p-master@josan-test.invalid" }],
  ["test_ma", { sub: uid(46), role: "mitarbeiter", maId: "rv2-tma", email: "p-ma@josan-test.invalid" }],
  ["mail_name", { sub: uid(47), role: "disposition", drole: "teamleiter", email: "eva.x@rv2.test", name: "eva.x@rv2.test" }],
]);
let db; const DBS = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function schluessel() {
  const m = (await q("select grundschluessel g from public.app_state_lesematrix order by 1")).map((r) => r.g);
  const a = (await q("select key from public.app_state order by 1")).map((r) => r.key);
  const extra = ["state:dispomsgs", "state:dispoprofiles", "state:chat:dispo", "state:dispomsgs:x", "state:unbekannt", "foto:d:x", "state:dispogruppe"];
  return [...new Set([...m, ...a, ...extra])].sort();
}
async function matrix(keys) {
  const out = {};
  for (const [n, k] of Object.entries(KONTEN)) {
    out[n] = await als(k, async () => {
      const r = {};
      for (const key of keys) {
        try { r[key] = (await q("select public.app_state_lese_urteil($1) v", [key]))[0].v; } catch (e) { r[key] = "ERR:" + String(e.message).slice(0, 60); }
        try { r["L|" + key] = (await q("select public.app_state_lesbar($1) v", [key]))[0].v; } catch (e) { r["L|" + key] = "ERR:" + String(e.message).slice(0, 60); }
      }
      return r;
    });
  }
  return out;
}
const diff = (a, b) => {
  const d = [];
  for (const n of Object.keys(a)) for (const key of Object.keys(a[n])) if (a[n][key] !== b[n][key]) d.push(`${n}|${key}|${a[n][key]}→${b[n][key]}`);
  return d;
};
const attrs = async () => (await q(`select (select l.lanname from pg_language l where l.oid = p.prolang) lang, p.prosecdef, p.provolatile, p.proconfig, p.proacl::text acl, p.proowner::regrole::text own
  from pg_proc p where p.oid = to_regprocedure('public.app_state_lese_urteil(text)')`))[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== S1_EIN && f !== M400) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const k of Object.values(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    if (!k.role) continue;
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name || null]);
    if (k.aus) await q("update public.profiles set aktiv = false where id = $1", [k.sub]);
  }
  await q("insert into public.app_state (key, value, version) values ('state:dispomsgs', '[]', 1) on conflict (key) do nothing");
  const abbild = await db.dumpDataDir("none");
  DBS.aus = db;
  DBS.ein = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild }); await DBS.ein.waitReady;
  db = DBS.ein; await spielen(db, S1_EIN);
}, 1200000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

for (const welt of ["aus", "ein"]) describe(`R1/R2 — lese_urteil avant/après 150400, S1 ${welt}`, () => {
  beforeAll(() => { db = DBS[welt]; });
  it("seule la case (compte test × state:dispomsgs) se ferme ; rejeu ×2 identique ; attributs gardés", async () => {
    const keys = await schluessel();
    const a0 = await attrs();
    const m0 = await matrix(keys);
    await spielen(db, M400);
    const m1 = await matrix(keys);
    const a1 = await attrs();
    const src1 = (await q("select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lese_urteil(text)')"))[0].prosrc;
    await spielen(db, M400); await spielen(db, M400);
    const m2 = await matrix(keys);
    const src2 = (await q("select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lese_urteil(text)')"))[0].prosrc;
    const d01 = diff(m0, m1);
    rvlog(`[R1 ${welt}] clés=${keys.length} comptes=${Object.keys(KONTEN).length} cases=${keys.length * Object.keys(KONTEN).length} diff=${JSON.stringify(d01)}`);
    rvlog(`[R2 ${welt}] avant=${JSON.stringify(a0)} après=${JSON.stringify(a1)}`);
    rvlog(`[R1 ${welt}] dispomsgs avant: ` + Object.entries(m0).map(([n, r]) => n + "=" + r["state:dispomsgs"]).join(" "));
    expect(d01.every((x) => /\|(L\|)?state:dispomsgs\|/.test(x))).toBe(true);
    expect(diff(m1, m2)).toEqual([]);
    expect(src2).toBe(src1);
    expect((src1.match(/_dispo_dispomsgs_testkonto_zu/g) || []).length).toBe(1);
    for (const d of DROLES) expect([d, m1[d]["state:dispomsgs"]]).toEqual([d, true]);
    for (const n of ["test_dispo", "test_master", "ma", "ohne_profil", "deaktiviert"]) expect([n, m1[n]["state:dispomsgs"]]).toEqual([n, false]);
  });
});

describe("R3 — MJ-A : prénom du push, serveur contre client", () => {
  beforeAll(() => { db = DBS.aus; });
  it("corpus nom × e-mail", async () => {
    const corpus = [
      ["", "anna.meier@x.de"], [null, "dispo@x.de"], ["eva.x@example.test", "eva.x@example.test"], ["  ", "p.nowak@x.de"],
      ["Anna Meier", "a@x.de"], ["P. Nowak", "pn@x.de"], ["Dispo", "dispo@x.de"], ["Geschäftsführung", "gf@x.de"], ["", "geschaeftsfuehrung@x.de"],
      ["", "anna-lena.o'neil@x.de"], ["", "jean+tag@x.de"], ["", "ln-management@x.de"], ["", "qualitätsmanagement@x.de"], ["", "élodie.durand@x.de"],
      ["", "x@x.de"], ["", "123@x.de"], ["Eva <eva@x.de>", "eva@x.de"], ["eva(at)x.de", "eva@x.de"], ["", "team.dispo@x.de"], ["", "chef.anna@x.de"],
      ["Administrator", "m@x.de"], ["", "einsatzleitung@x.de"], ["", "ÄRGER.ötzi@x.de"],
    ];
    const ab = [];
    for (const [n, e] of corpus) {
      const s = (await q("select public.dispo_anzeige_vorname($1, $2) v", [n, e]))[0].v;
      const full = personName(e, null, n == null ? "" : n);
      const w = full.split(" ")[0];
      const c = /^.\.$/.test(w) ? full : (full === "Gemeinsames Konto" ? full : w);
      if (s.includes("@")) ab.push(`EMAIL ${n}|${e}→${s}`);
      if (s !== c) ab.push(`${JSON.stringify(n)}|${e} serveur=${s} client=${c}`);
    }
    rvlog("[R3] écarts:\n" + ab.join("\n"));
    expect(ab.filter((x) => x.startsWith("EMAIL"))).toEqual([]);
  });
  it("push du groupe : aucun titre ni texte avec @", async () => {
    const k = KONTEN.mail_name;
    await als(k, () => q("select public.dispo_gruppe_senden('rv2-g1', '{\"text\":\"hallo\",\"art\":\"nachricht\"}'::jsonb)"));
    const r = await q("select titel, text from public.notifications where titel like 'Dispo ·%'");
    rvlog("[R3] titres:", JSON.stringify(r.map((x) => x.titel)));
    expect(r.length).toBeGreaterThan(0);
    expect(r.filter((x) => (x.titel + x.text).includes("@"))).toEqual([]);
  });
});

describe("R4 — zuruecknehmen", () => {
  beforeAll(() => { db = DBS.aus; });
  it("ce qui reste lisible après retrait", async () => {
    const A = KONTEN.teamleiter, B = KONTEN.lohn;
    await als(A, () => q("select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify({ id: "rv2-z1", to: [B.email], toIds: [B.sub], art: "audio", text: "geheim", audio: { dateiId: "f-1", dauer: 3 }, zitat: { id: "x", text: "zitiert geheim" }, verweis: { typ: "ma", id: "m1" } })]));
    await als(B, () => q("select public.dispo_nachricht_reagieren('rv2-z1', '👍')"));
    await als(A, () => q("select public.dispo_nachricht_feld('rv2-z1', 'zuruecknehmen', null)"));
    const [r] = await q("select value v from public.app_state where key = 'state:dispomsgs'");
    const m = JSON.parse(r.v).find((x) => x.id === "rv2-z1");
    rvlog("[R4] après retrait:", JSON.stringify(m));
    expect(m.zurueckgezogen).toBe(true);
  });
});
