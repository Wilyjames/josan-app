// ============================================================
//  C2-KONZEPT-RECHTE P2 (22.12.2026) · 20261222151000_lesejournal_1222 (PGlite, arbre entier). DONNÉES INVENTÉES.
//   ① AUS → 55000 ; ② écrire : compte posé par le serveur, aucun contenu possible ; ③ lire : Leitung seulement, + le journal V2 ;
//   ④ conservation : rien n'est effacé par défaut, puis seulement ce que la durée dit ; ⑤ rejouée, inverse : les lignes restent.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync("supabase/migrations/20261222151000_lesejournal_1222.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261222151000_lesejournal_1222_inverse.sql", "utf8");
const ALT = fs.readFileSync("docs/plan-1217/compte3/besoins/concept-v2-sicht-audit-1220.sql", "utf8");
let W;
const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('concept:v2_lesejournal_1222', $1::text))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [w]);
const schreiben = (wer, l) => als(W, wer, () => W.query("select public.v2_lesejournal_schreiben($1::jsonb) n", [JSON.stringify(l)]));
const lesen = async (wer, tage = 7, konto = null, max = 200) => (await als(W, wer, () => W.query("select public.v2_lesejournal_lesen($1, $2, $3) r", [tage, konto, max]))).rows[0].r;
const dauer = (wer, m) => als(W, wer, () => W.query("select public.v2_lesejournal_aufbewahrung_setzen($1) r", [m]));
const n = async () => (await q("select count(*)::int n from public.v2_lesejournal"))[0].n;
const purgen = async (a = true) => (await q("select public.v2_lesejournal_purgen($1) r", [a]))[0].r;
beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("journal des lectures", () => {
  it("① AUS", async () => {
    expect(await code(schreiben("chefin", [{ ansicht: "lohn" }]))).toBe("55000");
    expect(await code(lesen("chefin"))).toBe("55000"); expect(await code(dauer("chefin", 2))).toBe("55000"); expect(await n()).toBe(0);
  });
  it("② écrire", async () => {
    await schalter("an");
    expect((await schreiben("lohn", [{ ansicht: "lohn", vor: 60 }, { ansicht: "bestaetigungen", art: "person", objekt: "1abc", konto: KONTEN.chefin.sub, name: "Erika" }])).rows[0].n).toBe(2);
    const z = await q("select konto, ansicht, art, objekt, extract(epoch from now() - am)::int alt from public.v2_lesejournal order by id");
    expect(z.map((x) => x.konto)).toEqual([KONTEN.lohn.sub, KONTEN.lohn.sub]); expect(z[0].alt).toBeGreaterThanOrEqual(60); expect(z[0].alt).toBeLessThan(75);
    for (const [i, bad] of [[{ ansicht: "Lohn von Erika" }], [{ ansicht: "lohn", art: "person", objekt: "Erika Muster" }], [{ ansicht: "lohn", art: "person" }], [{ ansicht: "lohn", objekt: "abc" }],
      [{ ansicht: "lohn", art: "betrag", objekt: "abc" }], [{}], ["x"], { a: 1 }, null, [{ ansicht: "lohn", vor: "morgen" }], [{ ansicht: "lohn" }, { ansicht: "?" }], Array.from({ length: 51 }, () => ({ ansicht: "lohn" }))].entries())
      expect(await code(schreiben("chefin", bad)), String(i)).toBe("22023");
    for (const w of ["anon", "ohne", "inaktiv"]) expect(await code(schreiben(w, [{ ansicht: "lohn" }])), w).toBe("42501");
    expect(await n()).toBe(2);
    for (const s of ["select * from public.v2_lesejournal", "delete from public.v2_lesejournal", "insert into public.v2_lesejournal (konto, ansicht) values (gen_random_uuid(), 'lohn')"])
      expect(await code(als(W, "master", () => W.query(s)))).toBe("42501");
  });
  it("③ lire : Geschäftsführung et Administrator ; filtre, borne ; le journal V2 du 20.12 s'y ajoute", async () => {
    for (const w of ["lohn", "einsatzleiter", "teamleiter", "ma", "anon"]) expect(await code(lesen(w)), w).toBe("42501");
    const r = await lesen("chefin");
    expect(r.zeilen).toHaveLength(2); expect(r.zeilen[0]).toMatchObject({ konto: KONTEN.lohn.sub, profil: "lohn", ansicht: "bestaetigungen" }); expect(r).toMatchObject({ mehr: false, monate: null });
    expect(await lesen("master", 7, KONTEN.chefin.sub)).toMatchObject({ zeilen: [] });
    expect(await lesen("master", 7, null, 1)).toMatchObject({ mehr: true, zeilen: [{ ansicht: "bestaetigungen" }] });
    for (const [t, m] of [[0, 1], [4000, 1], [7, 0], [7, 1001], [null, 1]]) expect(await code(lesen("chefin", t, null, m))).toBe("22023");
    await W.exec(ALT);
    await q("insert into public.v2_sicht_audit (profil_id, was, geste, kanal) values ($1, '0123456789abcdef', 'dossier_gelesen', 'ansicht')", [KONTEN.einsatzleiter.sub]);
    expect((await lesen("chefin")).zeilen.map((x) => x.ansicht)).toEqual(["v2_dossier", "bestaetigungen", "lohn"]);
  });
  it("④ conservation : jamais par défaut ; réglée, puis relâchée", async () => {
    await q("insert into public.v2_lesejournal (konto, am, ansicht) select $1, now() - make_interval(months => m), 'lohn' from unnest(array[1, 5, 30]) m", [KONTEN.lohn.sub]);
    expect(await purgen()).toEqual({ monate: null, zeilen: 0 }); expect(await n()).toBe(5);
    expect(await code(dauer("lohn", 2))).toBe("42501"); for (const m of [0, 121, -1]) expect(await code(dauer("chefin", m))).toBe("22023");
    await dauer("chefin", 6);
    expect(await purgen(false)).toEqual({ monate: 6, zeilen: 1 }); expect(await n()).toBe(5);
    expect(await purgen()).toEqual({ monate: 6, zeilen: 1 }); expect(await n()).toBe(4);
    await dauer("master", null); expect((await lesen("chefin", 366)).monate).toBe(null); expect(await purgen()).toEqual({ monate: null, zeilen: 0 });
    for (const kaputt of ['{"monate":"x"}', '{"monate":0}', '[]', '{}']) { await q("update public.app_config set value = $1::jsonb where key = 'v2_lesejournal'", [kaputt]); expect(await purgen(), kaputt).toEqual({ monate: null, zeilen: 0 }); }
    expect(await n()).toBe(4); expect(await code(als(W, "master", () => W.query("select public.v2_lesejournal_purgen()")))).toBe("42501");
  });
  it("⑤ classe ; rejouée ×2 ; inverse ×2 : les lignes restent, fermées ; re-aller", async () => {
    expect(await q("select klasse from public.tabellen_klassen where tabelle = 'v2_lesejournal'")).toEqual([{ klasse: "betrieb" }]);
    await W.exec(MIG); await W.exec(MIG); await W.exec(INV); await W.exec(INV);
    expect(await n()).toBe(4); expect((await q("select count(*)::int n from pg_proc where proname like 'v2_lesejournal%'"))[0].n).toBe(0);
    await W.exec(MIG); expect((await lesen("chefin", 3660)).zeilen).toHaveLength(5);
  });
});
