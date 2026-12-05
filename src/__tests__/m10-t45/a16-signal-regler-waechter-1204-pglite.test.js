// ============================================================
//  M10-A16 (04.12) intégration 6 — DÉCISION M10 45 : 20261204201960_fuhrpark_signal_regler_waechter.sql.
//  Les gardiens serveur du TÜV (_fz_tuev_soll, _fz_tuev60_soll) et du Führerschein (_fz_fs_soll, _fz_fs60_soll) lisent les
//  seuils et la priorité de T6a (netz_signal_regler_tage / _prio) SEULEMENT sous zwilling:signal_regler_1204 AN.
//  PGlite, monde entier. DONNÉES INVENTÉES (véhicules et permis numérotés), aucun nom de personne, aucune donnée de paie.
//   ① le fichier : chaque corps = le DERNIER corps en vigueur À L'OCTET + des lignes « -- lot T6a » seulement ; posé = le fichier
//   ② AUS (clé absente / aus / AN), même avec un réglage enregistré : les cloches d'hier À L'OCTET (= après l'inverse), j−2…j+200
//   ③ AN : le palier de chaque objet = le palier du jumeau (le plus petit seuil ≥ jours ; J et dépassé à part) ; la priorité =
//      netz_signal_regler_prio = reglerStufePrio du jumeau ; J et « abgelaufen » restent kritisch ; seuils standard = hier
//   ④ inverse : 55000 sous la clé ; les 4 corps d'avant à l'octet ; re-aller = le fichier
//  M40-P8 (05.12), décision D78 : le lot 2 de M12 (prod, 20261205100200 et 100910) redéfinit les MÊMES 4 corps ; 20261205101300
//  (int6) pose M12 + les lignes T6a. ①–④ jugent 201960 dans un monde où elle est la dernière à les poser (sans 100200, 100910,
//  101300 : ajout à « ohne », aucune assertion touchée) ; ⑤ juge 101300 dans le monde entier, ordre réel compris.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { reglerStufePrio } from "../../modules/tagesbericht/signalRegler.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204201960_fuhrpark_signal_regler_waechter.sql");
const INV = lies("supabase/rollback/20261204201960_fuhrpark_signal_regler_waechter_inverse.sql");
const QUELLE = { _fz_tuev_soll: "20261130020000_fuhrpark_tuev_server_tick.sql", _fz_tuev60_soll: "20261204200100_fuhrpark_tuev_60_server.sql",
  _fz_fs_soll: "20261130160100_fuhrpark_fuehrerschein_server_tick.sql", _fz_fs60_soll: "20261204200110_fuhrpark_fuehrerschein_60_server.sql" };
const SIG = { _fz_tuev_soll: "public._fz_tuev_soll(jsonb,timestamptz,boolean)", _fz_tuev60_soll: "public._fz_tuev60_soll(jsonb,timestamptz)",
  _fz_fs_soll: "public._fz_fs_soll(jsonb,jsonb,timestamptz)", _fz_fs60_soll: "public._fz_fs60_soll(jsonb,jsonb,timestamptz)" };
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("\nas $$\n", i) + 6; return s.slice(a, s.indexOf("$$;", a)); };   // le prosrc commence au saut de ligne qui suit « as $$ »
const CLE = "zwilling:signal_regler_1204";
// D78 : le monde de ①–④ (201960 dernière à poser les 4 corps) et les fichiers de ⑤
const OHNE_D78 = ["20261205100200_fuhrpark_fs_datum.sql", "20261205100910_fuhrpark_glocke_lot2_d8.sql", "20261205101300_fuhrpark_signal_regler_nach_lot2.sql"];
const MIG2 = lies("supabase/migrations/20261205101300_fuhrpark_signal_regler_nach_lot2.sql");
const INV2 = lies("supabase/rollback/20261205101300_fuhrpark_signal_regler_nach_lot2_inverse.sql");
const QUELLE_M12 = { _fz_tuev_soll: "20261205100910_fuhrpark_glocke_lot2_d8.sql", _fz_tuev60_soll: "20261205100910_fuhrpark_glocke_lot2_d8.sql",
  _fz_fs_soll: "20261205100200_fuhrpark_fs_datum.sql", _fz_fs60_soll: "20261205100200_fuhrpark_fs_datum.sql" };
const MARKE_M12 = { _fz_tuev_soll: "M12 lot 2 · D8", _fz_tuev60_soll: "M12 lot 2 · D8", _fz_fs_soll: "M12 lot 2 · D3", _fz_fs60_soll: "M12 lot 2 · D3" };
const J = "2026-12-04T05:00:00.000Z";
const TAGE = Array.from({ length: 203 }, (_, i) => i - 2);   // j−2 … j+200
const datum = (d) => new Date(Date.parse("2026-12-04T12:00:00Z") + d * 86_400_000).toISOString().slice(0, 10);
const FP = { protokolle: [], fahrzeugAnfragen: [], zuordnungen: [],
  fahrzeuge: TAGE.map((d) => ({ id: `f${d}`, kennzeichen: `T-${d}`, tuevBis: datum(d) })),
  fuehrerscheine: Object.fromEntries(TAGE.map((d) => [`fs${d}`, { gueltigBis: datum(d) }])) };
const VERW = { maDokumente: [] };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(f) { await db.exec("begin"); try { await f(); } finally { await db.exec("rollback"); } }
const regeln = async (signal, tage, prioritaet) => q(`insert into public.netz_signal_regler (signal, tage, prioritaet, version) values ($1, $2::int[], $3, 1)
  on conflict (signal) do update set tage = excluded.tage, prioritaet = excluded.prioritaet`, [signal, tage, prioritaet]);
/** Toutes les cloches des 4 gardiens (tri stable) */
async function glocken() {
  const a = await q("select 'tuev' g, * from public._fz_tuev_soll($1::jsonb, $2::timestamptz) union all select 'tuev60', * from public._fz_tuev60_soll($1::jsonb, $2::timestamptz)", [JSON.stringify(FP), J]);
  const b = await q("select 'fs' g, * from public._fz_fs_soll($1::jsonb, $2::jsonb, $3::timestamptz) union all select 'fs60', * from public._fz_fs60_soll($1::jsonb, $2::jsonb, $3::timestamptz)", [JSON.stringify(FP), JSON.stringify(VERW), J]);
  return [...a, ...b].map((r) => JSON.stringify(r)).sort();
}
/** objet → { palier, prio } (destinataire dispo:fuhrpark seulement) */
async function paliers() {
  const m = {};
  for (const r of (await glocken()).map((x) => JSON.parse(x)).filter((x) => x.o_an === "dispo:fuhrpark")) {
    const t = r.o_quelle.split(":");   // fz-tuev:<id>:<bis>:<palier>:dispo:fuhrpark  |  fz-fs:<ma>:<bis>:<palier>:dispo:fuhrpark
    const art = t[0] === "fz-tuev" ? "tuev" : "fs";
    const d = Number(t[1].replace(/^fs?/, ""));
    expect(m[`${art}${d}`], r.o_quelle).toBeUndefined();   // un seul palier par objet
    m[`${art}${d}`] = { palier: t[3], prio: r.o_prio };
  }
  return m;
}
/** le palier attendu (le jumeau : le plus petit seuil ≥ jours ; « vor ») */
const erwartet = (art, d, tage) => {
  if (d < 0) return "abgelaufen";
  if (art === "tuev" && d === 0) return "0";
  if (d <= tage[2]) return "7";
  if (d <= tage[1]) return "30";
  if (d <= tage[0]) return "60";
  return null;
};

beforeAll(async () => {
  db = await weltAufbauen({ ohne: OHNE_D78 });   // D78 : 201960 dernière à poser les 4 corps (hier : le monde entier)
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier 201960", () => {
  it("chaque corps = le dernier corps en vigueur à l'octet + des lignes « -- lot T6a » ; posé = le fichier ; aucun DELETE", async () => {
    for (const [f, quelle] of Object.entries(QUELLE)) {
      const vorher = korpus(lies(`supabase/migrations/${quelle}`), f);
      const neu = korpus(MIG, f);
      expect(neu.split("\n").filter((z) => !z.includes("-- lot T6a")).join("\n"), f).toBe(vorher);
      expect(neu.split("\n").length, f).toBeGreaterThan(vorher.split("\n").length);
      expect((await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s, f).toBe(neu);
      expect(korpus(INV, f), f).toBe(vorher);
      // les lectures neuves : la clé d'abord, puis les deux lecteurs de T6a, rien d'autre
      const lesen = neu.split("\n").filter((z) => z.includes("-- lot T6a")).join("\n").match(/public\.[a-z_0-9]+/g);
      expect([...new Set(lesen)].sort(), f).toEqual(["public.netz_signal_regler_an", "public.netz_signal_regler_prio", "public.netz_signal_regler_tage"]);
    }
    expect(/\bdelete\b|\btruncate\b|\bdrop\b/i.test(MIG.replace(/--[^\n]*/g, ""))).toBe(false);
  });
});

describe("② AUS = hier à l'octet", () => {
  it("clé absente / aus / AN, réglage enregistré (90/20/5, hoch) : les cloches = celles des corps d'hier (inverse)", async () => {
    await regeln("fahrzeug_tuev_laeuft_ab", [90, 20, 5], "hoch");
    await regeln("fuehrerschein_laeuft_ab", [90, 20, 5], "hoch");
    for (const w of [undefined, "aus", "AN"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      const jetzt = await glocken();
      expect(jetzt.length, String(w)).toBeGreaterThan(100);
      await imTx(async () => { await db.exec(INV); expect(await glocken(), String(w)).toEqual(jetzt); });
    }
    await ohne(CLE);
  }, 600_000);
});

describe("③ AN : le palier et la priorité réglés (= le jumeau)", () => {
  for (const [tage, wahl] of [[[90, 20, 5], "hoch"], [[45, 14, 3], "niedrig"], [[60, 30, 7], "normal"]]) {
    it(`seuils ${tage.join("/")} · ${wahl}`, async () => {
      await regeln("fahrzeug_tuev_laeuft_ab", tage, wahl);
      await regeln("fuehrerschein_laeuft_ab", tage, wahl);
      await schalter({ [CLE]: "an" });
      const m = await paliers();
      const k = { prio: ["info", "wichtig", "kritisch"] };
      for (const art of ["tuev", "fs"]) {
        const sig = art === "tuev" ? "fahrzeug_tuev_laeuft_ab" : "fuehrerschein_laeuft_ab";
        for (let i = 1; i <= 3; i += 1) {
          expect((await eins("select public.netz_signal_regler_prio($1, $2) p", [sig, i])).p, `${sig} ${i}`).toBe(reglerStufePrio(k, i - 1, wahl));
        }
        for (const d of TAGE) {
          const p = erwartet(art, d, tage);
          const ist = m[`${art}${d}`];
          if (p === null) { expect(ist, `${art} j${d}`).toBeUndefined(); continue; }
          expect(ist && ist.palier, `${art} j${d}`).toBe(p);
          const prio = p === "abgelaufen" || p === "0" || (art === "fs" && d === 0) ? "kritisch"
            : reglerStufePrio(k, { 60: 0, 30: 1, 7: 2 }[p], wahl);
          expect(ist.prio, `${art} j${d} ${p}`).toBe(prio);
        }
      }
      // M10-A16b (décision M10 62) : le texte du palier 1 (« weniger als 2 Monaten ») suit le 1er seuil réglé — « in weniger als N Tagen » ; 60 : le texte d'hier
      const p1 = (await glocken()).map((x) => JSON.parse(x)).filter((r) => r.g === "tuev60" || r.g === "fs60");
      expect(new Set(p1.map((r) => r.g))).toEqual(new Set(["tuev60", "fs60"]));
      for (const r of p1) expect(r.o_text, r.o_quelle).toContain(tage[0] === 60 ? "in weniger als 2 Monaten ab (" : `in weniger als ${tage[0]} Tagen ab (`);
      for (const r of p1) if (tage[0] !== 60) expect(r.o_text, r.o_quelle).not.toMatch(/Monat/);
      if (wahl === "normal") {   // les seuils standard sous AN : les cloches d'hier, à l'octet
        const an = await glocken();
        await imTx(async () => { await ohne(CLE); await db.exec(INV); expect(await glocken()).toEqual(an); });
      }
      await ohne(CLE);
    }, 600_000);
  }
});

describe("④ inverse", () => {
  it("55000 sous la clé ; les 4 corps d'avant à l'octet ; re-aller = le fichier", async () => {
    await schalter({ [CLE]: "an" });
    await imTx(async () => { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); });
    await ohne(CLE);
    await imTx(async () => {
      await db.exec(INV);
      for (const [f, quelle] of Object.entries(QUELLE)) expect((await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s, f).toBe(korpus(lies(`supabase/migrations/${quelle}`), f));
      await db.exec(INV);   // rejouable
      await db.exec(MIG);   // re-aller
      for (const f of Object.keys(QUELLE)) expect((await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s, f).toBe(korpus(MIG, f));
    });
  }, 600_000);
});

describe("⑤ D78 : 20261205101300 = corps de M12 (lot 2) + lignes T6a, monde entier", () => {
  let welt1;
  const prosrc = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
  const t6a = (k) => k.split("\n").filter((z) => z.includes("-- lot T6a"));
  beforeAll(async () => {
    welt1 = db;
    db = await weltAufbauen();
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  }, 1_800_000);
  afterAll(async () => { await db?.close(); db = welt1; });

  it("le fichier : chaque corps = celui de M12 à l'octet + les lignes T6a de 201960 (mêmes lignes, même ordre) ; posé = le fichier ; D3/D8 et T6a présents", async () => {
    for (const [f, quelle] of Object.entries(QUELLE_M12)) {
      const m12 = korpus(lies(`supabase/migrations/${quelle}`), f);
      const neu = korpus(MIG2, f);
      expect(neu.split("\n").filter((z) => !z.includes("-- lot T6a")).join("\n"), f).toBe(m12);
      expect(t6a(neu), f).toEqual(t6a(korpus(MIG, f)));
      expect(t6a(neu).length, f).toBeGreaterThan(0);
      const ist = await prosrc(f);
      expect(ist, f).toBe(neu);
      expect(ist.includes(MARKE_M12[f]) && ist.includes("-- lot T6a"), f).toBe(true);
    }
    expect(/\bdelete\b|\btruncate\b|\bdrop\b/i.test(MIG2.replace(/--[^\n]*/g, ""))).toBe(false);
  });

  it("la garde : un corps ni M12 ni 201960 → 55000, rien d'écrit ; ordre de pose réel (201960 puis 101300) → le fichier", async () => {
    await imTx(async () => {
      await db.exec(lies("supabase/rollback/20261205100910_fuhrpark_glocke_lot2_d8_inverse.sql"));   // _fz_tuev_soll : le corps de base
      const vorher = await prosrc("_fz_fs_soll");
      await db.exec("savepoint d78");
      await expect(db.exec(MIG2)).rejects.toMatchObject({ code: "55000" });
      await db.exec("rollback to savepoint d78");
      expect(await prosrc("_fz_fs_soll")).toBe(vorher);
    });
    await imTx(async () => {
      await db.exec(MIG);    // 201960 : les corps d'hier + T6a (M12 effacé)
      await db.exec(MIG2);   // 101300 juste après
      for (const f of Object.keys(QUELLE_M12)) expect(await prosrc(f), f).toBe(korpus(MIG2, f));
    });
  }, 600_000);

  it("clés AUS : les cloches de 101300 = celles des corps de M12 (après son inverse), à l'octet", async () => {
    await ohne(CLE);
    const jetzt = await glocken();
    expect(jetzt.length).toBeGreaterThan(100);
    await imTx(async () => { await db.exec(INV2); expect(await glocken()).toEqual(jetzt); });
  }, 600_000);

  it("inverses : 101300⁻¹ 55000 sous la clé ; 201960⁻¹ refusé tant que 101300 est posée ; 101300⁻¹ rend M12 à l'octet, puis 201960⁻¹ passe", async () => {
    await schalter({ [CLE]: "an" });
    await imTx(async () => { await expect(db.exec(INV2)).rejects.toMatchObject({ code: "55000" }); });
    await ohne(CLE);
    await imTx(async () => { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("20261205101300") }); });
    await imTx(async () => {
      await db.exec(INV2);
      for (const [f, quelle] of Object.entries(QUELLE_M12)) expect(await prosrc(f), f).toBe(korpus(lies(`supabase/migrations/${quelle}`), f));
      await db.exec(INV);
      for (const [f, quelle] of Object.entries(QUELLE)) expect(await prosrc(f), f).toBe(korpus(lies(`supabase/migrations/${quelle}`), f));
    });
  }, 600_000);
});
