// ============================================================
//  ZWILLING-SMART-3 (25.12.2026) · la donnée d'essai du projet de TEST pour l'Ersatz au serveur : posée, jugée par le PAQUET déployé, retirée sans reste.
//  Le verdict attendu est écrit dans la clé de chaque ordre ; le serveur doit dire le même.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { ersatzLauf, ersatzMessen, standLesen } from "../../../supabase/functions/zwilling-ersatz/rechner.gen.js";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8")), S = "scripts/zwilling-nacht-1224/testdaten-ersatz";
// La pose refuse le samedi et le dimanche (les Schichten d'essai y sont) : ces jours-là, cet essai se tait.
const WERKTAG = [1, 2, 3, 4, 5].includes(new Date().getDay());
let db;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const karteLesen = () => eins("select value from public.app_config where key = 'read_from'");
const quelle = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null,
  planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"),
  planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [] };
const standHolen = ({ karte: k, weekTags }) => standLesen({ db: quelle, karte: k, weekTags });
const teile = { karteLesen, standHolen, nehmen: () => eins("select public.zwilling_ersatz_nehmen()"), speichern: (m, p) => eins("select public.zwilling_ersatz_speichern($1, $2::jsonb)", [m, JSON.stringify(p)]) };
const NORM = "select key, md5((value::jsonb)::text) m from public.app_state where key in ('app:stammdaten','state:verwaltung','state:antraege') order by key";
const bild = async () => JSON.stringify([await q("select tag, struktur_hash from public.plan_wochen order by tag"), await q("select b.block_index, b.inhalt_hash, w.tag from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id order by w.tag, b.block_index"), await q(NORM), await q("select id from public.zwilling_auftraege order by id"), await q("select (select count(*) from public.mitarbeiter) m, (select count(*) from public.ma_dokumente) d, (select count(*) from public.dokument_typen) t")]);

beforeAll(async () => {
  const w = await weltBauen({ log: () => {} }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await db.exec(`drop schema if exists cron cascade; create schema cron; create table cron.job (jobid bigint generated always as identity primary key, jobname text unique, schedule text, command text);
    create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
    create function cron.unschedule(n text) returns boolean language sql as $$ delete from cron.job where jobname = n returning true $$;`);
  await db.exec(lies("supabase/migrations/20261224016200_zwilling_ersatz_server_1224.sql"));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("la donnée d'essai de l'Ersatz", () => {
  it("clé éteinte (la production) : refusée, rien ne bouge", async () => {
    const vorher = await bild(); await expect(db.exec(lies(`${S}.sql`))).rejects.toThrow(/TEST/); await db.exec("rollback"); expect(await bild()).toBe(vorher);
  });
  // comme au projet de TEST : les personnes sont dans les tables ; les Nachweise y suivent par le miroir, ou non
  it.skipIf(!WERKTAG).each([["avec le miroir des Nachweise", "an"], ["sans le miroir des Nachweise", "aus"]])("%s, posée : treize ordres, chaque verdict comme attendu ; retirée : aucun reste", async (_n, spiegel) => {
    await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ stammdaten: "an", verwaltung: "an", verwaltung_dokumente: spiegel })]);
    await q("update public.app_config set value = value || '{\"zwilling:ersatz_server_1224\":\"an\"}'::jsonb where key = 'read_from'");
    // comme au projet de TEST (25.12., 01:36 : « nicht_planbar ») : la Plansperre du serveur est allumée, un Nachweis est Pflicht pour tous, un autre manque et sperrt
    await q("update public.app_config set value = value || '{\"plan.sperre_serveur\":\"ein\"}'::jsonb where key = 'read_from'");
    await q("update public.app_state set value = jsonb_set(value::jsonb, '{dokumentRegel}', '\"auch_fehlend\"')::text where key = 'app:stammdaten'");
    await q("update public.app_state set value = jsonb_set(value::jsonb, '{dokumentTypen}', (value::jsonb -> 'dokumentTypen') || '[{\"id\":\"dt-pflicht\",\"name\":\"Pflicht (Übung)\",\"kategorie\":\"schein\",\"pflicht\":true,\"voraussetzungFuerFunktionen\":[],\"warnungTage\":[30,7]}]'::jsonb)::text where key = 'state:verwaltung' and value not like '%dt-pflicht%'");
    if (spiegel === "aus") await q("insert into public.dokument_typen (name, kategorie, pflicht, aktiv, source_key) values ('Pflicht (Übung)', 'schein', true, true, 'dt-pflicht') on conflict (source_key) do nothing");
    const vorher = await bild(); await db.exec(lies(`${S}.sql`)); expect(await eins("select count(*)::int from public.mitarbeiter where source_key like 'smart3-%'")).toBe(19); await expect(db.exec(lies(`${S}.sql`))).rejects.toThrow(/Déjà posé/); await db.exec("rollback");
    await q("update public.zwilling_auftraege set einspruch_bis = einspruch_bis - interval '3 minutes'"); expect(await ersatzLauf(teile)).toMatchObject({ auftraege: 5, gespeichert: 5 });   // cinq d'abord, comme à la minute
    await q("update public.zwilling_auftraege set einspruch_bis = now()"); for (let i = 0; i < 2; i++) await ersatzLauf(teile);
    const r = await q(lies(`${S}-vergleich.sql`)); expect(r.map((x) => [x.nr, x.soll, x.server])).toEqual(r.map((x) => [x.nr, x.soll, x.soll])); expect(r).toHaveLength(13); expect(new Set(r.map((x) => x.server))).toEqual(new Set(["eingesetzt", "nicht_planbar", "ohne_abwesenheit", "veraltet", "person", "angabe_fehlt", "begonnen"])); expect(r.every((x) => x.app_server === "wartet")).toBe(true);
    const tag = await eins("select tag from public.plan_wochen where monday = date_trunc('week', now() at time zone 'Europe/Berlin')::date"), m = await ersatzMessen({ karteLesen, standHolen, weekTag: tag }); expect(m.zellen).toBeGreaterThan(10);
    await db.exec(lies(`${S}-weg.sql`)); expect(await bild()).toBe(vorher); expect(await eins("select count(*)::int from public.kv_spiegel_fehler")).toBe(0); await db.exec(lies(`${S}-weg.sql`)); expect(await bild()).toBe(vorher);
  }, 120000);
});
