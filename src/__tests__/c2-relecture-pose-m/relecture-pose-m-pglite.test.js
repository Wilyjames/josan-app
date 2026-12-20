// ============================================================
//  CORRIGÉ (fenêtre DOSSIER, 19.12, patchs C2-PATCHS-SQL 01-03 → 20261218595000/595100/595200) : « attendu » en `it`, « constat » en `it.fails`.
//  C2-RELECTURE-C1-POSE-M (lot F40, compte 2, 19.12.2026) — bancs PGlite des bugs SQL CONFIRMÉS dans la pose m.
//  Le monde : toutes les migrations de l'arbre (_welt.js), comme les bancs de la pose.
//  Chaque bug : un `it` « constat » (vert : il décrit le comportement fautif) et un `it.fails` « attendu » (vert tant que le
//  bug existe). Version rouge : remplacer `it.fails(` par `it(`. Rapport : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md.
//  Aucune migration ajoutée, aucune clé posée hors de ce monde de banc. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const sub = (k) => KONTEN[k].sub;
let W;
let q;
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await W.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (key, wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [key]: wert })]);

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

// ── S1 · 20261218490000_v2_entscheidungsdossier.sql:69-82 — motif d'absence stocké sous la clé « grund » ───────────────────
describe("S1 · dossier : v2_dossier_verbotene_schluessel ne connaît pas « grund » — un motif d'absence entre et se relit", () => {
  const ID = "ent-0011223344556677";
  const DIAG = { quellen: { abwesenheit: { "anna-a": { grund: "Krankheit" } } } };
  const speichern = () => als("chefin", "select public.zwilling_entscheidung_speichern($1, 'Baustelle B-7', $2::jsonb, '{}'::jsonb, $3::jsonb) r",
    [ID, J(DIAG), J([{ id: "var-a", name: "A" }])]);
  beforeAll(async () => {
    await schalter("zwilling:regler_1213", "an");
    await schalter("concept:v2_dossier_1218", "an");
  });
  it.fails("constat : stocké (neu true), puis relu par tout le Büro avec « Krankheit »", async () => {
    const r = await speichern();
    expect(typeof r).toBe("object");
    expect(r.neu).toBe(true);
    const l = await als("teamleiter", "select public.zwilling_entscheidungen_lesen($1) r", [ID]);
    expect(J(l)).toContain("Krankheit");
  });
  it("attendu : refusé 22023 (« Lohn oder Abwesenheitsgrund ist tabu »)", async () => {
    expect(await als("chefin", "select public.zwilling_entscheidung_speichern('ent-8899aabbccddeeff', 'X', $1::jsonb, '{}'::jsonb, $2::jsonb) r",
      [J(DIAG), J([{ id: "var-a", name: "A" }])])).toBe("22023");
  });
});

// ── S2 · 20261218500000_v2_ereignisse_r10.sql:126-158 — schicht_offen jamais refermé si le Feierabend vient après 12 Std. ───
describe("S2 · R10 : un « Feierabend » saisi plus de 12 Std. après la fin laisse « Schicht nicht beendet » ouvert pour toujours", () => {
  const T1 = "2026-12-16T15:00:00Z";   // 16:00 Berlin : la Schicht 07:00–15:00 est finie depuis 1 Std.
  const T2 = "2026-12-17T05:00:00Z";   // le lendemain 06:00 Berlin : fin il y a 15 Std.
  const ID = "ereignis:schicht_offen:schicht:14.12-20.12.26:0:3";
  const ticken = (t) => als("service", "select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [t]);
  const fakt = async () => (await q("select offen from public.zwilling_fakten where id = $1", [ID]))[0] || null;
  let REF;
  beforeAll(async () => {
    await schalter("concept:v2_ereignisse_r10_1218", "an");
    const woche = (await q("insert into public.plan_wochen (tag, monday) values ('14.12-20.12.26', date '2026-12-14') returning id"))[0].id;
    const bs = (await q("insert into public.baustellen (name) values ('BS Relecture R10') returning id"))[0].id;
    await q(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
      values ($1, date '2026-12-16', '07:00'::time, '15:00'::time, 'Tag', 'geplant'::public.schicht_status, $2, 0, 3)`, [bs, woche]);
    REF = "14.12-20.12.26:0:3:kv-1";
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, $2, 'anna-a', '2026-12-16T06:00:00Z')`, [sub("ma"), REF]);
    await ticken(T1);
  });
  it.fails("constat : ouvert à T1 ; Feierabend saisi la nuit ; à T2 le tick ne le referme pas", async () => {
    expect(await fakt()).toEqual({ offen: true });
    await q("update public.ma_checkin_status set feierabend_am = '2026-12-17T04:00:00Z' where zuweisung_ref = $1", [REF]);
    await ticken(T2);
    expect(await fakt()).toEqual({ offen: true });
  });
  it("attendu : fermé dès qu'il n'y a plus de « vor Ort » sans « Feierabend » (même hors de la fenêtre de 12 Std.)", async () => {
    await ticken(T2);
    expect(await fakt()).toEqual({ offen: false });
  });
});

// ── S3 · 20261218525000_v2_befund_l2.sql:82-87 — deux titulaires (konflikt) signalés « Funktion ungedeckt » ────────────────
describe("S3 · L2 : une fonction à DEUX titulaires (konflikt) est signalée « Funktion ungedeckt — Vertretung oder Übergabe klären »", () => {
  const JETZT = "2026-12-16T09:00:00Z";   // mercredi, jour ouvré
  const ID = "ereignis:verantwortlich_fehlt:funktion:relecture_dispo";
  beforeAll(async () => {
    await schalter("concept:v2_befund_l2_1218", "an");
    await q("insert into public.tagesbericht_funktionen (id, name, geteilt) values ('relecture_dispo', 'Disposition Relecture', false)");
    for (const k of ["teamleiter", "einsatzleiter"]) {
      await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
        values (gen_random_uuid(), $1, 'relecture_dispo', 'haupt', date '2026-01-01')`, [sub(k)]);
    }
    await als("service", "select public.v2_befund_l2_ticken($1::timestamptz) r", [JETZT]);
  });
  it.fails("constat : le serveur dit konflikt (deux titulaires présents) ; le tick ouvre « Funktion ungedeckt »", async () => {
    const t = await als("service", "select public.tagesbericht_traeger_am('relecture_dispo', date '2026-12-16') r");
    expect([t.konflikt, t.art]).toEqual([true, "ungedeckt"]);
    const f = await q("select offen, titel from public.zwilling_fakten where id = $1", [ID]);
    expect(f).toEqual([{ offen: true, titel: "Funktion ungedeckt — Vertretung oder Übergabe klären" }]);
  });
  it("attendu : aucun fait « ungedeckt » pour un konflikt (il est couvert deux fois ; le conflit a son propre traitement)", async () => {
    expect(await q("select 1 from public.zwilling_fakten where id = $1 and offen", [ID])).toEqual([]);
  });
});
