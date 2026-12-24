// ============================================================
//  ROUGES 403 (18.12.2026) — le banc de supabase/migrations/20261218560000_fix_403_rest.sql.
//  Monde PGlite de toutes les migrations SAUF 560000 (_welt.js : droits de production, 19 comptes inventés).
//  ① avant 560000 (toutes clés « an » comme le scan, la nôtre AUS) : les neuf refusent 42501 à une partie des comptes ;
//  ② 560000 posée, clé AUS : chaque compte reçoit EXACTEMENT ce qu'il recevait (code et réponse) ;
//  ③ clé « an » : un compte refusé reçoit la forme vide de la fonction ; tout autre compte, la même réponse qu'avant ;
//  ④ rejouable (définition identique), droits d'exécution identiques, aucune fonction neuve ;
//  ⑤ l'inverse rend chaque définition à l'octet (md5) et rejoue sans erreur ;
//  ⑥ le scan C2-403 (scripts/c2-403/scan.mjs, toutes clés « an ») ne trouve plus de 403 sur ces neuf lectures.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const MIG = "20261218560000_fix_403_rest.sql";
const INV = "20261218560000_fix_403_rest_inverse.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const KLE = "fix:403_rest_1218";
// P1 (24.12) : 20261222125100 et 20261223140000 ont réécrit deux des neuf lectures sans la greffe ; 678000 la leur rend. Les deux fichiers sont un
// seul pas ici : dehors dans le monde d'avant, joués ensemble, retirés ensemble dans l'ordre contraire.
const ZWEI = "20261223678000_fix_403_zwei_lesungen_1224.sql", ZWEI_INV = "20261223678000_fix_403_zwei_lesungen_1224_inverse.sql";

// fonction → la forme vide (ce que la greffe rend à un compte que la garde refuse)
const NEUN = {
  "zwilling_schutz_regler_lesen()": { zeilen: [], darf: false },
  "zwilling_ablauf_stufen_lesen()": { stufen: {}, darf: false },
  "zwilling_auftraege_lesen(text[])": [],
  "zwilling_eine_hand_lesen()": { kette: {}, modell: {}, dauerauftrag: null, band: {} },
  "dispo_chat_angeheftet_lesen()": [],
  "dispo_dm_stumm_lesen()": [],
  "vertrag_kontingent_freigaben_lesen(text[])": [],
  "team_reaktionen_lesen(text)": "ZEILEN:0",
  "autopilot_stufen_lesen()": {},
};
const KONTEN_LISTE = [...DROLES, "ma", "ma2", "inaktiv", "ohne"];

function aufruf(sig) {
  const name = sig.slice(0, sig.indexOf("("));
  const typen = sig.slice(sig.indexOf("(") + 1, -1).split(",").filter(Boolean);
  const args = typen.map((t) => `null::${t.trim()}`).join(", ");
  return { name, sql: `select to_jsonb(x) as r from public.${name}(${args}) x` };
}

async function messen(db, sig, konto) {
  const { sql } = aufruf(sig);
  const k = KONTEN[konto];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const rows = (await db.query(sql)).rows.map((z) => z.r);
    const tabelle = sig.startsWith("team_reaktionen_lesen");
    return { code: "ok", wert: tabelle ? `ZEILEN:${rows.length}` : rows[0] };
  } catch (e) {
    return { code: e.code || String(e.message || e) };
  } finally {
    await db.exec("rollback").catch(() => {});
    await db.exec("reset role").catch(() => {});
  }
}

async function alleMessen(db) {
  const out = {};
  for (const sig of Object.keys(NEUN)) {
    out[sig] = {};
    for (const k of KONTEN_LISTE) out[sig][k] = await messen(db, sig, k);
  }
  return out;
}

async function schalter(db, wert) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify({ [KLE]: wert })]);
}

async function defs(db) {
  const r = (await db.query(`select p.oid::regprocedure::text as sig, md5(pg_get_functiondef(p.oid)) as h, coalesce(p.proacl::text, '') as acl,
      position('560000 FIX-403' in pg_get_functiondef(p.oid)) > 0 as greffe
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.oid::regprocedure::text = any($1::text[])`, [Object.keys(NEUN).map((s) => s.replace(/\(text\[\]\)/, "(text[])"))])).rows;
  return Object.fromEntries(r.map((z) => [z.sig, z]));
}
async function anzahlFunktionen(db) {
  return (await db.query("select count(*)::int as n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'")).rows[0].n;
}

describe("ROUGES 403 · 560000 — neuf lectures : forme vide au lieu de 42501, sous la clé", () => {
  let db, vorher, defsVorher, nVorher, aus, an, defsNach, nNach;
  beforeAll(async () => {
    db = await weltAufbauen({ ohne: [MIG, ZWEI] });
    const { schalterAn } = await import("../../../scripts/c2-403/scan.mjs");
    await schalterAn(db, process.cwd());   // comme le scan : toutes les clés lues par une migration « an » (sinon 55000 avant la garde)
    await schalter(db, "aus");
    vorher = await alleMessen(db);
    defsVorher = await defs(db);
    nVorher = await anzahlFunktionen(db);
    await db.exec(lies(`supabase/migrations/${MIG}`)); await db.exec(lies(`supabase/migrations/${ZWEI}`));
    defsNach = await defs(db);
    nNach = await anzahlFunktionen(db);
    aus = await alleMessen(db);
    await schalter(db, "an");
    an = await alleMessen(db);
  }, 300000);

  it("① avant : chacune des neuf refuse 42501 à au moins un compte (le constat), et laisse passer la garde à au moins un", () => {
    expect(Object.keys(defsVorher).sort()).toEqual(Object.keys(NEUN).sort());
    for (const sig of Object.keys(NEUN)) {
      const codes = Object.values(vorher[sig]).map((m) => m.code);
      expect(codes.filter((c) => c === "42501").length, sig).toBeGreaterThan(0);
      expect(codes.filter((c) => c !== "42501").length, sig).toBeGreaterThan(0);
    }
    expect(vorher["zwilling_schutz_regler_lesen()"].ma.code).toBe("42501");
    expect(vorher["zwilling_ablauf_stufen_lesen()"].ohne.code).toBe("42501");
  });

  it("② clé AUS : chaque compte reçoit exactement ce qu'il recevait", () => {
    expect(aus).toEqual(vorher);
  });

  it("③ clé « an » : refusé → forme vide ; servi → la même réponse qu'avant ; plus aucun 42501", () => {
    for (const [sig, leer] of Object.entries(NEUN)) {
      for (const k of KONTEN_LISTE) {
        const v = vorher[sig][k];
        if (v.code === "42501") expect(an[sig][k], `${sig} ${k}`).toEqual({ code: "ok", wert: leer });
        else expect(an[sig][k], `${sig} ${k}`).toEqual(v);
      }
    }
  });

  it("④ une greffe par fonction, droits identiques, aucune fonction neuve, rejouable à l'identique", async () => {
    for (const sig of Object.keys(NEUN)) {
      expect(defsNach[sig].greffe, sig).toBe(true);
      expect(defsNach[sig].h, sig).not.toBe(defsVorher[sig].h);
      expect(defsNach[sig].acl, sig).toBe(defsVorher[sig].acl);
    }
    expect(nNach).toBe(nVorher);
    await db.exec(lies(`supabase/migrations/${MIG}`)); await db.exec(lies(`supabase/migrations/${ZWEI}`));
    expect(await defs(db)).toEqual(defsNach);
  });

  it("⑤ l'inverse rend chaque définition à l'octet, rejouable ; la migration se repose ensuite", async () => {
    await db.exec(lies(`supabase/rollback/${ZWEI_INV}`)); await db.exec(lies(`supabase/rollback/${INV}`));
    expect(await defs(db)).toEqual(defsVorher);
    await db.exec(lies(`supabase/rollback/${ZWEI_INV}`)); await db.exec(lies(`supabase/rollback/${INV}`));
    expect(await defs(db)).toEqual(defsVorher);
    await db.exec(lies(`supabase/migrations/${MIG}`)); await db.exec(lies(`supabase/migrations/${ZWEI}`));
    expect(await defs(db)).toEqual(defsNach);
  });
});

describe("ROUGES 403 — le scan C2-403 sur les douze (neuf lectures serveur, deux lectures et une écriture gardées côté client)", () => {
  let res, md, welt;
  const CLIENT = ["stammdaten_fichen_lesen", "wiederherstellung_pruefen", "app_config"];
  beforeAll(async () => {
    const { scannen, bericht } = await import("../../../scripts/c2-403/scan.mjs");
    const db = await weltAufbauen();
    res = await scannen({ root: process.cwd(), db, konten: KONTEN, nur: [...Object.keys(NEUN).map((s) => aufruf(s).name), ...CLIENT] });
    md = bericht(res, { basis: "banc" });
    welt = db;
  }, 300000);
  it("678000 : dans l'ordre de la production, l'inverse retire la greffe des deux lectures à l'octet, la pose la rend, deux fois de même", async () => {
    const zwei = async () => (await welt.query("select proname n, md5(pg_get_functiondef(oid)) h, proacl::text a, position('678000 FIX-403' in prosrc) > 0 g from pg_proc where proname in ('zwilling_eine_hand_lesen', 'zwilling_auftraege_lesen') order by 1")).rows;
    await welt.exec(lies("supabase/rollback/20261224007900_auftraege_lesen_einmal_1224_inverse.sql"));   // bâtie dessus (24.12.) : elle se défait d'abord, et se repose à la fin
    const an = await zwei(); expect(an.map((x) => x.g)).toEqual([true, true]);
    await welt.exec(lies(`supabase/rollback/${ZWEI_INV}`)); await welt.exec(lies(`supabase/rollback/${ZWEI_INV}`)); const ohne = await zwei(); expect(ohne.map((x) => x.g)).toEqual([false, false]); expect(ohne.map((x) => x.a)).toEqual(an.map((x) => x.a));
    for (const [n, datei] of [["zwilling_auftraege_lesen", "20261223140000_zwilling_auftrag_pflege_1223"], ["zwilling_eine_hand_lesen", "20261222125100_perf_zwilling_eine_hand_lesen_1222"]]) {
      const f = lies(`supabase/migrations/${datei}.sql`), i = f.lastIndexOf(`create or replace function public.${n}(`), a = f.indexOf("as $$", i) + 5;
      expect((await welt.query("select prosrc p from pg_proc where proname = $1", [n])).rows[0].p, n).toBe(f.slice(a, f.indexOf("$$;", a)));
    }
    await welt.exec(lies(`supabase/migrations/${ZWEI}`)); await welt.exec(lies(`supabase/migrations/${ZWEI}`)); expect(await zwei()).toEqual(an);
    await welt.exec(lies("supabase/migrations/20261224007900_auftraege_lesen_einmal_1224.sql"));
  });
  const douze = () => res.ziele.filter((z) => z.art === "rpc" || (z.name === "app_config" && z.ops.includes("upsert") && z.orte.some((o) => o.startsWith("src/modules/fuhrpark/repository.js"))));
  it("les douze sont appelées par le front", () => {
    const gesehen = douze().map((z) => z.name);
    expect([...Object.keys(NEUN).map((s) => aufruf(s).name), ...CLIENT].filter((n) => !gesehen.includes(n))).toEqual([]);
  });
  it("neuf lectures : plus aucun 403 connecté (toutes clés « an ») ; les trois autres : 403 au serveur, gardées côté client", () => {
    for (const z of douze()) {
      const abgelehnt = Object.entries(z.proKonto || {}).filter(([k, v]) => k !== "anon" && v.http).map(([k, v]) => `${k}:${v.http}`);
      if (CLIENT.includes(z.name)) { expect(abgelehnt.length, z.name).toBeGreaterThan(0); expect(z.clientGarde, z.name).toBe(true); expect(z.prio, z.name).toBe(null); }
      else { expect(abgelehnt, z.name).toEqual([]); expect(z.clientGarde, z.name).toBeUndefined(); }
    }
  });
  it("le rapport : 0 en P1 pour les douze, les trois nommées « gardé côté client »", () => {
    const p1 = md.split("## À traiter d'abord : P1")[1].split("\n## ")[0];
    for (const n of [...Object.keys(NEUN).map((s) => aufruf(s).name), ...CLIENT]) expect(p1.includes(` ${n} `) || p1.includes(`| ${n} (`), n).toBe(false);
    expect(md).toMatch(/gardé côté client .*: 3 — /);
  });
});
