// ============================================================
//  r3638 DELTA R63 B1–B4 · K1-BAU-FOLGE (01.11.2026, ROT #43 6550794634,
//  #20 6551166451 ; ENTSCHIEDEN Koordinator) — die Verlauf-Masken : oberste
//  Ebene wie in der Basis, danach nur eine Suche nach dem Namen im Text ;
//  Treffer → der ganze Wert "—". Kein Abstieg, kein Textumbau : ein Eintrag mit
//  600/5000 Ebenen, maskierten Anführungszeichen, einer \"-Lawine oder 64 KB
//  bricht verlauf_seite für keine Rolle, und kein Betrag / Fixgehalt wird sichtbar ;
//  fremde Felder bleiben unverändert, außer der ganze Wert ist "—".
//   ① alle 16 Rollen : tiefe details (Beträge skalar und als Objekt) und tiefes
//     vorher/nachher (buero_kondition) — kein Fehler, kein Betrag ohne Recht,
//     mit Recht Byte für Byte unverändert ;
//   ② Leistung : Seite mit 200 Einträgen je Form, alt (560300) gegen neu ;
//     die \"-Lawine (200 × 5,4 K) unter 100 ms.
//  ROT MIT DER MIGRATION VON 30f9b7943 : ① (Stapelüberlauf) ; VON 8118b141a : ① (22P02) ② (Lawine).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261101563800_r3638_verlauf_maske_tief.sql";
const ALT = "20261031560300_r3637_verlauf_seite_skalar.sql";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const MIT_RECHT = ["administrator", "geschaeftsfuehrung", "lohn"];
const uid = (i) => `00000000-0000-4000-8000-0000000f3b${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const mig = (f) => fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations", f), "utf8");

// Tiefe Formen als Text (JSON.stringify würde bei 5000 Ebenen selbst überlaufen).
const arr = (n, innen) => "[".repeat(n) + innen + "]".repeat(n);
const obj = (n, innen) => '{"a":'.repeat(n) + innen + "}".repeat(n);
const LAWINE = '{"s":"' + '\\"'.repeat(2700) + '"}';   // 5,4 K maskierte Anführungszeichen (R63 B3)
const DETAILS = [
  ["arr600", arr(600, '{"abweichungCent":5,"x":1}')],
  ["arr5000", arr(5000, '{"satzCentProStunde":2500,"x":1}')],
  ["obj600", obj(600, '{"abweichungCent":5,"satzCentProStunde":2500,"x":1}')],
  ["obj5000", obj(5000, '{"abweichungCent":5,"x":1}')],
  ["obj600-wert-objekt", obj(600, '{"abweichungCent":{"euro":5},"x":1}')],
  ["arr5000-wert-array", arr(5000, '{"satzCentProStunde":[2500],"x":1}')],
  ["kette-jede-ebene", '{"abweichungCent":1,"k":'.repeat(600) + "1" + "}".repeat(600)],
  // R63 B2 : Schlüssel mit maskiertem Anführungszeichen (22P02 auf 8118b141a)
  ["schluessel-esc", '{"a":{"\\"abweichungCent":2500},"b":2}'],
  ["schluessel-esc-flach", '{"\\"satzCentProStunde":2500,"abweichungCent":1,"b":2}'],
  // R63 B3 : \"-Lawine, mit und ohne tiefen Betrag
  ["lawine", LAWINE],
  ["lawine-betrag", '{"k":[{"abweichungCent":2500}],"s":"' + '\\"'.repeat(2700) + '"}'],
  ["lawine-wert", '{"k":{"abweichungCent":"' + '\\"'.repeat(2700) + '2500"}}'],
  // 64 KB (Grenze von verlauf_anhaengen), ohne und mit tiefem Betrag
  ["64k", '{"notiz":"' + "x".repeat(65000) + '","stunden":8}'],
  ["64k-betrag", '{"notiz":"' + "x".repeat(65000) + '","k":{"satzCentProStunde":2500}}'],
  // flach : wie die Basis (oberste Ebene entfernt, fremde Felder bleiben)
  ["flach", '{"abweichungCent":5,"satzCentProStunde":2500,"stunden":8,"maId":"ma-x"}'],
];
const KOND = [
  ["k-arr600", arr(600, '{"fixgehalt":3210}')],
  ["k-obj5000", obj(5000, '{"fixgehalt":3210,"modus":"fix"}')],
  ["k-obj600-wert-objekt", obj(600, '{"fixgehalt":{"euro":3210}}')],
  // R63 B4 : flach (wie die Basis maskiert), auch mit Unicode-Escape im Schlüssel
  ["k-flach", '{"modus":"fix","fixgehalt":3210}'],
  ["k-flach-unicode", '{"modus":"fix","fixgeh\\u0061lt":3210}'],
  ["k-schluessel-esc", '{"a":{"\\"fixgehalt":3210}}'],
];
const BETRAG = "(details::text like '%\"abweichungCent\": %' or details::text like '%\"satzCentProStunde\": %' or details::text like '%2500%')";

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
let ORIG;   // ref → { d: md5(details-Text), v: vorher } als Superuser (event_log ist nicht für jede Rolle lesbar)
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.message; } };
const ins = (r, i, ref, aktion, domaene, payload, vn) => db.query(
  `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
   values (now(), 'mt.grenze', $7, $6, $1, $2, $3, $4, $8, $8, $5::jsonb, false, 'verlauf')`,
  [uid(i), `Test ${r}`, r, ref, payload, aktion, domaene, vn]);

beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.mgrenze@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.mgrenze@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
    for (const [fall, d] of DETAILS) await ins(r, i, `mg-${fall}-${r}`, "mg_test", "plan", `{"details":${d}}`, null);
    for (const [fall, v] of KOND) await ins(r, i, `mgk-${fall}-${r}`, "buero_kondition", "lohn", "{}", v);
  }
  ORIG = Object.fromEntries((await q(`select ref_text, md5((payload -> 'details')::text) d, vorher v,
      md5(case when jsonb_typeof(payload -> 'details') = 'object' then (payload -> 'details') - array['abweichungCent', 'satzCentProStunde']
               else payload -> 'details' end::text) o
    from public.event_log where ref_text like 'mg%'`))
    .map((z) => [z.ref_text, z]));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("r3638 DELTA R63 · Masken ohne Abstieg, ohne Stapelüberlauf", () => {
  it("① alle 16 Rollen : 600/5000 Ebenen ohne Fehler, ohne Betrag ohne Recht, mit Recht unverändert", async () => {
    const rot = [];
    for (const r of ROLLEN) {
      const recht = MIT_RECHT.includes(r);
      let d; let k;
      const f = await fehler(() => als(r, async () => {
        d = (await q(`select ref, ${BETRAG} as betrag, details is null as leer, md5(details::text) m, details = '"—"'::jsonb as strich
                        from public.verlauf_seite(p_domaene => 'plan', p_limit => 500) where ref like $1`, [`mg-%-${r}`]))
          .map((z) => ({ ...z, gleich: z.m === ORIG[z.ref].d, fremd: z.strich || z.m === ORIG[z.ref].o }));
      }));
      const f2 = await fehler(() => als(r, async () => {
        k = (await q(`select ref, (vorher like '%3210%' or nachher like '%3210%') as betrag, vorher is null as leer, vorher, nachher
                        from public.verlauf_seite(p_domaene => 'lohn', p_limit => 500) where ref like $1`, [`mgk-%-${r}`]))
          .map((z) => ({ ref: z.ref, betrag: z.betrag, leer: z.leer, gleich: z.vorher === ORIG[z.ref].v && z.nachher === ORIG[z.ref].v }));
      }));
      if (f || f2) { rot.push(`${r}:${f || f2}`); continue; }
      expect(d.length, `${r} sieht ${DETAILS.length} tiefe Zeilen`).toBe(DETAILS.length);
      expect(k.length, `${r} sieht ${KOND.length} Kondition-Zeilen`).toBe(KOND.length);
      expect(d.length).toBe(DETAILS.length);
      for (const z of [...d, ...k]) {
        expect(z.leer, `${r} ${z.ref} nicht leer`).toBe(false);
        if (recht) expect(z.gleich, `${r} ${z.ref} mit Recht unverändert`).toBe(true);
        else {
          expect(z.betrag, `${r} ${z.ref} ohne Betrag`).toBe(false);
          if (z.fremd !== undefined) expect(z.fremd, `${r} ${z.ref} fremde Felder unverändert oder ganz "—"`).toBe(true);
        }
      }
    }
    expect(rot, "Rollen mit Fehler").toEqual([]);
  }, 600000);

  it("② Leistung : Seite mit 200 Einträgen je Form, alt (560300) gegen neu (Median aus 5)", async () => {
    const kette40 = '{"abweichungCent":1,"satzCentProStunde":2,"k":'.repeat(40) + "1" + "}".repeat(40);
    const breit = "{" + Array.from({ length: 150 }, (_, i) => `"k${i}":` + (i % 10 === 0 ? `[{"abweichungCent":${i},"satzCentProStunde":${i},"q":${i}}]` : i)).join(",") + "}";
    const FORMEN = [
      ["flach", '{"abweichungCent":120,"satzCentProStunde":2500,"stunden":8,"maId":"ma-x"}'],
      ["kette40", kette40],
      ["breit150", breit],
      ["tief600", arr(600, '{"abweichungCent":5,"x":1}')],
      ["tief5000", obj(5000, '{"abweichungCent":5,"x":1}')],
      ["lawine", LAWINE],
      ["lawine-betrag", '{"k":[{"abweichungCent":2500}],"s":"' + '\\"'.repeat(2700) + '"}'],
      ["lawine-wert", '{"k":{"abweichungCent":"' + '\\"'.repeat(2700) + '"}}'],   // R63 B3 : auf 8118b141a 13,5–36 s
    ];
    const erg = [];
    for (const [form, d] of FORMEN) {
      await q("delete from public.event_log where domaene = 'perf'");
      await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
               select now() - (g || ' seconds')::interval, 'perf.mg', 'perf', 'mg_perf', $1, 'Perf', 'teamleiter', 'perf-' || g,
                      jsonb_build_object('details', $2::jsonb), false, 'verlauf'
                 from generate_series(1, 200) g`, [SUB.teamleiter, d]);
      const messe = async () => {
        const t = [];
        for (let k = 0; k < 5; k++) {
          const a = performance.now();
          const n = await als("teamleiter", () => q("select count(details)::int n from public.verlauf_seite(p_domaene => 'perf', p_limit => 200)"));
          t.push(performance.now() - a);
          expect(n[0].n).toBe(200);
        }
        return t.sort((x, y) => x - y)[2];
      };
      await messe();
      await db.exec(mig(ALT)); const alt = await messe();
      await db.exec(mig(MIGRATION)); const neu = await messe();
      erg.push(`${form}: alt=${alt.toFixed(1)} neu=${neu.toFixed(1)}`);
      process.stderr.write(`[R3638-GRENZE-LEISTUNG] ${erg[erg.length - 1]}\n`);
      // linear und begrenzt : nie mehr als ein fester Faktor über der alten (flachen) Maske plus Grundkosten
      expect(neu, form).toBeLessThan(alt * 4 + 60);
      if (form.startsWith("lawine")) expect(neu, `${form} unter 100 ms (R63 B3)`).toBeLessThan(100);
    }
    process.stderr.write(`[R3638-GRENZE-LEISTUNG] ms je Seite (200) : ${erg.join(" | ")}\n`);
  }, 600000);
});
