// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — verlauf_nutzung zählt GENAU, was
//  verlauf_seite blättern würde (Migration 20261101571000).
//   ① jede der 16 Rollen : verlauf_nutzung(p_rolle, p_von) je Domäne ==
//     Zählung über ALLE Seiten von verlauf_seite(p_von) mit rolle = p_rolle —
//     dieselbe Leseregel, nichts mehr, nichts weniger (Zeilen anderer Konten,
//     fremde Domänen, quelle_key ≠ verlauf, vor p_von) ;
//   ② p_ohne_ids : die genannten Ids (payload ->> 'id' bzw. 'ev-' || id) zählen nicht ;
//   ③ ohne Anmeldung 42501 ; mehr als 20 000 Ids 22023 ; leere Rolle → {} ;
//   ④ STABLE SECURITY DEFINER, EXECUTE nur authenticated/service_role,
//     role_permissions unverändert, verlauf_seite unverändert.
//   ⑤ (R73 A2) Zeilen, die NUR über die Domänen-Rechte sichtbar sind (fremder
//     Akteur, fremder Bezug, kein Name in details) : verlauf_nutzung == verlauf_seite.
//  ROT OHNE DIE MIGRATION (TEMPO_OHNE=1) : ① ② ③ ④ ⑤. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261101571000_r3638_verlauf_nutzung.sql";
const OHNE = process.env.TEMPO_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e7e${String(i).padStart(2, "0")}`;
const FREMD = "00000000-0000-4000-8000-0000000e7eff";
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const DOM = ["plan", "durchfuehrung", "zeitbefund", "lohn", "kraftstoff", "notifications", "system", "material", "ln", "antraege", "quartal"];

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
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.message; } };
const rp = async () => (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
const seiteKoerper = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)'::regprocedure"))[0].m;

/** Alle Seiten von verlauf_seite ab p_von, gezählt je Domäne für rolle = p (wie nutzungJeAnsicht : trim). */
async function perSeiten(von, p, ohne = []) {
  const aus = {}; let vorAm = null; let vorId = null; let n = 0;
  const weg = new Set(ohne);
  for (;;) {
    const z = await q("select server_id, id, ts, domaene, rolle from public.verlauf_seite(p_von => $1, p_vor_am => $2, p_vor_id => $3, p_limit => 500)", [von, vorAm, vorId]);
    for (const r of z) { n++; if (String(r.rolle || "").trim() === p.trim() && !weg.has(r.id)) aus[r.domaene || ""] = (aus[r.domaene || ""] || 0) + 1; }
    if (z.length < 500) return { aus, n };
    vorAm = z[z.length - 1].ts; vorId = z[z.length - 1].server_id;
  }
}
const norm = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Number(v)]).sort());

let rpVorher, seiteVorher;
const VON = new Date(Date.now() - 14 * 86400000).toISOString();
beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  seiteVorher = await seiteKoerper();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.tempo@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.tempo@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  // 1 400 Zeilen : 16 Akteure, 11 Domänen (eine als domaene_roh), Rollen mit Leerzeichen, ältere Zeilen,
  // Zeilen einer anderen Quelle (quelle_key ≠ verlauf), Zeilen ohne payload-id.
  const werte = [];
  for (let i = 0; i < 1400; i++) {
    const r = ROLLEN[i % ROLLEN.length];
    const alt = i % 23 === 0;
    const am = new Date(Date.now() - (alt ? 20 : (i % 13)) * 86400000 - i * 1000).toISOString();
    const rolle = i % 37 === 0 ? ` ${ROLLEN[(i + 3) % 16]} ` : ROLLEN[(i * 7) % 16];
    const dom = DOM[i % DOM.length];
    const payload = { ...(i % 19 === 0 ? {} : { id: "tp-" + i }), ...(i % 29 === 0 ? { domaene_roh: "roh-" + dom } : {}),
      details: { wer: i % 5 === 0 ? `${ROLLEN[(i + 1) % 16]}.tempo` : "Bank Person", text: "x" } };
    werte.push([am, dom, uid(ROLLEN.indexOf(r)), `Test ${r}`, rolle, i % 11 === 0 ? `ma:${uid(i % 16)}` : `ref-${i % 40}`, JSON.stringify(payload), i % 31 === 0 ? "andere" : "verlauf"]);
  }
  for (const w of werte) {
    await db.query(
      `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
       values ($1, 'tempo.test', $2, 'tempo_test', $3, $4, $5, $6, $7::jsonb, false, $8)`, w);
  }
  // R73 A2 : je Domäne 3 Zeilen eines FREMDEN Kontos (nicht unter den 16), Bezug ohne Konto, details ohne Namen.
  await db.query("insert into auth.users (id, email) values ($1, 'fremd.tempo@test') on conflict do nothing", [FREMD]);
  for (const [k, dom] of DOM.entries()) {
    for (let j = 0; j < 3; j++) {
      await db.query(
        `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
         values ($1, 'tempo.test', $2, 'tempo_test', $3, 'Bank Fremd', 'nur-domaene', 'nur-domaene', $4::jsonb, false, 'verlauf')`,
        [new Date(Date.now() - (k + j) * 3600000).toISOString(), dom, FREMD, JSON.stringify({ id: `nd-${k}-${j}`, details: { text: "y" } })]);
    }
  }
  rpVorher = await rp();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r3638 TEMPO · verlauf_nutzung", () => {
  it("① jede Rolle : je Domäne genau die Zählung über alle Seiten von verlauf_seite", async () => {
    const rot = []; let sichtbar = 0; const jeRolle = new Set();
    for (const r of ROLLEN) {
      for (const p of [r, ROLLEN[(ROLLEN.indexOf(r) + 5) % 16], "administrator"]) {
        const f = await fehler(() => als(r, async () => {
          const { aus: soll, n } = await perSeiten(VON, p);
          sichtbar += n; jeRolle.add(n);
          const ist = (await q("select public.verlauf_nutzung($1, $2) j", [p, VON]))[0].j;
          if (JSON.stringify(norm(ist)) !== JSON.stringify(norm(soll))) rot.push(`${r}/${p}: ist ${JSON.stringify(norm(ist))} soll ${JSON.stringify(norm(soll))}`);
        }));
        if (f) rot.push(`${r}/${p}: ${f}`);
      }
    }
    expect(rot, "Abweichungen").toEqual([]);
    expect(sichtbar, "die Rollen sehen Zeilen").toBeGreaterThan(1000);
    expect(jeRolle.size, "die Leseregel greift : nicht jede Rolle sieht dasselbe").toBeGreaterThan(1);
  }, 300000);

  it("② p_ohne_ids : genannte Ids zählen nicht (auch 'ev-' || id)", async () => {
    for (const r of ["administrator", "teamleiter", "lohn"]) {
      await als(r, async () => {
        const alle = await q("select id from public.verlauf_seite(p_von => $1, p_limit => 500)", [VON]);
        const ohne = alle.filter((_, i) => i % 3 === 0).map((z) => z.id);
        expect(ohne.some((x) => x.startsWith("ev-")) || r !== "administrator", "auch ev-Ids").toBe(true);
        for (const p of ["administrator", "lohn", "teamleiter"]) {
          const { aus: soll } = await perSeiten(VON, p, ohne);
          const ist = (await q("select public.verlauf_nutzung($1, $2, $3::text[]) j", [p, VON, ohne]))[0].j;
          expect(norm(ist), `${r}/${p}`).toEqual(norm(soll));
        }
      });
    }
  }, 300000);

  it("③ ohne Anmeldung 42501 ; > 20 000 Ids 22023 ; leere Rolle {}", async () => {
    await db.exec("set role authenticated");
    try { expect(await fehler(() => q("select public.verlauf_nutzung('lohn', null)"))).toBe("42501"); } finally { await db.exec("reset role"); }
    const viele = Array.from({ length: 20001 }, (_, i) => "x" + i);
    expect(await fehler(() => als("lohn", () => q("select public.verlauf_nutzung('lohn', null, $1::text[])", [viele])))).toBe("22023");
    expect((await als("lohn", () => q("select public.verlauf_nutzung('  ', null) j")))[0].j).toEqual({});
  }, 120000);

  it("④ STABLE SECURITY DEFINER, Rechte wie verlauf_seite ; role_permissions und verlauf_seite unverändert", async () => {
    const sig = "public.verlauf_nutzung(text, timestamptz, text[])";
    const f = (await q(`select p.prosecdef, p.provolatile, pg_get_function_result(p.oid) r, p.proconfig c from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
    expect(f.prosecdef).toBe(true);
    expect(f.provolatile).toBe("s");
    expect(f.r).toBe("jsonb");
    expect(String(f.c)).toMatch(/search_path=public, pg_temp/);
    const recht = async (rolle) => (await q(`select has_function_privilege('${rolle}', '${sig}', 'execute') x`))[0].x;
    expect(await recht("authenticated")).toBe(true);
    expect(await recht("service_role")).toBe(true);
    expect(await recht("anon")).toBe(false);
    expect(await rp()).toBe(rpVorher);
    expect(await seiteKoerper()).toBe(seiteVorher);
  }, 120000);

  it("⑤ (R73 A2) nur über Domänen-Rechte sichtbar : verlauf_nutzung == verlauf_seite", async () => {
    // Alle 16 Rollen der Bank lesen den ganzen Verlauf (verlauf.alle_lesen). Damit die Domänen-Regel greift,
    // nimmt die Bank drei Rollen das Recht NUR in einer Transaktion (ROLLBACK) — role_permissions bleibt (④).
    const rot = []; const teil = [];
    for (const r of ["kraftstoff", "materialwirtschaft", "ln_manager"]) {
      await db.exec("begin");
      try {
        await db.query("delete from public.role_permissions where rolle::text = $1 and permission = 'verlauf.alle_lesen'", [ROLLE_ZU_DROLE[r] || r]);
        await als(r, async () => {
          const { aus: soll } = await perSeiten(VON, "nur-domaene");
          const n = Object.values(soll).reduce((x, y) => x + y, 0);
          if (n > 0 && n < DOM.length * 3) teil.push(`${r}:${n}`);
          const ist = (await q("select public.verlauf_nutzung('nur-domaene', $1) j", [VON]))[0].j;
          if (JSON.stringify(norm(ist)) !== JSON.stringify(norm(soll))) rot.push(`${r}: ist ${JSON.stringify(norm(ist))} soll ${JSON.stringify(norm(soll))}`);
        });
      } finally { await db.exec("rollback"); }
    }
    expect(rot).toEqual([]);
    expect(teil.length, `Rollen, die nur einen Teil der Domänen sehen : ${teil.join(", ")}`).toBeGreaterThan(0);
    expect(await rp()).toBe(rpVorher);
  }, 300000);
});
