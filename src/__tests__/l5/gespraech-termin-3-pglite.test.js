// ============================================================
//  M9 (01.12.2026) · C24-3 — banc de 20261201000200_gespraech_termin_3.sql, sous
//  read_from["antraege:gespraech_termin_3_1201"] = "an" (C24 et C24-2 AN).
//  Vrai Postgres (PGlite), toutes les migrations, celle-ci jouée APRÈS les autres (deux fois).
//   ① AUS : les portes font ce qu'elles faisaient — 6 déplacements passent, la confirmation ne sonne personne ;
//   ② AN, plafond : 5 déplacements, le 6e refusé (54000), la ligne et les cloches ne bougent pas ; le rejeu du 5e
//      rend encore la version ; l'annulation reste possible ;
//   ③ AN, cloche au décideur : UNE cloche « info » au décideur qui a POSÉ le Termin (pas au second décideur qui
//      l'a déplacé), titre « Gesprächstermin bestätigt (JJ.MM.AAAA HH:MM) » (Berlin), sans texte ; rejeu = rien ;
//      un déplacement ou une annulation la retire (jamais un DELETE) ; décideur désactivé : rien ;
//   ④ les corps : ceux de 20261130235100 à 2 / 1 / 1 lignes ajoutées près (diff), mêmes droits ; fonctions neuves
//      fermées à tout rôle client ; texte sans DELETE/DROP/GRANT ; jamais le Thema ;
//   ⑤ l'inverse refuse tant que la clé est à an, puis rend le catalogue d'avant ; rejouable.
//  ROUGE sans la migration, VERT avec. Comptes, demandes, Thema INVENTÉS (décor team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen, MIG as MIG_DIR } from "../bugs947/l15/_pglite-dekor.js";
import { MANIFEST_SQL } from "../../../scripts/db-manifest.mjs";

const MIG = "20261201000200_gespraech_termin_3.sql";
const INV = path.join(process.cwd(), "supabase/rollback/20261201000200_gespraech_termin_3_inverse.sql");
const T = KONTEN;
const THEMA = "Thema privat erfunden Gehalt";
const S3 = "antraege:gespraech_termin_3_1201", S2 = "antraege:gespraech_termin_2_1201", S1 = "antraege:gespraech_termin_ma_1130";
const ZWEIT = "00000000-0000-4000-8000-0000071201a8";
const PORTEN = {
  verschieben: "public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text)",
  absagen: "public.gespraech_termin_absagen(text)",
  bestaetigen: "public.gespraech_termin_bestaetigen(text, int)",
};
let db, vorher;
const da = { mig: false };
const portenVor = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const abdruck = async () => { const o = {}; for (const { s, k, v } of await q(MANIFEST_SQL)) o[`${s}:${k}`] = v; return o; };
const setze = (k, an) => q(`update public.app_config set value = ${an ? `value || '{"${k}": "an"}'::jsonb` : `value - '${k}'`} where key = 'read_from'`);
const alsZweit = async (fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ZWEIT, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const anlegen = (wer, id, beginn) => als(db, wer, () => eins(db, "select public.gespraech_termin_ma_anlegen($1, $2::timestamptz) as r", [id, beginn]));
const verschieben = (wer, id, v, beginn) => als(db, wer, () => eins(db, "select public.gespraech_termin_verschieben($1, $2, $3::timestamptz) as r", [id, v, beginn]));
const absagen = (wer, id) => als(db, wer, () => eins(db, "select public.gespraech_termin_absagen($1) as r", [id]));
const bestaetigen = (wer, id, v) => als(db, wer, () => eins(db, "select public.gespraech_termin_bestaetigen($1, $2) as r", [id, v]));
const zeile = (id) => eins(db, "select * from public.gespraech_termine where id = $1", [id]);
const glocken = (quelle) => q("select empfaenger_id, typ, prioritaet::text p, titel, text, ziel, quelle_id, absender_id, zurueckgezogen_am from public.notifications where typ = 'gespraech_termin' and quelle_id like $1 || '%' order by created_at, quelle_id", [quelle]);
const beimEntscheider = async (id, wer = T.tom.sub) => (await glocken(`gespraech-termin:${id}`)).filter((g) => g.empfaenger_id === wer);
const tag = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
const zeit = (n, h = "09:00") => new Date(`${tag(n)}T${h}:00Z`).toISOString();
const berlin = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)).replace(",", "");
const prosrc = async (sig) => (await eins(db, "select prosrc s from pg_proc where oid = to_regprocedure($1)", [sig]))?.s;
const acl = async (sig) => eins(db, "select array_to_string(proacl, ',') a, prosecdef d, array_to_string(proconfig, ',') c from pg_proc where oid = to_regprocedure($1)", [sig]);
const G = (id, extra = {}) => ({ id, typ: "gespraech", name: "Anna Arndt", maId: "anna-a", status: "genehmigt", detail: THEMA, grund: THEMA, erstellt: "2026-11-30T08:00:00Z", ...extra });
const ANTRAEGE = [G("g3-aus"), G("g3-grenze"), G("g3-glocke"), G("g3-weg")];

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  vorher = await abdruck();
  for (const [k, sig] of Object.entries(PORTEN)) portenVor[k] = { src: await prosrc(sig), acl: await acl(sig) };
  da.mig = migrationsListe().includes(MIG);
  if (da.mig) { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ANTRAEGE)]);
  await setze(S1, true); await setze(S2, true);
  await q("insert into auth.users (id, email) values ($1, $2)", [ZWEIT, "uwe.zweit@t2k.test"]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, 'disposition', 'teamleiter', null, 'Uwe Zweit', true)", [ZWEIT, "uwe.zweit@t2k.test"]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("C24-3 · Gesprächstermin : cloche au décideur, plafond des déplacements", () => {
  it("la migration existe et se joue (deux fois)", () => {
    expect(da.mig, MIG).toBe(true);
  });

  it("① AUS : six déplacements passent, la confirmation ne sonne personne — comme hier", async () => {
    expect((await eins(db, "select value ->> $1 v from public.app_config where key = 'read_from'", [S3])).v).toBeNull();
    expect((await anlegen("tom", "g3-aus", zeit(10))).r).toBe("gs-g3-aus");
    for (let v = 1; v <= 6; v++) expect((await verschieben("tom", "gs-g3-aus", v, zeit(10 + v))).r).toBe(v + 1);
    expect((await zeile("gs-g3-aus")).version).toBe(7);
    expect((await bestaetigen("anna", "gs-g3-aus", 7)).r).toBeTruthy();
    expect(await beimEntscheider("gs-g3-aus")).toEqual([]);
    expect((await glocken("gespraech-termin:gs-g3-aus")).every((g) => g.empfaenger_id === T.anna.sub)).toBe(true);
    expect((await absagen("tom", "gs-g3-aus")).r).toBeTruthy();
    expect(await beimEntscheider("gs-g3-aus")).toEqual([]);
  });

  it("② AN, plafond : 5 déplacements, le 6e refusé (54000) sans rien écrire ; rejeu du 5e ; l'annulation reste possible", async () => {
    await setze(S3, true);
    expect((await anlegen("tom", "g3-grenze", zeit(20))).r).toBe("gs-g3-grenze");
    const zweitVerschiebt = (id, v, beginn) => alsZweit(() => eins(db, "select public.gespraech_termin_verschieben($1, $2, $3::timestamptz) r", [id, v, beginn]));
    for (let v = 1; v <= 5; v++) expect((await (v % 2 ? verschieben("tom", "gs-g3-grenze", v, zeit(20 + v)) : zweitVerschiebt("gs-g3-grenze", v, zeit(20 + v)))).r).toBe(v + 1);   // le plafond vaut pour TOUS les décideurs
    const vor = await zeile("gs-g3-grenze");
    const gVor = await glocken("gespraech-termin:gs-g3-grenze");
    expect(vor.version).toBe(6);
    expect(await code(verschieben("tom", "gs-g3-grenze", 6, zeit(40)))).toBe("54000");
    expect(await code(alsZweit(() => eins(db, "select public.gespraech_termin_verschieben('gs-g3-grenze', 6, $1::timestamptz) r", [zeit(40)])))).toBe("54000");
    expect(await zeile("gs-g3-grenze")).toEqual(vor);
    expect(await glocken("gespraech-termin:gs-g3-grenze")).toEqual(gVor);
    // le rejeu du 5e (même appel renvoyé) rend encore la version ; « rien ne change » aussi ; PT409 avant le plafond
    expect((await verschieben("tom", "gs-g3-grenze", 5, zeit(25))).r).toBe(6);
    expect(await code(verschieben("tom", "gs-g3-grenze", 3, zeit(41)))).toBe("PT409");
    // l'accusé et l'annulation restent possibles
    expect((await bestaetigen("anna", "gs-g3-grenze", 6)).r).toBeTruthy();
    expect((await absagen("tom", "gs-g3-grenze")).r).toBeTruthy();
    // la clé coupée : le plafond tombe (comme hier) — sur un Termin neuf
    await setze(S3, false);
    expect((await anlegen("tom", "g3-weg", zeit(50))).r).toBe("gs-g3-weg");
    for (let v = 1; v <= 6; v++) expect((await verschieben("tom", "gs-g3-weg", v, zeit(50 + v))).r).toBe(v + 1);
    await setze(S3, true);
  });

  it("③ AN, cloche au décideur qui a posé : une « info » par version confirmée ; rejeu rien ; déplacement/annulation la retirent", async () => {
    const b = zeit(60, "22:30");
    expect((await anlegen("tom", "g3-glocke", b)).r).toBe("gs-g3-glocke");
    const am = (await bestaetigen("anna", "gs-g3-glocke", 1)).r;
    let g = await beimEntscheider("gs-g3-glocke");
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ empfaenger_id: T.tom.sub, typ: "gespraech_termin", p: "info", titel: `Gesprächstermin bestätigt (${berlin(b)})`,
      text: null, ziel: { tab: "antr" }, quelle_id: "gespraech-termin:gs-g3-glocke:v1:bestaetigt", absender_id: T.anna.sub, zurueckgezogen_am: null });
    // rejeu : la même date, aucune cloche de plus
    expect((await bestaetigen("anna", "gs-g3-glocke", 1)).r).toEqual(am);
    expect(await beimEntscheider("gs-g3-glocke")).toHaveLength(1);
    // un SECOND décideur déplace : la cloche de Tom se retire ; rien chez le second
    const b2 = zeit(61, "10:00");
    expect((await alsZweit(() => eins(db, "select public.gespraech_termin_verschieben('gs-g3-glocke', 1, $1::timestamptz) r", [b2]))).r).toBe(2);
    g = await beimEntscheider("gs-g3-glocke");
    expect(g).toHaveLength(1);
    expect(g[0].zurueckgezogen_am).toBeInstanceOf(Date);
    expect(await beimEntscheider("gs-g3-glocke", ZWEIT)).toEqual([]);
    // la v2 confirmée : une cloche neuve chez Tom (celui qui a posé), toujours pas chez le second
    expect((await bestaetigen("anna", "gs-g3-glocke", 2)).r).toBeTruthy();
    g = await beimEntscheider("gs-g3-glocke");
    expect(g.map((x) => [x.quelle_id, !!x.zurueckgezogen_am, x.titel])).toEqual([
      ["gespraech-termin:gs-g3-glocke:v1:bestaetigt", true, `Gesprächstermin bestätigt (${berlin(b)})`],
      ["gespraech-termin:gs-g3-glocke:v2:bestaetigt", false, `Gesprächstermin bestätigt (${berlin(b2)})`]]);
    expect(await beimEntscheider("gs-g3-glocke", ZWEIT)).toEqual([]);
    // l'annulation la retire ; rien n'est effacé
    const n = (await q("select count(*)::int n from public.notifications"))[0].n;
    expect((await absagen("tom", "gs-g3-glocke")).r).toBeTruthy();
    expect((await beimEntscheider("gs-g3-glocke")).every((x) => x.zurueckgezogen_am)).toBe(true);
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(n + 1);   // + la cloche « abgesagt » du MA
  });

  it("③b décideur désactivé depuis : la confirmation passe, aucune cloche", async () => {
    await q("update public.app_state set value = $1 where key = 'state:antraege'", [JSON.stringify([...ANTRAEGE, G("g3-alt")])]);
    expect((await anlegen("tom", "g3-alt", zeit(70))).r).toBe("gs-g3-alt");
    await q("update public.profiles set aktiv = false where id = $1", [T.tom.sub]);
    try {
      expect((await bestaetigen("anna", "gs-g3-alt", 1)).r).toBeTruthy();
      expect(await beimEntscheider("gs-g3-alt")).toEqual([]);
    } finally { await q("update public.profiles set aktiv = true where id = $1", [T.tom.sub]); }
  });

  it("④ corps : 2 / 1 / 1 lignes ajoutées, rien d'enlevé ; mêmes droits ; fonctions neuves fermées ; texte propre ; jamais le Thema", async () => {
    const erwartet = {
      verschieben: ["perform public.gespraech_termin_3_grenze(t.version);   -- 20261201000200 : au plus 5 déplacements (inerte sous AUS)",
        "perform public.gespraech_termin_3_entscheider_zurueck(t.von, t.id);   -- 20261201000200 : l'accusé d'avant ne vaut plus (inerte sous AUS)"],
      absagen: ["perform public.gespraech_termin_3_entscheider_zurueck(t.von, t.id);   -- 20261201000200 : l'accusé ne vaut plus (inerte sous AUS)"],
      bestaetigen: ["perform public.gespraech_termin_3_bestaetigt_glocke(t.id, t.von, t.ma_profil, t.version, t.beginn);   -- 20261201000200 : une cloche au décideur (inerte sous AUS)"],
    };
    for (const [k, sig] of Object.entries(PORTEN)) {
      const alt = portenVor[k].src.split("\n"), jetzt = (await prosrc(sig)).split("\n");
      expect(jetzt.filter((l) => alt.includes(l)), k).toEqual(alt);
      expect(jetzt.filter((l) => !alt.includes(l)).map((l) => l.trim()), k).toEqual(erwartet[k]);
      expect(await acl(sig), k).toEqual(portenVor[k].acl);
    }
    const f = await q(`select p.proname, p.prosecdef, p.proconfig::text c,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.proname like 'gespraech_termin_3_%' order by 1`);
    const S = '{"search_path=\\"\\""}';
    expect(f).toEqual(["gespraech_termin_3_an", "gespraech_termin_3_bestaetigt_glocke", "gespraech_termin_3_entscheider_zurueck", "gespraech_termin_3_grenze"]
      .map((proname) => ({ proname, prosecdef: true, c: S, anon: false, auth: false, srv: false })));
    expect(await code(als(db, "tom", () => q("select public.gespraech_termin_3_grenze(9)")))).toBe("42501");
    const text = fs.readFileSync(path.join(MIG_DIR, MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(text).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|function|column)\b|\btruncate\b|\balter\s+table\b|\bgrant\s/i);
    expect(text).not.toMatch(/detail|grund|lohn|istzeit/i);
    expect(text).toContain(`value ->> '${S3}' = 'an'`);
    for (const x of await glocken("gespraech-termin:")) expect(JSON.stringify(x)).not.toMatch(/Thema|privat|Gehalt|erfunden/);
  });

  it("⑤ l'inverse refuse tant que la clé est à an ; puis rend le catalogue d'avant ; rejouable", async () => {
    await setze(S3, true);
    const vor = await abdruck();
    await expect(db.exec(fs.readFileSync(INV, "utf8"))).rejects.toThrow(/inverse refusé/);
    expect(await abdruck()).toEqual(vor);
    await setze(S3, false);
    await db.exec(fs.readFileSync(INV, "utf8"));
    await db.exec(fs.readFileSync(INV, "utf8"));
    const nachher = await abdruck();
    const diff = [...new Set([...Object.keys(vorher), ...Object.keys(nachher)])].filter((k) => vorher[k] !== nachher[k]);
    expect(diff).toEqual([]);
    for (const [k, sig] of Object.entries(PORTEN)) expect(await prosrc(sig), k).toBe(portenVor[k].src);
    await spielen(db, MIG);
    expect(await q("select count(*)::int n from pg_proc where proname like 'gespraech_termin_3_%'")).toEqual([{ n: 4 }]);
  });
});
