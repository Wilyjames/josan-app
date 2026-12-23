// ============================================================
//  C2-SPERRE (23.12.2026) — l'interrupteur général au serveur (20261223152000).
//  Base de bout en bout, droits de production, données INVENTÉES. Une même personne, un même papier échu :
//  Sperre éteinte → le plan passe ; allumée → refusé, comme aujourd'hui. La même question au client (maPlanbar)
//  donne la même réponse à chaque étape.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";
import { DOKUMENTREGEL_ROLLEN } from "../../lib/roles.js";

const MIG = "20261223152000_plansperre_haupt_1223.sql";
const INVERSE = "supabase/rollback/20261223152000_plansperre_haupt_1223_inverse.sql";
const HAUPT = "plansperre.haupt_1223";
const U = (n) => `e0000000-0000-4000-8000-00000152${String(n).padStart(4, "0")}`;
const TYPEN = [
  { id: "tSi", name: "Prüfschein SI haupt", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "tHelfer", name: "Prüfschein Helfer haupt", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["200 HELFER"], fehltSperrtFuerFunktionen: ["200 HELFER"] },
  { id: "tFrei", name: "Bescheinigung haupt", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: [] },   // aucune Sperre
];
const TID = Object.fromEntries(TYPEN.map((t, i) => [t.id, U(1 + i)]));
const MA = [
  ["echu", ["100 SI"], { tSi: -10 }],
  ["valable", ["100 SI"], { tSi: 300 }],
  ["absentStreng", ["200 HELFER"], {}],       // « sperrt auch wenn fehlt »
  ["absent", ["100 SI"], {}],                 // « sperrt » : un papier absent ne ferme pas
  ["echuOhneSperre", ["100 SI"], { tSi: 300, tFrei: -10 }],
];
const MID = Object.fromEntries(MA.map(([k], i) => [k, U(20 + i)]));
const NAME = Object.fromEntries(MA.map(([k]) => [k, "Testperson Haupt " + k]));
const FN = Object.fromEntries(MA.map(([k, f]) => [k, f[0]]));
const plus = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const HEUTE = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const MONTAG = plus(plus(HEUTE, -((new Date(HEUTE + "T12:00:00Z").getUTCDay() + 6) % 7)), 7);
const woche = (k) => ({ monday: MONTAG, blocks: [{ t: ["Baustelle Haupt"], a: "Gleis 1", m: [],
  d: Array.from({ length: 7 }, (_, i) => ["07:00-15:00", "", "", "", "", "", "", "", "", "", "", "", "", `haupt-${i}`]),
  p: [Array.from({ length: 7 }, (_, i) => (i === 0 ? [FN[k], NAME[k], "", "", MID[k], "", "", ""] : null))] }] });

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setz = (klef, wert) => q("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [klef, wert]);
const weg = (klef) => q("update public.app_config set value = value - $1 where key = 'read_from'", [klef]);
const karte = async () => (await q("select value v from public.app_config where key = 'read_from'"))[0].v;
const planen = async (k) => { await db.exec("begin"); try {
  return (await als(db, "einsatzleiter", () => q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", ["HAUPT-1223", JSON.stringify(woche(k))])))[0].r.ok;
} finally { await db.exec("rollback"); } };
const client = async (k) => {
  _readFromFuerBank(await karte());
  try {
    const docs = Object.entries(MA.find(([x]) => x === k)[2]).map(([t, n]) => ({ id: `${k}-${t}`, mitarbeiterId: k, typId: t, createdAt: "2026-01-15T08:00:00.000Z", ablaufAm: plus(HEUTE, n) }));
    return maPlanbar(docs, TYPEN, [FN[k]], new Date(), { dokumentRegel: "nur_abgelaufen" }, { lokal: true, maId: k }).planbar;
  } finally { _readFromFuerBank({}); }
};
const lage = async () => { const r = {}; for (const [k] of MA) r[k] = [await planen(k), await client(k)]; return r; };
const personal = async () => Object.fromEntries((await q("select id::text, planbar, gesperrte_funktionen g from public.mitarbeiter where id = any($1::uuid[])", [Object.values(MID)]))
  .map((r) => [Object.keys(MID).find((k) => MID[k] === r.id), [r.planbar, r.g || []]]));
const setzen = (rolle, an) => als(db, rolle, () => q("select public.plansperre_haupt_setzen($1) r", [an])).then((r) => r[0].r);
const defs = () => q(`select p.oid::regprocedure::text f, md5(pg_get_functiondef(p.oid)) h, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace
  and p.proname in ('dokument_typ_gedeckt', 'waechter_ablauf_stempel_1223', 'ma_voraussetzung_offen', 'ma_gesperrte_funktionen', 'planbar_medizinisch') order by 1`);
const glocken = async () => (await q("select count(*)::int n from public.notifications"))[0].n;

const EIN = { echu: [false, false], valable: [true, true], absentStreng: [false, false], absent: [true, true], echuOhneSperre: [true, true] };
const ALLE_FREI = Object.fromEntries(MA.map(([k]) => [k, [true, true]]));

let D_VOR, L_VOR;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  await db.exec("set session_replication_role = replica");
  for (const t of TYPEN) await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten) values ($1, $2, 'sonstiges', false, $3, $4, $5::jsonb)`,
    [TID[t.id], t.name, t.voraussetzungFuerFunktionen, t.id, JSON.stringify(t)]);
  for (const [k, fn, docs] of MA) {
    await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, $3)", [MID[k], NAME[k], fn]);
    for (const [t, n] of Object.entries(docs)) await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, $3::date + $4::int)", [MID[k], TID[t], HEUTE, n]);
  }
  await setz("plan.sperre_serveur", "ein"); await setz("plansperre.je_funktion", "ein");   // l'état de production
  await db.exec("set session_replication_role = origin");
  await q("select public.mitarbeiter_planbar_setzen(id) from public.mitarbeiter");
  D_VOR = await defs(); L_VOR = await lage();
  await spielen(db, MIG);
}, 900000);
afterAll(async () => { _readFromFuerBank({}); if (db) await db.close(); });

describe("20261223152000 · l'interrupteur général de la Plansperre", () => {
  it("la pose ne change rien : clé absente = EIN, mêmes réponses qu'avant, client et serveur d'accord", async () => {
    expect((await karte())[HAUPT]).toBeUndefined();
    expect(L_VOR).toEqual(EIN);
    expect(await lage()).toEqual(EIN);
    expect((await q("select public.plansperre_haupt_ein() e"))[0].e).toBe(true);
  });

  it("« aus » par le bouton : plus aucun papier ne ferme, au plan, au registre et au client ; aucune cloche ; une ligne de journal", async () => {
    const n = await glocken();
    const r = await setzen("verwaltung", false);
    expect(r).toEqual({ an: false, geaendert: true, gesperrt: 0 });
    expect((await karte())[HAUPT]).toBe("aus");
    expect((await karte())["plan.sperre_serveur"]).toBe("ein");   // les autres clés restent
    expect(await lage()).toEqual(ALLE_FREI);
    expect(await personal()).toEqual(Object.fromEntries(MA.map(([k]) => [k, [true, []]])));
    expect(await glocken()).toBe(n);
    const log = await q("select payload from public.event_log where typ = 'plansperre.haupt'");
    expect(log).toHaveLength(1); expect(log[0].payload).toMatchObject({ vorher: "ein", nachher: "aus" });
  });

  it("« ein » : exactement l'état d'avant, sans cloche ; deux fois le même geste ne change rien", async () => {
    const n = await glocken();
    const r = await setzen("chefin", true);
    expect(r).toMatchObject({ an: true, geaendert: true }); expect(r.gesperrt).toBeGreaterThanOrEqual(2);
    expect(await lage()).toEqual(EIN);
    expect(await personal()).toEqual({ echu: [false, ["100 SI"]], valable: [true, []], absentStreng: [false, ["200 HELFER"]], absent: [true, []], echuOhneSperre: [true, []] });
    expect(await glocken()).toBe(n);
    expect(await setzen("chefin", true)).toMatchObject({ geaendert: false });
    expect(await q("select 1 from public.event_log where typ = 'plansperre.haupt'")).toHaveLength(2);
  });

  it("une clé posée à la main est vue au tick suivant, sans attendre l'heure", async () => {
    await q("select public.dokumente_ablauf_pruefen()");
    const vorher = (await q("select public.waechter_ablauf_stempel_1223() s"))[0].s;
    await setz(HAUPT, "aus");
    expect((await q("select public.waechter_ablauf_stempel_1223() s"))[0].s).not.toBe(vorher);
    await q("select public.dokumente_ablauf_pruefen()");
    expect((await personal()).echu).toEqual([true, []]);
    await setz(HAUPT, "ein"); await q("select public.dokumente_ablauf_pruefen()");
    expect((await personal()).echu).toEqual([false, ["100 SI"]]);
    await weg(HAUPT);
  });

  it("seules les personnes qui règlent déjà la Sperrregel peuvent basculer ; un refus n'écrit rien", async () => {
    const vor = await karte();
    for (const rolle of [...DROLES, "ma"]) {
      const c = await code(setzen(rolle, true));   // déjà EIN : un droit suffisant ne change rien non plus
      expect([rolle, c]).toEqual([rolle, DOKUMENTREGEL_ROLLEN.includes(rolle) ? "ok" : "42501"]);
    }
    expect(await code(setzen("chefin", null))).toBe("22023");
    expect(await karte()).toEqual(vor);
    const [p] = await q("select has_function_privilege('anon', 'public.plansperre_haupt_setzen(boolean)', 'execute') a, has_function_privilege('anon', 'public.plansperre_haupt_ein()', 'execute') b");
    expect(p).toEqual({ a: false, b: false });
  });

  it("rejouable ; l'inverse rend les corps et les droits d'avant, au bit près, et retire la clé ; puis la pose tient encore", async () => {
    const d = await defs(); await spielen(db, MIG); expect(await defs()).toEqual(d);
    expect(d.find((x) => x.f.startsWith("planbar_medizinisch"))).toEqual(D_VOR.find((x) => x.f.startsWith("planbar_medizinisch")));   // la question du client reste vraie
    await setz(HAUPT, "aus");
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await defs()).toEqual(D_VOR); expect((await karte())[HAUPT]).toBeUndefined();
    expect(await lage()).toEqual(EIN);
    await spielen(db, MIG); expect(await defs()).toEqual(d);
  });
});
