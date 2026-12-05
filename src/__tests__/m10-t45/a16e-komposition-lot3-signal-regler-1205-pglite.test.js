// ============================================================
//  M40-P8 (05.12) intégration 6 — banc de COMPOSITION demandé par M3 (14:35Z), à la fusion de la prod 8de73ed3ef (train23) :
//  20261205100930 (M12 lot 3, D10-30/7, clé fuhrpark:glocke_lot3_1205) appelle public._fz_fs_soll(v_fp, v_v, p_jetzt), que
//  l'int6 redéfinit par 20261205101300 (D78 : corps du lot 2 de M12, D3 compris, + lignes « -- lot T6a » sous
//  zwilling:signal_regler_1204). Sous la clé lot 3 et sans maDokumente, 100930 passe v_v = {"maDokumente": []} pour que
//  _fz_fs_karte lise l'ancienne fiche seule. Ce banc vérifie que les deux compositions tiennent, dans les 4 états des deux clés :
//   ① corps en place : fuhrpark_fristen_ticken = celui de 100930 ; les 4 _fz_* = ceux de 101300 (D3/D8 + T6a)
//   ② AUS/AUS et AUS/AN (lot3 / T6a) : « ohne_verwaltung », aucune cloche fz-fs écrite (la clé T6a seule n'ouvre pas l'ancienne fiche)
//   ③ AN/AUS : l'ancienne fiche sonne (paliers 30 et 7), D3 (JJ.MM.AAAA) présent
//   ④ AN/AN, seuils standard : sans erreur, _fz_fs_soll(fiche, {"maDokumente": []}) et les cloches écrites = celles de AN/AUS
//   ⑤ AN/AN, seuils réglés (T6a) : le palier et la priorité suivent le réglage, D3 toujours présent ; AN/AUS ignore le réglage
//   ⑥ D8 (tuev, Kennzeichen vide → « Fahrzeug ») présent sous T6a AN comme AUS
//  La clé fuhrpark:glocke_lot2_1205 est AN partout (comme en prod depuis 11:20Z). Chaque cas dans une transaction annulée.
//  PGlite, toutes les migrations. DONNÉES INVENTÉES (identifiants numérotés), aucun nom de personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG_L3 = lies("supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql");
const MIG2 = lies("supabase/migrations/20261205101300_fuhrpark_signal_regler_nach_lot2.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("\nas $$\n", i) + 6; return s.slice(a, s.indexOf("$$;", a)); };
const SIG = { _fz_tuev_soll: "public._fz_tuev_soll(jsonb,timestamptz,boolean)", _fz_tuev60_soll: "public._fz_tuev60_soll(jsonb,timestamptz)",
  _fz_fs_soll: "public._fz_fs_soll(jsonb,jsonb,timestamptz)", _fz_fs60_soll: "public._fz_fs60_soll(jsonb,jsonb,timestamptz)" };
const MARKE_M12 = { _fz_tuev_soll: "M12 lot 2 · D8", _fz_tuev60_soll: "M12 lot 2 · D8", _fz_fs_soll: "M12 lot 2 · D3", _fz_fs60_soll: "M12 lot 2 · D3" };
const L3 = "fuhrpark:glocke_lot3_1205";
const T6A = "zwilling:signal_regler_1204";
const J = "2026-12-05T05:27:00.000Z";
const TAG = (n) => new Date(Date.parse("2026-12-05T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
// l'ancienne fiche : 20 j (palier 30), 5 j (palier 7), 28 j (palier 30 au standard ; hors palier 30 avec le réglage 90/25/10)
const FICHE = { "ma-k1": { gueltigBis: TAG(20) }, "ma-k2": { gueltigBis: TAG(5) }, "ma-k3": { gueltigBis: TAG(28) } };
const FP = { fahrzeuge: [{ id: "fz-k1", kennzeichen: "", tuevBis: TAG(5) }], protokolle: [], zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine: FICHE };
const V_LEER = { maDokumente: [] };
const DATUM_DE = /\b\d{2}\.\d{2}\.\d{4}\b/;
const DATUM_ISO = /\(\d{4}-\d{2}-\d{2}\)/;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(f) { await db.exec("begin"); try { return await f(); } finally { await db.exec("rollback"); } }
const zustand = async (l3, t6a) => {
  if (l3) await schalter({ [L3]: "an" }); else await ohne(L3);
  if (t6a) await schalter({ [T6A]: "an" }); else await ohne(T6A);
};
const fristen = async () => (await q("select public.fuhrpark_fristen_ticken($1::timestamptz, false) r", [J]))[0].r;
/** les cloches fz-fs écrites par le tick (sans id ni horodatage), triées */
const fsGlocken = async () => (await q(`select to_jsonb(n) - 'id' - 'created_at' - 'updated_at' - 'gelesen_am' - 'gesendet_am' r
  from public.notifications n where n.quelle_id like 'fz-fs:%' order by n.quelle_id, n.an`)).map((x) => JSON.stringify(x.r));
/** ce que 100930 obtient de _fz_fs_soll sous la clé lot 3 (v_v = {"maDokumente": []}) */
const fsSoll = async () => (await q("select * from public._fz_fs_soll($1::jsonb, $2::jsonb, $3::timestamptz)", [JSON.stringify(FP), JSON.stringify(V_LEER), J]))
  .map((r) => JSON.stringify(r)).sort();
/** ma → { palier, prio } (destinataire dispo:fuhrpark) */
const paliers = async () => {
  const m = {};
  for (const r of (await fsSoll()).map((x) => JSON.parse(x)).filter((x) => x.o_an === "dispo:fuhrpark")) {
    const t = r.o_quelle.split(":");   // fz-fs:<ma>:<bis>:<palier>:dispo:fuhrpark
    m[t[1]] = { palier: t[3], prio: r.o_prio, text: r.o_text };
  }
  return m;
};
const regeln = (tage, prioritaet) => q(`insert into public.netz_signal_regler (signal, tage, prioritaet, version) values ('fuehrerschein_laeuft_ab', $1::int[], $2, 1)
  on conflict (signal) do update set tage = excluded.tage, prioritaet = excluded.prioritaet`, [tage, prioritaet]);
const prosrc = async (sig) => (await q("select prosrc s from pg_proc where oid = $1::regprocedure", [sig]))[0].s;

beforeAll(async () => {
  db = await weltAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter({ "fuhrpark:fz02_fristen_glocken": "an", "fuhrpark:glocke_lot2_1205": "an",
    "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  await setzen("state:fuhrpark", FP);
  await setzen("state:verwaltung", { andere: 1 });   // pas de maDokumente : le cas D10-30/7
  await q("delete from public.netz_signal_regler where signal = 'fuehrerschein_laeuft_ab'");   // seuils standard
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("composition 100930 (lot 3 de M12) × 101300 (int6, D78)", () => {
  it("① corps en place : fuhrpark_fristen_ticken = 100930 ; les 4 _fz_* = 101300 (marques D3/D8 et T6a)", async () => {
    expect(await prosrc("public.fuhrpark_fristen_ticken(timestamptz,boolean)")).toBe(korpus(MIG_L3, "fuhrpark_fristen_ticken"));
    expect(korpus(MIG_L3, "fuhrpark_fristen_ticken")).toContain("public._fz_fs_soll(v_fp, v_v, p_jetzt)");
    for (const [f, sig] of Object.entries(SIG)) {
      const ist = await prosrc(sig);
      expect(ist, f).toBe(korpus(MIG2, f));
      expect(ist.includes(MARKE_M12[f]) && ist.includes("-- lot T6a"), f).toBe(true);
    }
  }, 600_000);

  for (const t6a of [false, true]) {
    it(`② lot3 AUS / T6a ${t6a ? "AN" : "AUS"} : ohne_verwaltung, aucune cloche fz-fs`, async () => {
      await imTx(async () => {
        await zustand(false, t6a);
        expect(await fristen()).toEqual({ lauf: "ohne_verwaltung" });
        expect(await fsGlocken()).toEqual([]);
      });
    }, 600_000);
  }

  it("③ lot3 AN / T6a AUS : l'ancienne fiche sonne (30, 7, 30), date en JJ.MM.AAAA (D3)", async () => {
    await imTx(async () => {
      await zustand(true, false);
      const r = await fristen();
      expect(r.lauf).toBe("gelaufen");
      expect(r.fs_lauf).toBeUndefined();
      const m = await paliers();
      expect(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.palier]))).toEqual({ "ma-k1": "30", "ma-k2": "7", "ma-k3": "30" });
      for (const [k, v] of Object.entries(m)) { expect(v.text, k).toMatch(DATUM_DE); expect(v.text, k).not.toMatch(DATUM_ISO); }
      expect((await fsGlocken()).length).toBeGreaterThan(0);
    });
  }, 600_000);

  it("④ lot3 AN / T6a AN, seuils standard : sans erreur ; _fz_fs_soll et les cloches écrites = celles de lot3 seul", async () => {
    const seul = await imTx(async () => { await zustand(true, false); const r = await fristen(); return { r, soll: await fsSoll(), glocken: await fsGlocken() }; });
    const beide = await imTx(async () => { await zustand(true, true); const r = await fristen(); return { r, soll: await fsSoll(), glocken: await fsGlocken() }; });
    expect(beide.r.lauf).toBe("gelaufen");
    expect(beide.r).toEqual(seul.r);
    expect(beide.soll).toEqual(seul.soll);
    expect(beide.glocken).toEqual(seul.glocken);
    expect(beide.glocken.length).toBeGreaterThan(0);
  }, 600_000);

  it("⑤ lot3 AN / T6a AN, seuils réglés 90/25/10 « hoch » : palier et priorité réglés, D3 présent ; T6a AUS ignore le réglage", async () => {
    await imTx(async () => {
      await regeln([90, 25, 10], "hoch");
      await zustand(true, true);
      expect((await fristen()).lauf).toBe("gelaufen");
      const m = await paliers();
      expect(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.palier]))).toEqual({ "ma-k1": "30", "ma-k2": "7" });   // 28 j > 25 : hors palier 30
      const p30 = (await q("select public.netz_signal_regler_prio('fuehrerschein_laeuft_ab', 2) p"))[0].p;
      const p7 = (await q("select public.netz_signal_regler_prio('fuehrerschein_laeuft_ab', 3) p"))[0].p;
      expect(m["ma-k1"].prio).toBe(p30);
      expect(m["ma-k2"].prio).toBe(p7);
      for (const [k, v] of Object.entries(m)) { expect(v.text, k).toMatch(DATUM_DE); expect(v.text, k).not.toMatch(DATUM_ISO); }
      await zustand(true, false);
      const n = await paliers();
      expect(Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.palier]))).toEqual({ "ma-k1": "30", "ma-k2": "7", "ma-k3": "30" });
    });
  }, 600_000);

  for (const t6a of [false, true]) {
    it(`⑥ D8 sous T6a ${t6a ? "AN" : "AUS"} (lot3 AN) : TÜV sans Kennzeichen → « Fahrzeug »`, async () => {
      await imTx(async () => {
        await zustand(true, t6a);
        const r = await q("select * from public._fz_tuev_soll($1::jsonb, $2::timestamptz)", [JSON.stringify(FP), J]);
        expect(r.length).toBeGreaterThan(0);
        for (const x of r) { expect(x.o_text).toContain("Fahrzeug"); expect(x.o_text).not.toMatch(/undefined|null —/); }
      });
    }, 600_000);
  }
});
