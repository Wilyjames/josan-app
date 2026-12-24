// ============================================================
//  M3 (08.12.2026) — migration 20261208032000 (clé SERVEUR kraftstoff:lexoffice_schon_da_1208), monde de la matrice RLS
//  (toutes les migrations, droits de PRODUCTION). pg_net et le Vault sont des ATTRAPPES (aucun réseau, aucun secret réel).
//   ① posée sur le monde d'hier : AUCUNE fonction existante redéfinie (md5 de chaque kraftstoff_lexoffice_* gardé) ; rejouable ;
//   ② clé AUS : les fonctions neuves ne font rien (55000 / [] / {}) ;
//   ③ clé AN : melden (versand : ligne réclamée seulement ; abgleich : à blanc), assainissement, holen ne reprend jamais
//      « bereits_in_lexoffice », ergebnis non plus ; flags ; abgleich_holen (ce qui peut être marqué) ; « Doch senden » ;
//      « Als erledigt markieren » ; « Mit Lexoffice abgleichen » (pg_net, {"aktion":"abgleichen"}, 2 min) ; droits ;
//   ④ inverse : 55000 sous la clé, puis bereits → wartet_freigabe (jamais un envoi), colonnes et contrainte d'hier ; rejeu ;
//   ⑤ ETAT-CIBLE.json.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { lauf, neuerTakt } from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const MIG_F = "20261208032000_kraftstoff_lexoffice_schon_da.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const CLE = "kraftstoff:lexoffice_1201";
const NEU = "kraftstoff:lexoffice_schon_da_1208";
const URL_EDGE = "https://abcdefghijklmnopqrst.supabase.co/functions/v1/lexoffice-tankbeleg";
const VID = "0b7c1e2a-1111-4222-8333-444455556666";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else if (k === "service") await db.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohneSchalter = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const fnMd5 = async () => Object.fromEntries((await q(`select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'kraftstoff\\_lexoffice\\_%' order by 1`)).map((r) => [r.f, r.m]));

let n = 0;
async function zeile(x = {}) {
  n += 1;
  const id = "sd-" + n;
  await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_gesendet, betrag_aktuell, beleg_datum,
    datei_ids, versuche, naechster_versuch, post_versucht, zurueckgezogen_am, lexoffice_voucher_id, lease_bis)
    values ($1, 'TB-' || substr(md5($1), 1, 10), $2, 48.30, 48.30, '2026-12-04', array['f-' || $1], 0, now() - interval '1 minute', $3, $4, $5, $6)`,
  [id, x.status || "wartet_freigabe", !!x.post_versucht, x.zurueckgezogen_am || null, x.voucher || null, x.lease_bis || null]);
  return Number((await eins("select id from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id])).id);
}
const lesen = (id) => eins("select * from public.kraftstoff_lexoffice_belege where id = $1", [id]);
const leer = () => q("delete from public.kraftstoff_lexoffice_belege where beleg_id like 'sd-%'");
const melden = (id, t, quelle) => als("service", "select public.kraftstoff_lexoffice_schon_da_melden($1, $2::jsonb, $3) r", [id, t == null ? null : JSON.stringify(t), quelle]);
const TREFFER = { voucher_id: VID, nummer: "RE-2026-77", datum: "2026-12-04", betrag: "48.30", name_gleich: false, eigen: false, anzahl: 2 };
const belegVon = async (id) => (await lesen(id)).beleg_id;

let HIER;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F, "20261208033000_kraftstoff_lexoffice_streng.sql", "20261214160000_geld_autopilot_lexoffice.sql", "20261214160100_geld_autopilot_lot2.sql", "20261224009000_lexoffice_nie_automatisch_1224.sql"] });   // M3 08.12 streng : 033000 se pose APRÈS 032000 ; AUTO-GELD 14.12 : 160000 et 160100 lisent les colonnes de 032000, hors du monde
  await db.exec(`create schema if not exists net;
    create table net.sd_aufrufe (n serial primary key, url text, body jsonb);
    create or replace function net.http_post(url text, body jsonb default '{}'::jsonb, params jsonb default '{}'::jsonb,
      headers jsonb default '{}'::jsonb, timeout_milliseconds integer default 5000) returns bigint language sql as
      $$ insert into net.sd_aufrufe (url, body) values (url, body) returning n::bigint $$;`);
  if (!(await eins("select to_regclass('vault.decrypted_secrets') r")).r) {
    await db.exec("create schema if not exists vault; create table vault.decrypted_secrets (name text, decrypted_secret text)");
  }
  await q("insert into vault.decrypted_secrets (name, decrypted_secret) values ('lexoffice_tankbeleg_schluessel', 'attrappe-sd')");
  await q("update public.kraftstoff_lexoffice_uhr set edge_url = $1 where id = 1", [URL_EDGE]);
  await schalter({ [CLE]: "an" });
  HIER = await fnMd5();
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("schon-da · 20261208032000", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });

  it("① posée : aucune fonction existante redéfinie ; rejouable ; definer + search_path ''", async () => {
    expect(pose, MIG_F).toBe("ok");
    const jetzt = await fnMd5();
    for (const [f, m] of Object.entries(HIER)) expect(jetzt[f], f).toBe(m);
    expect(Object.keys(jetzt).filter((f) => !HIER[f]).sort()).toEqual([
      "kraftstoff_lexoffice_abgleich_holen(integer)", "kraftstoff_lexoffice_abgleichbar(kraftstoff_lexoffice_belege)",
      "kraftstoff_lexoffice_abgleichen()", "kraftstoff_lexoffice_doch_senden(text,text)", "kraftstoff_lexoffice_erledigt(text,text)",
      "kraftstoff_lexoffice_schon_da_an()", "kraftstoff_lexoffice_schon_da_flags(bigint[])", "kraftstoff_lexoffice_schon_da_melden(bigint,jsonb,text)"]);
    expect(await ex(MIG)).toBe("ok");
    expect(await fnMd5()).toEqual(jetzt);
    const p = await q(`select p.proname, p.prosecdef d, p.proconfig c from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('kraftstoff_lexoffice_schon_da_melden','kraftstoff_lexoffice_doch_senden','kraftstoff_lexoffice_abgleichen','kraftstoff_lexoffice_erledigt')`);
    for (const r of p) expect([r.proname, r.d, r.c]).toEqual([r.proname, true, ["search_path=\"\""]]);
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
    // aucune donnée touchée à la pose : les seuls UPDATE du fichier sont dans des corps de fonction (entre $$)
    expect(MIG.split("$$").filter((_, i) => i % 2 === 0).join("\n")).not.toMatch(/\bupdate\s+public\./i);
  });

  it("② clé AUS : rien ne bouge (55000, [], {})", async () => {
    expect(pose, MIG_F).toBe("ok");
    await leer();
    const a = await zeile({ status: "wartet", lease_bis: new Date(Date.now() + 600_000).toISOString() });
    expect(await melden(a, TREFFER, "versand")).toBe("55000");
    expect(await als("service", "select public.kraftstoff_lexoffice_schon_da_flags(array[$1::bigint]) r", [a])).toEqual({});
    expect(await als("service", "select public.kraftstoff_lexoffice_abgleich_holen(200) r")).toEqual([]);
    const b = await belegVon(a);
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [b])).toBe("55000");
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_erledigt($1) r", [b])).toBe("55000");
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_abgleichen() r")).toBe("55000");
    await schalter({ [NEU]: "aus" });
    expect(await melden(a, TREFFER, "versand")).toBe("55000");
    expect((await lesen(a)).status).toBe("wartet");
    await ohneSchalter(NEU);
  });

  describe("③ clé AN", () => {
    beforeAll(async () => { await schalter({ [NEU]: "an" }); });
    afterAll(async () => { await ohneSchalter(NEU); });

    it("versand : seule une ligne RÉCLAMÉE (bail) sans voucher est marquée ; holen et ergebnis ne la reprennent jamais", async () => {
      await leer();
      const frei = await zeile({ status: "wartet_freigabe" });
      const w = await zeile({ status: "wartet" });
      const geholt = await als("service", "select public.kraftstoff_lexoffice_holen(10, 'echt') r");
      expect(geholt.map((x) => Number(x.id))).toEqual([w]);
      expect(await melden(frei, TREFFER, "versand")).toBe("wartet_freigabe");
      expect(await melden(w, TREFFER, "versand")).toBe("bereits_in_lexoffice");
      const z = await lesen(w);
      expect({ s: z.status, v: z.schon_da_vorher, id: z.schon_da_voucher_id, nr: z.schon_da_nummer, d: z.schon_da_datum.toISOString().slice(0, 10),
        b: Number(z.schon_da_betrag), n: z.schon_da_anzahl, lease: z.lease_bis, voucher: z.lexoffice_voucher_id, ab: z.abgleich_am })
        .toEqual({ s: "bereits_in_lexoffice", v: "wartet", id: VID, nr: "RE-2026-77", d: "2026-12-04", b: 48.3, n: 2, lease: null, voucher: null, ab: null });
      await q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() - interval '1 hour' where id = $1", [w]);
      expect(await als("service", "select public.kraftstoff_lexoffice_holen(10, 'echt') r")).toEqual([]);
      expect(await als("service", "select public.kraftstoff_lexoffice_ergebnis($1, 'gesendet', null, null, $2) r", [w, VID])).toBe("bereits_in_lexoffice");
      expect((await lesen(w)).lexoffice_voucher_id).toBe(null);
      expect(await melden(w, null, "nope")).toBe("22023");
    });

    it("assainissement : numéro, uuid, montant, nombre ; le nom n'a pas de colonne", async () => {
      await leer();
      const w = await zeile({ status: "wartet_freigabe" });
      expect(await melden(w, { voucher_id: "kein-uuid", nummer: "RE<b>1</b>\n", datum: "2026-02-30", betrag: "1e9", anzahl: 500, contactName: "Name X" }, "abgleich")).toBe("bereits_in_lexoffice");
      const z = await lesen(w);
      expect([z.schon_da_voucher_id, z.schon_da_nummer, z.schon_da_datum, z.schon_da_betrag, z.schon_da_anzahl]).toEqual([null, null, null, null, 1]);
      expect(JSON.stringify(z)).not.toContain("Name X");
    });

    it("abgleich à blanc : null → « nicht vorhanden » noté ; treffer → bereits (vorher gardé) ; lignes exclues intactes", async () => {
      await leer();
      const a = await zeile({ status: "wartet_freigabe" });
      const t = await zeile({ status: "trocken" });
      const post = await zeile({ status: "fehler", post_versucht: true });
      const vou = await zeile({ status: "aufgegeben", voucher: VID });
      const zur = await zeile({ status: "wartet_freigabe", zurueckgezogen_am: "2026-12-05T10:00:00Z" });
      const bail = await zeile({ status: "wartet", lease_bis: new Date(Date.now() + 600_000).toISOString() });
      const ges = await zeile({ status: "gesendet", voucher: VID });
      const liste = await als("service", "select public.kraftstoff_lexoffice_abgleich_holen(200) r");
      expect(liste.map((x) => Number(x.id)).sort((x, y) => x - y)).toEqual([a, t]);
      expect(liste[0]).toMatchObject({ betrag: 48.3, beleg_datum: "2026-12-04" });
      expect(await melden(a, null, "abgleich")).toBe("wartet_freigabe");
      expect(await eins("select status, abgleich_treffer, abgleich_am is not null am from public.kraftstoff_lexoffice_belege where id = $1", [a]))
        .toEqual({ status: "wartet_freigabe", abgleich_treffer: false, am: true });
      expect(await melden(t, TREFFER, "abgleich")).toBe("bereits_in_lexoffice");
      expect(await eins("select status, schon_da_vorher, abgleich_treffer from public.kraftstoff_lexoffice_belege where id = $1", [t]))
        .toEqual({ status: "bereits_in_lexoffice", schon_da_vorher: "trocken", abgleich_treffer: true });
      for (const [id, st] of [[post, "fehler"], [vou, "aufgegeben"], [zur, "wartet_freigabe"], [bail, "wartet"], [ges, "gesendet"]]) {
        expect(await melden(id, TREFFER, "abgleich"), st).toBe(st);
        expect((await lesen(id)).status).toBe(st);
      }
    });

    it("Doch senden : bereits → wartet + doch_senden ; holen la prend, flags le dit ; droits ; journal", async () => {
      await leer();
      const w = await zeile({ status: "wartet_freigabe" });
      await melden(w, TREFFER, "abgleich");
      const b = await belegVon(w);
      expect(await als("ma", "select public.kraftstoff_lexoffice_doch_senden($1) r", [b])).toBe("42501");
      expect(await als("anon", "select public.kraftstoff_lexoffice_doch_senden($1) r", [b])).toBe("42501");
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [b])).toMatchObject({ status: "wartet", doch_senden: true });
      const z = await lesen(w);
      expect([z.status, z.doch_senden, z.freigegeben_von, z.aenderungen.at(-1).feld]).toEqual(["wartet", true, KONTEN.kraftstoff.sub, "doch_senden"]);
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [b])).toBe("55000");
      const geholt = await als("service", "select public.kraftstoff_lexoffice_holen(10, 'echt') r");
      expect(geholt.map((x) => Number(x.id))).toEqual([w]);
      expect(await als("service", "select public.kraftstoff_lexoffice_schon_da_flags(array[$1::bigint]) r", [w])).toEqual({ [String(w)]: true });
      expect(await melden(w, TREFFER, "versand")).toBe("wartet");   // « doch senden » : plus jamais marquée
      expect(await als("service", "select public.kraftstoff_lexoffice_ergebnis($1, 'gesendet', null, null, $2, $3::jsonb) r",
        [w, VID, JSON.stringify({ ["f-" + b]: VID })])).toBe("gesendet");
    });

    it("Als erledigt markieren : une fois (idempotent) ; ensuite plus de « Doch senden » ; rien d'autre ne bouge", async () => {
      await leer();
      const w = await zeile({ status: "wartet_freigabe" });
      const b = await belegVon(w);
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_erledigt($1) r", [b])).toBe("55000");   // pas encore « bereits »
      await melden(w, TREFFER, "abgleich");
      expect(await als("chefin", "select public.kraftstoff_lexoffice_erledigt($1) r", [b])).toMatchObject({ status: "bereits_in_lexoffice", schon: false });
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_erledigt($1) r", [b])).toMatchObject({ schon: true });
      const z = await lesen(w);
      expect([z.status, z.erledigt_von, z.erledigt_am !== null]).toEqual(["bereits_in_lexoffice", KONTEN.chefin.sub, true]);
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [b])).toBe("55000");
      expect(await als("ma", "select public.kraftstoff_lexoffice_erledigt($1) r", [b])).toBe("42501");
    });

    it("Mit Lexoffice abgleichen : un appel pg_net {aktion: abgleichen}, au plus un toutes les 2 min ; rien à comparer → « nichts »", async () => {
      await leer();
      const a0 = Number((await eins("select count(*)::int n from net.sd_aufrufe")).n);
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_abgleichen() r")).toEqual({ status: "nichts", offen: 0 });
      await zeile({ status: "wartet_freigabe" }); await zeile({ status: "wartet_freigabe" });
      expect(await als("ma", "select public.kraftstoff_lexoffice_abgleichen() r")).toBe("42501");
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_abgleichen() r")).toEqual({ status: "aufgerufen", offen: 2 });
      expect((await als("chefin", "select public.kraftstoff_lexoffice_abgleichen() r")).status).toBe("laeuft");
      const rufe = await q("select url, body from net.sd_aufrufe order by n");
      expect(rufe.length - a0).toBe(1);
      expect(rufe.at(-1)).toEqual({ url: URL_EDGE, body: { aktion: "abgleichen" } });
      await q("update public.kraftstoff_lexoffice_uhr set letzter_abgleich = now() - interval '3 minutes' where id = 1");
      expect((await als("kraftstoff", "select public.kraftstoff_lexoffice_abgleichen() r")).status).toBe("aufgerufen");
      // le tic d'envoi n'est pas touché : aucune ligne due → « nichts »
      expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("nichts");
    });

    it("de bout en bout : la colle de index.ts (holen + flags, ergebnis | melden) contre un FAUX Lexware", async () => {
      await leer();
      const a = await zeile({ status: "wartet" });   // 48,30 € le 04.12 : déjà chez Lexware (téléversé à la main)
      const b = await zeile({ status: "wartet" });
      await q("update public.kraftstoff_lexoffice_belege set betrag_gesendet = 12.00, betrag_aktuell = 12.00 where id = $1", [b]);
      await q("update public.kraftstoff_lexoffice_belege set bezeichnung = 'Testperson Eins' where id = any($1::bigint[])", [[a, b]]);   // sans miroir : le nom posé
      const liste = [{ id: VID, voucherType: "purchaseinvoice", voucherStatus: "open", voucherNumber: "RE-2026-77",
        voucherDate: "2026-12-05T00:00:00.000+01:00", totalAmount: 48.3, contactName: "Tankstelle Test" }];
      const rufe = [];
      let k = 0;
      const fetch = async (url, init = {}) => {
        const u = new URL(url); rufe.push(init.method + " " + u.pathname + (u.searchParams.get("voucherDateFrom") ? "?fenster" : u.searchParams.get("voucherNumber") ? "?nummer" : ""));
        if (u.pathname === "/v1/voucherlist") return new Response(JSON.stringify({ content: liste, totalPages: 1, last: true }), { status: 200 });
        k += 1;
        return new Response(JSON.stringify({ id: "0b7c1e2a-1111-4222-8333-0000000000" + String(k).padStart(2, "0") }), { status: u.pathname.endsWith("/files") ? 202 : 201 });
      };
      const pdf = { name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from("%PDF-x").toString("base64") };
      const passage = () => lauf({ env: { LEXOFFICE_API_KEY: "attrappe-schluessel" }, fetch, laden: async () => pdf, takt: neuerTakt({ jetzt: () => 0, warte: async () => {} }),
        schonDaPruefen: true,
        holen: async (m) => {   // index.ts : holen, puis le drapeau « doch senden »
          const z = await als("service", "select public.kraftstoff_lexoffice_holen($1, 'echt') r", [m]);
          const d = await als("service", "select public.kraftstoff_lexoffice_schon_da_flags($1::bigint[]) r", [z.map((x) => x.id)]);
          return z.map((x) => ({ ...x, doch_senden: d[String(x.id)] === true }));
        },
        ergebnis: async (id, e) => {
          if (e.ergebnis === "bereits_in_lexoffice") { await melden(id, e.schon_da, "versand"); return; }
          await als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb) r",
            [id, e.ergebnis, e.klasse ?? null, e.fehler ?? null, e.voucher_id ?? null, JSON.stringify(e.hochgeladen || {}), e.adoption ? JSON.stringify(e.adoption) : null]);
        } });
      const r1 = await passage();
      expect(r1).toMatchObject({ geholt: 2, gesendet: 1, bereits_in_lexoffice: 1, schon_da_abrufe: 1 });
      expect(rufe).toEqual(["GET /v1/voucherlist?fenster", "POST /v1/vouchers", "POST /v1/vouchers/0b7c1e2a-1111-4222-8333-000000000001/files"]);
      expect(await eins("select status, schon_da_nummer, lexoffice_voucher_id from public.kraftstoff_lexoffice_belege where id = $1", [a]))
        .toEqual({ status: "bereits_in_lexoffice", schon_da_nummer: "RE-2026-77", lexoffice_voucher_id: null });
      expect((await lesen(b)).status).toBe("gesendet");
      // la Büro décide « Doch senden » : le passage suivant crée le voucher, sans chercher
      rufe.length = 0;
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [await belegVon(a)])).toMatchObject({ status: "wartet" });
      const r2 = await passage();
      expect(r2).toMatchObject({ geholt: 1, gesendet: 1 });
      // post_versucht (D1, 005140) : la recherche PAR NUMÉRO d'hier, puis le POST — jamais la recherche « schon da »
      expect(rufe.slice(0, 2)).toEqual(["GET /v1/voucherlist?nummer", "POST /v1/vouchers"]);
      expect(rufe.filter((x) => x.endsWith("?fenster"))).toEqual([]);
      expect((await lesen(a)).status).toBe("gesendet");
    });

    it("lecture client : Kraftstoff-Manager lit les colonnes neuves ; MA ne lit rien ; aucune écriture client", async () => {
      await leer();
      const w = await zeile({ status: "wartet_freigabe" });
      await melden(w, TREFFER, "abgleich");
      expect(await als("kraftstoff", "select count(*)::int r from public.kraftstoff_lexoffice_belege where schon_da_nummer = 'RE-2026-77'")).toBe(1);
      expect(await als("ma", "select count(*)::int r from public.kraftstoff_lexoffice_belege")).toBe(0);
      expect(await als("kraftstoff", "update public.kraftstoff_lexoffice_belege set doch_senden = true returning 1 r")).toBe("42501");
    });
  });

  it("④ inverse : 55000 sous la clé ; puis bereits → wartet_freigabe, colonnes et contrainte d'hier ; rejouable", async () => {
    expect(pose, MIG_F).toBe("ok");
    await leer();
    const w = await zeile({ status: "wartet" });
    await schalter({ [NEU]: "an" });
    await als("service", "select public.kraftstoff_lexoffice_holen(10, 'echt') r");
    expect(await melden(w, TREFFER, "versand")).toBe("bereits_in_lexoffice");
    expect(await ex(INV)).toBe("55000");
    await ohneSchalter(NEU);
    expect(await ex(INV)).toBe("ok");
    const z = await lesen(w);
    expect(z.status).toBe("wartet_freigabe");
    expect(z.aenderungen.at(-1)).toMatchObject({ feld: "schon_da_inverse", nachher: "wartet_freigabe", grund: "RE-2026-77" });
    expect("schon_da_nummer" in z).toBe(false);
    expect(await fnMd5()).toEqual(HIER);
    expect(await ex("update public.kraftstoff_lexoffice_belege set status = 'bereits_in_lexoffice' where id = " + w)).toBe("23514");
    expect(await ex(INV)).toBe("ok");
    expect(await ex(MIG)).toBe("ok");
    await leer();
  });

  it("⑤ ETAT-CIBLE.json : la clé serveur déclarée", () => {
    const etat = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    expect(etat.eintraege.find((e) => e.cle === NEU)).toMatchObject({ quelle: "read_from", valeur_ein: "an", migration: MIG_F,
      fiche: "docs/schalter/kraftstoff-lexoffice-schon-da-1208.md" });
  });
});
