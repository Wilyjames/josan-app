// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-26 (dat-05, reste Mitarbeiter) :
//  migrations 20261111421970 + 20261111421980 (refonte de 421960, jamais posée). app_state_ma_datei ne décode state:ln / state:qualis /
//  state:antraege que si l'id PEUT y figurer comme valeur. PARITÉ : deux mondes
//  (sans / avec), app_state_ma_datei (compte MA) et app_state_lesbar (16 rôles + MA)
//  sur des blobs normaux, \uXXXX, \/, state:ln invalide (l'exception saute tout le
//  bloc : doit rester). Mesures : lecture MA, écriture de state:ln (rapport). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421970_s_chantier_datei_segmente.sql";
const MIG2 = "20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql";   // refonte de 421960 (jamais posée) : greffe sur le corps de lot L 111940
const ALLE = [...DROLES, "ma"];
const MA = KONTEN.ma.maId;
let alt, neu;
const setzen = (db, k, v) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, v]);
const IDS = ["lf1", "lf2", "qf1", "qf2", "af1", "zz1", "sl/x", "a\\b"];
const KEYS = IDS.map((i) => "file:" + i);

const LN = JSON.stringify({ "KW1|0|1": { fileId: "lf1", wer: "Anna Arndt" }, "KW1|0|2": { fileId: "lf2", wer: "Bert Brandt" }, "KW1|0|3": { fileId: "sl/x", wer: "Anna Arndt" } });
const QUALIS = JSON.stringify([{ fileId: "qf1", maId: MA }, { fileId: "qf2", maId: "x-b" }, { fileId: "a\\b", maId: MA }]);
const ANTRAEGE = JSON.stringify([{ id: "a1", name: "Anna Arndt", fileId: "af1" }]);
const FAELLE = {
  normal: { "state:ln": LN, "state:qualis": QUALIS, "state:antraege": ANTRAEGE },
  unicode: { "state:ln": LN.replace('"lf1"', '"\\u006cf1"'), "state:qualis": QUALIS, "state:antraege": ANTRAEGE },
  slash: { "state:ln": LN.replace('"sl/x"', '"sl\\/x"'), "state:qualis": QUALIS, "state:antraege": ANTRAEGE },
  ln_kaputt: { "state:ln": '{"KW1|0|1":{"fileId":"lf1"', "state:qualis": QUALIS, "state:antraege": ANTRAEGE },
  qualis_unicode: { "state:ln": LN, "state:qualis": QUALIS.replace('"qf1"', '"\\u0071f1"'), "state:antraege": ANTRAEGE },
};

async function decor(db) {
  await setzen(db, "app:stammdaten", JSON.stringify({ mitarbeiter: [{ id: MA, name: "Anna Arndt" }] }));
  for (const i of IDS) await setzen(db, "file:" + i, '{"name":"n"}');
}
async function urteile(db) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
  const ma = (await db.query("select k, public.app_state_ma_datei(k, false, a.ma_id, a.ma_name) r from unnest($1::text[]) k, lateral public.app_state_ma_akte() a order by k", [KEYS])).rows.map((r) => r.k + "=" + r.r).join(" ");
  await db.query("select set_config('request.jwt.claims', '', false)");
  const out = { ma_datei: ma };
  for (const w of ALLE) out[w] = await als(db, w, async () => (await db.query(
    "select k, public.app_state_lesbar(k) l from unnest($1::text[]) k order by k", [KEYS])).rows.map((r) => r.k + "=" + r.l).join(" "));
  return out;
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG, MIG2] }); await decor(alt);
  neu = await basisAufbauen(); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-26 · app_state_ma_datei : même verdict, blob décodé seulement si l'id peut y figurer", () => {
  for (const [name, blobs] of Object.entries(FAELLE)) {
    it(`PARITÉ « ${name} » : ma_datei (MA) + lesbar (16 rôles + MA) × ${KEYS.length} clés`, async () => {
      for (const db of [alt, neu]) for (const [k, v] of Object.entries(blobs)) await setzen(db, k, v);
      const [a, b] = [await urteile(alt), await urteile(neu)];
      expect(b).toEqual(a);
      if (name === "normal") console.log("[S-CHANTIER-26] ma_datei, cas normal :", a.ma_datei);
    });
  }
  it("le banc mord : drapeau forcé à false sur state:ln en \\\\u → ma_datei change pour lf1", async () => {
    for (const [k, v] of Object.entries(FAELLE.unicode)) await setzen(neu, k, v);
    const r = async () => { await neu.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
      return (await neu.query("select public.app_state_ma_datei('file:lf1', false, a.ma_id, a.ma_name) r from public.app_state_ma_akte() a")).rows[0].r; };
    expect(await r()).toBe(null);   // la pièce est à lui
    await neu.exec("begin");
    try {
      await neu.exec("update public.app_state_datei_segmente set echappements = false where quelle = 'state:ln'");
      expect(await r()).toBe("fremde Datei");
    } finally { await neu.exec("rollback"); await neu.query("select set_config('request.jwt.claims', '', false)"); }
  });
  it("mesures : 60 clés file: (MA, ln 4000 + qualis 3000 entrées) ; écriture de state:ln (master)", async () => {
    const BIG = async (db) => {
      await db.exec(`set session_replication_role = replica;
        update public.app_state set value = (select jsonb_object_agg('KW' || (g % 50) || '|' || g || '|' || (g % 7), jsonb_build_object('st', 'geprueft', 'wer', 'Bert Brandt', 'fileId', 'f' || g, 'fname', 'ln' || g || '.pdf', 'ts', '2026-10-20T08:00:00Z'))::text from generate_series(1, 4000) g), version = version + 1 where key = 'state:ln';
        update public.app_state set value = (select jsonb_agg(jsonb_build_object('fileId', 'q' || g, 'maId', 'm' || (g % 200), 'notiz', repeat('q', 100)))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:qualis';
        insert into public.app_state (key, value) select 'file:p' || g, '{"name":"n"}' from generate_series(1, 60) g on conflict do nothing;
        set session_replication_role = origin;`);
      if (db === neu) for (const k of ["state:ln", "state:qualis"]) await db.query("select public.app_state_datei_vorkommen_bauen($1)", [k]);
    };
    await BIG(alt); await BIG(neu);
    const K = Array.from({ length: 60 }, (_, i) => "file:p" + (i + 1));
    const t = (db) => als(db, "ma", async () => { const s = "select count(*) from unnest($1::text[]) k where public.app_state_lesbar(k)"; await db.query(s, [K]);
      const a = performance.now(); for (let i = 0; i < 3; i++) await db.query(s, [K]); return (performance.now() - a) / 3; });
    const schreib = async (db) => { const v = (await db.query("select value from public.app_state where key = 'state:ln'")).rows[0].value; await db.exec("begin");
      try { const a = performance.now(); await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:ln'", [v]); return performance.now() - a; } finally { await db.exec("rollback"); } };
    const [lv, ln] = [await t(alt), await t(neu)];
    const [sv, sn] = [await schreib(alt), await schreib(neu)];
    console.log(`[S-CHANTIER-26] 60 clés file:, MA : ${lv.toFixed(0)} → ${ln.toFixed(0)} ms ; écriture de state:ln (4000 entrées, master) : ${sv.toFixed(0)} → ${sn.toFixed(0)} ms`);
    expect(lv / ln).toBeGreaterThan(1.3);
  }, 300000);
});
