// ============================================================
//  HF1 · LIGNE 11 DU TABLEAU (13.12.2026) — « UN CHANGEMENT SE PROPAGE PARTOUT AU MÊME INSTANT », AUSSI ENTRE POSTES.
//  Écart Q1 (q1-kapitel-1 › #11) : entre postes jusqu'à ~3 min (60 s / 120 s / 5 min), pas d'abonnement temps réel.
//  Migration 20261213730500_zwilling_echtzeit.sql, sur l'arbre ENTIER des migrations (PGlite) :
//   ① additive (aucun DELETE, aucune table touchée, realtime_thema_lesbar non réécrite) ; inverse sans effacement de données ;
//   ② sans schéma realtime (PGlite nu) : les écritures du Zwilling passent, le signal se tait ;
//   ③ avec un schéma realtime (simulé) : chaque écriture d'une table du Zwilling émet UN signal vide sur « zwilling »,
//      une fois par instruction ; la policy de lecture couvre ce topic seul, pour un compte connecté ;
//   ④ un signal qui échoue n'empêche jamais l'écriture.
//  Client (src/modules/zwillingZustand/echtzeit.js) : clé zwilling:ein_zustand_1213 éteinte → aucun abonnement ;
//  allumée → abonnement au topic « zwilling », chaque signal relit (beiNachricht). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { zwillingEchtzeit, ZWILLING_THEMA } from "../echtzeit.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213730500_zwilling_echtzeit.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:ein_zustand_1213";
const TABELLEN = ["zwilling_fakten", "zwilling_katalog", "zwilling_regler_soll", "zwilling_soll", "zwilling_frist", "zwilling_profil_traeger", "zwilling_vertretung"];
let W;

const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const melden = (k, id) => als(k, "select public.zwilling_fakten_melden($1, $2::text[], $3::jsonb) r",
  ["kompass", ["kraftstoff_offen"], J([{ id, herkunft: "kraftstoff_offen", regel: "kraftstoff_offen", titel: "Tankbelege offen (erfunden)", schwere: "info", daten: { anzahl: 1 } }])]);

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [CLE]: "an" })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("additive : ni DELETE, ni table touchée, ni réécriture de la règle des topics d'EXT-04", () => {
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\balter\s+table\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|column)\b/i);
    expect(code).not.toMatch(/realtime_thema_lesbar/);
    expect(code).toMatch(/realtime\.send\(\$1, \$2, \$3, true\)/);
    expect(code).toMatch(/'\{\}'::jsonb/);                              // un signal vide
    expect(INV).not.toMatch(/\b(delete|truncate)\b/i);
  });
  it("chaque table du Zwilling porte le déclencheur, une fois par instruction", async () => {
    const r = await q(`select c.relname t, t.tgtype from pg_trigger t join pg_class c on c.oid = t.tgrelid where t.tgname = 'trg_99_zwilling_echtzeit'`);
    const vorhanden = (await q("select table_name t from information_schema.tables where table_schema = 'public' and table_name = any($1)", [TABELLEN])).map((x) => x.t);
    expect(r.map((x) => x.t).sort()).toEqual(vorhanden.sort());
    expect(vorhanden).toContain("zwilling_fakten");
    for (const x of r) expect(x.tgtype & 1).toBe(0);                     // bit 0 = FOR EACH ROW : absent → par instruction
  });
});

describe("② ③ ④ le signal", () => {
  it("sans schéma realtime : l'écriture passe, rien n'est émis", async () => {
    expect(await melden("chefin", "hf1:ohne-realtime")).toMatchObject({ neu: 1 });
  });
  it("avec un schéma realtime : un signal vide sur « zwilling » par écriture ; policy de lecture sur ce topic seul", async () => {
    await W.exec(`create schema if not exists realtime;
      create table if not exists realtime.messages (id bigserial primary key, topic text, extension text, payload jsonb);
      alter table realtime.messages enable row level security;
      create table if not exists public.hf1_gesendet (payload jsonb, event text, topic text, privat boolean);
      grant insert on public.hf1_gesendet to authenticated;
      create or replace function realtime.topic() returns text language sql stable as $$ select current_setting('realtime.topic', true) $$;
      create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql
        as $$ insert into public.hf1_gesendet values (payload, event, topic, private) $$;`);
    await W.exec(MIG);                                                    // rejouable : la policy se pose maintenant
    const pol = await q("select policyname, qual from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname = 'zwilling_echtzeit_lesen'");
    expect(pol).toHaveLength(1);
    expect(pol[0].qual).toMatch(/'zwilling'/);
    await q("delete from public.hf1_gesendet");
    expect(await melden("chefin", "hf1:mit-realtime")).toMatchObject({ neu: 1 });
    const s = await q("select payload, event, topic, privat from public.hf1_gesendet");
    expect(s.length).toBeGreaterThanOrEqual(1);
    for (const x of s) expect(x).toEqual({ payload: {}, event: "geaendert", topic: "zwilling", privat: true });
  });
  it("un signal qui échoue n'empêche jamais l'écriture", async () => {
    await W.exec(`create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language plpgsql
      as $$ begin raise exception 'realtime en panne (banc)'; end $$;`);
    expect(await melden("chefin", "hf1:panne")).toMatchObject({ neu: 1 });
    expect((await q("select count(*)::int n from public.zwilling_fakten where id like '%hf1:panne%'"))[0].n).toBe(1);
  });
  it("l'inverse retire le déclencheur et la policy, sans toucher aux faits", async () => {
    const vorher = (await q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect(await q("select 1 from pg_trigger where tgname = 'trg_99_zwilling_echtzeit'")).toHaveLength(0);
    expect(await q("select 1 from pg_policies where policyname = 'zwilling_echtzeit_lesen'")).toHaveLength(0);
    expect((await q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
    await W.exec(MIG);                                                    // et se rejoue
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_99_zwilling_echtzeit'"))[0].n).toBeGreaterThan(0);
  });
});

describe("le client", () => {
  const fake = () => {
    const abos = [];
    const abonnieren = (topic, keys, opt) => { const a = { topic, keys, opt, weg: false }; abos.push(a); return () => { a.weg = true; }; };
    return { abos, abonnieren };
  };
  it("clé éteinte : aucun abonnement", () => {
    const f = fake();
    const weg = zwillingEchtzeit(() => {}, { an: () => false, abonnieren: f.abonnieren });
    expect(f.abos).toHaveLength(0);
    weg();
  });
  it("clé allumée : abonné au topic « zwilling » ; un signal relit ; le départ désabonne", () => {
    const f = fake();
    let gelesen = 0;
    const weg = zwillingEchtzeit(() => { gelesen += 1; }, { an: () => true, abonnieren: f.abonnieren });
    expect(f.abos).toHaveLength(1);
    expect(f.abos[0].topic).toBe(ZWILLING_THEMA);
    expect(ZWILLING_THEMA).toBe("zwilling");
    f.abos[0].opt.beiNachricht();
    expect(gelesen).toBe(1);
    weg();
    expect(f.abos[0].weg).toBe(true);
  });
  it("les deux crochets (file et catalogue) s'abonnent sous la clé, les minuteries restent le filet", () => {
    const z = lies("src/modules/zwillingZustand/laden.js"), v = lies("src/modules/zwillingRegler/laden.js");
    for (const s of [z, v]) {
      expect(s).toMatch(/zwillingEchtzeit\(lies, \{ an: zustandAn \}\)/);
      expect(s).toMatch(/setInterval\(lies, /);
      expect(s).toMatch(/echt\(\);/);
    }
    expect(lies("src/data/broadcast.js")).toMatch(/beiNachricht = null/);
  });
});
