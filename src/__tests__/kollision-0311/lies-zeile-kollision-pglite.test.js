// ============================================================
//  KOLLISION 03.11.2026 — LESEN JE ZEILE für state:dokumente und state:conf2
//  (Migration 20261103120800_kollision_lies_zeile.sql, src/lib/liesZeile.js).
//
//  BEFUND : geschrieben wird je Zeile (dokumente_zeilen_setzen, kv_zeilen_setzen :
//  CAS je Fiche/Eintrag über `alt`), gelesen aber der GANZE Schlüssel ; jede
//  Zeile hebt die Version des ganzen Schlüssels. Diese Bank beweist, mit dem
//  echten supabase.js + storage.js (Gerät A) gegen PGlite mit ALLEN Migrationen
//  und einem zweiten Konto (Gerät B, die Tür direkt mit seinen Rechten) :
//   ① die Migration schaltet lies_zeile.<d> NUR bei Parität 0, füllt die Form,
//     prüft die Lese-Parität ; Abweichung / « aus » vom Betrieb → bleibt ;
//   ② dokumente : A liest aus den Zeilen (kein Blob), B schreibt eine ANDERE
//     Fiche, A (Version veraltet) schreibt seine → 0 Kollision, 0 Verlust, kein
//     ganzer Wert vom Client ; dieselbe Fiche → Kollision wie vorher ;
//   ③ conf2 : dasselbe je Eintrag (Woche_Person) ;
//   ④ die Garde trg_15y_conf2_vorbei hält auf dem Weg JE ZEILE
//     (kv_zeilen_setzen, SECURITY INVOKER, schreibt app_state) : der
//     Mitarbeiter wird mit dem Wortlaut abgewiesen, Zeilen und KV unverändert ;
//     kommende Schicht und Einsatzleitung : geht ;
//   ⑤ Messung (nicht bindend) : Lesen Blob vs Zeilen, Schreiben einer Fiche.
//  ERFUNDENE DATEN (Musterstadt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { teilAendern } from "../droits-fuites/_teil-schreiben.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "00000000-0000-4000-8000-0000000c0311";    // Disposition, Gerät A (Browser)
const B = "00000000-0000-4000-8000-0000000c0312";    // Disposition, Gerät B
const EL = "00000000-0000-4000-8000-0000000c0313";   // Einsatzleitung
const MA = "00000000-0000-4000-8000-0000000c0314";   // Mitarbeiterin Anna
const DK = "state:dokumente", CK = "state:conf2", NK = "state:notifv2";
const MIG = "20261103120800_kollision_lies_zeile.sql";
const WORTLAUT = "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";

const roh = async (t, p) => (await G.db.query(t, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (t, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(t, p)).rows : G.db.exec(t); };
async function alsKonto(sub, fn) {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return await fn(); } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zeile = async (k) => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return { wert: JSON.parse(r[0].value), text: r[0].value, v: Number(r[0].version) }; };
const zeilen = async (k) => Object.fromEntries((await admin("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null", [k])).map((z) => [z.eintrag_id, z.daten]));
const alsText = (zl) => zl.map((x) => ({ ...x, neu: x.neu == null ? null : JSON.stringify(x.neu) }));
const tuerSql = { [DK]: "select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [CK]: "select public.kv_zeilen_setzen($1, $2::jsonb) r" };
const tuerVon = (sub, key, zl) => alsKonto(sub, async () => {
  try { return (await roh(tuerSql[key], [key, JSON.stringify(alsText(zl))]))[0].r; }
  catch (e) { return { fehler: String(e.message || e) }; }
});
const lesungen = () => G.protokoll.filter((p) => ["kv_zeilen_lesen", "kv_zeilen_neu_lesen"].includes(p.rpc));   // Z1 24.12 : la porte « seulement ce qui est neuf » (20261224006600) d'abord
const blobLesungen = (key) => G.protokoll.filter((p) => (p.tabelle === "app_state" && p.op === "select" && (!key || p.key === key))
  || ["kv_tabellen_lesen", "kv_tabellen_lesen_versioniert", "app_state_eigen_lesen"].includes(p.rpc));
const ganzVomClient = (key) => G.protokoll.filter((p) => (p.tabelle === "app_state" && p.op !== "select" && (!p.key || p.key === key))
  || (["dokument_setzen", "app_state_setzen_mit_entfernen", "app_state_eigen_schreiben"].includes(p.rpc) && (!p.key || p.key === key)));
const tueren = (key) => G.protokoll.filter((p) => ["dokumente_zeilen_setzen", "kv_zeilen_setzen"].includes(p.rpc) && p.key === key);

const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-00" + i,
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "Musterstadt " + i } }, verlauf: [], ...extra });
const D0 = () => [dok(1), dok(2), dok(3), dok(4)];
const setzeDok = (l, d) => l.map((x) => (x.id === d.id ? d : x));

const tag = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const schicht = (d, st, ts) => ({ v: `${d}|07:00-15:00|B|T|F`, st, ts: ts || new Date().toISOString(), snap: { b: "B", d, f: "F", t: "T", u: "07:00-15:00" }, quelle: "app" });
const WA = "02.11-08.11.26_anna", WB = "02.11-08.11.26_bert";
const C0 = () => ({
  [WA]: { ts: "2026-11-02T08:00:00.000Z", schichten: { "b1:t1:p1": schicht(tag(-3), "offen", "2026-11-02T08:00:00.000Z"), "b2:t1:p1": schicht(tag(2), "offen", "2026-11-02T08:00:00.000Z") } },
  [WB]: { ts: "2026-11-02T08:00:00.000Z", schichten: { "b3:t1:p1": schicht(tag(2), "offen", "2026-11-02T08:00:00.000Z") } },
});
const N0 = () => [{ id: "n-1", text: "Probe Musterstadt", an: "anna" }, { id: "n-2", text: "Zweite", an: "bert" }];

const KARTE = { "schreib_zeile.dokumente": "ein", "schreib_zeile.bestaetigungen": "ein", "schreib_zeile.notifv2": "ein" };
const LIES = { "lies_zeile.dokumente": "ein", "lies_zeile.bestaetigungen": "ein", "lies_zeile.notifv2": "ein" };
let S, BF;
async function karte(k) {
  BF._readFromFuerBank(k);
  await admin(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(k)]);
}
const migSpielen = async () => admin(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8"));
const leseKarte = async () => (await admin("select value from public.app_config where key = 'read_from'", []))[0].value;
const vergessen = () => { S._resetFuerTests && S._resetFuerTests(); window.storage._zeileFuerBank && window.storage._zeileFuerBank(); window.storage._eintragFuerBank && window.storage._eintragFuerBank(); window.storage._lesePufferFuerBank && window.storage._lesePufferFuerBank(); };
/** Neuer Stand am Server, Zeilen und Form neu (Runbook), Browser vergisst. */
async function neu(key, wert, d) {
  await admin("delete from public.kv_zeilen where schluessel = $1", [key]);
  await admin("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(wert), key]);
  await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
  await admin("select public.kv_zeilen_form_rueckfuellen($1)", [d]);
  vergessen();
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, m] of [[A, "a@k0311.test"], [B, "b@k0311.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh("insert into auth.users (id, email) values ($1, 'el@k0311.test'), ($2, 'ma@k0311.test')", [EL, MA]);
  await roh("insert into public.profiles (id, email, role, drole, name, mitarbeiter_id) values ($1, 'el@k0311.test', 'disposition', 'einsatzleiter', 'Erik', null), ($2, 'ma@k0311.test', 'mitarbeiter', null, 'Anna', 'anna-k0311')", [EL, MA]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ firma: "Wily", schreibrechte: {}, mitarbeiter: [{ id: "anna-k0311", name: "Anna", email: "ma@k0311.test", tel: "1" }] })]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  for (const [k, w] of [[DK, D0()], [CK, C0()], [NK, N0()]]) {
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(w)]);
  }
  await roh("select public.kv_spiegel_angleichen('dokumente', true)");
  await roh("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
  G.sub = A;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  BF = await import("../../data/backendFlag.js");
  await import("../../lib/dokument/zeilenTuer.js");   // wie ablage.js : die Tür der dokumente
  await import("../../lib/umzug/d6Anmelden.js");      // wie main.jsx : die Tür von state:conf2 (bestaetigungen)
  S.setDemo(false);
  for (let i = 0; i < 40 && typeof window.storage._liesZeileFuerBank !== "function"; i++) await new Promise((r) => setTimeout(r, 25));
  await ruhe();
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("KOLLISION 03.11 · Lesen je Zeile (dokumente, conf2)", { timeout: 300000 }, () => {
  it("① Migration : Manifest, nur Schalter (keine Funktion, kein Recht, keine Daten), rejouable", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    for (const s of ["BEFUND", "WAS", "ROLLBACK", "lies_zeile.", "kv_zeilen_paritaet", "kv_zeilen_lese_paritaet", "trg_15y_conf2_vorbei"]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/create (or replace )?(function|table|policy|trigger)|grant |revoke |role_permissions|delete from|drop /i);
    expect(code).not.toMatch(/(insert into|update) public\.(app_state|kv_zeilen)\b/i);
    expect(code.match(/update public\.app_config/g).length).toBe(2);   // EIN und, bei Lese-Abweichung, zurück
  });

  it("① Migration : schaltet conf2 bei Parität 0, füllt die Form, Lese-Parität 0 ; Abweichung und « aus » vom Betrieb bleiben ; dokumente/notifv2 nie", async () => {
    await karte({});
    await migSpielen();
    expect(Object.keys(await leseKarte()).filter((k) => k.startsWith("lies_zeile."))).toEqual([]);
    for (const [k, d] of [[DK, "dokumente"], [CK, "bestaetigungen"], [NK, "notifv2"]]) {
      await karte(KARTE);
      await admin("delete from public.kv_zeilen where schluessel = $1", [k]);
      await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
    }
    // Abweichung (eine Zeile fehlt) : bleibt aus
    await admin("delete from public.kv_zeilen where schluessel = $1 and eintrag_id = $2", [CK, WB]);
    await migSpielen();
    expect(await leseKarte()).toEqual(KARTE);
    await admin("select public.kv_zeilen_rueckfuellen('bestaetigungen', true)", []);
    // « aus » vom Betrieb : bleibt
    await karte({ ...KARTE, "lies_zeile.bestaetigungen": "aus" });
    await migSpielen();
    expect((await leseKarte())["lies_zeile.bestaetigungen"]).toBe("aus");
    // Parität 0, nichts gesetzt : EIN, Form da, Lese-Parität 0 ; dokumente und notifv2 nicht
    await karte(KARTE);
    await migSpielen();
    const rf = await leseKarte();
    expect(rf).toEqual({ ...KARTE, "lies_zeile.bestaetigungen": "ein" });
    expect(await admin("select public.kv_zeilen_lese_paritaet('bestaetigungen') p", []).then((r) => r[0].p)).toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0, lies_zeile_an: true });
    await migSpielen();
    expect(await leseKarte(), "rejouable").toEqual(rf);
    const t = await alsKonto(B, () => roh("select key, quelle, grund from public.kv_zeilen_lesen($1::text[])", [[DK, CK, NK]]));
    expect(t.map((x) => [x.key, x.quelle, x.grund])).toEqual([[DK, "blob", "aus"], [CK, "zeilen", null], [NK, "blob", "aus"]]);
    // die Lese-Tür kann dokumente und notifv2, sobald jemand umlegt (Parität der Lesung = 0)
    for (const d of ["dokumente", "notifv2"]) {
      await karte({ ...rf, ["lies_zeile." + d]: "ein" });
      await admin("select public.kv_zeilen_form_rueckfuellen($1)", [d]);
      expect(await admin("select public.kv_zeilen_lese_paritaet($1) p", [d]).then((r) => r[0].p), d).toMatchObject({ gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
    }
  });

  describe("② state:dokumente", () => {
    for (const lies of [true, false]) it(`lies_zeile ${lies ? "EIN : A liest aus den Zeilen" : "AUS : A liest den Blob"} ; B schreibt eine ANDERE Fiche ; A (Version veraltet) schreibt seine → 0 Kollision, 0 Verlust, nichts Ganzes vom Client`, async () => {
      await karte(lies ? { ...KARTE, ...LIES } : KARTE);
      await neu(DK, D0(), "dokumente");
      G.protokoll.length = 0;
      const liste = await S.sGet(DK, []);
      expect(liste).toEqual(D0());
      if (lies) {
        expect(lesungen().map((p) => p.status), "aus den Zeilen gelesen").toEqual([200]);
        expect(blobLesungen(DK), "kein Blob").toEqual([]);
      } else expect(lesungen(), "AUS : die Lese-Tür wird nicht gefragt").toEqual([]);
      const v0 = (await zeile(DK)).v;
      expect(S.gelesenVersion(DK)).toEqual({ da: true, v: v0 });
      // B, zur selben Zeit : Fiche 1 und eine Geburt
      const vonB = dok(1, { zustand: "abgelehnt" });
      expect(await tuerVon(B, DK, [{ teil: "", id: "dok-1", alt: dok(1), neu: vonB }, { teil: "", id: "dok-9", alt: null, neu: dok(9) }])).toMatchObject({ ok: true });
      expect((await zeile(DK)).v).toBeGreaterThan(v0);
      // A, mit der Version von vorher : Fiche 3 (Geste mit dok) und dann Fiche 4 (ganze Liste ohne dok)
      G.protokoll.length = 0;
      const vonA = dok(3, { zustand: "unterschrieben" });
      const e1 = await S.sSet(DK, setzeDok(liste, vonA), { dok: vonA }).then(() => null, (x) => x);
      expect(e1 && String(e1.message || e1), "0 Kollision").toBeNull();
      const nach1 = await S.sGet(DK, []);
      const vonA2 = dok(4, { felder: { a: { wert: "Musterstadt Süd" } } });
      const e2 = await S.sSet(DK, setzeDok(nach1, vonA2)).then(() => null, (x) => x);
      expect(e2 && String(e2.message || e2), "0 Kollision").toBeNull();
      expect(tueren(DK).map((p) => p.status), "beide durch die Tür").toEqual([200, 200]);
      expect(ganzVomClient(DK), "kein ganzer Wert, kein dokument_setzen mit Version vom Client").toEqual([]);
      const z = (await zeile(DK)).wert;
      expect(z).toEqual([vonB, dok(2), vonA, vonA2, dok(9)]);
      const kz = await zeilen(DK);
      expect(Object.keys(kz).sort()).toEqual(["dok-1", "dok-2", "dok-3", "dok-4", "dok-9"]);
      expect(kz["dok-1"]).toEqual(vonB);
      expect(kz["dok-3"]).toEqual(vonA);
      // neu lesen : aus den Zeilen, alles da
      vergessen(); G.protokoll.length = 0;
      expect(await S.sGet(DK, [])).toEqual(z);
      if (lies) expect(blobLesungen(DK)).toEqual([]);
      expect(await admin("select public.kv_zeilen_paritaet('dokumente') p", []).then((r) => r[0].p)).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
      if (lies) expect(await admin("select public.kv_zeilen_lese_paritaet('dokumente') p", []).then((r) => r[0].p)).toMatchObject({ gleich: 1, abweichend: 0, form_fehlt: 0 });
    });

    it("DIESELBE Fiche : Kollision erkannt und genannt, nichts überschrieben", async () => {
      await karte({ ...KARTE, ...LIES });
      await neu(DK, D0(), "dokumente");
      const liste = await S.sGet(DK, []);
      const vonB = dok(2, { zustand: "gesendet" });
      expect(await tuerVon(B, DK, [{ teil: "", id: "dok-2", alt: dok(2), neu: vonB }])).toMatchObject({ ok: true });
      const vorher = await zeile(DK), zVorher = await zeilen(DK);
      G.protokoll.length = 0;
      const vonA = dok(2, { zustand: "abgelehnt" });
      const e = await S.sSet(DK, setzeDok(liste, vonA), { dok: vonA }).then(() => null, (x) => x);
      expect(e && e.kollision, String(e)).toBe(true);
      expect(e.zeilenKonflikt).toMatchObject({ id: "dok-2" });
      expect(ganzVomClient(DK), "kein Rückfall auf den ganzen Wert").toEqual([]);
      expect(await zeile(DK)).toEqual(vorher);
      expect(await zeilen(DK)).toEqual(zVorher);
      // B und ein drittes Gerät gleichzeitig an derselben Fiche, beide von derselben Lesung : genau einer gewinnt
      const [r1, r2] = await Promise.all([
        tuerVon(B, DK, [{ teil: "", id: "dok-3", alt: dok(3), neu: dok(3, { zustand: "B" }) }]),
        tuerVon(EL, DK, [{ teil: "", id: "dok-3", alt: dok(3), neu: dok(3, { zustand: "EL" }) }]),
      ]);
      expect([r1.ok, r2.ok].filter(Boolean)).toHaveLength(1);
      expect([r1, r2].find((r) => !r.ok)).toMatchObject({ ok: false, grund: "konflikt", id: "dok-3" });
    });

    it("lies_zeile AUS (Rollback) : derselbe Wert aus dem Blob, die Lese-Tür wird nicht gefragt", async () => {
      await karte({ ...KARTE, ...LIES });
      await neu(DK, D0(), "dokumente");
      const ausZeilen = await S.sGet(DK, []);
      await karte(KARTE); vergessen(); G.protokoll.length = 0;
      expect(await S.sGet(DK, [])).toEqual(ausZeilen);
      expect(lesungen()).toEqual([]);
      expect(blobLesungen(DK).length).toBeGreaterThan(0);
    });
    it("Rest (nicht diese Migration) : ein Wert OHNE gelesene Basis (Kopie) nimmt die Tür nicht — Version des Schlüssels, Kollision trotz anderer Fiche", async () => {
      await karte({ ...KARTE, ...LIES, "dokumente:cas": "fiche" });
      await neu(DK, D0(), "dokumente");
      const liste = await S.sGet(DK, []);
      expect(await tuerVon(B, DK, [{ teil: "", id: "dok-1", alt: dok(1), neu: dok(1, { zustand: "abgelehnt" }) }])).toMatchObject({ ok: true });
      G.protokoll.length = 0;
      const kopie = JSON.parse(JSON.stringify(liste));   // z. B. aus dokument_lesen / einer Kette / kopfStand — keine Knoten aus sGet
      const geburt = dok(7);
      const e = await S.sSet(DK, [...kopie, geburt], { dok: geburt }).then(() => null, (x) => x);
      expect(e && String(e.message || e), "0 Kollision (kollision/dokumente-tuer)").toBeNull();
      expect(tueren(DK).map((p) => p.status), "durch die Tür").toEqual([200]);
      expect(G.protokoll.some((p) => p.rpc === "dokument_setzen"), "kein dokument_setzen vom Client").toBe(false);
      expect((await zeile(DK)).wert).toEqual([dok(1, { zustand: "abgelehnt" }), dok(2), dok(3), dok(4), geburt]);
    });
  });

  describe("③ state:conf2 (bestaetigungen)", () => {
    for (const lies of [true, false]) it(`lies_zeile ${lies ? "EIN : A liest aus den Zeilen" : "AUS : A liest den Blob"} ; B ändert einen ANDEREN Eintrag ; A (Version veraltet) schreibt → 0 Kollision, 0 Verlust`, async () => {
      await karte(lies ? { ...KARTE, ...LIES } : KARTE);
      await neu(CK, C0(), "bestaetigungen");
      G.protokoll.length = 0;
      const w = await S.sGet(CK, {});
      expect(w).toEqual(C0());
      if (lies) {
        expect(lesungen().map((p) => p.status)).toEqual([200]);
        expect(blobLesungen(CK), "weder Blob noch kv_tabellen").toEqual([]);
      } else expect(lesungen()).toEqual([]);
      const v0 = (await zeile(CK)).v;
      const vonB = { ...w[WB], schichten: { "b3:t1:p1": { ...w[WB].schichten["b3:t1:p1"], st: "bestaetigt" } } };
      expect(await tuerVon(B, CK, [{ teil: "", id: WB, alt: w[WB], neu: vonB }])).toMatchObject({ ok: true });
      expect((await zeile(CK)).v).toBe(v0 + 1);
      G.protokoll.length = 0;
      const vonA = { ...w[WA], schichten: { ...w[WA].schichten, "b2:t1:p1": { ...w[WA].schichten["b2:t1:p1"], st: "abgelehnt" } } };
      const e = await S.sSet(CK, { ...w, [WA]: vonA }).then(() => null, (x) => x);
      expect(e && String(e.message || e), "0 Kollision").toBeNull();
      expect(tueren(CK).map((p) => p.status)).toEqual([200]);
      expect(ganzVomClient(CK)).toEqual([]);
      const z = (await zeile(CK)).wert;
      expect(z).toEqual({ [WA]: vonA, [WB]: vonB });
      expect(await zeilen(CK)).toEqual({ [WA]: vonA, [WB]: vonB });
      vergessen(); G.protokoll.length = 0;
      expect(await S.sGet(CK, {})).toEqual(z);
      if (lies) expect(blobLesungen(CK)).toEqual([]);
    });

    it("DERSELBE Eintrag : Kollision erkannt, nichts überschrieben", async () => {
      await karte({ ...KARTE, ...LIES });
      await neu(CK, C0(), "bestaetigungen");
      const w = await S.sGet(CK, {});
      const vonB = { ...w[WA], ts: "2026-11-03T09:00:00.000Z" };
      expect(await tuerVon(B, CK, [{ teil: "", id: WA, alt: w[WA], neu: vonB }])).toMatchObject({ ok: true });
      const vorher = await zeile(CK), zVorher = await zeilen(CK);
      G.protokoll.length = 0;
      const vonA = { ...w[WA], schichten: { ...w[WA].schichten, "b2:t1:p1": { ...w[WA].schichten["b2:t1:p1"], st: "bestaetigt" } } };
      const e = await S.sSet(CK, { ...w, [WA]: vonA }).then(() => null, (x) => x);
      expect(e && e.kollision, String(e)).toBe(true);
      expect(ganzVomClient(CK)).toEqual([]);
      expect(await zeile(CK)).toEqual(vorher);
      expect(await zeilen(CK)).toEqual(zVorher);
    });
  });

  describe("④ die Garde « Schicht vorbei » auf dem Weg je Zeile", () => {
    const mitSt = (w, sk, st) => ({ ...w[WA], schichten: { ...w[WA].schichten, [sk]: { ...w[WA].schichten[sk], st, ts: new Date().toISOString() } } });
    // DROITS-FUITES B1 (06.11.2026, 20261106120000) : state:conf2 est cachée à la Mitarbeiterin (part « ma »).
    // La porte des lignes lui répond « aus/eigen » (seconde sûreté, le client ne la prend pas : zeileEigen) ;
    // elle écrit sur SA part (app_state_eigen_schreiben) — la garde « Schicht vorbei » y juge pareil.
    const maTeil = (fn) => teilAendern(G.db, (f) => alsKonto(MA, f), CK, fn);
    it("Mitarbeiterin über kv_zeilen_setzen : « aus/eigen », nichts gebucht ; über ihre Part : vergangene Schicht → abgewiesen mit dem Wortlaut", async () => {
      await karte({ ...KARTE, ...LIES });
      await neu(CK, C0(), "bestaetigungen");
      const w = (await zeile(CK)).wert;
      const vorher = await zeile(CK), zVorher = await zeilen(CK);
      const r = await tuerVon(MA, CK, [{ teil: "", id: WA, alt: w[WA], neu: mitSt(w, "b1:t1:p1", "bestaetigt") }]);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: false, grund: "aus", eigen: true });
      expect(await zeile(CK)).toEqual(vorher);
      expect(await zeilen(CK), "keine Zeile gebucht").toEqual(zVorher);
      const r2 = await maTeil((t) => ({ ...t, [WA]: mitSt(t, "b1:t1:p1", "bestaetigt") }));
      expect(r2.message, JSON.stringify(r2)).toContain(WORTLAUT);
      expect(await zeile(CK)).toEqual(vorher);
      // entfernen ist auch ändern
      const r3 = await maTeil((t) => ({ ...t, [WA]: { ...t[WA], schichten: { "b2:t1:p1": t[WA].schichten["b2:t1:p1"] } } }));
      expect(r3.message, JSON.stringify(r3)).toContain(WORTLAUT);
      expect(await zeile(CK)).toEqual(vorher);
    });

    it("Mitarbeiterin, KOMMENDE Schicht über ihre Part : geht ; Einsatzleitung, vergangene Schicht über die Zeile : geht", async () => {
      await karte({ ...KARTE, ...LIES });
      await neu(CK, C0(), "bestaetigungen");
      const w = (await zeile(CK)).wert;
      const kommend = mitSt(w, "b2:t1:p1", "bestaetigt");
      const r1 = await maTeil((t) => ({ ...t, [WA]: kommend }));
      expect(r1, JSON.stringify(r1)).toMatchObject({ ok: true });
      expect((await zeile(CK)).wert[WA]).toEqual(kommend);
      expect((await zeile(CK)).wert[WB], "le fil de Bert intact").toEqual(w[WB]);
      const w2 = (await zeile(CK)).wert;
      const nachtraeglich = mitSt(w2, "b1:t1:p1", "bestaetigt");
      const r2 = await tuerVon(EL, CK, [{ teil: "", id: WA, alt: w2[WA], neu: nachtraeglich }]);
      expect(r2, JSON.stringify(r2)).toMatchObject({ ok: true });
      expect((await zeile(CK)).wert[WA]).toEqual(nachtraeglich);
      expect((await zeilen(CK))[WA]).toEqual(nachtraeglich);
    });

    it("die Tür bleibt SECURITY INVOKER und schreibt app_state (die Garde sieht jede Zeile)", async () => {
      const d = await admin("select proname, prosecdef from pg_proc where proname in ('kv_zeilen_setzen', 'dokumente_zeilen_setzen') order by 1", []);
      expect(d).toEqual([{ proname: "dokumente_zeilen_setzen", prosecdef: false }, { proname: "kv_zeilen_setzen", prosecdef: false }]);
      const t = await admin("select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15y_conf2_vorbei' and tgenabled <> 'D'", []);
      expect(t).toHaveLength(1);
    });
  });

  it("⑤ Messung (PGlite, nicht bindend) : dokumente ~1 Mo, Lesen Blob vs Zeilen, Schreiben einer Fiche mit/ohne Form", async () => {
    const gross = Array.from({ length: 140 }, (_, i) => dok(100 + i, { felder: Object.fromEntries(Array.from({ length: 30 }, (_, j) => ["f" + j, { wert: "Musterstadt ".repeat(20) + i + "/" + j }])) }));
    const mess = {};
    for (const lies of [false, true]) {
      await karte(lies ? { ...KARTE, ...LIES } : KARTE);
      await neu(DK, gross, "dokumente");
      const N = 5;
      const m = await alsKonto(B, async () => {
        let t0 = performance.now();
        for (let i = 0; i < N; i++) await roh("select value from public.app_state where key = $1", [DK]);
        const blob = (performance.now() - t0) / N;
        t0 = performance.now(); let q = null;
        for (let i = 0; i < N; i++) q = (await roh("select quelle from public.kv_zeilen_lesen($1::text[])", [[DK]]))[0].quelle;
        const zl = (performance.now() - t0) / N;
        t0 = performance.now();
        let cur = gross[0];
        for (let i = 0; i < N; i++) { const nx = { ...cur, zustand: "z" + i }; await roh(tuerSql[DK], [DK, JSON.stringify(alsText([{ teil: "", id: cur.id, alt: cur, neu: nx }]))]); cur = nx; }
        return { quelle: q, ms_blob: +blob.toFixed(1), ms_zeilen: +zl.toFixed(1), ms_fiche_schreiben: +((performance.now() - t0) / N).toFixed(1) };
      });
      mess[lies ? "lies_zeile_ein" : "lies_zeile_aus"] = { bytes: (await zeile(DK)).text.length, ...m };
    }
    expect(mess.lies_zeile_ein.quelle).toBe("zeilen");
    expect(mess.lies_zeile_aus.quelle).toBe("blob");
    if (process.env.KOLLISION_0311_MESSUNG) fs.writeFileSync(process.env.KOLLISION_0311_MESSUNG, JSON.stringify(mess, null, 1));
  });
});
