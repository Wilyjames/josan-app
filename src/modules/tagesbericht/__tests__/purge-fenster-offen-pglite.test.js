// ============================================================
//  TAGESBERICHT · PURGE Q5 — R4, la fenêtre « bis auf Weiteres » (20261125390000) sous un vrai Postgres (PGlite).
//  Décision de la propriétaire (QCM, R4) : une fenêtre d'absence SANS date de fin (bis null) est effacée 3 ans après
//  sa date de DÉBUT (von) ; ses Übergabe-Notizen avec elle. Une fenêtre AVEC fin : règle inchangée (bis < grenze).
//  Le monde : celui de purge-e4-g1 (toutes les migrations ; la CHAÎNE RÉELLE en FIXTURES, md5 épinglés), puis 360000
//  et 370000 (posées, dans supabase/migrations), puis la nôtre.
//  Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) : 15.03.2030 → grenze 01.01.2027.
//  Données INVENTÉES, rôles seulement.
//   (e) la garde : 390000 sans 370000 → P0001 ; la purge d'avant reste
//   ROUGE : sans 390000, la fenêtre ancienne sans fin est gardée (à blanc et au réel) ; seule sa règle change ici
//   (d) à blanc : rien n'est effacé ; faellig compte la fenêtre ancienne sans fin et ses notes
//   (a) au réel : la fenêtre ancienne sans fin part avec TOUTES ses notes ; la récente sans fin reste ;
//       avec fin : en dessous part, au-dessus reste ; fenêtre archivée : sa note suit la règle d'avant
//   (f) le texte : le corps de 370000 MOT POUR MOT, sauf les lignes de la fenêtre ; LOCK = DELETE ; droits ; 40001
//   (g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const M360 = "20261125360000_tagesbericht_purge_zielgespraech.sql";
const M370 = "20261125370000_tagesbericht_purge_auftrag_empfang.sql";
const M390 = "20261125390000_tagesbericht_purge_fenster_offen.sql";
const MIG = (f) => path.join(ROOT, "supabase", "migrations", f);
const INV390 = path.join(ROOT, "supabase", "rollback", "20261125390000_tagesbericht_purge_fenster_offen_inverse.sql");
const FIX = path.join(ROOT, "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const F2A = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
/** La vraie chaîne, en fixtures, md5 épinglés (les mêmes que purge-e4-g1). */
const KETTE = {
  d1: ["20261125200000_tagesbericht_vertretung.sql", "9cb200f70358"],
  b: ["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"],
  e: ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"],
  e4: ["20261125300000_tagesbericht_zielgespraech.sql", "c84245982f93"],
  a3: ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"],
  d4: ["20261125320000_tagesbericht_uebergabe.sql", "54c673115e4d"],
  f2: ["20261125280000_tagesbericht_vorschlag.sql", "9e0b099abc50"],
};
const F = "public.tagesbericht_aufbewahrung_purgen(date,boolean)";
const LOESCHEN = "tagesbericht:aufbewahrung_loeschen";
const HEUTE = "2030-03-15";   // grenze = 01.01.2027

const uid = (i) => `00000000-0000-4000-8000-0000112539${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbfo.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbfo.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
});
// les fenêtres (grenze 01.01.2027)
const W = {
  offenAlt: uid(11),   // sans fin, début 01.02.2026 < grenze, en cours, non archivée → R4 : effacée, ses 2 notes aussi
  offenNeu: uid(12),   // sans fin, début 01.02.2027 ≥ grenze → gardée
  zuAlt:    uid(13),   // fin 10.03.2026 < grenze → effacée (inchangé)
  zuNeu:    uid(14),   // début 20.12.2026 < grenze, fin 05.01.2027 ≥ grenze → gardée (inchangé : la FIN compte)
  archAlt:  uid(15),   // sans fin, archivée le 01.08.2026 : note échue d'avant ; R4 : la fenêtre part aussi
  archNeu:  uid(16),   // sans fin, début 10.01.2027, archivée le 01.02.2027 → gardée, sa note aussi
  // les BORDS (R1 de M3) : grenze = make_date(année(Stichtag) − 3, 1, 1) = 01.01.2027 ; la règle est « < grenze » strict
  randVon:  uid(17),   // sans fin, von = grenze (01.01.2027) → gardée, sa note aussi (le mutant « <= » l'efface)
  randVor:  uid(18),   // sans fin, von = grenze − 1 jour (31.12.2026) → effacée, sa note aussi
  randBis:  uid(19),   // début 15.12.2026, bis = grenze (01.01.2027) → gardée, sa note aussi (le mutant « <= » l'efface)
};
const N = {
  offenAlt1: uid(21), offenAlt2: uid(22), offenNeu: uid(23), zuAlt: uid(24), zuNeu: uid(25), archAlt: uid(26), archNeu: uid(27),
  randVon: uid(28), randVor: uid(29), randBis: uid(30),
};

let db, ohne370, ohne370Pro, m370, m390, rot;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const purgen = (wer, stichtag, aus) => als(wer, () => (stichtag === undefined && aus === undefined
  ? q("select public.tagesbericht_aufbewahrung_purgen() r")
  : q("select public.tagesbericht_aufbewahrung_purgen($1, $2) r", [stichtag ?? null, aus ?? null]))).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - '${LOESCHEN}') || excluded.value`,
[JSON.stringify(werte)]);
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const lies = (p) => fs.readFileSync(p, "utf8");
const fixSpielen = (k) => db.exec(ohneSupabaseExtension(lies(path.join(FIX, KETTE[k][0]))));
const roh = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const prosrc = () => eins(`select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure('${F}')`);
const ids = async (t) => (await q(`select id::text v from public.${t} order by 1`)).map((r) => r.v);
const anzahl = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const protokolle = () => anzahl("tagesbericht_loeschprotokoll");
const sortiert = (...a) => [...a].sort();
/** Le bloc de la fonction : « create or replace function public.tagesbericht_aufbewahrung_purgen( » … fin du fichier. */
const block = (sql) => sql.slice(sql.indexOf("create or replace function public.tagesbericht_aufbewahrung_purgen("));
const koerper = (sql) => { const b = block(sql); return b.slice(0, b.indexOf("\n$$;\n") + 4); };
const lockListe = (b) => b.slice(b.indexOf("lock table"), b.indexOf("in share row exclusive mode"))
  .match(/public\.(tagesbericht_\w+)/g).map((x) => x.slice(7));
const deleteListe = (b) => [...b.matchAll(/delete from public\.(tagesbericht_\w+)/g)].map((m) => m[1]);
const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*aufbewahrung_purgen[^\n]*/gim);
const nur = (a, b) => { const s = new Set(b); return a.filter((z) => !s.has(z)); };

async function daten() {
  await q("insert into public.tagesbericht_funktionen (id, name) values ('tank', 'Tank'), ('kasse', 'Kasse') on conflict do nothing");
  const fenster = (id, von, bis, arch) => q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle, archiviert_am)
    values ($1, $2, $3, $4, 'selbst', $5)`, [id, K.bea.sub, von, bis, arch]);
  await fenster(W.offenAlt, "2026-02-01", null, null);
  await fenster(W.offenNeu, "2027-02-01", null, null);
  await fenster(W.zuAlt, "2026-03-01", "2026-03-10", null);
  await fenster(W.zuNeu, "2026-12-20", "2027-01-05", null);
  await fenster(W.archAlt, "2026-06-01", null, "2026-08-01T10:00:00Z");
  await fenster(W.archNeu, "2027-01-10", null, "2027-02-01T10:00:00Z");
  await fenster(W.randVon, "2027-01-01", null, null);
  await fenster(W.randVor, "2026-12-31", null, null);
  await fenster(W.randBis, "2026-12-15", "2027-01-01", null);
  const notiz = (id, w, f, arch) => q(`insert into public.tagesbericht_uebergaben (id, fenster_id, funktion_id, profil_id, text, archiviert_am)
    values ($1, $2, $3, $4, 'Notiz Banc', $5)`, [id, w, f, K.bea.sub, arch]);
  await notiz(N.offenAlt1, W.offenAlt, "tank", null);
  await notiz(N.offenAlt2, W.offenAlt, "kasse", "2026-03-01T10:00:00Z");   // une note archivée d'une fenêtre ouverte
  await notiz(N.offenNeu, W.offenNeu, "tank", null);
  await notiz(N.zuAlt, W.zuAlt, "tank", null);
  await notiz(N.zuNeu, W.zuNeu, "tank", null);
  await notiz(N.archAlt, W.archAlt, "tank", null);
  await notiz(N.archNeu, W.archNeu, "tank", null);
  await notiz(N.randVon, W.randVon, "tank", null);
  await notiz(N.randVor, W.randVor, "tank", null);
  await notiz(N.randBis, W.randBis, "tank", null);
}

beforeAll(async () => {
  for (const f of [M360, M370, M390]) expect(migrationsListe()).toContain(f);
  // le monde de purge-e4-g1 : la chaîne du module hors du monde, rejouée (fixtures pour D1, B, E, E4, A+3, D4, F2)
  const OHNE = [...DAVOR, LERNEN, G1, G1A, F2A, M360, M370, "20261125380000_tagesbericht_auskunft_zielgespraech.sql", M390];
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && !OHNE.includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...OHNE, ...DEPOT] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await fixSpielen("d1");
  await fixSpielen("b");
  await spielen(db, LERNEN);
  await fixSpielen("e");
  await fixSpielen("e4");
  await fixSpielen("a3");
  await fixSpielen("d4");
  await spielen(db, G1);
  await fixSpielen("f2");
  await spielen(db, G1A);
  await spielen(db, F2A);
  await spielen(db, M360);
  // (e) 390000 SANS 370000 : P0001, la purge de 360000 reste
  const vor = await prosrc();
  ohne370 = await meldung(roh(MIG(M390)));
  ohne370Pro = [vor, await prosrc()];
  await spielen(db, M370);
  m370 = await prosrc();

  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await daten();

  // ROUGE : sans 390000, la fenêtre ancienne sans fin n'est pas comptée, et le réel la garde (dans une transaction
  // annulée : le monde reste intact pour la suite)
  await schalter({ [LOESCHEN]: "an" });
  rot = { blanc: await purgen("dienst") };
  await db.exec("begin");
  rot.real = await purgen("dienst", HEUTE, true);
  rot.fenster = await ids("tagesbericht_fenster");
  rot.notizen = await ids("tagesbericht_uebergaben");
  await db.exec("rollback");
  await schalter({});

  await spielen(db, M390);
  m390 = await prosrc();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · purge Q5 · R4 : la fenêtre « bis auf Weiteres » (390000)", () => {
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés)", () => {
    for (const [f, m] of Object.values(KETTE)) expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
  });

  it("(e) garde : 390000 sans 370000 → P0001 ; la purge d'avant reste ; ACL inchangée", () => {
    expect(ohne370).toMatch(/^P0001 G1-Purge \(20261125370000_tagesbericht_purge_auftrag_empfang\) doit être posée avant 20261125390000/);
    expect(ohne370Pro[1]).toEqual(ohne370Pro[0]);
    expect(m390.m).not.toBe(m370.m);
    expect(m390.acl, "ACL inchangée").toBe(m370.acl);
  });

  it("ROUGE (sans 390000) : la fenêtre ancienne sans fin est gardée, à blanc comme au réel", () => {
    expect(rot.blanc.faellig).toMatchObject({ tagesbericht_fenster: 1, tagesbericht_uebergaben: 2 });
    expect(rot.real.geloescht).toMatchObject({ tagesbericht_fenster: 1, tagesbericht_uebergaben: 2 });
    expect(rot.fenster).toContain(W.offenAlt);
    expect(rot.fenster).toContain(W.archAlt);   // d'avant : la note de la fenêtre archivée part, la fenêtre reste
    expect(rot.notizen).toEqual(expect.arrayContaining([N.offenAlt1, N.offenAlt2]));
    expect(rot.notizen).not.toContain(N.archAlt);
  });

  it("(d) à blanc : rien n'est effacé ; faellig compte la fenêtre ancienne sans fin et toutes ses notes", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vorF = await ids("tagesbericht_fenster"); const vorN = await ids("tagesbericht_uebergaben");
    const blanc = await purgen("dienst");
    expect(blanc.ausgefuehrt).toBe(false);
    expect(blanc.nachher).toEqual(blanc.vorher);
    expect(Object.values(blanc.geloescht).every((n) => n === 0)).toBe(true);
    // fenêtres : offenAlt (R4), zuAlt (inchangé), archAlt (R4 : von < grenze), randVor (von = grenze − 1) ;
    // notes : 2 + 1 + 1 + 1 ; aux bords, randVon (von = grenze) et randBis (bis = grenze) ne sont PAS comptées
    expect(blanc.faellig).toMatchObject({ tagesbericht_fenster: 4, tagesbericht_uebergaben: 5 });
    expect(blanc.vorher).toMatchObject({ tagesbericht_fenster: 9, tagesbericht_uebergaben: 10 });
    expect(Object.keys(blanc.vorher)).toHaveLength(16);
    expect(await ids("tagesbericht_fenster")).toEqual(vorF);
    expect(await ids("tagesbericht_uebergaben")).toEqual(vorN);
    await schalter({});
  });

  it("(a) au réel : la fenêtre ancienne sans fin part avec ses notes ; le reste suit la règle d'avant ; vorher/nachher", async () => {
    await schalter({});
    for (const wer of ["gf", null]) expect(await code(purgen(wer, HEUTE, true)), String(wer)).toBe("42501");
    expect(await code(purgen("dienst", HEUTE, true)), "sans la clé").toBe("42501");
    await schalter({ [LOESCHEN]: "an" });
    const p = await protokolle();
    const real = await purgen("dienst", HEUTE, true);
    expect(real.ausgefuehrt).toBe(true);
    expect(real.geloescht).toEqual(real.faellig);
    for (const t of Object.keys(real.vorher)) expect(real.vorher[t] - real.geloescht[t], t).toBe(real.nachher[t]);
    expect(real.geloescht).toMatchObject({ tagesbericht_fenster: 4, tagesbericht_uebergaben: 5 });
    expect(real.nachher).toMatchObject({ tagesbericht_fenster: 5, tagesbericht_uebergaben: 5 });
    // sans fin, ancienne : partie, avec TOUTES ses notes (active et archivée) ; sans fin, récente : gardée
    // avec fin : en dessous partie, au-dessus gardée ; archivée : la note suit la règle d'avant
    // aux bords : von = grenze gardée, von = grenze − 1 partie, bis = grenze gardée ; chaque note suit sa fenêtre
    expect(await ids("tagesbericht_fenster")).toEqual(sortiert(W.offenNeu, W.zuNeu, W.archNeu, W.randVon, W.randBis));
    expect(await ids("tagesbericht_uebergaben")).toEqual(sortiert(N.offenNeu, N.zuNeu, N.archNeu, N.randVon, N.randBis));
    expect(await eins("select count(*)::int n from public.tagesbericht_uebergaben u where not exists (select 1 from public.tagesbericht_fenster w where w.id = u.fenster_id)"))
      .toEqual({ n: 0 });
    expect(await protokolle()).toBe(p + 1);
    const z = (await eins("select zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 1")).zahlen;
    expect(JSON.stringify(z)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Banc/);
    const zwei = await purgen("dienst", HEUTE, true);
    expect(Object.values(zwei.geloescht).every((n) => n === 0)).toBe(true);
    await schalter({});
  });

  it("(f) le texte : le corps de 370000 MOT POUR MOT sauf la règle de la fenêtre ; LOCK = DELETE ; droits ; jamais 40001", async () => {
    const b370 = koerper(lies(MIG(M370)));
    const b390 = koerper(lies(MIG(M390)));
    const weg = nur(b370.split("\n"), b390.split("\n"));
    const neu = nur(b390.split("\n"), b370.split("\n"));
    expect(weg.map((z) => z.trim())).toEqual([
      "where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze),",
      "'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster r where r.bis < grenze))",
      "where w.id = u.fenster_id and coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze;",
      "delete from public.tagesbericht_fenster r where r.bis < grenze;"]);
    expect(neu).toHaveLength(8);
    // l'opérateur est FIXÉ : « < grenze » strict (un « <= » ne passe pas), sur les 4 prédicats R4
    const R4 = /coalesce\((w|r)\.bis, \1\.von\) < grenze[);]/;
    for (const z of neu) expect(z, "390000 ne change que la fenêtre").toMatch(new RegExp(`${R4.source}|-- R4 |-- ses notes partent|coalesce\\(w\\.bis, \\(w\\.archiviert_am`));
    expect(neu.filter((z) => R4.test(z) && !/^\s*--/.test(z)), "les 4 prédicats R4, en « < »").toHaveLength(4);
    expect(lockListe(b390)).toEqual(deleteListe(b390));
    expect(deleteListe(b390)).toEqual(deleteListe(b370));
    const t = lies(MIG(M390)); const nu = t.replace(/--[^\n]*/g, "");
    expect(grants(t), "les droits de 370000 mot pour mot").toEqual(grants(lies(MIG(M370))));
    expect(nu.match(/create or replace function/g), "une seule fonction").toHaveLength(1);
    expect(nu).not.toMatch(/\bto\s+(anon|public)\b|grant all|40001|\btruncate\b|\bdrop\b|alter\s+table|create\s+table/i);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*'tagesbericht_auftrag_empfang'[\s\S]*errcode = 'P0001'[\s\S]*\$garde\$;/);
    expect(t).toMatch(/R4/);
    expect(t).toMatch(/Vertretung/);
    expect(await eins(`select has_function_privilege('anon', '${F}', 'execute') anon,
      has_function_privilege('authenticated', '${F}', 'execute') auth,
      has_function_privilege('service_role', '${F}', 'execute') dienst,
      (select proconfig from pg_proc where oid = '${F}'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = '${F}'::regprocedure) def`))
      .toEqual({ anon: false, auth: false, dienst: true, cfg: ['search_path=""'], def: true });
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).toMatch(/R4 20261125390000/);
  });

  it("(g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller", async () => {
    expect(block(lies(INV390)), "l'inverse de 390000 porte le bloc de 370000 à l'octet").toBe(block(lies(MIG(M370))));
    await roh(INV390);
    expect(await prosrc(), "retour : 370000 à l'octet").toEqual(m370);
    await roh(INV390);
    expect(await prosrc()).toEqual(m370);
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).not.toMatch(/R4/);
    await spielen(db, M390);
    await spielen(db, M390);
    expect(await prosrc(), "re-aller").toEqual(m390);
    await schalter({ [LOESCHEN]: "an" });
    const z = await purgen("dienst");
    expect(Object.keys(z.vorher)).toHaveLength(16);
    await schalter({});
  });
});
