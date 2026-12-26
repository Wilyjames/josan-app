// ============================================================
//  Z1 (26.12.2026) · LA NUIT AU SERVEUR, D'UNE TRANCHE À L'AUTRE SANS ATTENDRE LA MINUTE : la migration 20261224023200, sur le monde de banc.
//  net.http_post est une doublure qui garde les appels ; le banc les fait suivre, comme pg_net après la transaction. Le secret est inventé.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224023200_zwilling_nacht_kette_1226", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), VOR = lies("migrations/20261224017700_zwilling_nacht_woche_1225.sql");
let db;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const NACHT = "((now() at time zone 'Europe/Berlin')::date + time '02:30') at time zone 'Europe/Berlin'", tic = (x = NACHT) => eins(`select public.zwilling_nacht_ticken(${x})`);
const nehmen = () => eins("select public.zwilling_nacht_nehmen()"), speichern = (m, p) => eins("select public.zwilling_nacht_speichern($1, $2::jsonb)", [m, JSON.stringify(p)]);
const post = () => q("select n, zeit, sig from net.post order by n"), koerper = () => q("select proname, md5(prosrc) h from pg_proc where proname like 'zwilling_nacht%' order by 1");
const PROBEN = [{ art: "person", id: "a" }, { art: "person", id: "b" }, { art: "haus", id: "c" }];
/** La fonction de bord, en petit : la porte, une tranche d'une panne, la garder. */
async function bord(ruf, { faellt = false } = {}) {
  if (!(await eins("select public.zwilling_nacht_tor($1, $2)", [ruf.zeit, ruf.sig]))) return "401";
  const n = await nehmen(); if (!n.marke) return n.grund; if (faellt) return "weg";
  await speichern(n.marke, n.eingang ? { teile: [{ i: n.ab, art: PROBEN[n.ab].art, id: PROBEN[n.ab].id, zustand: "ruhig", plan: "" }], ms: 5 } : { eingang: "{}", proben: PROBEN, ms: 5 });
  return "gut";
}

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(MIG); await db.exec(MIG);
  await db.exec(`create schema if not exists net; create table net.post (n bigint generated always as identity primary key, zeit text, sig text);
    create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$ insert into net.post (zeit, sig) values (headers ->> 'x-uhr-zeit', headers ->> 'x-uhr-sig') returning n $$;
    create schema if not exists vault; drop view if exists vault.decrypted_secrets cascade; drop table if exists vault.decrypted_secrets cascade; create table vault.decrypted_secrets (name text, decrypted_secret text); insert into vault.decrypted_secrets values ('zwilling_nacht_secret', 'erfunden-nur-bank');
    update public.zwilling_nacht_uhr set edge_url = 'https://abcdefghijklmnopqrst.supabase.co/functions/v1/zwilling-nacht';`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => {
  await db.exec("truncate net.post restart identity; delete from public.zwilling_nacht_lauf; delete from public.zwilling_nacht_probe; delete from public.zwilling_nacht_verbraucht; update public.zwilling_nacht_uhr set letzter_aufruf = null, versatz = null");
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "zwilling:nacht_server_1224": "an", "zwilling:nacht_woche_1224": "an", "zwilling:nacht_probe_1224": "an", "zwilling:nacht_teilen_1224": "an" })]);
});

describe("une tranche appelle la suivante", () => {
  it("UN tic joue les sept jours : 28 tranches, 28 appels, une signature neuve à chaque fois ; à la fin, plus aucun appel", async () => {
    expect(await tic()).toBe("aufgerufen"); let i = 0;
    for (; i < 60; i++) { const r = (await post())[i]; if (!r) break; expect(await bord(r), `Ruf ${i}`).toBe("gut"); }
    expect(i).toBe(28); expect(new Set((await post()).map((r) => r.sig)).size).toBe(28); expect(await q("select stand, scheiben from public.zwilling_nacht_lauf order by tag")).toEqual(Array(7).fill({ stand: "fertig", scheiben: 4 })); expect(await tic()).toBe("fertig"); expect((await post()).length).toBe(28);
  }, 120000);
  it("un appel tombe : rien ne court tout seul ; le tic de la minute reprend au même endroit", async () => {
    await tic(); expect(await bord((await post())[0])).toBe("gut"); expect(await bord((await post())[1], { faellt: true })).toBe("weg"); expect((await post()).length).toBe(2); expect(await tic()).toBe("laeuft");
    await q("update public.zwilling_nacht_lauf set genommen_bis = now() - interval '1 second' where marke is not null"); expect(await tic()).toBe("aufgerufen"); expect(await bord((await post())[2])).toBe("gut"); expect((await post()).length).toBe(4);
    expect((await q("select jsonb_array_length(teile) n from public.zwilling_nacht_lauf order by tag limit 1"))[0].n).toBe(1);
  });
  it("le tic et la suite au même moment : deux appels, une seule tranche en cours", async () => {
    await tic(); expect(await bord((await post())[0])).toBe("gut"); expect(await tic()).toBe("aufgerufen"); const [, a, b] = await post(); expect(a.sig).not.toBe(b.sig);
    expect(await eins("select public.zwilling_nacht_tor($1, $2)", [a.zeit, a.sig])).toBe(true); expect((await nehmen()).marke).toBeTruthy(); expect(await bord(b)).toBe("laeuft"); expect((await post()).length).toBe(3);
  });
  it("hors de la fenêtre, clé éteinte, ou sans horloge récente : la tranche est gardée, personne n'est appelé", async () => {
    const stueck = async () => { await db.exec("delete from public.zwilling_nacht_lauf"); const n = await nehmen(); return speichern(n.marke, { eingang: "{}", proben: PROBEN, ms: 5 }); };
    expect(await stueck()).toEqual({ gespeichert: true, fertig: false }); expect(await post()).toEqual([]);   // appel à la main, l'horloge n'a jamais appelé
    await q(`update public.zwilling_nacht_uhr set letzter_aufruf = now(), versatz = (${NACHT}) + interval '70 minutes' - now()`); expect(await stueck()).toMatchObject({ gespeichert: true }); expect(await post()).toEqual([]);   // 03:40 : la nuit est finie
    await q(`update public.zwilling_nacht_uhr set letzter_aufruf = now() - interval '6 minutes', versatz = (${NACHT}) - now()`); expect(await stueck()).toMatchObject({ gespeichert: true }); expect(await post()).toEqual([]);
    await q("update public.zwilling_nacht_uhr set letzter_aufruf = now()"); expect(await stueck()).toMatchObject({ gespeichert: true }); expect((await post()).length).toBe(1);
  });
  it("l'appel suivant échoue : la tranche reste gardée", async () => {
    await tic(); await db.exec("alter table net.post rename to weg"); try { const n = await nehmen(); expect(await speichern(n.marke, { eingang: "{}", proben: PROBEN, ms: 5 })).toEqual({ gespeichert: true, fertig: false }); } finally { await db.exec("alter table net.weg rename to post"); }
    expect((await q("select scheiben, eingang from public.zwilling_nacht_lauf"))[0]).toEqual({ scheiben: 1, eingang: "{}" });
  });
  it("les droits ; l'inverse rend les corps de 017700, et se rejoue", async () => {
    const recht = (f) => q("select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') b, has_function_privilege('service_role', $1, 'execute') c", [`public.${f}`]);
    expect(await recht("zwilling_nacht_speichern(uuid,jsonb)")).toEqual([{ a: false, b: false, c: true }]); for (const f of ["zwilling_nacht_weiter()", "zwilling_nacht_ticken(timestamptz)"]) expect(await recht(f), f).toEqual([{ a: false, b: false, c: false }]);
    await db.exec(INV); const zurueck = await koerper(); await db.exec(INV); await db.exec(VOR); expect(await koerper()).toEqual(zurueck); await db.exec(MIG); expect(await eins("select count(*)::int from pg_proc where proname = 'zwilling_nacht_weiter'")).toBe(1);
  });
});
