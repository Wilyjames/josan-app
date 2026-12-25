// ============================================================
//  HOTFIX 30.11.2026 · B6bis — LA LECTURE DISPO DE state:wa PAR LES TABLES GARDE LES CLÉS « <tag>#<maId> ».
//  En prod read_from["kvs:wa"] = "tables" (src/data/kvLeseQuellen.js l.62) : kv_tabellen_lesen recompose
//  state:wa depuis wochenplan_versand. 960200 (kvs_wa ignore « # ») a fait disparaître l'erreur de miroir qui
//  renvoyait la lecture vers le KV : la vue Dispo PERDAIT les clés « # », et une écriture Dispo pleine construite
//  sur elle (CAS sur la version lue) les effaçait du KV. 20261130180000 : la porte FUSIONNE — clés par nom des
//  tables, clés « # » du KV.
//  Monde de la matrice RLS (m2-s-droits/_welt.js), toutes les migrations de la branche (960200 et 960300
//  comprises) SAUF 20261130180000, joué ensuite dans le même monde (avant → après). Sans le fichier de migration,
//  le « après » reste l'« avant » : (a), (c) et (f) sont ROUGES (rouge prouvé sur e18a7341f1).
//  DONNÉES INVENTÉES (« probe … », pk-1, MA_X7).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130180000_hf_b6bis_kv_tabellen_lesen_maid.sql";
const INV = path.join(process.cwd(), "supabase", "rollback", MIG.replace(".sql", "_inverse.sql"));
const MIG_DA = fs.existsSync(path.join(process.cwd(), "supabase", "migrations", MIG));
const FN = "public.kv_tabellen_lesen(text[])";
const RAUTE = /^[^_#]+#/;   // le filtre de 960200

// plusieurs semaines inventées : clés par nom seules, clés par nom + « # », « # » seules, vide, ohne:
const W = ["26.10-01.11.26", "02.11-08.11.26", "09.11-15.11.26", "16.11-22.11.26", "23.11-29.11.26"];
const am = (t, i) => `2026-11-0${(i % 9) + 1}T1${t}:0${i % 6}:00.000Z`;
const namen = (n) => Object.fromEntries(W.flatMap((tag, t) => Array.from({ length: n }, (_, i) => [`${tag}_probe ${["ein", "zwei", "drei", "vier"][i % 4]}${i >= 4 ? ` ${i}` : ""}`, am(t, i)])));
const rauten = (tags) => Object.fromEntries(tags.flatMap((tag, t) => [
  [`${tag}#pk-${t + 1}`, { am: am(t, 7), s: [`s46-${t}-1`, `s46-${t}-3`] }],
  [`${tag}#MA_X7`, { am: am(t, 8), s: [`s46-${t}-5`] }],   // une maId à « _ » et majuscule
]));
const SZENEN = {
  "nur Namen (5 Wochen × 3)": namen(3),
  "Namen + # (5 Wochen)": { ...namen(2), ...rauten(W) },
  "Namen + # (2 Wochen) + ohne:": { ...namen(4), ...rauten(W.slice(1, 3)), [`ohne:${W[2]}_probe ein`]: "b0:t1:p0" },
  "nur # ": rauten(W.slice(0, 2)),
  "leer": {},
};
const namensTeil = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !RAUTE.test(k)));
const rautenTeil = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => RAUTE.test(k)));

let db;
const als = async (konto, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const lies = (konto, key = "state:wa") => als(konto, async () => (await db.query("select key, value, version, da, quelle, abweichung from public.kv_tabellen_lesen(array[$1])", [key])).rows[0]);
const liesVersioniert = (konto, v) => als(konto, async () => (await db.query("select value, version, quelle from public.kv_tabellen_lesen_versioniert(array['state:wa'], array[$1]::bigint[])", [v])).rows[0]);
const eigen = (konto) => als(konto, async () => (await db.query("select public.app_state_eigen_lesen('state:wa') r")).rows[0].r);
// l'écriture du KV comme le mirroir la voit : version + 1 (déclencheurs kv_spiegel / kv_lese_form)
const schreiben = async (wa) => (await db.query("update public.app_state set value = $1, version = coalesce(version, 0) + 1 where key = 'state:wa' returning version", [JSON.stringify(wa)])).rows[0].version;
const kv = async () => (await db.query("select value, version from public.app_state where key = 'state:wa'")).rows[0];
const modus = (m) => db.query("update public.app_config set value = case when $1::text is null then value - 'kvs:wa' else value || jsonb_build_object('kvs:wa', $1::text) end where key = 'read_from'", [m]);
const stand = async () => (await db.query("select pg_get_functiondef(p.oid) d, md5(p.prosrc) m, p.prosecdef s, p.proconfig::text c, p.provolatile v, coalesce(p.proacl::text, '') a from pg_proc p where p.oid = $1::regprocedure", [FN])).rows[0];
const md5Name = async () => (await db.query("select md5(prosrc) m from pg_proc where proname = 'kv_tabellen_lesen'")).rows.map((r) => r.m);

const DISPO = KONTEN.einsatzleiter, MA = KONTEN.ma;
const vor = { stand: null, md5: null, szenen: {}, kv: {}, ma: {}, eigen: {} };

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await db.exec("alter function public.kv_tabellen_lesen(text[]) reset work_mem");   // Z1 (25.12.2026) : posé plus tard par 20261224005400, hors de ce que ce banc juge
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"wa": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.exec("delete from public.kv_spiegel_fehler where domaene in ('wa', 'lese_wa'); delete from public.wochenplan_versand");
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:wa', '{}', 1, now()) on conflict (key) do update set value = excluded.value");
  // AVANT 20261130180000 : la vue Dispo (tables), la vue kv, la part du MA, pour chaque scène
  vor.stand = await stand(); vor.md5 = await md5Name();
  for (const [n, wa] of Object.entries(SZENEN)) {
    await modus("tables"); await schreiben(wa);
    vor.szenen[n] = await lies(DISPO); vor.ma[n] = await lies(MA); vor.eigen[n] = await eigen(MA);
    await modus(null); vor.kv[n] = await lies(DISPO);
  }
  await modus("tables");
  if (MIG_DA) await spielen(db, MIG);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("AVANT 20261130180000 (960200 posée, kvs:wa = tables) : le défaut", () => {
  it("la lecture Dispo de state:wa vient des tables et PERD les clés « # » (aucune erreur de miroir ne la renvoie plus au KV)", () => {
    const z = vor.szenen["Namen + # (5 Wochen)"];
    expect(z.quelle).toBe("tabellen");
    expect(Object.keys(rautenTeil(JSON.parse(z.value)))).toEqual([]);
    expect(Object.keys(JSON.parse(z.value)).sort()).toEqual(Object.keys(namensTeil(SZENEN["Namen + # (5 Wochen)"])).sort());
  });
});

describe("APRÈS 20261130180000", () => {
  it("(a) kvs:wa = tables, 960200 posée : la lecture Dispo CONTIENT les clés « # », valeur du KV telle quelle (kv_tabellen_lesen et la versionnée)", async () => {
    for (const [n, wa] of Object.entries(SZENEN)) {
      await schreiben(wa);
      const z = await lies(DISPO);
      expect(z.quelle, n).toBe("tabellen");
      expect(z.abweichung, n).toBeNull();
      expect(z.version, n).toBe((await kv()).version);
      expect(rautenTeil(JSON.parse(z.value)), n).toEqual(rautenTeil(wa));
      expect(JSON.parse(z.value), n).toEqual(wa);
      const zv = await liesVersioniert(DISPO, Number(z.version) - 1);
      expect(zv.quelle, n).toBe("tabellen");
      expect(JSON.parse(zv.value), n).toEqual(wa);
    }
    const fehler = Number((await db.query("select count(*) n from public.kv_spiegel_fehler where domaene in ('wa', 'lese_wa')")).rows[0].n);
    expect(fehler, "aucune erreur de miroir : la fusion vient de la porte, pas d'un repli").toBe(0);
  });

  it("(a′) une clé « # » vient TOUJOURS du KV : une ligne « # » laissée dans wochenplan_versand (ancien miroir, maId à « _ ») est remplacée ou retirée", async () => {
    const tag = W[3];
    await schreiben({ ...namen(1), [`${tag}#MA_X7`]: { am: am(3, 8), s: ["s46-3-5"] } });
    await db.query("insert into public.wochenplan_versand (woche_tag, name_schluessel, gesendet_am, daten, kv_version) values ($1, 'X7', now(), '\"2020-01-01T00:00:00.000Z\"'::jsonb, 0), ($2, 'X9', now(), '\"2020-01-01T00:00:00.000Z\"'::jsonb, 0)", [`${tag}#MA`, `${tag}#MA`]);
    try {
      const v = JSON.parse((await lies(DISPO)).value);
      expect(v[`${tag}#MA_X7`]).toEqual({ am: am(3, 8), s: ["s46-3-5"] });
      expect(v[`${tag}#MA_X9`], "absente du KV : absente de la vue").toBeUndefined();
    } finally { await db.query("delete from public.wochenplan_versand where woche_tag = $1", [`${tag}#MA`]); }
  });

  it("(b) les clés par nom sont IDENTIQUES avant et après, sur plusieurs semaines inventées ; sans clé « # », le texte est le même OCTET POUR OCTET", async () => {
    for (const [n, wa] of Object.entries(SZENEN)) {
      await schreiben(wa);
      const z = await lies(DISPO);
      expect(namensTeil(JSON.parse(z.value)), n).toEqual(JSON.parse(vor.szenen[n].value));
      expect(namensTeil(JSON.parse(z.value)), n).toEqual(namensTeil(wa));
      if (!Object.keys(rautenTeil(wa)).length) expect(z.value, n).toBe(vor.szenen[n].value);
      expect({ ...z, value: null, version: null }, n).toEqual({ ...vor.szenen[n], value: null, version: null });
    }
  });

  it("(c) une écriture Dispo construite sur la vue lue (ajout d'un envoi par nom, CAS sur la version lue, sous RLS) ne fait pas disparaître les clés « # »", async () => {
    const wa = SZENEN["Namen + # (5 Wochen)"];
    await schreiben(wa);
    const z = await lies(DISPO);
    const neu = { ...JSON.parse(z.value), [`${W[4]}_probe neu`]: "2026-11-27T09:00:00.000Z" };   // App.jsx l.13024 : {...waState,[curKey]:now}
    const r = await als(DISPO, async () => (await db.query("update public.app_state set value = $1, version = $2 + 1, updated_at = now() where key = 'state:wa' and version = $2 returning version", [JSON.stringify(neu), z.version])).rows);
    expect(r.length, "le CAS passe (le Dispo a le droit d'écrire state:wa)").toBe(1);
    const k = await kv();
    expect(rautenTeil(JSON.parse(k.value)), "KV : les clés « # » sont là").toEqual(rautenTeil(wa));
    expect(JSON.parse(k.value)[`${W[4]}_probe neu`]).toBe("2026-11-27T09:00:00.000Z");
    const z2 = await lies(DISPO);
    expect(JSON.parse(z2.value), "relecture Dispo : l'envoi par nom ET les clés « # »").toEqual(neu);
    const t = (await db.query("select daten from public.wochenplan_versand where woche_tag = $1 and name_schluessel = 'probe neu'", [W[4]])).rows;
    expect(t.length, "le miroir a posé la ligne par nom").toBe(1);
    expect(Number((await db.query("select count(*) n from public.wochenplan_versand where woche_tag ~ '#' or name_schluessel ~ '#'")).rows[0].n)).toBe(0);
  });

  it("(c′) LIMITE (non corrigée ici, proposition au rapport) : une vue PÉRIMÉE sans clé « # » (onglet ouvert avant la pose) écrite par CAS sur la même version les efface encore du KV", async () => {
    const wa = SZENEN["Namen + # (5 Wochen)"];
    const v = await schreiben(wa);
    const alt = { ...namensTeil(wa), [`${W[4]}_probe neu`]: "2026-11-27T09:00:00.000Z" };
    const r = await als(DISPO, async () => (await db.query("update public.app_state set value = $1, version = $2 + 1, updated_at = now() where key = 'state:wa' and version = $2 returning version", [JSON.stringify(alt), v])).rows);
    expect(r.length).toBe(1);
    expect(rautenTeil(JSON.parse((await kv()).value)), "aucune garde côté écriture : les clés « # » absentes de la valeur écrite sont perdues").toEqual({});
  });

  it("(d) kvs:wa = kv : rien ne change (la ligne du KV telle quelle, quelle 'kv')", async () => {
    await modus(null);
    try {
      for (const [n, wa] of Object.entries(SZENEN)) {
        await schreiben(wa);
        const z = await lies(DISPO);
        expect(z.quelle, n).toBe("kv");
        expect(z.value, n).toBe((await kv()).value);
        expect({ ...z, version: null }, n).toEqual({ ...vor.kv[n], version: null });
      }
    } finally { await modus("tables"); }
  });

  it("(e) la part Mitarbeiter ne change pas (kv_tabellen_lesen quelle 'eigen' / 'verweigert', app_state_eigen_lesen)", async () => {
    for (const [n, wa] of Object.entries(SZENEN)) {
      await schreiben(wa);
      const z = await lies(MA);
      expect(["eigen", "verweigert"], n).toContain(z?.quelle);
      expect({ ...z, version: null }, n).toEqual({ ...vor.ma[n], version: null });
      const e = await eigen(MA);
      expect({ ...e, version: null }, n).toEqual({ ...vor.eigen[n], version: null });
    }
  });

  it("(f) la migration ne touche que le corps (signature, SECURITY DEFINER, search_path, volatilité, droits) ; l'inverse rend pg_get_functiondef et md5(prosrc) identiques à l'avant", async () => {
    const n = await stand();
    expect(n.m, "le corps a changé").not.toBe(vor.stand.m);
    expect({ s: n.s, c: n.c, v: n.v, a: n.a }).toEqual({ s: vor.stand.s, c: vor.stand.c, v: vor.stand.v, a: vor.stand.a });
    expect(n.s).toBe(true);
    expect(vor.md5, "la requête de la coordination : une seule fonction, le corps de 20261030130400").toEqual(["8bd866f1fb73b24db308bf3158cb6d0b"]);
    const text = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(text).toContain(n.m);   // l'en-tête cite le md5 d'après
    expect(text).not.toMatch(/^\s*(delete|drop|truncate|grant\s+(?!execute on function public\.kv_tabellen_lesen\(text\[\]\) to authenticated;))/im);
    const inv = fs.readFileSync(INV, "utf8");
    expect(inv).toMatch(/JAMAIS JOUÉ D'OFFICE/);
    await db.exec(inv);
    expect(await stand()).toEqual(vor.stand);
    expect(await md5Name()).toEqual(vor.md5);
    // et l'avant revient : la vue Dispo reperd les clés « # »
    await schreiben(SZENEN["Namen + # (5 Wochen)"]);
    expect(rautenTeil(JSON.parse((await lies(DISPO)).value))).toEqual({});
    await spielen(db, MIG);
    expect((await stand()).m).toBe(n.m);
  });
});
