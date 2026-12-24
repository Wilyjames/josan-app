// ============================================================
//  M10-L (06.12.2026) · mission 21 point 7 (T5) — audit des circuits B2, défaut transmis T5 (migration 20261206100700,
//  clé SERVEUR kraftstoff:lexoffice_tick_trocken_1206, AUS).
//  Une ligne `wartet` avec `trocken_am` (Testlauf re-freigegeben, D4) n'est jamais prise par holen en mode TROCKEN, mais
//  kraftstoff_lexoffice_ticken (005100 l. 455-458) appelait la fonction de bord pour elle toutes les 5 minutes, sans fin.
//  pg_net et le Vault sont des ATTRAPPES (net.http_post compte les appels ; aucun réseau, aucun secret réel).
//   ① témoin, corps de 005100 (monde SANS 20261206100700) : appel toutes les 5 min, holen(…, 'trocken') ne prend rien ;
//      les réponses du tic dans 9 situations (le « hier ») ;
//   ② 20261206100700 posée, clé absente puis « aus » : les mêmes réponses et les mêmes appels, situation par situation ;
//   ③ clé AN : Testläufe seuls → un appel par heure (« testlauf_wartet » entre deux, rien d'écrit) ; une autre ligne
//      échue, une ligne que holen range dans tous les modes, ou un signe de mode réel (POST tenté récent) → 5 min ;
//   ④ garde (corps inconnu → 55000), rejouable, definer + search_path '' ; inverse (55000 sous la clé AN, puis corps de
//      005100 à l'octet) ; ETAT-CIBLE.json.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG_F = "20261206100700_kraftstoff_lexoffice_tick_trocken.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const CLE = "kraftstoff:lexoffice_1201";
const NEU = "kraftstoff:lexoffice_tick_trocken_1206";
const MD5_005100 = "d3e094d5b1351b070bb1b54fba127416";
const SIG = "public.kraftstoff_lexoffice_ticken()";
const URL_EDGE = "https://abcdefghijklmnopqrst.supabase.co/functions/v1/lexoffice-tankbeleg";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohneSchalter = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const md5 = async () => (await eins(`select md5(p.prosrc) m from pg_proc p where p.oid = to_regprocedure('${SIG}')`)).m;
const tick = async () => (await eins("select public.kraftstoff_lexoffice_ticken() r")).r;
const aufrufe = async () => Number((await eins("select count(*)::int n from net.t5_aufrufe")).n);
const holenTrocken = async () => {
  await db.exec("begin; set local role service_role");
  try { return (await eins("select public.kraftstoff_lexoffice_holen(10, 'trocken') r")).r; } finally { await db.exec("commit"); }
};

/** Une ligne de suivi inventée (le serveur seul l'écrit, ici en propriétaire). Depuis 20261224009000, « wartet » demande une personne :
 *  la ligne est libérée au nom de Kraftstoff, comme dans l'app. */
const MENSCH = KONTEN.kraftstoff.sub;
let n = 0;
async function zeile(x = {}) {
  n += 1;
  const id = "t5-" + n;
  await db.exec("begin");
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MENSCH, role: "authenticated" })]);
  await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_gesendet, betrag_aktuell, beleg_datum,
    datei_ids, versuche, naechster_versuch, trocken_am, post_versucht, zurueckgezogen_am, lexoffice_voucher_id, gesendet_am, aktualisiert_am, freigegeben_von)
    values ($1, 'TB-' || substr(md5($1), 1, 10), $2, 50, 50, '2026-12-01', array['f-' || $1], $3, now() - interval '1 minute', $4, $5, $6, $7, $8, $9, $10)`,
  [id, x.status || "wartet", x.versuche ?? 1, x.trocken_am === undefined ? "2026-12-01T10:06:00Z" : x.trocken_am, !!x.post_versucht,
    x.zurueckgezogen_am || null, x.voucher || null, x.gesendet_am || null, x.aktualisiert_am || "2026-12-01T10:06:00Z", MENSCH]);
  await db.exec("commit");
  return id;
}
const leer = () => q("delete from public.kraftstoff_lexoffice_belege where beleg_id like 't5-%'");   // lignes de CE banc seulement
const uhr = (letzter, url = URL_EDGE) => q("update public.kraftstoff_lexoffice_uhr set letzter_aufruf = $1, letzter_grund = null, edge_url = $2 where id = 1", [letzter, url]);
const vor = (min) => new Date(Date.now() - min * 60_000).toISOString();

/** Les 9 situations : [nom, réponse du tic, appels faits]. Chaque situation part d'un état propre. */
async function lagen() {
  const out = [];
  const lage = async (name, auf) => { const a0 = await aufrufe(); await auf(); const r = await tick(); out.push([name, r, (await aufrufe()) - a0]); };
  await lage("nichts", async () => { await leer(); await uhr(null); });
  await lage("testlauf, jamais appelé", async () => { await leer(); await zeile(); await uhr(null); });
  await lage("testlauf, appelé il y a 2 min", async () => { await uhr(vor(2)); });
  await lage("testlauf, appelé il y a 5 min", async () => { await uhr(vor(5)); });
  await lage("testlauf, appelé il y a 30 min", async () => { await uhr(vor(30)); });
  await lage("testlauf, appelé il y a 61 min", async () => { await uhr(vor(61)); });
  await lage("testlauf + ligne normale, 5 min", async () => { await zeile({ trocken_am: null }); await uhr(vor(5)); });
  await lage("testlauf + retirée sans voucher, 5 min", async () => { await leer(); await zeile(); await zeile({ zurueckgezogen_am: "2026-12-02T10:00:00Z" }); await uhr(vor(5)); });
  await lage("testlauf + POST tenté récent, 5 min", async () => { await leer(); await zeile(); await zeile({ status: "gesendet", trocken_am: null, post_versucht: true, aktualisiert_am: vor(10) }); await uhr(vor(5)); });
  await leer();
  return out;
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F] });
  // attrappes : pg_net (compte les appels) et le Vault (un secret de test inventé) — aucun réseau
  await db.exec(`create schema if not exists net;
    create table net.t5_aufrufe (n serial primary key, url text, body jsonb);
    create or replace function net.http_post(url text, body jsonb default '{}'::jsonb, params jsonb default '{}'::jsonb,
      headers jsonb default '{}'::jsonb, timeout_milliseconds integer default 5000) returns bigint language sql as
      $$ insert into net.t5_aufrufe (url, body) values (url, body) returning n::bigint $$;`);
  if (!(await eins("select to_regclass('vault.decrypted_secrets') r")).r) {
    await db.exec("create schema if not exists vault; create table vault.decrypted_secrets (name text, decrypted_secret text)");
  }
  await q("insert into vault.decrypted_secrets (name, decrypted_secret) values ('lexoffice_tankbeleg_schluessel', 'attrappe-t5')");
  await schalter({ [CLE]: "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

let HIER;
describe("T5 · ① témoin, corps de 20261201005100", () => {
  it("Testlauf en attente : un appel toutes les 5 min, holen en mode TROCKEN ne prend rien", async () => {
    expect(await md5()).toBe(MD5_005100);
    await leer();
    const id = await zeile();
    await uhr(null);
    const a0 = await aufrufe();
    expect(await tick()).toBe("aufgerufen");
    expect(await holenTrocken()).toEqual([]);
    await uhr(vor(5));
    expect(await tick()).toBe("aufgerufen");
    expect(await holenTrocken()).toEqual([]);
    await uhr(vor(5));
    expect(await tick()).toBe("aufgerufen");
    expect((await aufrufe()) - a0).toBe(3);
    expect(await eins("select status, versuche from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id])).toEqual({ status: "wartet", versuche: 1 });
    HIER = await lagen();
    expect(HIER.map((l) => l[1])).toEqual(["nichts", "aufgerufen", "laeuft", "aufgerufen", "aufgerufen", "aufgerufen", "aufgerufen", "aufgerufen", "aufgerufen"]);
  });
});

describe("T5 · 20261206100700 posée", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });   // absente (base) : chaque cas ci-dessous est ROUGE, pas sauté

  it("② clé absente puis « aus » : les réponses et les appels d'hier, situation par situation", async () => {
    expect(pose, MIG_F).toBe("ok");
    expect(await md5()).not.toBe(MD5_005100);
    expect(await lagen()).toEqual(HIER);
    await schalter({ [NEU]: "aus" });
    expect(await lagen()).toEqual(HIER);
    await ohneSchalter(NEU);
  });

  it("③ clé AN : Testläufe seuls → un appel par heure ; autre travail ou mode réel → 5 min", async () => {
    expect(pose, MIG_F).toBe("ok");
    await schalter({ [NEU]: "an" });
    const an = await lagen();
    expect(an).toEqual([
      ["nichts", "nichts", 0],
      ["testlauf, jamais appelé", "aufgerufen", 1],
      ["testlauf, appelé il y a 2 min", "laeuft", 0],
      ["testlauf, appelé il y a 5 min", "testlauf_wartet", 0],
      ["testlauf, appelé il y a 30 min", "testlauf_wartet", 0],
      ["testlauf, appelé il y a 61 min", "aufgerufen", 1],
      ["testlauf + ligne normale, 5 min", "aufgerufen", 1],
      ["testlauf + retirée sans voucher, 5 min", "aufgerufen", 1],
      ["testlauf + POST tenté récent, 5 min", "aufgerufen", 1],
    ]);
    // seules les deux situations visées diffèrent d'hier
    expect(an.filter((l, i) => JSON.stringify(l) !== JSON.stringify(HIER[i])).map((l) => l[0])).toEqual(["testlauf, appelé il y a 5 min", "testlauf, appelé il y a 30 min"]);
    // « testlauf_wartet » n'écrit rien sur l'horloge
    await zeile();
    await uhr(vor(10));
    const vorher = await eins("select letzter_aufruf, letzter_grund from public.kraftstoff_lexoffice_uhr where id = 1");
    expect(await tick()).toBe("testlauf_wartet");
    expect(await eins("select letzter_aufruf, letzter_grund from public.kraftstoff_lexoffice_uhr where id = 1")).toEqual(vorher);
    await leer();
    await ohneSchalter(NEU);
  });

  it("④ garde, rejeu, definer, inverse, ETAT-CIBLE.json", async () => {
    expect(pose, MIG_F).toBe("ok");
    const neu = await md5();
    expect(await ex(MIG)).toBe("ok");
    expect(await md5()).toBe(neu);
    const p = await eins(`select p.prosecdef d, p.proconfig c, p.provolatile v from pg_proc p where p.oid = to_regprocedure('${SIG}')`);
    expect(p).toEqual({ d: true, c: ["search_path=\"\""], v: "v" });
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
    await schalter({ [NEU]: "an" });
    expect(await ex(INV)).toBe("55000");
    expect(await md5()).toBe(neu);
    await ohneSchalter(NEU);
    expect(await ex(INV)).toBe("ok");
    expect(await md5()).toBe(MD5_005100);
    expect(await ex(INV)).toBe("ok");
    expect(await ex(MIG)).toBe("ok");
    expect(await md5()).toBe(neu);
    await db.exec(`create or replace function ${SIG} returns text language plpgsql volatile security definer set search_path = '' as $$ begin return 'fremd'; end; $$`);
    const fremd = await md5();
    expect(await ex(MIG)).toBe("55000");
    expect(await ex(INV)).toBe("55000");
    expect(await md5()).toBe(fremd);
    const etat = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    expect(etat.eintraege.find((e) => e.cle === NEU)).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an", migration: MIG_F });
  });
});
