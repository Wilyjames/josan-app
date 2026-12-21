// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, A5) — 20261216100100_notifications_muster_index_purge (PGlite, arbre entier).
//   ① l'index des préfixes existe (text_pattern_ops) ; un LIKE de préfixe peut le prendre
//   ② clé AUS : la purge ne lit rien et n'efface rien
//   ③ clé AN : seules les LUES de plus de N jours partent, jamais une notification avec Quittung, par paquets ;
//      p_anwenden = false compte sans effacer ; une trace au Verlauf ; N < 30 refusé
//   ④ personne d'autre que le serveur ne l'appelle ; l'inverse retire index, fonctions (et la tâche si pg_cron)
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "notifications:purge_gelesen_1216";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const anzahl = async () => (await q("select count(*)::int n from public.notifications where typ = 'banc_1216'"))[0].n;
const glocke = (tage, gelesenTage, quelle) => q(`insert into public.notifications (empfaenger_id, typ, titel, quelle_id, created_at, gelesen_am)
  values ($1, 'banc_1216', 'Banc', $2, now() - make_interval(days => $3), case when $4::int is null then null else now() - make_interval(days => $4::int) end) returning id`,
  [KONTEN.chefin.sub, quelle, tage, gelesenTage]);

beforeAll(async () => {
  W = await weltAufbauen();
  for (let i = 0; i < 6; i++) await glocke(120, 100, `banc-1216:alt-gelesen:${i}`);      // partent (AN)
  await glocke(120, null, "banc-1216:alt-ungelesen");                                    // reste : pas lue
  await glocke(40, 35, "banc-1216:jung-gelesen");                                        // reste : < 90 jours
  const [{ id }] = await glocke(120, 100, "banc-1216:quittung");                         // reste : Quittung
  await q("insert into public.notification_quittungen (notification_id, notif_source_id, leser, bestaetigt_am) values ($1, 'banc', 'ma:banc', now())", [id]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① l'index", () => {
  it("text_pattern_ops sur quelle_id, partiel « quelle_id is not null »", async () => {
    const d = (await q("select pg_get_indexdef('public.notifications_quelle_muster_idx'::regclass) d"))[0].d;
    expect(d).toMatch(/text_pattern_ops/);
    expect(d).toMatch(/WHERE \(quelle_id IS NOT NULL\)/);
    await W.exec("set enable_seqscan = off");
    const plan = (await q("explain select n.* from public.notifications n where n.quelle_id like 'banc-1216:alt%' and n.zurueckgezogen_am is null")).map((r) => r["QUERY PLAN"]).join("\n");
    await W.exec("reset enable_seqscan");
    expect(plan).toMatch(/notifications_(quelle_muster|quelle|glocke_lesen)_idx/);
  });
});

describe("② clé AUS", () => {
  it("rien lu, rien effacé", async () => {
    await ohne(CLE);
    const vor = await anzahl();
    expect((await q("select public.notifications_gelesen_purgen() r"))[0].r).toEqual({ an: false });
    expect(await anzahl()).toBe(vor);
  });
});

describe("③ clé AN", () => {
  it("compter sans effacer, puis effacer par paquets : seules les lues de plus de 90 jours sans Quittung", async () => {
    await schalter({ [CLE]: "an" });
    const vor = await anzahl();
    const z = (await q("select public.notifications_gelesen_purgen(false) r"))[0].r;
    expect(z).toMatchObject({ an: true, angewendet: false, notifications: 6, tage: 90 });
    expect(await anzahl()).toBe(vor);
    const a = (await q("select public.notifications_gelesen_purgen(true, 90, 4) r"))[0].r;
    expect(a.notifications).toBe(4);
    const b = (await q("select public.notifications_gelesen_purgen() r"))[0].r;
    expect(b.notifications).toBe(2);
    expect(await anzahl()).toBe(vor - 6);
    const rest = (await q("select quelle_id from public.notifications where typ = 'banc_1216' order by 1")).map((r) => r.quelle_id);
    expect(rest).toEqual(["banc-1216:alt-ungelesen", "banc-1216:jung-gelesen", "banc-1216:quittung"]);
    expect((await q("select count(*)::int n from public.event_log where quelle_key = 'fix1216_notif_purge'"))[0].n).toBe(2);
    expect((await q("select public.notifications_gelesen_purgen() r"))[0].r.notifications).toBe(0);
  });
  it("moins de 30 jours : refusé", async () => {
    await expect(q("select public.notifications_gelesen_purgen(true, 7) r")).rejects.toMatchObject({ code: "22023" });
  });
});

describe("④ droits et inverse", () => {
  it("un compte connecté ne peut pas l'appeler", async () => {
    await W.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      await expect(q("select public.notifications_gelesen_purgen() r")).rejects.toMatchObject({ code: "42501" });
    } finally { await W.exec("rollback"); }
  });
  it("l'inverse retire l'index et les fonctions", async () => {
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261216100100_notifications_muster_index_purge_inverse.sql", "utf8")));
    expect((await q("select to_regclass('public.notifications_quelle_muster_idx') r"))[0].r).toBeNull();
    expect((await q("select count(*)::int n from pg_proc where proname in ('notifications_gelesen_purgen', 'notifications_purge_gelesen_an')"))[0].n).toBe(0);
  });
});
