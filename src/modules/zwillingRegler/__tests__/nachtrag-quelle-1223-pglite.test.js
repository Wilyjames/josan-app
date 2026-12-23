// G 16 / B4.2 (K11, 23.12.2026) — migration 20261222181100, clé fix:nachtrag_quelle_1223 : le Zwilling lit les Nachträge dans
// state:nachtraege, pas dans une table que rien ne remplit. DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (o, s = "") => fs.readFileSync(`supabase/${o}/20261222181100_nachtrag_quelle_1223${s}.sql`, "utf8");
const FN = ["zwilling_frist_rejeu_zaehlen(text, text, text, numeric)", "zwilling_stufe5_messwert(text)"];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const def = async (f) => (await q("select pg_get_functiondef(('public.' || $1)::regprocedure) d", [f]))[0].d;
const schalter = (v) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "fix:nachtrag_quelle_1223": v })]);
const zaehlen = async (tage) => (await q("select public.zwilling_frist_rejeu_zaehlen('relance', 'nachtrag', 'tage', $1) r", [tage]))[0].r;
const messwert = async () => (await q("select public.zwilling_stufe5_messwert(katalog_id) r from public.zwilling_anker where art = 'modell' and element = 'nachtrag' and public.zwilling_stufe5_schwelle(katalog_id) ->> 'quelle' = 'nachtrag' limit 1"))[0].r;
const vor = (t) => new Date(Date.now() - t * 864e5).toISOString();
const nt = (id, ...s) => ({ id, projektId: "p1", nr: id, betrag: 777, status: s.length ? s[s.length - 1][0] : "erfasst", verlauf: s.map(([nach, t]) => ({ von: "", nach, ts: vor(t), akteur: "Lili Erfunden", notiz: "geheim" })) });

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await q("delete from public.app_state where key = 'state:nachtraege'");
  await db.query("insert into public.app_state (key, value) values ('state:nachtraege', $1)", [JSON.stringify([
    nt("a", ["pruefung", 21], ["eingereicht", 20]), nt("b", ["eingereicht", 10], ["genehmigt", 6]), nt("c", ["eingereicht", 3]), nt("d"),
    nt("e", ["eingereicht", 18], ["storniert", 2]), nt("f", ["eingereicht", 90], ["abgelehnt", 60]),
    ...[1, 2, 3, 4].map((i) => nt("g" + i, ["eingereicht", 9], ["genehmigt", 9 - 2 * i])),
  ])]);
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Nachträge : la vraie source", () => {
  it("clé absente ou autre : la table d'hier, vide, donc 0", async () => {
    expect(await zaehlen(14)).toMatchObject({ anzahl: 0, spaet: 0 }); await schalter("1"); expect(await zaehlen(14)).toMatchObject({ anzahl: 0 });
  });
  it("clé « an » : attendus dans les 28 jours, relancés après 14 ; storniert et décidé avant n'y sont pas", async () => {
    await schalter("an"); expect(await zaehlen(14)).toMatchObject({ anzahl: 7, spaet: 1 }); expect(await zaehlen(5)).toMatchObject({ anzahl: 7, spaet: 3 });
  });
  it("ni montant, ni nom, ni notiz ne sortent ; aucun compte de l'app n'y entre", async () => {
    const z = await q("select * from public.nachtrag_schritte()"); expect(Object.keys(z[0])).toEqual(["nachtrag_id", "nach_status", "ts"]); expect(JSON.stringify(z)).not.toMatch(/777|Lili|geheim/);
    for (const r of ["anon", "authenticated"]) expect((await q("select has_function_privilege($1, 'public.nachtrag_schritte()', 'execute') r", [r]))[0].r).toBe(false);
  });
  it("pas de Nachtrag du tout, ou une valeur qui n'est pas une liste : 0, sans erreur", async () => {
    await db.exec("begin; set local session_replication_role = replica"); await db.exec("update public.app_state set value = '{}' where key = 'state:nachtraege'"); expect(await zaehlen(14)).toMatchObject({ anzahl: 0 });
    await db.exec("delete from public.app_state where key = 'state:nachtraege'"); expect(await zaehlen(14)).toMatchObject({ anzahl: 0 }); await db.exec("rollback");
  });
  it("Stufe 5 : la durée jusqu'à la décision se mesure", async () => { const m = await messwert(); expect(m).toMatchObject({ anzahl: 5, median: 4 }); });
  it("rejouable ; l'inverse rend les corps d'hier, une seconde pose les reprend ; droits inchangés", async () => {
    const neu = await Promise.all(FN.map(def)); await db.exec(lies("migrations")); expect(await Promise.all(FN.map(def))).toEqual(neu);
    const acl = () => q("select proname, proacl::text a from pg_proc where proname in ('zwilling_frist_rejeu_zaehlen', 'zwilling_stufe5_messwert') order by 1"), a = await acl();
    await db.exec(lies("rollback", "_inverse")); const alt = await Promise.all(FN.map(def)); alt.forEach((d, i) => { expect(d).toContain("public.nachtrag_verlauf v"); expect(d).toBe(neu[i].replace("public.nachtrag_schritte() v", "public.nachtrag_verlauf v")); });
    expect(await zaehlen(14)).toMatchObject({ anzahl: 0 }); await db.exec(lies("migrations")); expect(await Promise.all(FN.map(def))).toEqual(neu); expect(await acl()).toEqual(a);
  });
});
