// ============================================================
//  N3 « reste Q2 », point 4 (13.12.2026) — PROGNOSE GEGEN IST, côté serveur : 20261213660000_n3_prognose_ist.sql.
//  ① AUS (clé absente / autre valeur) : la porte d'écriture et la lecture répondent 55000 ; RIEN n'est écrit ;
//  ② AN : un compte du bureau (profil principal) photographie les semaines À VENIR ; deuxième écriture du jour = rien de neuf
//     (idempotent par année, KW, genre, jour) ; une semaine passée, trop lointaine ou malformée → 22023 ;
//  ③ droits : le Mitarbeiter → 42501 et ne lit rien en direct ; aucun DELETE / UPDATE / INSERT direct (RLS) ;
//  ④ lecture : n3_prognose_ist_lesen rend les photographies des semaines passées ; RLS : le bureau lit, le MA non ;
//  ⑤ forme : SECURITY DEFINER, search_path vide, la classe de la table est posée (betrieb) ;
//  ⑥ inverse : 55000 sous la clé « an », sinon retire les portes et GARDE la table et ses lignes.
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { montagVon, isoJahrVon } from "../../modules/zwillingRegler/q2rest/prognoseIst.js";
import { kwVon } from "../../modules/zwillingRegler/etape6/vorausblick.js";

const INVERSE = path.join(process.cwd(), "supabase/rollback/20261213660000_n3_prognose_ist_inverse.sql");
let db;
let HEUTE;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function als(wer, fn) {
  await db.exec("savepoint n3pi");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint n3pi"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const schalten = (wert) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('n3:q2_reste_1213', $1::text))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert]);
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zeile = (montag, werte = { bedarf: 12, kapazitaet: 9, defizit: 3, unsicher: 0, funktionen: [], fehlend: [] }) => ({ iso_jahr: isoJahrVon(montag), kw: kwVon(montag), werte });
const merken = (art, zeilen) => async () => (await q("select public.n3_prognose_ist_merken($1, $2::jsonb) r", [art, JSON.stringify(zeilen)]))[0].r;
const lesen = () => async () => (await q("select public.n3_prognose_ist_lesen(6) r"))[0].r;
const anzahl = async () => Number((await q("select count(*)::int n from public.n3_prognose_ist"))[0].n);

beforeAll(async () => {
  db = await basisAufbauen();
  HEUTE = (await q("select ((now() at time zone 'Europe/Berlin')::date)::text t"))[0].t;
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS : rien n'est écrit, rien n'est lu", () => {
  it("clé absente puis « aus » : merken et lesen → 55000, la table reste vide", async () => {
    const naechste = plus(montagVon(HEUTE), 7);
    const r = await probe(async () => {
      const a = [await als("master", merken("abdeckung", [zeile(naechste)])), await als("master", lesen())];
      await schalten("aus");
      a.push(await als("master", merken("abdeckung", [zeile(naechste)])), await als("chefin", lesen()));
      return { a, n: await anzahl() };
    });
    expect(r.a).toEqual(["55000", "55000", "55000", "55000"]);
    expect(r.n).toBe(0);
  });
});

describe("② AN : une photographie par (année, KW, genre, jour)", () => {
  it("le bureau photographie les 3 semaines à venir ; la 2e écriture du jour n'ajoute rien", async () => {
    const m = montagVon(HEUTE);
    const wochen = [7, 14, 21].map((k) => zeile(plus(m, k)));
    const r = await probe(async () => {
      await schalten("an");
      const erst = await als("einsatzleiter", merken("abdeckung", wochen));
      const zweit = await als("master", merken("abdeckung", wochen.map((w) => ({ ...w, werte: { ...w.werte, defizit: 99 } }))));
      const abw = await als("chefin", merken("abwesenheit", [zeile(plus(m, 7), { sicher: { personen: 2, tage: 6 }, moeglich: { personen: 1, tage: 3 }, schichten: 4 })]));
      const zeilen = await q("select iso_jahr, kw, art, genommen_am::text g, montag::text mo, werte, genommen_von from public.n3_prognose_ist order by art, montag");
      return { erst, zweit, abw, zeilen };
    });
    expect(r.erst).toMatchObject({ neu: 3, tag: HEUTE });
    expect(r.zweit).toMatchObject({ neu: 0 });
    expect(r.abw).toMatchObject({ neu: 1 });
    expect(r.zeilen).toHaveLength(4);
    expect(r.zeilen.filter((z) => z.art === "abdeckung").map((z) => z.werte.defizit)).toEqual([3, 3, 3]);   // la première photographie du jour reste
    expect(r.zeilen.every((z) => z.g === HEUTE)).toBe(true);
    expect(r.zeilen[0].mo).toBe(plus(m, 7));
    expect(r.zeilen[0].genommen_von).toBe(KONTEN.einsatzleiter.sub);
  });

  it("semaine en cours ou passée, trop loin, genre inconnu, valeurs malformées → 22023, rien d'écrit", async () => {
    const m = montagVon(HEUTE);
    const r = await probe(async () => {
      await schalten("an");
      const out = [
        await als("master", merken("abdeckung", [zeile(m)])),
        await als("master", merken("abdeckung", [zeile(plus(m, -7))])),
        await als("master", merken("abdeckung", [zeile(plus(m, 49))])),
        await als("master", merken("krankheit", [zeile(plus(m, 7))])),
        await als("master", merken("abdeckung", [{ iso_jahr: 2026, kw: 60, werte: {} }])),
        await als("master", merken("abdeckung", [{ iso_jahr: isoJahrVon(plus(m, 7)), kw: kwVon(plus(m, 7)), werte: "x" }])),
        await als("master", merken("abdeckung", [zeile(plus(m, 7), { gross: "x".repeat(5000) })])),
      ];
      return { out, n: await anzahl() };
    });
    expect(r.out).toEqual(["22023", "22023", "22023", "22023", "22023", "22023", "22023"]);
    expect(r.n).toBe(0);
  });
});

describe("③ droits", () => {
  it("le Mitarbeiter → 42501 (écrire et lire) ; personne n'écrit, ne modifie ni n'efface en direct", async () => {
    const m = montagVon(HEUTE);
    const r = await probe(async () => {
      await schalten("an");
      await als("master", merken("abdeckung", [zeile(plus(m, 7))]));
      return {
        ma: [await als("ma", merken("abdeckung", [zeile(plus(m, 14))])), await als("ma", lesen())],
        direkt: [
          await als("master", async () => q("insert into public.n3_prognose_ist (iso_jahr, kw, art, genommen_am, montag, werte) values (2026, 52, 'abdeckung', '2026-12-01', '2026-12-21', '{}')")),
          await als("master", async () => (await db.query("update public.n3_prognose_ist set werte = '{}'")).affectedRows),
          await als("master", async () => (await db.query("delete from public.n3_prognose_ist")).affectedRows),
        ],
        n: await anzahl(),
        werte: (await q("select werte from public.n3_prognose_ist"))[0].werte,
      };
    });
    expect(r.ma).toEqual(["42501", "42501"]);
    // le monde du banc donne select/insert/update/delete à authenticated sur toutes les tables (supabaseTischrechte) :
    // c'est la RLS seule qui tient ici — aucune policy d'écriture → insert refusé, update/delete ne touchent rien.
    expect(r.direkt).toEqual(["42501", 0, 0]);
    expect(r.n).toBe(1);
    expect(r.werte.defizit).toBe(3);
  });
});

describe("④ lecture : les semaines passées ; RLS", () => {
  it("lesen rend les photographies des semaines closes ; le bureau lit la table, le MA ne voit rien", async () => {
    const m = montagVon(HEUTE);
    const vor1 = plus(m, -7), vor2 = plus(m, -14), alt = plus(m, -84);
    const r = await probe(async () => {
      await schalten("an");
      for (const [mo, g] of [[vor1, plus(vor1, -10)], [vor2, plus(vor2, -8)], [alt, plus(alt, -7)]]) {
        await q("insert into public.n3_prognose_ist (iso_jahr, kw, art, genommen_am, montag, werte) values ($1, $2, 'abdeckung', $3, $4, $5)",
          [isoJahrVon(mo), kwVon(mo), g, mo, JSON.stringify({ bedarf: 10, kapazitaet: 8, defizit: 2 })]);
      }
      const l = await als("statistiker", lesen());
      const buero = await als("lohn", async () => (await q("select count(*)::int n from public.n3_prognose_ist"))[0].n);
      const ma = await als("ma", async () => (await q("select count(*)::int n from public.n3_prognose_ist"))[0].n);
      return { l, buero, ma };
    });
    expect(r.l.heute).toBe(HEUTE);
    expect(r.l.zeilen.map((z) => z.montag)).toEqual([vor2, vor1]);   // 12 semaines en arrière : hors fenêtre (6)
    expect(r.l.zeilen[0].werte).toEqual({ bedarf: 10, kapazitaet: 8, defizit: 2 });
    expect(Number(r.buero)).toBe(3);
    expect(Number(r.ma)).toBe(0);
  });
});

describe("⑤ forme", () => {
  it("SECURITY DEFINER, search_path vide, pas d'exécution pour anon ; la classe betrieb est posée", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'n3_prognose_ist%' order by 1`);
    expect(f.map((x) => x.proname)).toEqual(["n3_prognose_ist_an", "n3_prognose_ist_darf", "n3_prognose_ist_lesen", "n3_prognose_ist_merken"]);
    for (const x of f) { expect(x.prosecdef).toBe(true); expect(String(x.proconfig)).toMatch(/search_path=("")?$/); expect(x.anon).toBe(false); }
    const k = await q("select klasse, begruendung from public.tabellen_klassen where tabelle = 'n3_prognose_ist'");
    expect(k).toHaveLength(1);
    expect(k[0].klasse).toBe("betrieb");
    const rls = await q("select relrowsecurity from pg_class where oid = 'public.n3_prognose_ist'::regclass");
    expect(rls[0].relrowsecurity).toBe(true);
  });
});

describe("⑥ inverse", () => {
  it("refuse (55000) sous la clé « an » ; éteinte : retire les portes, GARDE la table et ses lignes", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    expect(sql.replace(/--.*$/gm, "")).not.toMatch(/\b(drop\s+table|truncate|delete\s+from)\b/i);
    const r = await probe(async () => {
      await schalten("an");
      await als("master", merken("abdeckung", [zeile(plus(montagVon(HEUTE), 7))]));
      let refus = "ok";
      await db.exec("savepoint inv");
      try { await db.exec(sql); } catch (e) { refus = e.code; await db.exec("rollback to savepoint inv"); }
      await schalten("aus");
      await db.exec(sql);
      const fn = await q("select count(*)::int n from pg_proc where proname like 'n3_prognose_ist%'");
      return { refus, n: await anzahl(), fn: Number(fn[0].n), klasse: (await q("select count(*)::int n from public.tabellen_klassen where tabelle = 'n3_prognose_ist'"))[0].n };
    });
    expect(r.refus).toBe("55000");
    expect(r.n).toBe(1);
    expect(r.fn).toBe(0);
    expect(Number(r.klasse)).toBe(1);
  });
});
