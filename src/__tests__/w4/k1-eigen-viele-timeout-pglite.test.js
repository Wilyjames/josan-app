// ============================================================
//  K1-FEHLER-EIGEN-VIELE (30.10.2026) — `app_state_eigen_viele_lesen` LIEF
//  IN DEN statement_timeout (Prod 20:05Z : 500, 57014, MA-Sammellesen).
//  Ursache : app_state_ma_wochen_zellen (20261029180600) parste die GANZE
//  Planwoche je belegter Zelle zweimal neu (der Planer klappt die
//  Unterabfrage ein ; « montag » enthält app_state_ma_json(s.value)) —
//  Zellen × Wochengröße. Fix : 20261031144500 (je Woche einmal, MATERIALIZED).
//  Welt : boot-bank (alle Migrationen, 16 Konten) + volle Wochen um HEUTE
//  (−6 bis +8, 8 Blöcke × 6 Personen × 7 Tage), Einträge in anwesen, psaq,
//  ln, die auf diese Wochen zeigen ; ein zweiter MA (Sakra-Kollege).
//   ① Kopf : je Woche EIN Parse (app_state_ma_json-Aufrufe ≤ Wochen) — rot
//     auf der Basis (≈ 2 × Zellen) ;
//   ② Kopf mindestens 5× schneller als die Basis-Fassung, auf derselben Welt
//     (die Zahlen stehen im Log) ;
//   ③ ERGEBNISGLEICH : Basis-Fassung (aus 20261029180600 gelesen) und Kopf —
//     wochen_zellen Zeile für Zeile (als Menge mit Vielfachheit), und
//     app_state_eigen_viele_lesen ::text bytegleich für MA, MA 2, master, lohn ;
//   ④ Rechte und Signatur unverändert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { EIGEN_SCHLUESSEL } from "../../lib/kvEigen.js";

const BASIS_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261029180600_r35_ma_nur_eigene_zeilen.sql"), "utf8")
  .match(/create or replace function public\.app_state_ma_wochen_zellen[\s\S]*?\n\$\$;/)[0];
const BLOECKE = 8, PERSONEN = 6;
const MA2 = { id: "00000000-0000-4000-8000-0000e1e10002", email: "ma2@k1-eigen-viele.test", drole: "mitarbeiter" };

let db, tags = [], keys = [], sd, kopf = {}, basis = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const pad = (n) => String(n).padStart(2, "0");
const tagVon = (m) => { const so = new Date(m.getTime() + 6 * 86400000); return `${pad(m.getDate())}.${pad(m.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`; };
const FN = ["100 SI", "150 SAKRA", "200 BÜP", "300 HiBa", "175 SA W", "400 MA"];

/** Volle Wochen um heute ; ich (mitarbeiter[0]) in Block 3, Person 0, Mo–Fr ; MA 2 (mitarbeiter[1], Sakra) daneben. */
async function wochenBauen() {
  const ma = sd.mitarbeiter.map((m) => [String(m.id), m.name]);
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const montag0 = new Date(heute.getTime() - ((heute.getDay() + 6) % 7) * 86400000);
  let v = 700000;
  for (let i = -6; i <= 8; i++) {
    const montag = new Date(montag0.getTime() + i * 7 * 86400000);
    const tag = tagVon(montag); tags.push(tag);
    const blocks = Array.from({ length: BLOECKE }, (_, b) => ({
      a: "Baustelle " + b, rn: String(26000 + b), t: Array.from({ length: 7 }, () => "Ort " + b),
      d: Array.from({ length: 7 }, (_, d) => ["07:00-15:00", "Kunde", "A-" + b, "X", "", "", "Erfolgreich", "", "", "", "", "", "", `s-${i}-${b}-${d}`]),
      p: Array.from({ length: PERSONEN }, (_, p) => Array.from({ length: 7 }, (_, d) => {
        if (b === 3 && p < 2 && d < 5) { const [id, name] = ma[p]; return [p === 1 ? FN[1] : FN[0], name, name, "X", id, "", "", ""]; }
        const [id, name] = ma[2 + ((((b * PERSONEN + p + i * 7) % (ma.length - 2)) + (ma.length - 2)) % (ma.length - 2))];
        return [FN[(b + p) % 6], name, d === 6 ? "" : name, "X", id, "", FN[(p + 1) % 6], ""];
      })),
      m: [],
    }));
    await q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, ["plan:week:" + tag, JSON.stringify({ tag, monday: montag.toISOString(), blocks }), v++]);
  }
  const anwesen = {}, psaq = {}, ln = {};
  for (const t of tags) for (let p = 0; p < 3; p++) for (let d = 0; d < 3; d++) {
    anwesen[`${t}_3_${d}_${p}`] = { st: "da", grund: "g" + p, notiz: "n" };
    psaq[`${t}_3_${d}_${p}`] = { ok: true, wer: "x" + p };
    anwesen[`${t}_5_${d}_${p}`] = { st: "weg", grund: "fremd" };
  }
  for (const t of tags) { ln[`${t}|3|0`] = { wer: "a", text: "eigen" }; ln[`${t}|5|0`] = { wer: "b", text: "fremd" }; }
  for (const [k, neu] of [["state:anwesen", anwesen], ["state:psaq", psaq], ["state:ln", ln]]) {
    const alt = (await q("select value from public.app_state where key = $1", [k]))[0];
    const w = { ...(alt && alt.value ? JSON.parse(alt.value) : {}), ...neu };   // ergänzen, nie schrumpfen (Listen-Wache)
    await q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(w), v++]);
  }
}

/** Ein Durchlauf auf der aktuell gültigen Fassung : Parse-Zähler, Zeiten, Ergebnisse. */
async function durchlauf() {
  const ich = sd.mitarbeiter[0];
  const aus = { zeiten: {}, viele: {}, einzeln: {} };
  await db.exec("set track_functions = 'all'");
  await q("select pg_stat_reset_single_function_counters('public.app_state_ma_json(text)'::regprocedure)");
  let t0 = performance.now();
  const zellen = await q(`select tag, montag::text, bi, d, pi, name, maid, funktion, zweit, eigen
      from public.app_state_ma_wochen_zellen('', public.app_state_ma_nahe_wochen(''), $1, public.app_state_ma_namensschluessel($2))`, [String(ich.id), ich.name]);
  aus.zeiten.wochen_zellen = Math.round(performance.now() - t0);
  await q("select pg_stat_force_next_flush()");
  await q("select 1");
  aus.parse = Number((await q("select coalesce(sum(calls), 0) n from pg_stat_user_functions where schemaname = 'public' and funcname = 'app_state_ma_json'"))[0].n);
  aus.wochen = Number((await q("select cardinality(public.app_state_ma_nahe_wochen('')) n"))[0].n);
  aus.zellen = zellen.map((z) => JSON.stringify(z)).sort();
  for (const k of [KONTEN.find((x) => x.drole === "mitarbeiter"), MA2, KONTEN.find((x) => x.drole === "master"), KONTEN.find((x) => x.drole === "lohn")]) {
    t0 = performance.now();
    aus.viele[k.drole + ":" + k.id] = await als(k.id, async () => (await q("select public.app_state_eigen_viele_lesen($1::text[])::text r", [keys]))[0].r);
    aus.zeiten["viele " + k.drole + ":" + k.id.slice(-4)] = Math.round(performance.now() - t0);
  }
  [aus.rechte] = await q(`select p.prosecdef, p.provolatile, pg_get_function_result(p.oid) erg,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
    from pg_proc p where p.oid = 'public.app_state_ma_wochen_zellen(text, text[], text, text)'::regprocedure`);
  return aus;
}

beforeAll(async () => {
  ({ db } = await weltBauen({ ma: 40 }));
  sd = JSON.parse((await q("select value from public.app_state where key = 'app:stammdaten'"))[0].value);
  sd.mitarbeiter = sd.mitarbeiter.map((m, i) => ({ ...m, tel: m.tel || "49000" + (1000 + i), funktionen: [FN[i % 6]] }));
  sd.mitarbeiter[1] = { ...sd.mitarbeiter[1], funktionen: [FN[1]] };
  await q("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify(sd)]);
  await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [MA2.id, MA2.email]);
  await q(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true)
    on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id`, [MA2.id, MA2.email, String(sd.mitarbeiter[1].id)]);
  await wochenBauen();
  keys = [...EIGEN_SCHLUESSEL.filter((k) => !k.endsWith("*")), ...tags.map((t) => "plan:week:" + t), "state:conf"];
  kopf = await durchlauf();
  await db.exec(BASIS_SQL);   // die Fassung von 20261029180600, wie auf dem Prod-Kopf 6d694684f
  basis = await durchlauf();
  console.log("[k1-eigen-viele] Welt :", basis.wochen, "nahe Wochen,", basis.zellen.length, "belegte Zellen,", keys.length, "Schlüssel");
  console.log("[k1-eigen-viele] Parse je wochen_zellen : Basis", basis.parse, "· Kopf", kopf.parse);
  console.log("[k1-eigen-viele] ms Basis", JSON.stringify(basis.zeiten), "· Kopf", JSON.stringify(kopf.zeiten));
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("K1-FEHLER-EIGEN-VIELE : app_state_eigen_viele_lesen ohne statement timeout", () => {
  it("die Welt trägt volle nahe Wochen, und der MA steht darin", () => {
    expect(kopf.wochen).toBeGreaterThanOrEqual(10);
    expect(kopf.zellen.length).toBeGreaterThan(10 * BLOECKE * PERSONEN * 7);
    expect(kopf.zellen.filter((z) => JSON.parse(z).eigen).length).toBeGreaterThan(0);
  });

  it("① Kopf : je Woche EIN Parse, nicht je Zelle", () => {
    expect(kopf.parse, "Kopf").toBeLessThanOrEqual(kopf.wochen);
    expect(basis.parse, "Basis parste je Zelle").toBeGreaterThan(kopf.zellen.length);
  });

  // LOT C (03.11., 20261103172100) : die MA-Sichten (stammdaten, antraege, ln,
  // Karte) gehen über app_state_ma_schichten_sicht, NICHT mehr über
  // app_state_ma_wochen_zellen — das Zurücksetzen von wochen_zellen auf die
  // Basis ändert « viele » nicht mehr ; der Vergleich « viele 5× » misst also
  // nichts mehr. Geprüft : wochen_zellen 5× (wie vorher), und dass keine
  // MA-Sicht wochen_zellen ruft (darum hängt « viele » nicht mehr daran) ;
  // die Zeiten von « viele » stehen im Log, die LOT-C-Bank misst sie gegen
  // die Fassung vor LOT C (lot-c/eigen-lesen-schnell-pglite).
  it("② Kopf mindestens 5× schneller als die Basis (wochen_zellen) ; « viele » hängt nicht mehr an wochen_zellen", async () => {
    expect(kopf.zeiten.wochen_zellen * 5).toBeLessThan(basis.zeiten.wochen_zellen);
    const rufer = (await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname <> 'app_state_ma_wochen_zellen' and p.prosrc like '%app_state_ma_wochen_zellen%'
        and p.proname in ('app_state_ma_projektion', 'app_state_ma_stammdaten_sicht', 'app_state_ma_antraege_sicht',
                          'app_state_ma_ln_sicht', 'app_state_ma_karte_sicht', 'app_state_eigen_viele_lesen', 'app_state_eigen_lesen')`)).map((x) => x.proname);
    expect(rufer, "MA-Sichten rufen wochen_zellen nicht mehr").toEqual([]);
  });

  it("③ ergebnisgleich : dieselben Zellen, dieselben Parts, bytegleich", () => {
    expect(kopf.zellen).toEqual(basis.zellen);
    for (const k of Object.keys(basis.viele)) expect(kopf.viele[k], k).toBe(basis.viele[k]);
    // nicht trivial : die MA-Parts tragen die Projektionen der nahen Wochen
    const ma = JSON.parse(kopf.viele["mitarbeiter:" + KONTEN.find((y) => y.drole === "mitarbeiter").id]);
    for (const s of ["app:stammdaten", "state:anwesen", "state:psaq", "state:ln"]) expect(ma[s], s).toBeTruthy();
    expect(Object.keys(JSON.parse(ma["state:anwesen"].value)).length).toBeGreaterThan(0);
    expect(Object.keys(JSON.parse(ma["state:ln"].value)).length).toBeGreaterThan(0);
    expect(kopf.viele["mitarbeiter:" + MA2.id], "zwei MA, zwei Parts").not.toBe(kopf.viele["mitarbeiter:" + KONTEN.find((y) => y.drole === "mitarbeiter").id]);
  });

  it("④ Rechte und Signatur unverändert", () => {
    expect(kopf.rechte).toEqual({ prosecdef: true, provolatile: "s", anon: false, auth: false,
      erg: "TABLE(tag text, montag date, bi integer, d integer, pi integer, name text, maid text, funktion text, zweit text, eigen boolean)" });
    expect(kopf.rechte).toEqual(basis.rechte);
  });
});
