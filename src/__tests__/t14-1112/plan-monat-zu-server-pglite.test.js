// ============================================================
//  M2.t-urgent · T14 (12.11.2026) — LE MOIS CLOS DU PLANNING EST AUSSI FERMÉ
//  AU SERVEUR (20261112431130_m2_t14_plan_monat_zu_server.sql),
//  interrupteur read_from["planung:monat_zu_server"] = "ein", AUS par défaut.
//
//  Semaine du lundi 26.10.2026 : 26.–31.10 en octobre (CLOS), 01.11 en
//  novembre (ouvert). L'Admin a le droit plan.write : seul le mois l'arrête.
//   ① RPC plan_woche_schreiben : une heure / une personne / le matériel /
//     l'adresse d'un Kasten d'un jour d'octobre → refusé (monat_geschlossen),
//     RIEN n'est écrit ; ② le jour de novembre, un Kasten neuf qui n'a rien en
//     octobre, la semaine réécrite à l'identique → acceptés ;
//   ③ plan_woche_schreiben_zeile (D9) : même refus, pas de copie KV ;
//   ④ app_state plan:week:* par REST : un jour d'octobre → 42501 ; novembre → ok ;
//     suppression de la semaine → 42501 ;
//   ⑤ octobre rouvert (réouverture officielle) → accepté ;
//   ⑥ AUS : la réponse est celle d'avant (le changement d'octobre passe) ;
//     service_role : passe.
//   ⑦ semaine archivée (deleted_at) d'un mois clos : un client resté ouvert ne la réécrit pas.
//  ROUGE SANS LE CORRECTIF : T14_OHNE=1 (la base sans 431130) → ① ③ ④ ⑦ rouges.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261112431130_m2_t14_plan_monat_zu_server.sql";
const OHNE = process.env.T14_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000f14${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const MONDAY = "2026-10-26";

const tag = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const zeile = (fn, name) => Array.from({ length: 7 }, () => [fn, name, ""]);
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)),
  p: [zeile("Vorarbeiter", `Person ${p}1`), zeile("Helfer", `Person ${p}2`)],
  m: [[2, `Bagger ${p}`, "1", "", ""], [6, `Kran ${p}`, "1", "", ""]] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const lesen = async (t) => als("administrator", async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const schreiben = async (t, woche, gelesen, fn = "plan_woche_schreiben") => als("administrator", async () =>
  (await q(`select public.${fn}($1, $2, $3) r`, [t, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null]))[0].r);
async function aendern(t, f, fn) {
  const l = await lesen(t);
  const woche = structuredClone(l.woche);
  f(woche.blocks, woche);
  return schreiben(t, woche, l.gelesen, fn);
}
const schalter = async (wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(`update public.app_config set value = (value - 'planung:monat_zu_server') || $1::jsonb where key = 'read_from'`,
    [JSON.stringify(wert ? { "planung:monat_zu_server": wert } : {})]);
};
const oktober = async (status) => {
  await q(`insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1)
           on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [JSON.stringify({ "2026-10": { status } })]);
};
async function neueWoche(t, n = 2) {
  const P = ["A", "B", "C"].slice(0, n).map((x) => t + x);
  await oktober("offen");
  const r = await schreiben(t, { monday: MONDAY, blocks: P.map(kasten) }, null);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  await oktober("geschlossen");
  return P;
}
const bloecke = async (t) => (await lesen(t)).woche.blocks;

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.t14@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.t14@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await schalter("ein");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① RPC : un jour d'octobre clos est refusé, rien n'est écrit", () => {
  for (const [i, [name, f]] of [
    ["une heure du lundi 26.10", (b) => { b[0].d[0][0] = "06:00-18:00"; }],
    ["une personne du mardi 27.10", (b) => { b[0].p[1][1][1] = "Person X"; }],
    ["le matériel du mercredi 28.10", (b) => { b[1].m[0][2] = "5"; }],
    ["l'adresse d'un Kasten planifié en octobre", (b) => { b[1].a = "Andere Straße 9"; }],
    ["un Kasten retiré", (b) => { b.splice(1, 1); }],
  ].entries()) {
    it(name, async () => {
      const T = `t14-1-${i}`;
      await neueWoche(T);
      const vor = await bloecke(T);
      const r = await aendern(T, f);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "monat_geschlossen" });
      expect(r.meldung).toMatch(/2026-10 ist abgeschlossen/);
      expect(r.monate).toEqual(["2026-10"]);
      expect(r.gelesen, "la réponse rend la base des empreintes").toBeTruthy();
      expect(await bloecke(T)).toEqual(vor);
    });
  }
});

describe("② RPC : ce qui ne touche pas octobre passe", () => {
  it("le dimanche 01.11 (novembre ouvert) : écrit", async () => {
    const T = "t14-2a";
    await neueWoche(T);
    const r = await aendern(T, (b) => { b[0].d[6][0] = "08:00-12:00"; b[0].m[1][2] = "3"; });
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const nach = await bloecke(T);
    expect(nach[0].d[6][0]).toBe("08:00-12:00");
    expect(nach[0].m[1][2]).toBe("3");
  });
  it("un Kasten neuf qui n'a rien en octobre (seulement le 01.11) : écrit", async () => {
    const T = "t14-2b";
    await neueWoche(T);
    const r = await aendern(T, (b) => {
      const k = kasten(T + "N");
      k.t = ["", "", "", "", "", "", "Neu"];
      k.d = k.d.map((x, d) => (d === 6 ? x : ["", "", "", "", "", "", "", "", "", "", "", "", "", `sid-n-${d}`]));
      k.p = [Array.from({ length: 7 }, (_, d) => (d === 6 ? ["Helfer", "Person N", ""] : ["", "", ""]))];
      k.m = [];
      b.push(k);
    });
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect((await bloecke(T)).length).toBe(3);
  });
  it("la semaine réécrite à l'identique : acceptée", async () => {
    const T = "t14-2c";
    await neueWoche(T);
    expect(await aendern(T, () => {})).toMatchObject({ ok: true });
  });
});

describe("③ plan_woche_schreiben_zeile (D9) : même refus, pas de copie KV", () => {
  it("un jour d'octobre → monat_geschlossen, la copie KV ne bouge pas", async () => {
    await q(`update public.app_config set value = value || '{"planung":"tables","schreib_zeile.plan_week":"ein"}'::jsonb where key = 'read_from'`);
    try {
      const T = "t14-3";
      await neueWoche(T);
      const kvVor = (await q("select value, version from public.app_state where key = $1", ["plan:week:" + T]))[0] || null;
      const r = await aendern(T, (b) => { b[0].d[1][1] = "Anderer Kunde"; }, "plan_woche_schreiben_zeile");
      expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "monat_geschlossen" });
      const kvNach = (await q("select value, version from public.app_state where key = $1", ["plan:week:" + T]))[0] || null;
      expect(kvNach).toEqual(kvVor);
    } finally {
      await q(`update public.app_config set value = value - 'schreib_zeile.plan_week' where key = 'read_from'`);
    }
  });
});

describe("④ app_state plan:week:* par REST", () => {
  const KEY = "plan:week:t14-kv";
  const woche = () => ({ tag: "t14-kv", monday: "2026-10-25T23:00:00.000Z", blocks: [kasten("KV")] });
  const kvSchreiben = (w) => als("administrator", () =>
    db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(w)]));
  beforeAll(async () => {
    await oktober("offen");
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [KEY, JSON.stringify(woche())]);
    await oktober("geschlossen");
  });
  it("un jour d'octobre → 42501, la valeur reste", async () => {
    const w = woche(); w.blocks[0].d[2][0] = "05:00-22:00";
    const e = await fehler(kvSchreiben(w));
    expect(e, "l'écriture d'octobre aurait dû être refusée").not.toBeNull();
    expect(e.code).toBe("42501");
    expect(e.message).toMatch(/2026-10 ist abgeschlossen/);
    expect(JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value)).toEqual(woche());
  });
  it("le 01.11 (novembre) → passe", async () => {
    const w = woche(); w.blocks[0].d[6][0] = "09:00-10:00";
    expect(await fehler(kvSchreiben(w))).toBeNull();
    expect(JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value).blocks[0].d[6][0]).toBe("09:00-10:00");
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(woche())]);
  });
  it("supprimer la semaine : la ligne reste (RLS déjà, ou 42501 de la garde) — témoin, vert aussi sans le correctif", async () => {
    const e = await fehler(als("administrator", () => db.query("delete from public.app_state where key = $1", [KEY])));
    const reste = (await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n;
    expect(e === null || e.code === "42501", JSON.stringify(e)).toBe(true);
    expect(reste).toBe(1);
  });
});

describe("⑤ réouverture officielle", () => {
  it("octobre rouvert → l'heure du 26.10 s'écrit", async () => {
    const T = "t14-5";
    await neueWoche(T);
    await oktober("offen");
    try {
      const r = await aendern(T, (b) => { b[0].d[0][0] = "06:30-15:30"; });
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
      expect((await bloecke(T))[0].d[0][0]).toBe("06:30-15:30");
    } finally { await oktober("geschlossen"); }
  });
});

describe("⑥ AUS et service_role : rien ne change", () => {
  it("AUS : le changement d'octobre passe, comme aujourd'hui", async () => {
    const T = "t14-6a";
    await neueWoche(T);
    await schalter(null);
    try {
      const r = await aendern(T, (b) => { b[0].d[0][0] = "06:00-18:00"; });
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
      expect((await bloecke(T))[0].d[0][0]).toBe("06:00-18:00");
    } finally { await schalter("ein"); }
  });
  it("AUS : la copie KV d'octobre s'écrit, comme aujourd'hui", async () => {
    const KEY = "plan:week:t14-6b";
    const w = { tag: "t14-6b", monday: "2026-10-25T23:00:00.000Z", blocks: [kasten("S")] };
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify(w)]);
    await schalter(null);
    try {
      w.blocks[0].d[0][0] = "01:00-02:00";
      expect(await fehler(als("administrator", () => db.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(w)])))).toBeNull();
    } finally { await schalter("ein"); }
  });
  it("le noyau renommé n'a pas d'EXECUTE client", async () => {
    if (OHNE) return expect(OHNE, "sans 431130 la fonction n'existe pas").toBe(false);
    const r = await q(`select has_function_privilege('authenticated', 'public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb)', 'execute') a,
                              has_function_privilege('authenticated', 'public.plan_woche_schreiben(text, jsonb, jsonb)', 'execute') b`);
    expect(r[0]).toEqual({ a: false, b: true });
  });
});

describe("⑦ semaine archivée (deleted_at, T21) d'un mois clos", () => {
  it("un client resté ouvert (empreintes d'avant l'archivage) ne réécrit pas octobre", async () => {
    const T = "t14-7";
    await neueWoche(T);
    const l = await lesen(T);
    await q("update public.plan_wochen set deleted_at = now() where tag = $1", [T]);
    const vor = (await q(`select s.roh ->> 0 u from public.schichten s join public.plan_bloecke b on b.id = s.block_id
      join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index, s.wochentag`, [T])).map((z) => z.u);
    const woche = structuredClone(l.woche); woche.blocks[0].d[0][0] = "05:00-23:00";
    const r = await schreiben(T, woche, l.gelesen);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "monat_geschlossen" });
    const nach = (await q(`select s.roh ->> 0 u from public.schichten s join public.plan_bloecke b on b.id = s.block_id
      join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index, s.wochentag`, [T])).map((z) => z.u);
    expect(nach).toEqual(vor);
    expect((await q("select deleted_at is not null a from public.plan_wochen where tag = $1", [T]))[0].a).toBe(true);
  });
});
