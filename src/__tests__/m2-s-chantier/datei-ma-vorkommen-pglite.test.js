// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-24 (dat-05, partie Mitarbeiter) :
//  migrations 20261111421970 + 20261111421980 (refonte de 421940, jamais posée). app_state_ma_lese_datei ne décode state:antraege /
//  state:personalakte que si l'id PEUT y figurer comme valeur. PARITÉ : deux mondes
//  (sans / avec), 16 rôles + MA, app_state_lesbar de chaque clé file:, sur des blobs
//  normaux, écrits avec \uXXXX, avec \/, JSON invalide, et des id avec \ ou ".
//  Mesure (rapport, sans borne en ms). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421970_s_chantier_datei_segmente.sql";
const MIG2 = "20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql";   // refonte de 421940 (jamais posée) : greffe sur le corps de lot L 111940
const LOT_L_EIN = "insert into public.app_config (key, value) values ('read_from', '{\"personalakte_datei_folgt\": \"ein\", \"datei_name_eindeutig\": \"ein\"}') on conflict (key) do update set value = public.app_config.value || excluded.value";
const LOT_L_AUS = "update public.app_config set value = value - 'personalakte_datei_folgt' - 'datei_name_eindeutig' where key = 'read_from'";
const ALLE = [...DROLES, "ma"];
const MA = KONTEN.ma.maId;
let alt, neu;
const setzen = (db, k, v) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, v]);
const IDS = ["af1", "af2", "af3", "af9", "pf1", "pf2", "zz1", "a\\b", "sl/x"];
const KEYS = [...IDS.map((i) => "file:" + i), "demo:file:af1"];

const ANTRAEGE = JSON.stringify([{ id: "a1", maId: MA, fileId: "af1", typ: "urlaub" }, { id: "a2", maId: "x-b", fileId: "af2", typ: "krank" },
  { id: "a3", name: "Anna Arndt", fileId: "af3", typ: "urlaub" }, { id: "a4", maId: MA, fileId: "a\\b", typ: "urlaub" }, { id: "a5", maId: MA, fileId: "sl/x" }]);
const AKTE = JSON.stringify({ dokumente: { pd1: { dateiId: "pf1" }, pd2: { dateiId: "pf2" } } });
const VERW = JSON.stringify({ maDokumente: [{ id: "pd1", mitarbeiterId: MA, typId: "t1" }, { id: "pd2", mitarbeiterId: "x-b", typId: "t1" }], dokumentTypen: [{ id: "t1", kategorie: "allgemein" }] });

const FAELLE = {
  normal: { "state:antraege": ANTRAEGE, "state:personalakte": AKTE },
  // af9 n'apparaît QUE masqué : "af9" (jsonb le lit « af9 », le texte brut non)
  unicode: { "state:antraege": ANTRAEGE.slice(0, -1) + ',{"id":"a9","maId":"' + MA + '","fileId":"\\u0061f9"}]', "state:personalakte": AKTE },
  // sl/x écrit "sl\/x"
  slash: { "state:antraege": ANTRAEGE.replace('"sl/x"', '"sl\\/x"'), "state:personalakte": AKTE },
  // antraege illisible : l'exception saute tout le bloc (la Personalakte n'est pas jugée) — doit rester ainsi
  kaputt: { "state:antraege": '[{"id":"a1","fileId":"af1"', "state:personalakte": AKTE },
  personalakte_unicode: { "state:antraege": ANTRAEGE, "state:personalakte": AKTE.replace('"pf1"', '"\\u0070f1"') },
};

async function decor(db) {
  await setzen(db, "state:verwaltung", VERW);
  for (const i of IDS) { await setzen(db, "file:" + i, '{"name":"n"}'); }
  await setzen(db, "demo:file:af1", '{"name":"n"}');
}
async function urteile(db) {
  const out = {};
  for (const w of ALLE) out[w] = await als(db, w, async () => (await db.query(
    "select k, public.app_state_lesbar(k) l from unnest($1::text[]) k order by k", [KEYS])).rows.map((r) => r.k + "=" + r.l).join(" "));
  return out;
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG, MIG2] }); await decor(alt);
  neu = await basisAufbauen(); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-24 · app_state_ma_lese_datei : même verdict, blob décodé seulement si l'id peut y figurer", () => {
  for (const [name, blobs] of Object.entries(FAELLE)) {
    it(`PARITÉ « ${name} » : 16 rôles + MA × ${KEYS.length} clés`, async () => {
      for (const db of [alt, neu]) for (const [k, v] of Object.entries(blobs)) { await setzen(db, k, v); await setzen(db, "demo:" + k, v); }
      const [a, b] = [await urteile(alt), await urteile(neu)];
      expect(b).toEqual(a);
      if (name === "normal") console.log("[S-CHANTIER-24] MA, cas normal :", a.ma);
    });
  }
  it("lot L EIN (datei_name_eindeutig, personalakte_datei_folgt) : PARITÉ « normal »", async () => {
    for (const db of [alt, neu]) { for (const [k, v] of Object.entries(FAELLE.normal)) { await setzen(db, k, v); await setzen(db, "demo:" + k, v); } await db.exec(LOT_L_EIN); }
    try { expect(await urteile(neu)).toEqual(await urteile(alt)); }
    finally { for (const db of [alt, neu]) await db.exec(LOT_L_AUS); }
  });
  it("le drapeau est nécessaire : forcé à false sur le blob \\u, le MA perdrait af9 (le banc mord)", async () => {
    for (const db of [alt, neu]) for (const [k, v] of Object.entries(FAELLE.unicode)) await setzen(db, k, v);
    const ma = async (db) => als(db, "ma", async () => (await db.query("select public.app_state_lesbar('file:af9') l")).rows[0].l);
    expect(await ma(alt)).toBe(true);
    expect(await ma(neu)).toBe(true);
    await neu.exec("begin");
    try {
      await neu.exec("update public.app_state_datei_segmente set echappements = false where quelle = 'state:antraege'");
      expect(await ma(neu)).not.toBe(true);
    } finally { await neu.exec("rollback"); }
  });
  it("le drapeau et les id masquables : kommt_vor_wert rend null (relecture), false seulement quand c'est sûr", async () => {
    for (const [k, v] of Object.entries(FAELLE.normal)) await setzen(neu, k, v);
    const r = async (q, id) => (await neu.query("select public.app_state_datei_kommt_vor_wert($1, $2) v", [q, id])).rows[0].v;
    expect(await r("state:antraege", "af1")).toBe(true);
    expect(await r("state:antraege", "zz1")).toBe(false);
    expect(await r("state:antraege", "a\\b")).toBe(null);
    await setzen(neu, "state:antraege", FAELLE.unicode["state:antraege"]);
    expect(await r("state:antraege", "zz1")).toBe(null);
    await setzen(neu, "state:antraege", FAELLE.kaputt["state:antraege"]);
    expect(await r("state:antraege", "zz1")).toBe(null);
  });
  it("mesure : 60 clés file:, blobs ~1,2 Mo, compte MA — avant/après", async () => {
    const BIG = async (db) => {
      await db.exec(`set session_replication_role = replica;
        update public.app_state set value = (select jsonb_agg(jsonb_build_object('id', 'a' || g, 'maId', 'm' || (g % 200), 'fileId', 'af' || g, 'typ', 'krank', 'name', 'N' || g, 'text', repeat('z', 150)))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:antraege';
        update public.app_state set value = (select jsonb_build_object('dokumente', jsonb_object_agg('pd' || g, jsonb_build_object('dateiId', 'pf' || g, 'notiz', repeat('w', 150))))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:personalakte';
        insert into public.app_state (key, value) select 'file:p' || g, '{"name":"n"}' from generate_series(1, 60) g on conflict do nothing;
        set session_replication_role = origin;`);
      if (db === neu) for (const k of ["state:antraege", "state:personalakte"]) await db.query("select public.app_state_datei_vorkommen_bauen($1)", [k]);
    };
    await BIG(alt); await BIG(neu);
    const K = Array.from({ length: 60 }, (_, i) => "file:p" + (i + 1));
    const t = (db) => als(db, "ma", async () => { const s = "select count(*) from unnest($1::text[]) k where public.app_state_lesbar(k)"; await db.query(s, [K]);
      const a = performance.now(); for (let i = 0; i < 3; i++) await db.query(s, [K]); return (performance.now() - a) / 3; });
    const [v, n] = [await t(alt), await t(neu)];
    console.log(`[S-CHANTIER-24] 60 clés file:, MA : ${v.toFixed(0)} → ${n.toFixed(0)} ms`);
    expect(v / n).toBeGreaterThan(1.3);
  }, 300000);
});
