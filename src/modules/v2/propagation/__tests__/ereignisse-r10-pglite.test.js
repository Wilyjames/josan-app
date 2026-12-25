// V2-TERRAIN LOT R10 (18.12.2026) — banc PGlite de 20261218500000_v2_ereignisse_r10 : panne (Fahrzeug), material_defekt,
// schicht_offen / schicht_ende. Clé concept:v2_ereignisse_r10_1218 AUS : rien lu, rien écrit. Aucune heure, aucune paie.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261218500000_v2_ereignisse_r10.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const sub = (k) => KONTEN[k].sub;
const KEY = "concept:v2_ereignisse_r10_1218";
const JETZT = "2026-12-16T15:00:00Z";   // 16:00 Berlin ; heure fixe : aucun banc ne dépend de l'horloge du poste
const plus = (min) => new Date(Date.parse(JETZT) + min * 60e3).toISOString();

let W;
let q;
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [KEY]: an ? "an" : "aus" })]);
const ticken = (jetzt = JETZT) => als("service", "select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [jetzt]);
const kv = (key, value) => q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [key, J(value)]);
const fakten = () => q(`select id, herkunft, objekt_art, objekt_ref, offen, schwere, inhaber, titel, (geschlossen_am is not null) zu from public.zwilling_fakten
  where quelle = 'ereignis' and herkunft in ('panne', 'material_defekt', 'schicht_offen', 'schicht_ende') order by id`);

let WOCHE;
let BS;
/** Une Schicht du plan le 16.12 (Berlin), de `von` à `bis` ; zeilen : kvIds. */
async function schicht(bi, von, bis, kvs, status = "geplant") {
  const s = (await q(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
      values ($1, date '2026-12-16', $2::time, $3::time, 'Tag', $4::public.schicht_status, $5, $6, 3) returning id`, [BS, von, bis, status, WOCHE, bi]))[0].id;
  let i = 0;
  for (const k of kvs) {
    await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_kv_id) values ($1, $2, 'SAS', $3, $4)", [s, i, `Probe ${k}`, k]);
    i += 1;
  }
  return s;
}
const zref = (bi, k) => `14.12-20.12.26:${bi}:3:${k}`;
const checkin = (profil, bi, k, feierabend) => q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am, feierabend_am)
  values ($1, $2, $3, $4::timestamptz, $5::timestamptz)
  on conflict (profile_id, zuweisung_ref) do update set feierabend_am = excluded.feierabend_am`, [sub(profil), zref(bi, k), k, plus(-600), feierabend]);

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  WOCHE = (await q("insert into public.plan_wochen (tag, monday) values ('14.12-20.12.26', date '2026-12-14') returning id"))[0].id;
  BS = (await q("insert into public.baustellen (name) values ('BS Banc R10') returning id"))[0].id;
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : aucune table, aucun DELETE, aucune fonction existante redéfinie ; ni paie ni Zeiterfassung lues", () => {
    const code = ohneKomm(MIG);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\b|create\s+table|alter\s+table/i);
    expect(code).not.toMatch(/lohn|kvs:|state:ist|state:anwesen|zeitbefund|abwesenheit|stunden/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["v2_ereignisse_r10_an", "v2_ereignisse_r10_ticken"]);
    expect(code.match(/app_state a where a\.key = '[^']+'/g)).toEqual(["app_state a where a.key = 'state:fuhrpark'", "app_state a where a.key = 'state:material'"]);
    expect(code.match(/(insert into|update) public\.\w+/g).every((x) => x.endsWith("public.zwilling_fakten"))).toBe(true);
  });
  it("l'inverse : job retiré, exactement les deux fonctions nées ici, aucune donnée effacée", () => {
    const code = ohneKomm(INV);
    expect(code).not.toMatch(/\b(delete|truncate)\b/i);
    expect([...code.matchAll(/drop function if exists public\.(\w+)\(/g)].map((m) => m[1]).sort()).toEqual(["v2_ereignisse_r10_an", "v2_ereignisse_r10_ticken"]);
    expect(code.match(/\bdrop\s+\w+/gi)).toEqual(["drop function", "drop function"]);
    expect(code).toContain("cron.unschedule('v2-ereignisse-r10')");
  });
  it("le job : idempotent (retiré puis reposé), toutes les 15 min", () => {
    expect(MIG).toContain("perform cron.unschedule('v2-ereignisse-r10');");
    expect(MIG).toContain("perform cron.schedule('v2-ereignisse-r10', '*/15 * * * *', $c$ select public.v2_ereignisse_r10_ticken(now()) $c$);");
  });
});

describe("② clé AUS et droits", () => {
  it("AUS : {aus:true}, rien écrit, même avec des données", async () => {
    await kv("state:fuhrpark", { fahrzeuge: [{ id: "fz-1" }], ereignisse: [{ id: "p1", fahrzeugId: "fz-1", typ: "panne", panneStatus: "gemeldet", createdAt: plus(-60) }] });
    await schalter(false);
    expect(await ticken()).toEqual({ aus: true });
    expect(await fakten()).toEqual([]);
  });
  it("(a) AUS : le tick ne LIT rien — chaque table qu'il lit AN passe par un espion, qui ne compte rien AUS (et compte AN)", async () => {
    const LUES = ["app_state", "plan_wochen", "schichten", "ma_checkin_status", "zwilling_fakten", "app_config"];
    await W.exec("begin");
    try {
      await W.exec("create table public._r10_spion (t text); create function public._r10_lu(t text) returns boolean language sql volatile as $$ insert into public._r10_spion values (t); select true $$;");
      for (const t of LUES.filter((x) => x !== "app_config")) {
        await W.exec(`alter table public.${t} rename to ${t}_echt; create view public.${t} as select * from public.${t}_echt where public._r10_lu('${t}');`);
      }
      await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ [KEY]: "aus" })]);
      expect((await q("select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [JETZT]))[0].r).toEqual({ aus: true });
      expect((await q("select count(*)::int n from public._r10_spion"))[0].n).toBe(0);   // AUS : aucune ligne lue, nulle part
      await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ [KEY]: "an" })]);
      await q("select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [JETZT]).catch(() => null);   // AN (témoin) : l'espion compte
      expect((await q("select count(*)::int n from public._r10_spion where t = 'app_state'"))[0].n).toBeGreaterThan(0);
    } finally { await W.exec("rollback"); }
    expect((await q("select to_regclass('public._r10_spion') r"))[0].r).toBe(null);
  });
  it("service_role seul : authenticated et anon refusés (42501)", async () => {
    await schalter(true);
    expect(await als("chefin", "select public.v2_ereignisse_r10_ticken() r")).toBe("42501");
    expect(await als("ma", "select public.v2_ereignisse_r10_ticken() r")).toBe("42501");
    expect(await als("anon", "select public.v2_ereignisse_r10_ticken() r")).toBe("42501");
    expect(await fakten()).toEqual([]);
  });
});

const WAGEN = ["fz-1", "fz-2", "fz-3", "fz-5"].map((id) => ({ id }));   // un véhicule supprimé ou stillgelegt n'a plus de panne ouverte (20261224005500)
describe("③ panne", () => {
  it("panne ouverte → un fait par véhicule ; erledigt, supprimée ou id illisible → rien", async () => {
    await kv("state:fuhrpark", { fahrzeuge: WAGEN, ereignisse: [
      { id: "p1", fahrzeugId: "fz-1", typ: "panne", panneStatus: "gemeldet", createdAt: plus(-60) },
      { id: "p1b", fahrzeugId: "fz-1", typ: "panne", panneStatus: "geschaetzt", createdAt: plus(-30) },
      { id: "p2", fahrzeugId: "fz-2", typ: "panne", panneStatus: "erledigt", createdAt: plus(-60) },
      { id: "p3", fahrzeugId: "fz-3", typ: "panne", panneStatus: "gemeldet", deletedAt: plus(-5), createdAt: plus(-60) },
      { id: "p4", fahrzeugId: "Fz 4 mit Name", typ: "panne", panneStatus: "gemeldet", createdAt: plus(-60) },
      { id: "w1", fahrzeugId: "fz-5", typ: "wartung", createdAt: plus(-60) }] });
    await schalter(true);
    expect((await ticken()).aus).toBe(false);
    const f = await fakten();
    expect(f).toEqual([{ id: "ereignis:panne:fahrzeug:fz-1", herkunft: "panne", objekt_art: "fahrzeug", objekt_ref: "fz-1", offen: true, schwere: "orange",
      inhaber: ["fuhrpark", "einsatzleiter", "fahrgemeinschaft"], titel: "Panne am Fahrzeug — Ersatz und Fahrt prüfen", zu: false }]);
    await ticken(plus(15));
    expect((await fakten()).length).toBe(1);   // pas de doublon
  });
  it("toutes les pannes erledigt → fermé ; une panne déclarée après la fermeture → rouvert", async () => {
    await kv("state:fuhrpark", { fahrzeuge: WAGEN, ereignisse: [
      { id: "p1", fahrzeugId: "fz-1", typ: "panne", panneStatus: "erledigt", createdAt: plus(-60) },
      { id: "p1b", fahrzeugId: "fz-1", typ: "panne", panneStatus: "erledigt", createdAt: plus(-30) }] });
    expect((await ticken(plus(30))).geschlossen).toBe(1);
    expect((await fakten())[0]).toMatchObject({ offen: false, zu: true });
    await ticken(plus(45));   // rien de neuf : reste fermé
    expect((await fakten())[0]).toMatchObject({ offen: false, zu: true });
    await kv("state:fuhrpark", { fahrzeuge: WAGEN, ereignisse: [{ id: "p9", fahrzeugId: "fz-1", typ: "panne", panneStatus: "gemeldet", createdAt: plus(50) }] });
    await ticken(plus(60));
    expect(await fakten()).toEqual([expect.objectContaining({ id: "ereignis:panne:fahrzeug:fz-1", offen: true, zu: false })]);
  });
});

describe("④ matériel défectueux", () => {
  it("retour ou dommage « defekt » des 7 derniers jours → un fait par article ; transfert, ancien, autre état → rien", async () => {
    await kv("state:material", { artikel: [], bewegungen: [
      { id: "b1", artikelId: "art-1", typ: "rueckgabe", menge: 1, zustand: "defekt", ts: plus(-24 * 60) },
      { id: "b2", artikelId: "art-1", typ: "schaden", menge: 1, zustand: "defekt", ts: plus(-60) },
      { id: "b3", artikelId: "art-2", typ: "rueckgabe", menge: 1, zustand: "defekt", quelle: "transfer", ts: plus(-60) },
      { id: "b4", artikelId: "art-3", typ: "rueckgabe", menge: 1, zustand: "defekt", ts: plus(-10 * 24 * 60) },
      { id: "b5", artikelId: "art-4", typ: "rueckgabe", menge: 1, zustand: "einsatzbereit", ts: plus(-60) },
      { id: "b6", artikelId: "art-5", typ: "schaden", menge: 1, zustand: "defekt", ts: plus(-60) }] });
    await ticken();
    const m = (await fakten()).filter((x) => x.herkunft === "material_defekt");
    expect(m.map((x) => x.objekt_ref)).toEqual(["art-1", "art-5"]);
    expect(m[0]).toMatchObject({ objekt_art: "material", offen: true, inhaber: ["material", "einsatzleiter"], titel: "Material zurück · defekt — Bestand und Einsätze prüfen" });
    await ticken(plus(15));
    expect((await fakten()).filter((x) => x.herkunft === "material_defekt").length).toBe(2);
  });
  it("fermé par un humain : reste fermé ; une nouvelle pièce défectueuse après → rouvert", async () => {
    await q("update public.zwilling_fakten set offen = false, geschlossen_am = $1::timestamptz where id = 'ereignis:material_defekt:material:art-5'", [plus(20)]);
    await ticken(plus(30));
    expect((await fakten()).find((x) => x.objekt_ref === "art-5")).toMatchObject({ offen: false });
    const S = JSON.parse((await q("select value from public.app_state where key = 'state:material'"))[0].value);
    S.bewegungen.push({ id: "b7", artikelId: "art-5", typ: "rueckgabe", menge: 1, zustand: "defekt", ts: plus(40) });
    await kv("state:material", S);
    await ticken(plus(45));
    expect((await fakten()).find((x) => x.objekt_ref === "art-5")).toMatchObject({ offen: true, zu: false });
  });
  it("réparé ou mis au rebut (« defekt erledigt » pour toute la quantité) → le fait se ferme seul ; il en reste une → ouvert", async () => {
    const S = JSON.parse((await q("select value from public.app_state where key = 'state:material'"))[0].value);
    S.bewegungen.push({ id: "b8", artikelId: "art-1", typ: "defekt_erledigt", menge: 1, ts: plus(46) }, { id: "b9", artikelId: "art-5", typ: "defekt_erledigt", menge: 2, ts: plus(46) });
    await kv("state:material", S); await ticken(plus(47)); const offen = async () => (await fakten()).filter((x) => x.herkunft === "material_defekt" && x.offen).map((x) => x.objekt_ref);
    expect(await offen()).toEqual(["art-1"]); S.bewegungen.push({ id: "b10", artikelId: "art-1", typ: "defekt_erledigt", menge: 1, ts: plus(48) }); await kv("state:material", S); await ticken(plus(49)); expect(await offen()).toEqual([]);
  });
});

describe("⑤ fin de vacation", () => {
  it("Schicht finie depuis 2 Std., un « vor Ort » sans Feierabend → schicht_offen (sans maId) ; finie depuis 30 min → pas encore", async () => {
    await schicht(1, "06:00", "14:00", ["anna-a", "bernd-b"]);   // fin 13:00Z = 2 Std. avant JETZT
    await schicht(2, "08:00", "15:30", ["anna-a"]);              // fin 14:30Z = 30 min avant JETZT
    await schicht(3, "05:00", "13:00", ["bernd-b"], "storniert");
    await checkin("ma", 1, "anna-a", plus(-130));
    await checkin("ma2", 1, "bernd-b", null);
    await checkin("ma", 2, "anna-a", null);
    await checkin("ma2", 3, "bernd-b", null);
    await ticken();
    const s = (await fakten()).filter((x) => x.objekt_art === "schicht");
    expect(s).toEqual([expect.objectContaining({ id: "ereignis:schicht_offen:schicht:14.12-20.12.26:1:3", objekt_ref: "14.12-20.12.26:1:3", offen: true,
      titel: "Schicht nicht beendet — „Feierabend“ fehlt", inhaber: ["einsatzleiter", "lnb"] })]);
    expect(JSON.stringify(s)).not.toMatch(/anna|bernd|Probe/);
  });
  it("(b) schicht_offen : ni nom, ni maId, ni heure — l'id de la Schicht et le compte de personnes seulement", async () => {
    const [f] = await q(`select id, objekt_ref, titel, daten, melder, frist::text frist from public.zwilling_fakten where herkunft = 'schicht_offen'`);
    expect(f.objekt_ref).toBe("14.12-20.12.26:1:3");
    expect(f.id).toBe("ereignis:schicht_offen:schicht:14.12-20.12.26:1:3");
    expect(f.daten).toEqual({ r10: true, ohne_feierabend: 1 });
    expect(f.melder).toEqual([]);
    expect(f.frist).toBe("2026-12-16");   // un jour, jamais une heure
    const alles = JSON.stringify(f);
    expect(alles).not.toMatch(/anna|bernd|Anna|Bernd|Probe|BS Banc/);   // aucun nom (MA, Baustelle)
    for (const k of Object.values(KONTEN)) { if (k.maId) expect(alles).not.toContain(k.maId); expect(alles).not.toContain(k.sub); }
    expect(alles).not.toMatch(/\d{1,2}:\d{2}|Uhr|Std\./);   // aucune heure
  });
  it("le dernier Feierabend arrive → schicht_offen fermé et schicht_ende écrit fermé (constat), une seule fois", async () => {
    await checkin("ma2", 1, "bernd-b", plus(5));
    const r = await ticken(plus(10));
    expect(r).toMatchObject({ geschlossen: 1, schicht_ende: 1 });
    const s = (await fakten()).filter((x) => x.objekt_ref === "14.12-20.12.26:1:3");
    expect(s.map((x) => [x.herkunft, x.offen, x.zu, x.schwere])).toEqual([["schicht_ende", false, true, "info"], ["schicht_offen", false, true, "orange"]]);
    expect((await ticken(plus(20))).schicht_ende).toBe(0);
    expect((await fakten()).filter((x) => x.herkunft === "schicht_ende").length).toBe(1);
  });
  it("aucune heure comptée : les faits ne portent que des comptes de personnes, aucune durée", async () => {
    const d = await q("select daten from public.zwilling_fakten where herkunft in ('schicht_offen', 'schicht_ende')");
    for (const { daten } of d) expect(Object.keys(daten).every((k) => ["r10", "ohne_feierabend", "feierabend"].includes(k))).toBe(true);
  });
});

const md5Von = (f) => q(`select md5(p.prosrc) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1`, [f]).then((r) => r.map((x) => x.m));
const ZR = lies("supabase/migrations/20261213170000_zwilling_concept_reste.sql");
// F55 C2-R10-503600 (19.12) : 20261219503600_v2_chat_ereignis REDÉFINIT profile et titel (corps de 170000 + une clause « chat_problem ») ;
// le corps en vigueur est alors le sien (le DERNIER, comme a16 / netz-motor-3), et son inverse rend celui de 170000 à l'octet. R10 n'y touche pas.
const REDEF = "20261219503600_v2_chat_ereignis.sql";
const MIT_REDEF = fs.existsSync(path.join(process.cwd(), "supabase/migrations", REDEF));
const ZR_LETZT = MIT_REDEF ? lies(`supabase/migrations/${REDEF}`) : ZR;
const koerperIn = (sql, f) => { const a = sql.indexOf(`create or replace function public.${f}(`); const s = sql.indexOf("$$", a) + 2; return sql.slice(s, sql.indexOf("$$;", s)); };
describe("⑥ inverse", () => {
  it("(c) profile et titel : jamais touchés par R10 — md5 = DERNIER corps en vigueur (503600 si posée, sinon 20261213170000), avant et après l'inverse ; l'inverse de 503600 rend 170000", async () => {
    const crypto = await import("node:crypto");
    const md5 = (x) => crypto.createHash("md5").update(x).digest("hex");
    const soll = (f) => md5(koerperIn(ZR_LETZT, f));
    for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) expect(await md5Von(f)).toEqual([soll(f)]);
    await W.exec("begin");
    try {
      await W.exec(INV);
      for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) expect(await md5Von(f)).toEqual([soll(f)]);
      if (MIT_REDEF) {   // la redéfinition déclarée : son inverse rend le corps de 20261213170000 à l'octet
        await W.exec(lies(`supabase/rollback/${REDEF.replace(".sql", "_inverse.sql")}`));
        for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) expect(await md5Von(f)).toEqual([md5(koerperIn(ZR, f))]);
      }
    } finally { await W.exec("rollback"); }
    for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) expect(await md5Von(f)).toEqual([soll(f)]);
    expect(ohneKomm(MIG)).not.toMatch(/zwilling_ereignis_(profile|titel)/);
  });
  it("retire les deux fonctions ; les faits restent", async () => {
    const vorher = (await fakten()).length;
    await W.exec(INV);
    expect((await q("select count(*)::int n from pg_proc where proname like 'v2_ereignisse_r10_%'"))[0].n).toBe(0);
    expect((await fakten()).length).toBe(vorher);
    await W.exec(MIG);   // rejouable
    expect((await q("select count(*)::int n from pg_proc where proname like 'v2_ereignisse_r10_%'"))[0].n).toBe(2);
  });
});
