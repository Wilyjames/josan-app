// ============================================================
//  C2-SPERRE (23.12.2026) — les cloches d'échéance (20261223152100) : « kritisch » et « nicht mehr planbar » seulement
//  si une Sperre activée ferme la personne. Même document échu, Sperre éteinte puis activée ; la passe du client dit les
//  mêmes mots. Base de bout en bout, données INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, code, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { ablaufSperrtFrage } from "../../modules/verwaltung/ablaufSperrt1223.js";

const MIG = "20261223152100_ablauf_glocken_sperre_1223.sql";
const INVERSE = "supabase/rollback/20261223152100_ablauf_glocken_sperre_1223_inverse.sql";
const HAUPT = "plansperre.haupt_1223";
const U = (n) => `e0000000-0000-4000-8000-00000153${String(n).padStart(4, "0")}`;
const HEUTE = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plus = (n) => { const d = new Date(HEUTE + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const TYPEN = [
  { id: "gSi", name: "Prüfschein SI Glocke", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["100 SI"], warnungTage: [30, 7] },
  { id: "gFrei", name: "Bescheinigung Glocke", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
  { id: "gPfl", name: "Pflichtblatt Glocke", kategorie: "pruefung", pflicht: true, voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
  { id: "gBahn", name: "Bahnarzt Glocke", kategorie: "pruefung", pflicht: true, voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
];
const MA = [["gma-si", ["100 SI"]], ["gma-helfer", ["200 HELFER"]]];
// [id, personne, type, échéance, ferme-t-il avec les cases d'aujourd'hui ?]
const DOKS = [["gd1", "gma-si", "gSi", -3, true], ["gd2", "gma-si", "gFrei", -3, false], ["gd3", "gma-helfer", "gSi", -3, false],
  ["gd4", "gma-helfer", "gPfl", -3, true], ["gd5", "gma-helfer", "gBahn", -3, false], ["gd6", "gma-si", "gBahn", -3, true]];
const D = Object.fromEntries(DOKS.map(([id], i) => [id, U(40 + i)]));
const S = { dokumentTypen: TYPEN, schulungen: [], maDokumente: DOKS.map(([id, ma, typ, n]) => ({ id, mitarbeiterId: ma, typId: typ, ablaufAm: plus(n), createdAt: "2026-07-01", pruefung: { status: "geprueft" } })) };

let db, VOR;
const q = async (t, p) => (await db.query(t, p)).rows;
const setz = (klef, wert) => q("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [klef, wert]);
const defs = () => q(`select p.oid::regprocedure::text f, md5(pg_get_functiondef(p.oid)) h, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace
  and p.proname in ('erinnerungen_verarbeiten', 'dok_ablauf_ma_soll', 'plan_sperre_pruefen', 'plan_sperre_tabelle_pruefen') order by 1`);
const sperrt = async () => Object.fromEntries((await q("select source_key k, public.dokument_ablauf_sperrt(id) s from public.ma_dokumente where source_key like 'gd%' order by 1")).map((r) => [r.k, r.s]));
const soll = async () => Object.fromEntries((await q("select quelle_id, text, daten from public.dok_ablauf_ma_soll($1::date) where quelle_id like 'dok-ablauf-ma:gd%'", [HEUTE])).map((r) => {
  const teile = r.daten.textTeile; expect(r.text.endsWith(" · " + teile.at(-1).t)).toBe(true); return [r.quelle_id.split(":")[1], r.text.includes("nicht mehr planbar")]; }));
const client = async () => { _readFromFuerBank((await q("select value v from public.app_config where key = 'read_from'"))[0].v);
  try { const f = ablaufSperrtFrage(S, MA.map(([id, funktionen]) => ({ id, funktionen })), new Date()); return Object.fromEntries(S.maDokumente.map((d) => [d.id, f(d)])); } finally { _readFromFuerBank({}); } };
/** L'escalade de chaque document, puis tout s'annule. */
const eskaliert = async (typ = "dokument_ablauf") => { await db.exec("begin"); try {
  await q("update public.erinnerungen set aktiv = false");
  for (const id of Object.values(D)) await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ($1::public.erinnerung_typ, 'ma_dokumente', $2, now() - interval '1 minute', 2, 'teamleiter')", [typ, id]);
  const n = (await q("select public.erinnerungen_verarbeiten() n"))[0].n; expect(n).toBe(DOKS.length);
  const r = await q("select distinct d.source_key k, n.prioritaet::text p, n.text t from public.notifications n join public.ma_dokumente d on d.id = n.ref_id where n.typ = 'eskalation_' || $1 order by 1", [typ]);
  return Object.fromEntries(r.map((x) => [x.k, [x.p, x.t]]));
} finally { await db.exec("rollback"); } };

const EIN = Object.fromEntries(DOKS.map(([id, , , , zu]) => [id, zu]));
const AUS = Object.fromEntries(DOKS.map(([id]) => [id, false]));

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  await db.exec("set session_replication_role = replica");
  const tid = Object.fromEntries(TYPEN.map((t, i) => [t.id, U(1 + i)])), mid = Object.fromEntries(MA.map(([k], i) => [k, U(20 + i)]));
  for (const t of TYPEN) await q("insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten) values ($1, $2, 'sonstiges', $3, $4, $5, $6::jsonb)", [tid[t.id], t.name, t.pflicht, t.voraussetzungFuerFunktionen, t.id, JSON.stringify(t)]);
  for (const [k, fn] of MA) await q("insert into public.mitarbeiter (id, name, funktionen, source_key) values ($1, $2, $3, $4)", [mid[k], "Testperson " + k, fn, k]);
  for (const [id, ma, typ, n] of DOKS) await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key) values ($1, $2, $3, $4::date, $5)", [D[id], mid[ma], tid[typ], plus(n), id]);
  await q("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 99001) on conflict (key) do update set value = excluded.value, version = excluded.version", [JSON.stringify(S)]);
  const rolle = await q("select count(*)::int n from public.profiles where role = 'teamleiter' and aktiv");
  if (!rolle[0].n) await q("update public.profiles set role = 'teamleiter' where id = (select id from public.profiles where aktiv order by id limit 1)");
  await setz("plan.sperre_serveur", "ein"); await setz("plansperre.je_funktion", "ein");
  await db.exec("set session_replication_role = origin");
  VOR = { defs: await defs(), soll: await soll(), esk: await eskaliert() };
  await spielen(db, MIG);
}, 900000);
afterAll(async () => { _readFromFuerBank({}); if (db) await db.close(); });

describe("20261223152100 · les cloches d'échéance suivent la Sperre", () => {
  it("avant : tout document échu disait « kritisch » et « nicht mehr planbar »", () => {
    expect(VOR.soll).toEqual(Object.fromEntries(DOKS.map(([id]) => [id, true])));
    expect(Object.values(VOR.esk).map((x) => x[0])).toEqual(DOKS.map(() => "kritisch"));
  });
  it("Sperre activée : seuls les documents qui ferment la personne le disent ; client et serveur d'accord", async () => {
    expect(await sperrt()).toEqual(EIN); expect(await soll()).toEqual(EIN); expect(await client()).toEqual(EIN);
    const e = await eskaliert();
    for (const [id, , , , zu] of DOKS) { expect([id, e[id][0]]).toEqual([id, zu ? "kritisch" : "wichtig"]); expect(e[id][1]).toContain(zu ? "weil die Sperre für dieses Dokument eingeschaltet ist" : "kein Sperrgrund"); }
  });
  it("interrupteur général « aus » : plus aucune", async () => {
    await setz(HAUPT, "aus");
    try { expect(await sperrt()).toEqual(AUS); expect(await soll()).toEqual(AUS); expect(await client()).toEqual(AUS); expect(Object.values(await eskaliert()).every((x) => x[0] === "wichtig")).toBe(true); }
    finally { await q("update public.app_config set value = value - $1 where key = 'read_from'", [HAUPT]); }
  });
  it("les autres escalades restent « kritisch », avec leur texte ; un exemplaire qui va plus loin ne ferme rien", async () => {
    const e = await eskaliert("tankbeleg"); expect(Object.values(e)).toEqual(DOKS.map(() => ["kritisch", "Keine Reaktion trotz Erinnerung — bitte übernehmen."]));
    await db.exec("begin"); try {
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) select mitarbeiter_id, typ_id, ablauf_am + 400 from public.ma_dokumente where id = $1", [D.gd1]);
      expect((await sperrt()).gd1).toBe(false);
    } finally { await db.exec("rollback"); }
  });
  it("le refus du plan dit que la Plansperre est eingeschaltet, et refuse toujours", async () => {
    const [m] = await q("select id from public.mitarbeiter where source_key = 'gma-si'");
    await db.exec("set session_replication_role = replica"); await q("insert into public.schichten (id, datum, baustelle_id) values ($1, $2::date, $1)", [U(90), plus(2)]); await db.exec("set session_replication_role = origin");
    await expect(als(db, "einsatzleiter", () => q("select public.plan_sperre_tabelle_pruefen('schicht_zeilen', null, $2, $1, '100 SI', null, null, null, null, null)", [m.id, U(90)])))
      .rejects.toThrow("Mitarbeiter nicht planbar (Plansperre eingeschaltet: Nachweis abgelaufen oder fehlt)");
  });
  it("la question n'est pas ouverte aux comptes de l'app ; rejouable ; l'inverse rend les corps au bit près", async () => {
    expect(await code(als(db, "chefin", () => q("select public.dokument_ablauf_sperrt($1)", [D.gd1])))).toBe("42501");
    const d = await defs(); await spielen(db, MIG); expect(await defs()).toEqual(d);
    await db.exec(fs.readFileSync(INVERSE, "utf8")); expect(await defs()).toEqual(VOR.defs);
    await spielen(db, MIG); expect(await defs()).toEqual(d);
  });
});
