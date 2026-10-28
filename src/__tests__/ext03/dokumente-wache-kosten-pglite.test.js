// ============================================================
//  EXT-03 · 28.10.2026 — CE QUE COÛTE LA GARDE DE state:dokumente
//  (20261030030300_ext03_dokumente_wache_nur_geaenderte.sql).
//
//  Koordinator → EXT-03 (PR #18, 04:53Z), trois conditions avant reprise :
//    ① la garde ne compare que les fiches changées (différence par id) —
//      banc DÉTERMINISTE : jugées = changées (`josan.teilrecht_verglichen`) ;
//    ② surcoût par écriture, à ≈ 1 200 (taille de la Production) et 2 000
//      fiches : moyenne < 50 ms, maximum < 150 ms — mesuré garde allumée
//      contre garde éteinte (teil_scharf), même écriture, même base ;
//    ③ l'ordre : la garde (trg_16, AVANT) passe avant le miroir (trg_95,
//      APRÈS) ; un refus ne laisse aucune trace dans ausgangsdokumente.
//  Deux chemins d'écriture : dokument_setzen (le chemin du client, R3.3 P3 :
//  une fiche nommée) et le PATCH entier (repli).
//  MESURÉ 28.10.2026 : dokument_setzen tient le budget (≈ 6 ms Ø à 1 200).
//  Le PATCH entier NE le tient PAS (≈ 170–200 ms Ø à 1 200, ≈ 300 à 2 000) :
//  lire deux tableaux de 10–16 Mo coûte à lui seul plus de 50 ms. Ce chemin
//  n'est pris par le client qu'en repli (collision de version, RPC absente,
//  file hors ligne). Rückfall, akzeptiert Koordinator 28.10 (PR #18, 05:30Z) ;
//  le budget du PATCH reste écrit en it.fails, comme rappel.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const KEY = "state:dokumente";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: "disposition", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };

/** Une fiche de la taille de la Production (≈ 4,4 Mo / 550 fiches ≈ 8 ko). */
const fiche = (i) => ({ id: "d" + i, vorlage: "lnw", vorlageVersion: "1", zustand: i % 3 ? "gesendet" : "unterschrieben",
  version: 1, akte: "AKTE-2026-" + String(i).padStart(4, "0"),
  felder: { a: { wert: "x".repeat(4000), schicht: "plan", herkunft: "Wochenplan" } },
  tabellen: { t: Array.from({ length: 30 }, (_, j) => ({ j, v: "y".repeat(80) })) },
  umlauf: [{ id: "u" + i, art: "geoeffnet", von: "Egon Muster" }], unterschriften: [], entscheidungen: [], verlauf: [] });
const liste = (n) => Array.from({ length: n }, (_, i) => fiche(i));
/** Le geste du destinataire : une ligne de plus au journal de la fiche i. */
const geoeffnet = (d, k) => ({ ...d, umlauf: [...d.umlauf, { id: "neu-" + k, art: "geoeffnet", von: "Egon Muster" }] });

async function version() { return (await q("select version from public.app_state where key = $1", [KEY]))[0].version; }
async function setzenAls(wer, dok) {
  return als(wer, async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(dok), await version()]))[0].r);
}
async function patchAls(wer, wert) {
  return als(wer, () => q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(wert)]));
}
/** Dans UNE transaction : l'écriture, puis ce que la garde dit avoir jugé. */
async function verglichen(fn) {
  await db.exec("begin");
  try { await fn(); return (await q("select current_setting('josan.teilrecht_verglichen', true) n"))[0].n; }
  finally { await db.exec("rollback"); }
}

beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① jugées = changées (déterministe)", () => {
  it("dokument_setzen : une fiche nommée → UNE fiche jugée, sur 1 200", async () => {
    const L = liste(1200);
    await setzen(db, KEY, L);
    expect(await verglichen(() => setzenAls("teamleiter", geoeffnet(L[700], 1)))).toBe("1");
  }, 120000);
  it("PATCH entier : k fiches changées → k jugées (0, 1, 3) ; une née et une retirée comptent", async () => {
    const L = liste(1200);
    for (const k of [1, 3]) {
      await setzen(db, KEY, L);
      const neu = L.map((d, i) => (i % 400 === 7 && i / 400 < k ? geoeffnet(d, i) : d));
      expect(await verglichen(() => patchAls("teamleiter", neu)), `k=${k}`).toBe(String(k));
    }
    await setzen(db, KEY, L);
    expect(await verglichen(() => patchAls("teamleiter", [...L.slice(0, 1199), { ...fiche(5000) }]))).toBe("2");
  }, 120000);
  it("le jugement reste celui de la règle : une fiche signée réécrite parmi 1 200 est refusée, la base ne bouge pas", async () => {
    const L = liste(1200);
    await setzen(db, KEY, L);
    const r = await fehler(setzenAls("lohn", { ...L[3], felder: {} }));   // d3 : unterschrieben
    expect(r && r.code).toBe("42501");
    expect((await lesen(db, KEY)).value[3]).toEqual(L[3]);
  }, 120000);
});

const BERICHT = {};
describe("② le surcoût par écriture, garde allumée contre garde éteinte", () => {
  for (const n of [1200, 2000]) {
    it(`${n} fiches : dokument_setzen — moyenne < 50 ms, maximum < 150 ms (PATCH mesuré)`, async () => {
      const L = liste(n);
      const messen = async (an, weg, k) => {
        await db.query("update public.app_state_ma_schalter set teil_scharf = $1", [an]);
        await setzen(db, KEY, L);
        const t0 = performance.now();
        const r = await fehler(weg(k));
        const dt = performance.now() - t0;
        expect(r, JSON.stringify(r)).toBeNull();
        return dt;
      };
      const wege = {
        setzen: (k) => setzenAls("einsatzleiter", geoeffnet(L[(k * 37) % n], k)),
        patch: (k) => patchAls("einsatzleiter", L.map((d, i) => (i === (k * 37) % n ? geoeffnet(d, k) : d))),
      };
      const bericht = {};
      try {
        for (const [name, weg] of Object.entries(wege)) {
          await messen(true, weg, 0); await messen(false, weg, 0);   // chauffe
          const mehr = [];
          for (let k = 1; k <= 8; k++) {
            const aus = await messen(false, weg, k);
            const an = await messen(true, weg, k);
            mehr.push(an - aus);
          }
          const avg = mehr.reduce((a, b) => a + b, 0) / mehr.length;
          bericht[name] = { avg: Math.round(avg), max: Math.round(Math.max(...mehr)) };
        }
      } finally { await db.query("update public.app_state_ma_schalter set teil_scharf = true"); }
      console.log(`EXT-03 Kosten ${n} Dokumente (ms Mehrkosten) : ${JSON.stringify(bericht)}`);
      BERICHT[n] = bericht;
      expect(bericht.setzen.avg, "setzen Ø").toBeLessThan(50);
      expect(bericht.setzen.max, "setzen max").toBeLessThan(150);
    }, 600000);
    // Rückfall, akzeptiert Koordinator 28.10 (PR #18, 05:30Z, réponse (a)) : le PATCH entier
    // (collision, file hors ligne) dépasse le budget ; la marque reste en rappel.
    it.fails(`${n} fiches : PATCH entier — moyenne < 50 ms, maximum < 150 ms (Rückfall, akzeptiert Koordinator 28.10)`, () => {
      expect(BERICHT[n], "mesure absente").toBeTruthy();
      expect(BERICHT[n].patch.avg, "patch Ø").toBeLessThan(50);
      expect(BERICHT[n].patch.max, "patch max").toBeLessThan(150);
    });
  }
});

describe("③ la garde avant le miroir ; un refus ne touche pas ausgangsdokumente", () => {
  it("trg_16 est AVANT, trg_95 APRÈS", async () => {
    const t = await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger
                        where tgrelid = 'public.app_state'::regclass and tgname in ('trg_16_app_state_teilrecht', 'trg_95_kv_spiegel')`);
    expect(Object.fromEntries(t.map((r) => [r.tgname, r.vorher]))).toEqual({ trg_16_app_state_teilrecht: true, trg_95_kv_spiegel: false });
  });
  it("miroir allumé : un geste admis arrive dans ausgangsdokumente, un refusé n'y laisse rien", async () => {
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"dokumente":"an"}'`);
    try {
      const L = liste(50);
      await setzen(db, KEY, L);
      const zeile = async (id) => (await q("select daten from public.ausgangsdokumente where id = $1", [id]))[0];
      // admis : le destinataire ouvre d1
      expect((await setzenAls("einsatzleiter", geoeffnet(L[1], 1))).ok).toBe(true);
      expect((await zeile("d1")).daten.umlauf).toHaveLength(2);
      const vorher = await q("select id, daten, kv_version from public.ausgangsdokumente order by id");
      // refusé : le QM réécrit le contenu d'une fiche signée (d0), puis vide la liste
      expect((await fehler(setzenAls("qm", { ...L[0], felder: {} }))).code).toBe("42501");
      expect((await fehler(patchAls("qm", [])))).toMatchObject({ code: "42501" });
      expect(await q("select id, daten, kv_version from public.ausgangsdokumente order by id")).toEqual(vorher);
    } finally {
      await db.query("update public.app_config set value = value - 'dokumente' where key = 'kv_spiegel'");
    }
  }, 120000);
});
