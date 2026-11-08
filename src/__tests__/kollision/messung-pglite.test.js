// ============================================================
//  KOLLISIONS-MESSUNG (29.10.2026, K3-STORAGE, #36 6491071848 / 6491124274 /
//  6491162806 Punkt 3) — scripts/kollision/messung.mjs auf einer PGlite-Base
//  aller Migrationen, mit ERFUNDENEN Spuren :
//   ① jede Abfrage passt die Wache `nurLesend` und laeuft auf dem echten Schema ;
//   ② ereignisse : ref_text × grund × aktion × Tag, plan:praesenz:<Woche> und
//     demo: gefaltet ;
//   ③ beiseite : je Schluessel und Grund die ECHTEN KANDIDATEN (beiseitegelegt,
//     danach nichts) — wiederhergestellt / zusammengefuehrt loesen, verworfen
//     zaehlt eigens, ein anderes Konto loest nicht ;
//   ④ abbruch : wohin ein Abbruch fuehrt ; kv, tabellen, spuren ;
//   ⑤ rangliste und raten ; ⑥ der Laeufer : Erlaubnisliste, read only,
//     nichts Schreibendes geht hinaus, kein Token in Fehlern ; die Ausgabe traegt
//     keine uid und keinen Wert.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { abfragen, nurLesend, rangliste, raten, lesen, messen, STAGING, PRODUKTION, domaeneVon } from "../../../scripts/kollision/messung.mjs";

let db;
const Q = abfragen(7);
const lauf = async (sql) => (await db.query(nurLesend(sql))).rows;
const A = "00000000-0000-4000-8000-00000000c0a1", B = "00000000-0000-4000-8000-00000000c0b2";
const vor = (h) => new Date(Date.now() - h * 3.6e6).toISOString();
async function ereignis(aktion, ref, grund, akteur, h) {
  await db.query(`insert into public.event_log (am, typ, domaene, aktion, akteur, ref_text, grund, quelle_key)
    values ($1, 'system.' || $2, 'system', $2, $3, $4, $5, 'verlauf')`, [vor(h), aktion, akteur, ref, grund]);
}
const kv = (key, value, version, h = 1) => db.query(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, $3, $4)
  on conflict (key) do update set value = excluded.value, version = excluded.version, updated_at = excluded.updated_at`, [key, value, version, vor(h)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // Kollisionen, wie die App sie schreibt (storage.js : ausstandAbbruchSpur / ausstandAutomatischSpur / ausstandSpur)
  for (let i = 0; i < 5; i++) await ereignis("ausstand_nachsenden_abgebrochen", "state:dokumente", "kollision", A, 30 + i);
  await ereignis("ausstand_automatisch_zusammengefuehrt", "state:dokumente", "kollision", A, 29);
  await ereignis("ausstand_nachsenden_abgebrochen", "state:dossiers", "kollision", B, 20);
  await ereignis("ausstand_nachsenden_abgebrochen", "plan:praesenz:2026-W44", "kollision", A, 10);
  await ereignis("ausstand_nachsenden_abgebrochen", "plan:praesenz:2026-W45", "kollision", B, 9);
  await ereignis("ausstand_nachsenden_abgebrochen", "demo:plan:praesenz:2026-W45", "kollision", B, 9);
  for (let i = 0; i < 3; i++) await ereignis("ausstand_automatisch_zusammengefuehrt", "state:eventlog_stand", "kollision", B, 50 + i);
  // beiseitegelegt : stammdaten 3× — A legt beiseite, stellt wieder her, legt erneut beiseite, stellt spaeter
  // wieder her (beide aufgeloest) ; B legt beiseite, nur A stellt wieder her : das loest B NICHT (anderes Geraet/Konto)
  await ereignis("ausstand_automatisch_beiseitegelegt", "app:stammdaten", "verweigert", A, 70);
  await ereignis("ausstand_wiederhergestellt", "app:stammdaten", "verweigert", A, 69);
  await ereignis("ausstand_automatisch_beiseitegelegt", "app:stammdaten", "verweigert", A, 68);
  await ereignis("ausstand_automatisch_beiseitegelegt", "app:stammdaten", "verweigert", B, 40);
  await ereignis("ausstand_wiederhergestellt", "app:stammdaten", "verweigert", A, 39);
  await ereignis("ausstand_automatisch_beiseitegelegt", "state:notifv2", "verweigert", A, 20);
  await ereignis("ausstand_verworfen", "state:notifv2", "verweigert", A, 19);
  await ereignis("ausstand_automatisch_beiseitegelegt", "state:lohnsaetze", "kollision", B, 5);
  await ereignis("ausstand_automatisch_zusammengefuehrt", "state:lohnsaetze", "kollision", B, 4);
  // ausserhalb des Fensters : zaehlt nicht
  await ereignis("ausstand_nachsenden_abgebrochen", "state:dokumente", "kollision", A, 24 * 9);
  // KV
  await kv("state:dokumente", JSON.stringify([{ id: "d1", geheim: "WERT-DARF-NICHT-RAUS" }]), 5207);
  await kv("state:dossiers", "[]", 40);
  await kv("plan:praesenz:2026-W44", "{}", 12, 30);
  await kv("plan:praesenz:2026-W45", "{}", 7, 2);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Kollisions-Messung · Abfragen auf dem echten Schema", () => {
  it("① jede Abfrage passt die Wache und laeuft", async () => {
    for (const [name, sql] of Object.entries(Q)) {
      expect(() => nurLesend(sql), name).not.toThrow();
      await expect(lauf(sql), name).resolves.toBeDefined();
    }
  });

  it("② ereignisse : gefaltet, je Tag, Fenster 7 Tage", async () => {
    const r = await lauf(Q.ereignisse);
    const summe = (s, a) => r.filter((z) => z.schluessel === s && (!a || z.aktion === a)).reduce((n, z) => n + z.n, 0);
    expect(summe("state:dokumente", "ausstand_nachsenden_abgebrochen")).toBe(5);   // der 9 Tage alte zaehlt nicht
    expect(summe("plan:praesenz:<Woche>")).toBe(2);
    expect(summe("demo:plan:praesenz:<Woche>")).toBe(1);
    expect(summe("state:eventlog_stand")).toBe(3);
    expect(r.every((z) => z.tag && z.grund && z.aktion)).toBe(true);
  });

  it("③ beiseite : echte Kandidaten je Schluessel und Grund", async () => {
    const r = await lauf(Q.beiseite);
    const z = (s) => r.find((x) => x.schluessel === s);
    expect(z("app:stammdaten")).toMatchObject({ grund: "verweigert", beiseitegelegt: 3, aufgeloest: 2, erneut_beiseite: 0, echte_kandidaten: 1, verworfen: 0, geraete_konten: 2 });
    expect(z("state:notifv2")).toMatchObject({ beiseitegelegt: 1, verworfen: 1, echte_kandidaten: 0 });
    expect(z("state:lohnsaetze")).toMatchObject({ grund: "kollision", aufgeloest: 1, echte_kandidaten: 0 });
    expect(r.reduce((n, x) => n + x.echte_kandidaten, 0)).toBe(1);
  });

  it("④ abbruch, kv, tabellen, spuren", async () => {
    const ab = await lauf(Q.abbruch);
    expect(ab.find((x) => x.schluessel === "state:dokumente" && x.danach === "ausstand_automatisch_zusammengefuehrt").n).toBe(5);
    expect(ab.find((x) => x.schluessel === "state:dossiers").danach).toBe("(ohne Spur)");
    const k = await lauf(Q.kv);
    const p = k.find((x) => x.schluessel === "plan:praesenz:<Woche>");
    expect(p).toMatchObject({ schluessel_n: 2, version_max: 12, version_summe: 19 });
    expect(k.find((x) => x.schluessel === "state:dokumente").version_max).toBe(5207);
    const t = await lauf(Q.tabellen);
    expect(t.map((x) => x.tabelle)).toEqual(expect.arrayContaining(["dossiers", "plan_praesenz", "event_log"]));
    expect(t.find((x) => x.tabelle === "event_log").geaendert).toBeGreaterThanOrEqual(20);
    const [s] = await lauf(Q.spuren);
    expect(s).toMatchObject({ ausstand_kollision: 15, quittungen_tabelle: true, quittungen_zeilen: 0 });
    expect(s.ausstand_ereignisse).toBe(22);
  });

  it("⑤ rangliste : Kollisionen × Schreiber × Groesse ; raten aus zwei Laeufen", async () => {
    const welt = { ereignisse: await lauf(Q.ereignisse), schreiber: await lauf(Q.schreiber), kv: await lauf(Q.kv) };
    const r = rangliste(welt);
    expect(r[0].domaene).toBe("dokumente");
    expect(r.find((x) => x.domaene === "praesenz")).toMatchObject({ kollisionen: 2, schreiber: 2 });
    expect(domaeneVon("demo:plan:praesenz:<Woche>")).toBe("demo:praesenz");
    expect(r.find((x) => x.domaene === "demo:praesenz")).toMatchObject({ kollisionen: 1 });
    expect(raten({ am: "2026-10-29T08:00:00Z", kv: [{ schluessel: "state:dokumente", version_summe: 5000 }] },
      { am: "2026-10-29T10:00:00Z", kv: [{ schluessel: "state:dokumente", version_summe: 5207 }] })).toEqual({ "state:dokumente": 103.5 });
  });

  it("⑥ der Laeufer : Erlaubnisliste, read only, Wache vor dem Netz, nichts Geheimes in der Ausgabe", async () => {
    const gesendet = [];
    const fetchFn = async (url, init) => { gesendet.push({ url, body: JSON.parse(init.body) });
      return { ok: true, text: async () => JSON.stringify((await db.query(JSON.parse(init.body).query.replace(/^begin transaction read only; /, "").replace(/; rollback;$/, ""))).rows) }; };
    await expect(lesen("abcdefghijklmnopqrst", "select 1", { token: "t", fetchFn })).rejects.toThrow(/nicht erlaubt/);
    await expect(lesen(STAGING, "delete from public.app_state", { token: "t", fetchFn })).rejects.toThrow(/nurLesend/);
    await expect(lesen(STAGING, "select 1; delete from public.app_state", { token: "t", fetchFn })).rejects.toThrow(/nurLesend/);
    expect(gesendet).toHaveLength(0);
    const aus = await messen(PRODUKTION, { lesenFn: (ref, sql) => lesen(ref, sql, { token: "geheim-token", fetchFn }) });
    expect(gesendet.every((g) => g.body.read_only === true && /^begin transaction read only; /.test(g.body.query) && /; rollback;$/.test(g.body.query))).toBe(true);
    expect(gesendet.every((g) => g.url.includes(PRODUKTION))).toBe(true);
    const text = JSON.stringify(aus);
    expect(text).not.toMatch(/WERT-DARF-NICHT-RAUS|geheim-token|c0a1|c0b2/);
    expect(aus.rangliste[0].domaene).toBe("dokumente");
    const kaputt = async () => ({ ok: false, text: async () => "denied Bearer abc.def" });
    await expect(lesen(STAGING, "select 1", { token: "abc.def", fetchFn: kaputt })).rejects.toThrow(/Bearer …/);
  });

  it.each([["insert into t values (1)"], ["update t set a = 1"], ["select 1; drop table t"], ["with x as (delete from t returning 1) select 1"],
    ["select set_config('role', 'x', false)"], ["select pg_sleep(1)"], ["set role postgres"], ["select nextval('s')"]])(
    "Wache refuse : %s", (sql) => { expect(() => nurLesend(sql)).toThrow(); });
  it("Wache laesst Texte mit Schreibwoertern durch", () => { expect(() => nurLesend("select 'delete; update' w")).not.toThrow(); });
});
