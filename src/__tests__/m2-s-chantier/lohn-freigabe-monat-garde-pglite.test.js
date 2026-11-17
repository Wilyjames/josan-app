// ============================================================
//  M2.s-chantier pour s-paie (11.11.2026) — PR-lohn-c-02 : migration 20261111420900,
//  interrupteur read_from["lohn:freigabe_monat_garde"] (AUS).
//  LA COURSE, à deux sessions (deux Lohnbüros) entrelacées :
//   ① Büro A lit state:lohnfreigabe (le mois est encore ouvert) ;
//   ② Büro B clôt le mois ;
//   ③ Büro A écrit sa carte avec une Freigabe neuve sur ce mois.
//  Monde SANS la migration = aujourd'hui = AUS : l'écriture passe (rouge du constat).
//  AN : 42501 « Lohnfreigabe: Monat … ist abgeschlossen », hint lohnfreigabe_monat_zu ;
//  la valeur reste celle d'avant. 16 rôles + MA : codes identiques AUS / sans
//  migration, et hors mois clos AN / AUS. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111420900_s_lohn_freigabe_monat_garde_schalter.sql";
const ALLE = [...DROLES, "ma"];
const K = "state:lohnfreigabe";
let alt, neu;
const rec = (monat, ma, von = "Büro A") => ({ monat, mitarbeiterId: ma, status: "freigegeben", freigegebenVon: von, freigabeTs: "2026-11-11T10:00:00.000Z" });
const START = { "2026-09|anna-a": rec("2026-09", "anna-a"), "2026-10|bert-b": rec("2026-10", "bert-b") };

const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"lohn:freigabe_monat_garde": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"lohn:freigabe_monat_garde": "an"}'::jsonb`
  : "update public.app_config set value = value - 'lohn:freigabe_monat_garde' where key = 'read_from'");
const roh = async (db, sql, p) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const setzeStart = (db) => roh(db, "insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [K, JSON.stringify(START)]);
const schliessen = (db, monat) => roh(db, `insert into public.app_state (key, value) values ('state:monatsabschluss', $1)
  on conflict (key) do update set value = (coalesce(nullif(public.app_state.value, ''), '{}')::jsonb || $1::jsonb)::text`, [JSON.stringify({ [monat]: { status: "geschlossen" } })]);
const oeffnen = (db) => roh(db, "delete from public.app_state where key = 'state:monatsabschluss'");
const lesen = (db) => db.query("select value from public.app_state where key = $1", [K]).then((r) => JSON.parse(r.rows[0].value));
/** Une écriture de Büro (rôle `wer`) : la carte entière, comme sSet ; rend "ok" ou { code, message, hint }. */
const schreiben = (db, wer, karte) => als(db, wer, async () => {
  await db.exec("begin");
  try { await db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(karte), K]); await db.exec("commit"); return "ok"; }
  catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message, hint: e.hint }; }
});

beforeAll(async () => { alt = await basisAufbauen({ ohne: [MIG] }); neu = await basisAufbauen(); }, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("PR-lohn-c-02 · une Freigabe écrite après la clôture du mois", () => {
  async function course(db) {
    await setzeStart(db); await oeffnen(db);
    const a = await als(db, "lohn", () => lesen(db));                      // ① Büro A lit (mois ouvert)
    await schliessen(db, "2026-10");                                         // ② Büro B clôt 2026-10
    const r = await schreiben(db, "lohn", { ...a, "2026-10|carl-c": rec("2026-10", "carl-c") });   // ③ Büro A écrit
    return { r, danach: await lesen(db) };
  }
  it("CONSTAT (monde SANS la migration = aujourd'hui) : la course passe, la Freigabe entre dans le mois clos", async () => {
    const { r, danach } = await course(alt);
    expect(r).toBe("ok");
    expect(danach["2026-10|carl-c"]).toBeTruthy();
  });
  it("AUS (avec la migration) : exactement comme aujourd'hui", async () => {
    const [a, b] = [await course(alt), await course(neu)];
    expect(b).toEqual(a);
  });
  it("AN : refus 42501, message et hint exacts ; rien n'est écrit", async () => {
    await schalter(neu, true);
    try {
      const vor = await (async () => { await setzeStart(neu); return null; })();
      const { r, danach } = await course(neu);
      expect(r).toEqual({ code: "42501", message: "Lohnfreigabe: Monat 2026-10 ist abgeschlossen", hint: "lohnfreigabe_monat_zu" });
      expect(danach).toEqual(START);
      expect(vor).toBe(null);
    } finally { await schalter(neu, false); }
  });
  it("AN : Rücknahme dans le mois clos et retrait d'une entrée d'un mois clos → refusés ; mois ouvert, entrée inchangée d'un mois clos → passent", async () => {
    await schalter(neu, true);
    try {
      await setzeStart(neu); await oeffnen(neu); await schliessen(neu, "2026-10");
      const zurueck = { ...START, "2026-10|bert-b": { ...START["2026-10|bert-b"], status: "zurückgenommen", freigabeZurueckGrund: "Fehler" } };
      expect((await schreiben(neu, "lohn", zurueck)).code).toBe("42501");
      const ohne = { ...START }; delete ohne["2026-10|bert-b"];
      expect((await schreiben(neu, "lohn", ohne)).code).toBe("42501");
      expect(await schreiben(neu, "lohn", { ...START, "2026-11|anna-a": rec("2026-11", "anna-a") })).toBe("ok");
      expect((await lesen(neu))["2026-11|anna-a"]).toBeTruthy();
    } finally { await schalter(neu, false); }
  });
  it("AN : la voie par lignes (kv_zeilen_setzen) met app_state à jour → même refus sur le mois clos", async () => {
    const zeile = (an) => neu.exec(an
      ? `update public.app_config set value = value || '{"schreib_zeile.lohnfreigabe": "ein"}'::jsonb where key = 'read_from'`
      : "update public.app_config set value = value - 'schreib_zeile.lohnfreigabe' where key = 'read_from'");
    await schalter(neu, true);
    try {
      await setzeStart(neu); await oeffnen(neu); await schliessen(neu, "2026-10");
      const z = (aend) => als(neu, "lohn", async () => { await neu.exec("begin");
        try { const r = (await neu.query("select public.kv_zeilen_setzen($1, $2::jsonb) r", [K, JSON.stringify(Object.entries(aend).map(([id, v]) => ({ id, neu: JSON.stringify(v) })))])).rows[0].r; await neu.exec("commit"); return r; }
        catch (e) { await neu.exec("rollback"); return e.code + " " + e.message; } });
      // domaine lignes AUS (état livré) : le serveur répond « aus », rien n'est écrit
      const aus = await z({ "2026-10|carl-c": rec("2026-10", "carl-c") });
      expect(aus).toMatchObject({ ok: false, grund: "aus", domaene: "lohnfreigabe" });
      expect((await lesen(neu))["2026-10|carl-c"]).toBeUndefined();
      // domaine lignes AN : la mise à jour de app_state passe par la garde
      await zeile(true);
      const zu = await z({ "2026-10|carl-c": rec("2026-10", "carl-c") });
      console.log("[PR-lohn-c-02] kv_zeilen_setzen, mois clos :", typeof zu === "string" ? zu : JSON.stringify(zu));
      expect(zu).toBe("42501 Lohnfreigabe: Monat 2026-10 ist abgeschlossen");
      expect((await lesen(neu))["2026-10|carl-c"]).toBeUndefined();
      const offen = await z({ "2026-11|dora-d": rec("2026-11", "dora-d") });
      console.log("[PR-lohn-c-02] kv_zeilen_setzen, mois ouvert :", typeof offen === "string" ? offen : JSON.stringify({ ok: offen.ok }));
      expect(offen).toMatchObject({ ok: true });
      expect((await lesen(neu))["2026-11|dora-d"]).toBeTruthy();
    } finally { await zeile(false); await schalter(neu, false); }
  });
  it("16 rôles + MA : AUS = monde sans migration (codes, valeur) ; hors mois clos AN = AUS", async () => {
    const lauf = async (db, monatZu) => {
      const out = {};
      for (const w of ALLE) {
        await setzeStart(db); await oeffnen(db); if (monatZu) await schliessen(db, "2026-10");
        const r = await schreiben(db, w, { ...START, "2026-11|dora-d": rec("2026-11", "dora-d") });
        out[w] = [typeof r === "string" ? r : r.code, JSON.stringify(await lesen(db))];
      }
      return out;
    };
    expect(await lauf(neu, true)).toEqual(await lauf(alt, true));    // AUS, un mois clos ailleurs
    const aus = await lauf(neu, false);
    await schalter(neu, true);
    try { expect(await lauf(neu, false)).toEqual(aus); expect(await lauf(neu, true)).toEqual(aus); }   // AN : 2026-11 ouvert → mêmes codes
    finally { await schalter(neu, false); }
    console.log("[PR-lohn-c-02] codes d'écriture (2026-11 ouvert) :", JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, v]) => [k, v[0]]))));
  }, 120000);
});
