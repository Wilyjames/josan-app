// ============================================================
//  AUDIT 05.11.2026 · LOT E4 · AUD-BACK-G6-019 — dokument_setzen, banc
//  d'écriture (migration 20261105030200_audit_e4_dokumente_ausloeser_nur_wert.sql).
//  PGlite, toutes les migrations, state:dokumente en taille Prod (≈ 3 Mo,
//  390 fiches), read_from comme Prod (Nachzug EIN), session Dispo.
//   ① les quatre déclencheurs portent « UPDATE OF value » (et le
//     constructeur de trg_95 aussi) ;
//   ② mesure : le chemin direct (dokument_setzen) AVANT (les quatre
//     déclencheurs remis en « UPDATE ») / APRÈS — temps et WAL ; plus le
//     chemin d'avant LOT B (Nachzug AUS) pour l'ordre de grandeur ;
//   ③ une écriture AVEC value les déclenche toujours : la Notbremse refuse
//     une liste raccourcie, le Spiegel suit une fiche changée.
//  DATEN ERFUNDEN.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterAll } from "vitest";
import { karte, q, zufall, fichen, blobSetzen, median, DK, DISPO } from "../perf-0311/_dok-schreiben.js";
import { weltB, als, wal, walDiff } from "../lot-b/_lotb.js";

let db;
afterAll(async () => { if (db) await db.close(); });
const NACHZUG = { "lies_zeile.dokumente": "ein", "dokumente:blob": "nachzug" };
const VIER = ["trg_19_app_state_dokumente_notbremse", "trg_93_app_state_listen_papierkorb", "trg_93_dokumente_papierkorb", "trg_95_kv_spiegel"];
const def = async (t) => (await q(db, "select pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = $1", [t]))[0].d;
async function umbauen(vonText, nachText) {
  for (const t of VIER) {
    const d = await def(t);
    await db.exec(d.replace("CREATE TRIGGER", "CREATE OR REPLACE TRIGGER").replace(vonText, nachText));
  }
}
const version = async () => Number((await q(db, "select version from public.app_state where key = $1", [DK]))[0].version);

async function messen(L, n, tag) {
  const t = [], w = [];
  const wege = new Set();
  for (let i = 0; i < n; i++) {
    const v = await version();
    const a = await wal(db);
    const t0 = performance.now();
    const r = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r",
      [DK, JSON.stringify({ ...L[(i * 37 + 11) % L.length], notiz: tag + i }), v]))[0].r);
    t.push(performance.now() - t0);
    w.push(await walDiff(db, a));
    expect(r.ok, JSON.stringify(r).slice(0, 200)).toBe(true);
    wege.add(r.weg || "text");
  }
  return { ms: median(t), wal: median(w), wege: [...wege] };
}

describe("AUD-BACK-G6-019 · LOT E4 · dokument_setzen", { timeout: 1200000 }, () => {
  it("① les quatre déclencheurs et le constructeur : UPDATE OF value", async () => {
    db = await weltB();
    for (const t of VIER) expect(await def(t), t).toMatch(/ UPDATE OF value /);
    const src = (await q(db, "select prosrc from pg_proc where oid = 'public.kv_spiegel_ausloeser_bauen()'::regprocedure"))[0].prosrc;
    expect(src).toContain("after insert or update of value on public.app_state");
    // le constructeur reconstruit trg_95 sans perdre « of value »
    await q(db, "select public.kv_spiegel_ausloeser_bauen()");
    expect(await def("trg_95_kv_spiegel")).toMatch(/AFTER INSERT OR UPDATE OF value ON public\.app_state/);
    expect(await def("trg_95_kv_spiegel_weg")).toMatch(/AFTER DELETE ON public\.app_state/);
  });

  it("② mesure : chemin direct avant / après ; chemin d'avant LOT B", async () => {
    await karte(db, { lies: true, extra: NACHZUG });
    const L = fichen(zufall(20261105)).liste(390);
    await blobSetzen(db, L, { lies: true });
    const laenge = Number((await q(db, "select octet_length(value) l from public.app_state where key = $1", [DK]))[0].l);
    expect(laenge).toBeGreaterThan(2500000);
    expect((await q(db, "select public.dokumente_direkt_bereit($1) b", [DK]))[0].b).toBe(true);
    await messen(L, 2, "warm");
    const nachher1 = await messen(L, 9, "n");
    await umbauen(" UPDATE OF value ", " UPDATE ");
    for (const t of VIER) expect(await def(t)).not.toMatch(/ UPDATE OF /);
    const vorher = await messen(L, 9, "v");
    await umbauen(" UPDATE ", " UPDATE OF value ");
    const nachher2 = await messen(L, 9, "m");
    const nachher = { ms: Math.min(nachher1.ms, nachher2.ms), wal: Math.max(nachher1.wal, nachher2.wal), wege: nachher1.wege };
    // le chemin d'avant LOT B (le texte entier), pour l'ordre de grandeur de Prod avant le 04.11
    await karte(db, { lies: true });
    await q(db, "select public.dokumente_blob_nachziehen()");
    const ganz = await messen(L, 5, "g");
    const erg = { blob: laenge, vorher, nachher, ganzer_text: ganz };
    process.stdout.write("[E4 G6-019] " + JSON.stringify(erg, (k, v) => (typeof v === "number" ? Math.round(v) : v)) + "\n");
    expect(vorher.wege).toEqual(["zeile"]);
    expect(nachher.wege).toEqual(["zeile"]);
    expect(nachher.wal).toBeLessThan(100000);
    expect(ganz.wal).toBeGreaterThan(nachher.wal * 5);
    expect(nachher.ms).toBeLessThan(vorher.ms * 0.85);
  });

  it("③ une écriture AVEC value déclenche toujours la Notbremse et le Spiegel", async () => {
    await karte(db, { lies: true });
    const L = fichen(zufall(7)).liste(40);
    await blobSetzen(db, L, { lies: true });
    // la Notbremse : une liste raccourcie, écrite par une session, est refusée
    const kurz = await als(db, DISPO, async () => {
      try {
        await q(db, "update public.app_state set value = $2, version = version + 1 where key = $1", [DK, JSON.stringify(L.slice(1))]);
        return "durch";
      } catch (e) { return String(e.message || e); }
    });
    expect(kurz).not.toBe("durch");
    // le Spiegel suit une fiche changée par une écriture entière
    const neu = L.map((d, i) => (i === 3 ? { ...d, felder: { ...d.felder, a: { wert: "E4 Spiegel" } } } : d));
    await als(db, DISPO, () => q(db, "update public.app_state set value = $2, version = version + 1 where key = $1", [DK, JSON.stringify(neu)]));
    const sp = (await q(db, "select public.kvs_dokumente_paritaet() p"))[0].p;
    expect([sp.fehlt, sp.ueberzaehlig, sp.abweichend]).toEqual([0, 0, 0]);
    const zeile = (await q(db, "select count(*)::int n from public.ausgangsdokumente a where to_jsonb(a)::text like '%E4 Spiegel%'"))[0].n;
    expect(zeile).toBe(1);
  });
});
