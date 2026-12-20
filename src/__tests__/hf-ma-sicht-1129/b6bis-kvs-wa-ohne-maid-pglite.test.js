// ============================================================
//  HOTFIX 30.11.2026 · B6bis-2 ① — LE MIROIR kvs_wa ET SA PARITÉ IGNORENT LES CLÉS « <tag>#<maId> ».
//  Depuis B6bis (β, 71ac4810df), « Plan senden » écrit EN PLUS « <tag>#<maId> » → { am, s: [sid] } dans
//  state:wa. Le miroir kvs_wa (state:wa → wochenplan_versand, 20261027010700) découpe chaque clé au premier
//  « _ » : une clé « # » y était une ERREUR (kv_spiegel_fehler, domaene 'wa') à chaque envoi, et la parité la
//  comptait en « fehlt » et en « fehler_24h ». 20261129960200 (kvs_wa) et 20261129960300 (kvs_wa_paritaet)
//  reprennent la définition à l'identique et n'ajoutent que le filtre ^[^_#]+#.
//  Monde de la matrice RLS (m2-s-droits/_welt.js), DONNÉES INVENTÉES (« Probe Eins », pk-1, « ma_7 »).
//  ROUGE avant 960200/960300 (monde `bis` 960100 = la pointe 71ac4810df) ; VERT après ; inverses prouvés par
//  pg_get_functiondef, md5(prosrc), proacl, proconfig.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const MIG = ["20261129960200_hf_b6bis_kvs_wa_ohne_maid.sql", "20261129960300_hf_b6bis_kvs_wa_paritaet_ohne_maid.sql"];
const INV = MIG.map((f) => f.replace(".sql", "_inverse.sql"));
const VOR = "20261129960100_hf_b6bis_wkarte_maid_schluessel.sql";   // la pointe 71ac4810df
const FN = ["public.kvs_wa(text,text,bigint,text)", "public.kvs_wa_paritaet()"];
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");

const TAG = "09.11-15.11.26";
const AM = "2026-11-03T16:00:00.000Z";
const NAMEN = { [`${TAG}_probe ein`]: AM, [`${TAG}_probe zwei`]: "2026-11-03T16:00:01.000Z" };
const RAUTEN = {
  [`${TAG}#pk-1`]: { am: AM, s: ["s46-0-1", "s46-0-3"] },
  [`${TAG}#ma_7`]: { am: AM, s: ["s46-1-5"] },             // une maId qui porterait « _ » : pas une ligne fausse non plus
};
const WA = { ...NAMEN, ...RAUTEN };

const stand = async (db) => Object.fromEntries(await Promise.all(FN.map(async (f) => [f,
  (await db.query("select pg_get_functiondef(p.oid) d, md5(p.prosrc) m, p.prosecdef s, p.proconfig::text c, p.provolatile v, coalesce(p.proacl::text, '') a from pg_proc p where p.oid = $1::regprocedure", [f])).rows[0]])));
const leeren = (db) => db.exec("delete from public.wochenplan_versand; delete from public.kv_spiegel_fehler where domaene = 'wa'");
const spiegeln = async (db, wa, v = 1000) => (await db.query("select public.kvs_wa(null, $1, $2, 'state:wa') r", [JSON.stringify(wa), v])).rows[0].r;
const zeilen = async (db) => (await db.query("select woche_tag, name_schluessel, gesendet_am, daten, kv_version from public.wochenplan_versand order by 1, 2")).rows;
const fehler = async (db) => Number((await db.query("select count(*) n from public.kv_spiegel_fehler where domaene = 'wa'")).rows[0].n);
const setzen = (db, key, value) => db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]);
const paritaet = async (db) => (await db.query("select public.kvs_wa_paritaet() p")).rows[0].p;

let vor, nach;   // le monde d'avant (la pointe) et celui d'après (toutes les migrations)
beforeAll(async () => {
  vor = await weltAufbauen({ bis: VOR });
  nach = await weltAufbauen();
}, 900000);
afterAll(async () => { await vor?.close(); await nach?.close(); });

describe("① AVANT 960200/960300 (la pointe 71ac4810df) : le rouge", () => {
  it("une clé « # » est une erreur de miroir, la parité la compte en « fehlt » et en « fehler_24h »", async () => {
    await leeren(vor);
    const r = await spiegeln(vor, WA);
    expect(r.fehler, "les deux clés « # » : deux erreurs").toBeGreaterThan(0);
    expect(await fehler(vor)).toBeGreaterThan(0);
    await setzen(vor, "state:wa", WA);
    const p = await paritaet(vor);
    expect(p.fehlt, "les clés « # » manquent à la table").toBeGreaterThan(0);
    expect(p.fehler_24h).toBeGreaterThan(0);
    await leeren(vor);
  });
});

describe("① APRÈS 960200/960300 : aucune erreur, la parité juste, les clés par nom comme avant", () => {
  it("kvs_wa : les clés « # » ne font ni ligne ni erreur ; les clés par nom font EXACTEMENT les lignes d'avant", async () => {
    await leeren(nach); await leeren(vor);
    const r = await spiegeln(nach, WA);
    expect(r).toEqual({ geschrieben: 2, entfernt: 0, fehler: 0 });
    expect(await fehler(nach)).toBe(0);
    const z = await zeilen(nach);
    expect(z.map((x) => `${x.woche_tag}_${x.name_schluessel}`)).toEqual(Object.keys(NAMEN).sort());
    expect(z.some((x) => /#/.test(x.woche_tag + x.name_schluessel))).toBe(false);
    // témoin : les clés par nom seules, dans le monde d'avant → les mêmes lignes (même gesendet_am, daten, version)
    expect(await spiegeln(vor, NAMEN)).toEqual({ geschrieben: 2, entfernt: 0, fehler: 0 });
    expect(z).toEqual(await zeilen(vor));
    await leeren(vor);
  });

  it("kvs_wa : un retrait de clé « # » ne retire rien ; un retrait de clé par nom retire sa ligne, comme avant", async () => {
    await leeren(nach);
    await spiegeln(nach, WA, 1000);
    const ohneRaute = { ...WA }; delete ohneRaute[`${TAG}#pk-1`];
    const r1 = (await nach.query("select public.kvs_wa($1, $2, 1001, 'state:wa') r", [JSON.stringify(WA), JSON.stringify(ohneRaute)])).rows[0].r;
    expect(r1).toEqual({ geschrieben: 0, entfernt: 0, fehler: 0 });
    expect((await zeilen(nach)).length).toBe(2);
    const ohneName = { ...ohneRaute }; delete ohneName[`${TAG}_probe zwei`];
    const r2 = (await nach.query("select public.kvs_wa($1, $2, 1002, 'state:wa') r", [JSON.stringify(ohneRaute), JSON.stringify(ohneName)])).rows[0].r;
    expect(r2).toEqual({ geschrieben: 0, entfernt: 1, fehler: 0 });
    expect((await zeilen(nach)).map((x) => x.name_schluessel)).toEqual(["probe ein"]);
    expect(await fehler(nach)).toBe(0);
    await leeren(nach);
  });

  it("par le déclencheur (kv_spiegel.wa = « an », comme en prod) : l'envoi avec ses clés « # » ne laisse aucune erreur", async () => {
    await leeren(nach);
    await nach.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"wa": "an"}'::jsonb)
                      on conflict (key) do update set value = public.app_config.value || excluded.value`);
    try {
      await setzen(nach, "state:wa", {});
      await setzen(nach, "state:wa", WA);
      expect(await fehler(nach)).toBe(0);
      expect((await zeilen(nach)).map((x) => `${x.woche_tag}_${x.name_schluessel}`)).toEqual(Object.keys(NAMEN).sort());
      expect(await paritaet(nach)).toMatchObject({ unlesbar: 0, kv: 2, tabelle: 2, fehlt: 0, ueberzaehlig: 0, abweichend: 0, fehler_24h: 0 });
    } finally {
      await nach.query("update public.app_config set value = value - 'wa' where key = 'kv_spiegel'");
    }
  });

  it("kvs_wa_paritaet : ni « fehlt » ni « fehler_24h » pour une clé « # » — même l'erreur qu'elle laissait AVANT 960200 ; une autre erreur compte toujours", async () => {
    await leeren(nach);
    await setzen(nach, "state:wa", WA);
    await spiegeln(nach, WA);
    // l'erreur d'avant 960200 (même empreinte que kvs_wa : left(md5(id), 12)), puis une erreur sans rapport
    await nach.query(`insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
                      values ('wa', 'state:wa', 1, left(md5($1), 12), '22023', 'kvs_wa : clé sans « _ », ni semaine ni nom')`, [`${TAG}#pk-1`]);
    expect(await paritaet(nach)).toMatchObject({ kv: 2, tabelle: 2, fehlt: 0, ueberzaehlig: 0, abweichend: 0, fehler_24h: 0 });
    await nach.query(`insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
                      values ('wa', 'state:wa', 2, left(md5('kaputt'), 12), '22023', 'autre')`);
    expect((await paritaet(nach)).fehler_24h, "une erreur qui n'est pas celle d'une clé « # » compte").toBe(1);
    // une clé par nom qui manque à la table compte toujours en « fehlt »
    await setzen(nach, "state:wa", { ...WA, [`${TAG}_probe drei`]: AM });
    expect((await paritaet(nach)).fehlt).toBe(1);
    await leeren(nach);
    await setzen(nach, "state:wa", {});
  });
});

describe("① les deux fichiers et leurs inverses", () => {
  it("après 960100 → 960200 + 960300 (rejoués deux fois) → leurs inverses : chaque définition (et ses droits) redevient celle d'avant, octet pour octet ; les fichiers n'AJOUTENT que des lignes", async () => {
    const w = await weltAufbauen({ bis: VOR });
    try {
      const a = await stand(w);
      expect(Object.keys(a).every((f) => a[f])).toBe(true);
      for (const f of [...MIG, ...MIG]) await w.exec(lies("migrations", f));
      const b = await stand(w);
      for (const f of FN) {
        expect(b[f].d, f).not.toBe(a[f].d);
        expect({ ...b[f], d: null, m: null }, `${f} : SECURITY DEFINER, search_path, volatilité, droits inchangés`).toEqual({ ...a[f], d: null, m: null });
        const plus = b[f].d.split("\n"), minus = a[f].d.split("\n");
        expect(plus.filter((l) => !minus.includes(l)).every((l) => /960[23]00 B6bis|^\s*(select left\(md5|from q, s, public\.kv4_teile|where public\.kv4_lesbar\(q\.value, s\.spec\) and e\.eintrag_id|where f\.domaene = 'wa' and f\.am > now\(\) - interval '24 hours'$)/.test(l)), `${f} : chaque ligne ajoutée est celle du filtre`).toBe(true);
        expect(minus.filter((l) => !plus.includes(l)), `${f} : seule la fin de la ligne « fehler_24h » change`).toEqual(f === FN[1] ? ["                    where f.domaene = 'wa' and f.am > now() - interval '24 hours'))"] : []);
      }
      for (const f of INV) await w.exec(lies("rollback", f));
      expect(await stand(w), "inverses : l'état d'avant, octet pour octet").toEqual(a);
      for (const f of INV) expect(lies("rollback", f)).toMatch(/JAMAIS JOUÉ D'OFFICE/);
    } finally { await w.close(); }
  }, 900000);

  it("les fichiers : rien d'autre qu'un create or replace et son revoke d'origine (aucun grant, aucune donnée, aucun DROP/TRUNCATE exécuté)", () => {
    for (const [f, fn] of [[MIG[0], "kvs_wa(text, text, bigint, text)"], [MIG[1], "kvs_wa_paritaet()"]]) {
      const t = lies("migrations", f).replace(/^--.*$/gm, "");
      expect(t.match(/create or replace function/gi)).toHaveLength(1);
      expect(t).not.toMatch(/\bgrant\b|\bdrop\b|\btruncate\b|\balter\b|\binsert into public\.(?!wochenplan_versand|kv_spiegel_fehler)/i);
      expect(t.trim().split("\n").at(-1)).toBe(`revoke all on function public.${fn} from public, anon, authenticated;`);
      expect(lies("migrations", "20261027010700_kvs_wa.sql")).toContain(`revoke all on function public.${fn} from public, anon, authenticated;`);
    }
  });
});
