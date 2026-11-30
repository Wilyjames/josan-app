// ============================================================
//  M9 (30.11.2026) · C24-2 — le Gesprächstermin VIT (20261130235100), sous
//  read_from["antraege:gespraech_termin_2_1201"] = "an" (et C24, antraege:gespraech_termin_ma_1130 = "an").
//  Vrai Postgres (PGlite), toutes les migrations, la migration jouée APRÈS les autres (comme en prod).
//   ① AUS : les six portes neuves refusent (55000), la pose d'hier marche comme hier ; rien n'est écrit ;
//   ② Verschieben : décideur seul (Tom) ; version lue sinon PT409 ; UNE cloche « verschoben auf » (Berlin) par
//      version, les précédentes retirées ; rejeu = rien ; bornes de la pose ; l'accusé du MA repart à zéro ;
//   ③ Bestätigen : le MA de la ligne seul ; une fois par version ; version périmée PT409 ;
//   ④ Absagen : décideur seul ; la ligne reste (abgesagt_am), les cloches ouvertes retirées, UNE cloche
//      « Gesprächstermin abgesagt » ; rejeu = rien ; plus de déplacement ni d'accusé ;
//   ⑤ l'heure de Berlin dans la cloche : hiver 23:30 = 22:30Z, été 23:30 = 21:30Z ;
//   ⑥ le choix du MA (Gespräch sans maId) : liste = comptes MA actifs ; accepté seulement sans maId, pour un
//      profil actif de rôle mitarbeiter ; refusé avec maId ; la porte d'hier reste P0002 (repli C43) ;
//   ⑦ jamais le Thema ; droits ; l'inverse refuse tant qu'un accusé existe, puis rend le catalogue d'avant.
//  ROUGE sans la migration (portes absentes), VERT avec. Comptes, demandes, Thema INVENTÉS (décor team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { MANIFEST_SQL } from "../../../scripts/db-manifest.mjs";

const MIG = "20261130235100_gespraech_termin_2.sql";
const INV = path.join(process.cwd(), "supabase/rollback/20261130235100_gespraech_termin_2_inverse.sql");
const T = KONTEN;
const THEMA = "Thema privat erfunden Gehalt";
let db, vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const abdruck = async () => { const o = {}; for (const { s, k, v } of await q(MANIFEST_SQL)) o[`${s}:${k}`] = v; return o; };
const setze = (k, an) => q(`update public.app_config set value = ${an ? `value || '{"${k}": "an"}'::jsonb` : `value - '${k}'`} where key = 'read_from'`);
const S2 = "antraege:gespraech_termin_2_1201", S1 = "antraege:gespraech_termin_ma_1130";
const ZWEIT = "00000000-0000-4000-8000-0000071107a8";
/** fn dans la session REST du second décideur (hors KONTEN, gelé). */
const alsZweit = async (fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ZWEIT, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const anlegen = (wer, id, beginn) => als(db, wer, () => eins(db, "select public.gespraech_termin_ma_anlegen($1, $2::timestamptz) as r", [id, beginn]));
const verschieben = (wer, id, v, beginn, ende = null, ort = null) => als(db, wer, () => eins(db, "select public.gespraech_termin_verschieben($1, $2, $3::timestamptz, $4::timestamptz, $5) as r", [id, v, beginn, ende, ort]));
const absagen = (wer, id) => als(db, wer, () => eins(db, "select public.gespraech_termin_absagen($1) as r", [id]));
const bestaetigen = (wer, id, v) => als(db, wer, () => eins(db, "select public.gespraech_termin_bestaetigen($1, $2) as r", [id, v]));
const gewaehlt = (wer, id, ma, beginn) => als(db, wer, () => eins(db, "select public.gespraech_termin_ma_anlegen_gewaehlt($1, $2::uuid, $3::timestamptz) as r", [id, ma, beginn]));
const konten = (wer) => als(db, wer, () => q("select * from public.gespraech_termin_ma_konten()"));
const lesen2 = (wer) => als(db, wer, () => q("select * from public.gespraech_termine_lesen_2()"));
const zeile = (id) => eins(db, "select * from public.gespraech_termine where id = $1", [id]);
const glocken = (quelle = "gespraech-termin:") => q("select empfaenger_id, typ, prioritaet::text p, titel, text, ziel, quelle_id, absender_id, zurueckgezogen_am from public.notifications where typ = 'gespraech_termin' and quelle_id like $1 || '%' order by created_at, quelle_id", [quelle]);
const offen = async (quelle) => (await glocken(quelle)).filter((g) => !g.zurueckgezogen_am);
const tag = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
const berlin = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)).replace(",", "");
// le prochain 15 janvier (hiver) et le prochain 15 juillet (été), tous deux à moins de 365 jours
const naechster = (monat) => { const d = new Date(); let j = d.getUTCFullYear(); if (Date.UTC(j, monat - 1, 15) < Date.now() + 2 * 864e5) j += 1; return `${j}-${String(monat).padStart(2, "0")}-15`; };
const G = (id, extra = {}) => ({ id, typ: "gespraech", name: "Anna Arndt", maId: "anna-a", status: "genehmigt", detail: THEMA, grund: THEMA, erstellt: "2026-11-30T08:00:00Z", ...extra });
const ANTRAEGE = [
  G("g2-1"), G("g2-ab"), G("g2-zeit"),
  G("g2-ohne", { maId: undefined, name: "Ben Bauer" }), G("g2-ohne-b", { maId: "", name: "Ben Bauer" }), G("g2-ohne-offen", { maId: undefined, status: "eingereicht" }),
];

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261201000200_gespraech_termin_3.sql"] });   // M9 (01.12) : sans la suite C24-3, qui redéfinit trois portes (son banc : gespraech-termin-3-pglite) (hier : ohne: [MIG])
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  vorher = await abdruck();
  if (migrationsListe().includes(MIG)) await spielen(db, MIG);
  await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ANTRAEGE)]);
  await setze(S1, true);
  // un SECOND décideur (inventé) : teamleiter comme Tom, il n'a rien posé
  await q("insert into auth.users (id, email) values ($1, $2)", [ZWEIT, "uwe.zweit@t2k.test"]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, 'disposition', 'teamleiter', null, 'Uwe Zweit', true)", [ZWEIT, "uwe.zweit@t2k.test"]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("C24-2 · le Gesprächstermin vit — les portes serveur", () => {
  it("① AUS : les six portes neuves refusent (55000), la pose d'hier marche comme hier, rien d'autre n'est écrit", async () => {
    expect(migrationsListe()).toContain(MIG);
    const b = new Date(`${tag(10)}T09:00:00Z`).toISOString();
    expect((await anlegen("tom", "g2-1", b)).r).toBe("gs-g2-1");                         // C24 d'hier, inchangée
    expect((await glocken()).map((g) => [g.quelle_id, g.titel])).toEqual([["gespraech-termin:gs-g2-1", `Gesprächstermin am ${berlin(b)}`]]);
    const vorZeile = await zeile("gs-g2-1");
    expect(vorZeile).toMatchObject({ version: 1, bestaetigt_am: null, abgesagt_am: null });
    for (const p of [verschieben("tom", "gs-g2-1", 1, new Date(`${tag(11)}T09:00:00Z`).toISOString()), absagen("tom", "gs-g2-1"),
      bestaetigen("anna", "gs-g2-1", 1), gewaehlt("tom", "g2-ohne", T.ben.sub, b), konten("tom"), lesen2("anna"), lesen2("tom")])
      expect(await code(p)).toBe("55000");
    // la clé neuve seule ne suffit pas : sans C24, encore 55000
    await setze(S2, true); await setze(S1, false);
    expect(await code(verschieben("tom", "gs-g2-1", 1, new Date(`${tag(11)}T09:00:00Z`).toISOString()))).toBe("55000");
    expect(await code(bestaetigen("anna", "gs-g2-1", 1))).toBe("55000");
    await setze(S2, false); await setze(S1, true);
    expect(await zeile("gs-g2-1")).toEqual(vorZeile);
    expect(await glocken()).toHaveLength(1);
    expect(await q("select count(*)::int n from public.gespraech_termine")).toEqual([{ n: 1 }]);
  });

  it("② Verschieben : décideur seul ; une cloche par version, la précédente retirée ; rejeu = rien ; PT409 ; bornes", async () => {
    await setze(S2, true);
    const b2 = new Date(`${tag(12)}T10:00:00Z`).toISOString();
    // qui n'est pas décideur : einsatzleiter (Büro), le MA, un autre MA, anon
    for (const wer of ["eva", "anna", "ben", null]) expect(await code(verschieben(wer, "gs-g2-1", 1, b2))).toBe("42501");
    expect((await verschieben("tom", "gs-g2-1", 1, b2, null, "  Raum  2 ")).r).toBe(2);
    expect(await zeile("gs-g2-1")).toMatchObject({ version: 2, ort: "Raum 2", abgesagt_am: null, bestaetigt_am: null });
    expect(new Date((await zeile("gs-g2-1")).beginn).toISOString()).toBe(b2);
    const g = await glocken();
    expect(g.map((x) => [x.quelle_id, !!x.zurueckgezogen_am])).toEqual([["gespraech-termin:gs-g2-1", true], ["gespraech-termin:gs-g2-1:v2", false]]);
    expect(g[1]).toMatchObject({ empfaenger_id: T.anna.sub, typ: "gespraech_termin", p: "wichtig", titel: `Gesprächstermin verschoben auf ${berlin(b2)}`, text: null, ziel: { tab: "antr" }, absender_id: T.tom.sub });
    // rejeu (le même appel, renvoyé) : la version courante, ni ligne ni cloche de plus
    expect((await verschieben("tom", "gs-g2-1", 1, b2, null, "Raum 2")).r).toBe(2);
    expect((await verschieben("tom", "gs-g2-1", 2, b2, null, "Raum 2")).r).toBe(2);   // rien ne change : rien
    expect(await glocken()).toHaveLength(2);
    // un autre poste avec la version d'avant et une autre heure : PT409
    expect(await code(verschieben("tom", "gs-g2-1", 1, new Date(`${tag(13)}T10:00:00Z`).toISOString()))).toBe("PT409");
    expect(await code(verschieben("tom", "gs-g2-1", 7, new Date(`${tag(13)}T10:00:00Z`).toISOString()))).toBe("PT409");
    // les bornes de la pose
    expect(await code(verschieben("tom", "gs-g2-1", 2, "2020-01-01T10:00:00Z"))).toBe("22023");
    expect(await code(verschieben("tom", "gs-g2-1", 2, new Date(Date.now() + 400 * 864e5).toISOString()))).toBe("22023");
    expect(await code(verschieben("tom", "gs-g2-1", 2, b2, new Date(Date.parse(b2) + 13 * 3600e3).toISOString()))).toBe("22023");
    expect(await code(verschieben("tom", "gs-g2-1", 2, b2, b2))).toBe("22023");
    expect(await code(verschieben("tom", "gs-g2-1", 2, b2, null, "x".repeat(61)))).toBe("22023");
    expect(await code(verschieben("tom", "gs-gibt-es-nicht", 1, b2))).toBe("P0002");
    expect((await zeile("gs-g2-1")).version).toBe(2);
    expect(await offen("gespraech-termin:gs-g2-1")).toHaveLength(1);
  });

  it("③ Bestätigen : le MA de la ligne seul, une fois par version ; version périmée PT409 ; un déplacement remet à zéro", async () => {
    for (const wer of ["ben", "tom", "eva", null]) expect(await code(bestaetigen(wer, "gs-g2-1", 2))).toBe("42501");
    expect(await code(bestaetigen("anna", "gs-g2-1", 1))).toBe("PT409");
    const am = (await bestaetigen("anna", "gs-g2-1", 2)).r;
    expect(am).toBeTruthy();
    expect((await bestaetigen("anna", "gs-g2-1", 2)).r).toEqual(am);                  // une fois : le rejeu rend la même date
    expect((await lesen2("tom")).find((x) => x.id === "gs-g2-1")).toMatchObject({ bestaetigt: true, version: 2, eigene: true, mit_name: "Anna Arndt" });
    expect((await lesen2("anna")).find((x) => x.id === "gs-g2-1")).toMatchObject({ bestaetigt: true, eigene: false, mit_name: "Tom Leiter" });
    expect(await lesen2("ben")).toEqual([]);
    expect(await lesen2("eva")).toEqual([]);
    const b3 = new Date(`${tag(14)}T10:00:00Z`).toISOString();
    expect((await verschieben("tom", "gs-g2-1", 2, b3)).r).toBe(3);
    expect(await zeile("gs-g2-1")).toMatchObject({ version: 3, bestaetigt_am: null });
    expect((await offen("gespraech-termin:gs-g2-1")).map((x) => x.quelle_id)).toEqual(["gespraech-termin:gs-g2-1:v3"]);
    expect((await bestaetigen("anna", "gs-g2-1", 3)).r).toBeTruthy();
  });

  it("④ Absagen : décideur seul ; la ligne reste ; cloches ouvertes retirées, une cloche « abgesagt » ; idempotent", async () => {
    for (const wer of ["eva", "anna", "ben", null]) expect(await code(absagen(wer, "gs-g2-1"))).toBe("42501");
    const n0 = (await q("select count(*)::int n from public.gespraech_termine"))[0].n;
    const am = (await absagen("tom", "gs-g2-1")).r;
    expect(am).toBeTruthy();
    expect(await q("select count(*)::int n from public.gespraech_termine")).toEqual([{ n: n0 }]);   // jamais DELETE
    expect((await zeile("gs-g2-1")).abgesagt_am).toBeTruthy();
    const g = await glocken("gespraech-termin:gs-g2-1");
    expect(g.filter((x) => !x.zurueckgezogen_am).map((x) => [x.quelle_id, x.titel, x.text])).toEqual([["gespraech-termin:gs-g2-1:abgesagt", "Gesprächstermin abgesagt", null]]);
    expect(g.filter((x) => x.zurueckgezogen_am).map((x) => x.quelle_id)).toEqual(["gespraech-termin:gs-g2-1", "gespraech-termin:gs-g2-1:v2", "gespraech-termin:gs-g2-1:v3"]);
    expect((await absagen("tom", "gs-g2-1")).r).toEqual(am);
    expect(await glocken("gespraech-termin:gs-g2-1")).toHaveLength(g.length);
    expect(await code(verschieben("tom", "gs-g2-1", 3, new Date(`${tag(15)}T10:00:00Z`).toISOString()))).toBe("22023");
    expect(await code(bestaetigen("anna", "gs-g2-1", 3))).toBe("22023");
    expect((await lesen2("anna")).find((x) => x.id === "gs-g2-1")).toMatchObject({ abgesagt: true });
    expect(await code(absagen("tom", "gs-gibt-es-nicht"))).toBe("P0002");
    // la cloche de la pose (id un « _ » de différence) n'est jamais touchée par un LIKE
    expect(await q("select count(*)::int n from public.notifications where quelle_id like 'gespraech-termin:gs-g2_1%' and quelle_id not like 'gespraech-termin:gs-g2-1%'")).toEqual([{ n: 0 }]);
  });

  it("⑤ l'heure de Berlin : hiver 23:30 (22:30Z), été 23:30 (21:30Z)", async () => {
    const b = new Date(`${tag(16)}T09:00:00Z`).toISOString();
    expect((await anlegen("tom", "g2-zeit", b)).r).toBe("gs-g2-zeit");
    const winter = `${naechster(1)}T22:30:00.000Z`, sommer = `${naechster(7)}T21:30:00.000Z`;
    expect((await verschieben("tom", "gs-g2-zeit", 1, winter)).r).toBe(2);
    expect((await verschieben("tom", "gs-g2-zeit", 2, sommer)).r).toBe(3);
    const t = (await glocken("gespraech-termin:gs-g2-zeit:")).map((x) => x.titel);
    expect(t).toEqual([`Gesprächstermin verschoben auf 15.01.${naechster(1).slice(0, 4)} 23:30`, `Gesprächstermin verschoben auf 15.07.${naechster(7).slice(0, 4)} 23:30`]);
    expect(t).toEqual([`Gesprächstermin verschoben auf ${berlin(winter)}`, `Gesprächstermin verschoben auf ${berlin(sommer)}`]);
    expect(await offen("gespraech-termin:gs-g2-zeit")).toHaveLength(1);
  });

  it("⑥ le choix du MA (Gespräch sans maId) : seulement sans maId, seulement un compte MA actif ; jamais le nom", async () => {
    const liste = await konten("tom");
    expect(liste.map((x) => [x.id, x.name, x.ma_id])).toEqual([[T.anna.sub, "Anna Arndt", "anna-a"], [T.ben.sub, "Ben Bauer", "ben-b"]]);   // Cem (désactivé) et les comptes Dispo : non
    for (const wer of ["eva", "anna", null]) expect(await code(konten(wer))).toBe("42501");
    const b = new Date(`${tag(17)}T08:00:00Z`).toISOString();
    // la porte d'hier ne devine pas (P0002 : le client retombe sur la tâche C43)
    expect(await code(anlegen("tom", "g2-ohne", b))).toBe("P0002");
    // refusé : la demande porte un maId ; compte désactivé, compte Dispo, soi-même, inconnu ; pas décideur ; pas genehmigt
    expect(await code(gewaehlt("tom", "g2-ab", T.anna.sub, b))).toBe("22023");
    for (const ma of [T.cem.sub, T.eva.sub, T.tom.sub, "00000000-0000-4000-8000-000000000999", null]) expect(await code(gewaehlt("tom", "g2-ohne", ma, b))).toBe("P0002");
    for (const wer of ["eva", "anna", "ben", null]) expect(await code(gewaehlt(wer, "g2-ohne", T.ben.sub, b))).toBe("42501");
    expect(await code(gewaehlt("tom", "g2-ohne-offen", T.ben.sub, b))).toBe("22023");
    expect(await code(gewaehlt("tom", "g2-gibt-es-nicht", T.ben.sub, b))).toBe("P0002");
    expect(await q("select count(*)::int n from public.gespraech_termine where antrag_id like 'g2-ohne%' or antrag_id = 'g2-ab'")).toEqual([{ n: 0 }]);
    // le décideur choisit Ben (le nom de la demande n'y est pour rien : la porte ne le lit pas)
    expect((await gewaehlt("tom", "g2-ohne", T.ben.sub, b)).r).toBe("gs-g2-ohne");
    expect((await gewaehlt("tom", "g2-ohne", T.anna.sub, b)).r).toBe("gs-g2-ohne");      // rejeu : l'id, rien n'est écrit
    expect(await zeile("gs-g2-ohne")).toMatchObject({ ma_profil: T.ben.sub, von: T.tom.sub, version: 1 });
    expect((await glocken("gespraech-termin:gs-g2-ohne")).map((x) => [x.empfaenger_id, x.titel])).toEqual([[T.ben.sub, `Gesprächstermin am ${berlin(b)}`]]);
    expect((await gewaehlt("tom", "g2-ohne-b", T.anna.sub, b)).r).toBe("gs-g2-ohne-b");   // maId "" = sans maId
    expect((await lesen2("ben")).map((x) => x.id)).toEqual(["gs-g2-ohne"]);
    expect((await bestaetigen("ben", "gs-g2-ohne", 1)).r).toBeTruthy();
  });

  it("⑥b un SECOND décideur (il n'a rien posé) lit tous les Termine, les déplace et les annule ; le MA ne lit que les siens", async () => {
    const z = await alsZweit(() => q("select id, eigene, mit_name, version from public.gespraech_termine_lesen_2() order by id"));
    expect(z.map((x) => x.id)).toEqual(["gs-g2-1", "gs-g2-ohne", "gs-g2-ohne-b", "gs-g2-zeit"]);
    expect(z.every((x) => x.eigene)).toBe(true);
    expect(z.find((x) => x.id === "gs-g2-ohne")).toMatchObject({ mit_name: "Ben Bauer" });
    expect(z.find((x) => x.id === "gs-g2-1")).toMatchObject({ mit_name: "Anna Arndt" });
    // Tom (décideur) aussi lit tout, y compris ce que d'autres ont posé ; la porte d'hier (170300) reste « les siens »
    expect((await lesen2("tom")).map((x) => x.id).sort()).toEqual(["gs-g2-1", "gs-g2-ohne", "gs-g2-ohne-b", "gs-g2-zeit"]);
    expect(await alsZweit(() => q("select id from public.gespraech_termine_lesen()"))).toEqual([]);
    // le MA : les siens seulement, côté MA (eigene false, mit_name = celui qui a posé)
    expect((await lesen2("anna")).map((x) => [x.id, x.eigene, x.mit_name]).sort()).toEqual([["gs-g2-1", false, "Tom Leiter"], ["gs-g2-ohne-b", false, "Tom Leiter"], ["gs-g2-zeit", false, "Tom Leiter"]]);
    expect((await lesen2("ben")).map((x) => x.id)).toEqual(["gs-g2-ohne"]);
    expect(await lesen2("eva")).toEqual([]);   // Büro non décideur : rien
    // il déplace (une cloche, absender = lui) et annule
    const b = new Date(`${tag(18)}T09:00:00Z`).toISOString();
    expect((await alsZweit(() => eins(db, "select public.gespraech_termin_verschieben('gs-g2-ohne-b', 1, $1::timestamptz) r", [b]))).r).toBe(2);
    const g = (await glocken("gespraech-termin:gs-g2-ohne-b:v2"))[0];
    expect(g).toMatchObject({ empfaenger_id: T.anna.sub, absender_id: ZWEIT, titel: `Gesprächstermin verschoben auf ${berlin(b)}` });
    expect((await alsZweit(() => eins(db, "select public.gespraech_termin_absagen('gs-g2-ohne-b') r"))).r).toBeTruthy();
    expect(await zeile("gs-g2-ohne-b")).toMatchObject({ von: T.tom.sub, version: 2 });   // celui qui a posé reste
  });

  it("⑦ jamais le Thema ; droits : SECURITY DEFINER, search_path vide ; ni public ni anon ; internes fermées", async () => {
    for (const x of await glocken()) expect(JSON.stringify(x)).not.toMatch(/Thema|privat|Gehalt|erfunden/);
    const f = await q(`select p.proname, p.prosecdef, p.proconfig::text c,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p where p.proname like 'gespraech_termin%' and p.proname not in ('gespraech_termin_ma_anlegen', 'gespraech_termine_lesen') order by 1`);
    const S = '{"search_path=\\"\\""}';
    expect(f).toEqual([
      { proname: "gespraech_termin_2_antrag", prosecdef: true, c: S, anon: false, auth: false },
      { proname: "gespraech_termin_2_garde", prosecdef: true, c: S, anon: false, auth: false },
      { proname: "gespraech_termin_2_glocken_zurueck", prosecdef: true, c: S, anon: false, auth: false },
      { proname: "gespraech_termin_absagen", prosecdef: true, c: S, anon: false, auth: true },
      { proname: "gespraech_termin_bestaetigen", prosecdef: true, c: S, anon: false, auth: true },
      { proname: "gespraech_termin_ma_anlegen_gewaehlt", prosecdef: true, c: S, anon: false, auth: true },
      { proname: "gespraech_termin_ma_konten", prosecdef: true, c: S, anon: false, auth: true },
      { proname: "gespraech_termin_verschieben", prosecdef: true, c: S, anon: false, auth: true },
      { proname: "gespraech_termine_lesen_2", prosecdef: true, c: S, anon: false, auth: true },
    ]);
    // les signatures d'hier, intactes
    expect(await q("select to_regprocedure('public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text)') is not null a, to_regprocedure('public.gespraech_termine_lesen()') is not null b")).toEqual([{ a: true, b: true }]);
    expect(await code(als(db, "anna", () => q("select public.gespraech_termin_2_garde(false)")))).toBe("42501");
    // la table en direct : RLS sans policy (et, en prod, tout révoqué par 170300) — rien ne bouge
    const vor = await q("select id, bestaetigt_am, version from public.gespraech_termine order by id");
    await code(als(db, "anna", () => q("update public.gespraech_termine set bestaetigt_am = now(), version = 99")));
    expect(await q("select id, bestaetigt_am, version from public.gespraech_termine order by id")).toEqual(vor);
  });

  it("⑧ l'inverse refuse tant qu'un accusé existe (rien n'est retiré), puis rend le catalogue d'avant ; rejouable", async () => {
    expect((await q("select count(*)::int n from public.gespraech_termine where bestaetigt_am is not null"))[0].n).toBeGreaterThan(0);
    await expect(db.exec(fs.readFileSync(INV, "utf8"))).rejects.toThrow(/inverse refusé/);
    expect(await q("select to_regprocedure('public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text)') is not null a")).toEqual([{ a: true }]);
    expect(await q("select count(*)::int n from information_schema.columns where table_name = 'gespraech_termine' and column_name in ('bestaetigt_am', 'version')")).toEqual([{ n: 2 }]);
    await db.exec("update public.gespraech_termine set bestaetigt_am = null");   // décor du banc : la coordination a tranché
    const zeilenVor = (await q("select count(*)::int n from public.gespraech_termine"))[0].n;
    await db.exec(fs.readFileSync(INV, "utf8"));
    await db.exec(fs.readFileSync(INV, "utf8"));
    const nachher = await abdruck();
    const diff = [...new Set([...Object.keys(vorher), ...Object.keys(nachher)])].filter((k) => vorher[k] !== nachher[k]);
    expect(diff).toEqual([]);
    expect(await q("select count(*)::int n from public.gespraech_termine")).toEqual([{ n: zeilenVor }]);   // les lignes restent
    // rejouée après l'inverse, la migration se repose ; AUS refuse encore
    await spielen(db, MIG);
    await setze(S2, false);
    expect(await code(absagen("tom", "gs-g2-zeit"))).toBe("55000");
  });
});
