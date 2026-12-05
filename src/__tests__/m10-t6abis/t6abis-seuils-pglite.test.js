// ============================================================
//  M40-T6AB (04.12) — lot T6a-bis « une seule vérité pour les seuils de rappel » (décision M10 63), migration
//  20261204202210 (+ inverse). PGlite, monde entier. DONNÉES INVENTÉES (plaques T-…, ids m-…), aucun nom de personne,
//  aucune donnée de paie.
//   ① le lecteur netz_signal_regler_waechter_tage() : authenticated seul (anon refusé), 42501 sans compte, null sous chaque
//      forme d'AUS, 3 seuils + 3 priorités sous AN, null (règle d'hier) pour un réglage qui n'a pas 3 seuils ; definer,
//      search_path '' ; aucune fonction existante redéfinie ; aucun DELETE
//   ② ÉGALITÉ SERVEUR = NAVIGATEUR : sur la MÊME flotte (j−3 … j+200, TÜV et permis), les cloches des 4 gardiens serveur
//      (_fz_tuev_soll, _fz_tuev60_soll, _fz_fs_soll, _fz_fs60_soll, 20261204201960) = les cloches des VRAIS gardiens du
//      navigateur (FuhrparkWaechter, FuehrerscheinWaechter) qui ont lu les seuils par la RPC (seuilsLaden) : mêmes ids
//      (mêmes jours, mêmes paliers), même classe de priorité (prioKlasse), même titre, même texte, même cible — pour les
//      seuils standard, quatre réglages (seuils et priorités) et un réglage invalide ; à deux heures du jour (06:00 et 00:30
//      à Berlin) ; le fichier tourne en UTC ET en Europe/Berlin
//   ③ inverse : 55000 sous la clé ; retire la fonction ; re-aller = le fichier
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";

const Z = vi.hoisted(() => ({ fp: null, sendeAlle: [] }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => Z.fp }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsBackend: () => "tables",
  notificationsRepository: {
    sendeAlle: vi.fn(async (l) => { Z.sendeAlle.push(JSON.parse(JSON.stringify(l))); return l; }),
    raeumeAuf: vi.fn(async () => {}), meldungenVomTyp: vi.fn(async () => []), zurueckziehenAlle: vi.fn(async () => {}),
  },
}));

import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import FuhrparkWaechter from "../../modules/fuhrpark/components/FuhrparkWaechter.jsx";
import FuehrerscheinWaechter from "../../modules/fuhrpark/components/FuehrerscheinWaechter.jsx";
import { seuilsLaden, _bancSeuilsClientSetzen, _bancSeuilsSetzen } from "../../modules/fuhrpark/reglerSeuils.js";
import { prioKlasse } from "../../lib/aktionen.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204202210_netz_signal_regler_waechter_tage.sql");
const INV = lies("supabase/rollback/20261204202210_netz_signal_regler_waechter_tage_inverse.sql");
const CLE = "zwilling:signal_regler_1204";
const ZEITEN = ["2026-12-04T05:00:00.000Z", "2026-12-04T23:30:00.000Z"];   // 06:00 et 00:30 (le lendemain) à Berlin
const TAGE = Array.from({ length: 204 }, (_, i) => i - 3);
const datum = (d) => new Date(Date.parse("2026-12-04T12:00:00Z") + d * 86_400_000).toISOString().slice(0, 10);
const FP = {
  geladen: true, lesefehler: false,
  fahrzeuge: TAGE.map((d) => ({ id: `f${d}`, kennzeichen: `T-${d}`, ...(d % 4 ? {} : { name: "Kombi" }), status: "verfuegbar", tuevBis: datum(d),
    ...(d < 0 ? { mitarbeiterId: `m-a${-d}` } : {}) })),
  protokolle: [{ id: "p1", fahrzeugId: "f40", art: "uebernahme", maId: "m-p1", maName: "Test Fahrer" },
    { id: "p2", fahrzeugId: "f6", art: "uebernahme", maId: "m-p2", maName: "Test Fahrer Zwei" }],
  zuordnungen: [{ mitarbeiterId: "fs10", mitarbeiterName: "Test Fahrer Drei" }], fahrzeugAnfragen: [],
  fuehrerscheine: Object.fromEntries(TAGE.map((d) => [`fs${d}`, { gueltigBis: datum(d) }])),
};
const VERW = { maDokumente: [] };
const FAELLE = [
  { name: "standard (aucun réglage)", regler: [] },
  { name: "TÜV 45/20/5 hoch ; permis 90/40/10 niedrig", regler: [["fahrzeug_tuev_laeuft_ab", [45, 20, 5], "hoch"], ["fuehrerschein_laeuft_ab", [90, 40, 10], "niedrig"]] },
  { name: "TÜV 180/90/30 niedrig ; permis 3/2/1 hoch", regler: [["fahrzeug_tuev_laeuft_ab", [180, 90, 30], "niedrig"], ["fuehrerschein_laeuft_ab", [3, 2, 1], "hoch"]] },
  { name: "TÜV 60/30/7 hoch (seuils standard, priorité réglée)", regler: [["fahrzeug_tuev_laeuft_ab", [60, 30, 7], "hoch"]] },
  { name: "permis 120/14/7 normal", regler: [["fuehrerschein_laeuft_ab", [120, 14, 7], "normal"]] },
  { name: "réglage à 2 seuils (règle d'hier)", regler: [["fahrzeug_tuev_laeuft_ab", [40, 10], "hoch"]] },
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function als(konto, sql, p) {
  await db.exec("begin");
  try {
    if (konto) {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[konto].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    } else await db.exec("set local role anon");
    const r = await q(sql, p);
    await db.exec("commit");
    return { rows: r };
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message }; }
}
const leser = () => als("teamleiter", "select public.netz_signal_regler_waechter_tage() r").then((x) => (x.code ? x : x.rows[0].r));
const regeln = async (liste) => {
  await q("delete from public.netz_signal_regler");   // banc : l'état de la table (aucun DELETE dans la migration)
  for (const [signal, tage, prio] of liste) {
    await q(`insert into public.netz_signal_regler (signal, tage, prioritaet, version) values ($1, $2::int[], $3, 1)`, [signal, tage, prio]);
  }
};

/** les cloches des 4 gardiens serveur : id → { prio (classe), titel, text, ziel } */
async function server(jetzt) {
  const r = await q(`select * from public._fz_tuev_soll($1::jsonb, $2::timestamptz) union all select * from public._fz_tuev60_soll($1::jsonb, $2::timestamptz)
    union all select * from public._fz_fs_soll($1::jsonb, $3::jsonb, $2::timestamptz) union all select * from public._fz_fs60_soll($1::jsonb, $3::jsonb, $2::timestamptz)`,
  [JSON.stringify(FP), jetzt, JSON.stringify(VERW)]);
  return Object.fromEntries(r.map((x) => [x.o_quelle, { prio: prioKlasse(x.o_prio), titel: x.o_titel, text: x.o_text, ziel: x.o_ziel }]).sort());
}
/** les cloches des VRAIS gardiens du navigateur, à l'heure `jetzt` */
async function browser(jetzt) {
  Z.sendeAlle = [];
  vi.useFakeTimers({ now: new Date(jetzt), toFake: ["Date"] });
  try {
    Z.fp = JSON.parse(JSON.stringify(FP)); FuhrparkWaechter({ data: null, mitarbeiter: [] });
    FuehrerscheinWaechter({ fp: JSON.parse(JSON.stringify(FP)) });
  } finally { vi.useRealTimers(); }
  for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 0));
  return Object.fromEntries(Z.sendeAlle.flat().map((n) => [n.id, { prio: prioKlasse(n.prioritaet), titel: n.titel, text: n.text, ziel: n.ziel }]).sort());
}

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  _bancSeuilsClientSetzen({ rpc: async (n) => { const r = await als("teamleiter", `select public.${n}() r`); return r.code ? { data: null, error: r } : { data: r.rows[0].r, error: null }; } });
}, 1_800_000);
afterAll(async () => { _bancSeuilsClientSetzen(null); _bancSeuilsSetzen(null); _readFromFuerBank(null); await db?.close(); });

describe("① le lecteur netz_signal_regler_waechter_tage()", () => {
  it("droits : authenticated seul, definer, search_path '' ; anon refusé ; 42501 sans compte", async () => {
    const d = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a,
      has_function_privilege('anon', p.oid, 'execute') n from pg_proc p where p.oid = 'public.netz_signal_regler_waechter_tage()'::regprocedure`);
    expect(d).toEqual({ d: true, c: ["search_path=\"\""], a: true, n: false });
    expect((await als(null, "select public.netz_signal_regler_waechter_tage() r")).code).toBe("42501");
    await schalter({ [CLE]: "an" });
    await expect(q("select public.netz_signal_regler_waechter_tage() r")).rejects.toMatchObject({ code: "42501" });   // sans jeton : auth.uid() null
    await ohne(CLE);
  });
  it("AUS (absente, aus, AN, true, vide) : null ; AN : 3 seuils + 3 priorités, standards sans réglage ; 2 seuils : null (règle d'hier)", async () => {
    await regeln([["fahrzeug_tuev_laeuft_ab", [45, 20, 5], "hoch"]]);
    for (const w of [undefined, "aus", "AN", true, ""]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await leser(), String(w)).toBeNull();
    }
    await schalter({ [CLE]: "an" });
    expect(await leser()).toEqual({ fahrzeug_tuev_laeuft_ab: { tage: [45, 20, 5], prio: ["wichtig", "kritisch", "kritisch"] },
      fuehrerschein_laeuft_ab: { tage: [60, 30, 7], prio: ["info", "wichtig", "kritisch"] } });
    await regeln([["fahrzeug_tuev_laeuft_ab", [40, 10], "hoch"]]);
    expect((await leser()).fahrzeug_tuev_laeuft_ab).toBeNull();
    await regeln([]); await ohne(CLE);
  });
  it("le fichier : une fonction neuve, aucune existante redéfinie, aucun DELETE ; garde T6a en tête", () => {
    const sans = MIG.replace(/--[^\n]*/g, "");
    expect([...sans.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1])).toEqual(["netz_signal_regler_waechter_tage"]);
    expect(/\bdelete\b|\bdrop\b|\btruncate\b|\bupdate\b|\binsert\b/i.test(sans)).toBe(false);
    expect(sans).toContain("20261204200700 (T6a) doit être posée avant");
  });
});

describe("② égalité serveur = navigateur (mêmes jours, mêmes paliers, même priorité, mêmes mots)", () => {
  for (const fall of FAELLE) {
    it(fall.name, async () => {
      await regeln(fall.regler);
      await schalter({ [CLE]: "an" });
      _readFromFuerBank({ "fuhrpark:fz02_fristen_glocken": "an", [CLE]: "an" });
      await seuilsLaden();
      for (const jetzt of ZEITEN) {
        const s = await server(jetzt); const b = await browser(jetzt);
        expect(Object.keys(s).length, jetzt).toBeGreaterThan(100);
        expect(b, `${fall.name} @ ${jetzt}`).toEqual(s);
      }
      _readFromFuerBank(null); await ohne(CLE); await regeln([]); _bancSeuilsSetzen(null);
    }, 300_000);
  }
  it("contre-épreuve : seuils réglés côté serveur mais navigateur AUS → les deux vérités d'hier (différentes)", async () => {
    await regeln(FAELLE[1].regler);
    await schalter({ [CLE]: "an" });
    _readFromFuerBank({ "fuhrpark:fz02_fristen_glocken": "an" });
    await seuilsLaden();
    expect(await browser(ZEITEN[0])).not.toEqual(await server(ZEITEN[0]));
    _readFromFuerBank(null); await ohne(CLE); await regeln([]);
  }, 300_000);
});

describe("③ inverse", () => {
  it("55000 sous la clé ; retire la fonction ; re-aller = le fichier", async () => {
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    await db.exec(INV);
    expect((await eins("select to_regprocedure('public.netz_signal_regler_waechter_tage()') f")).f).toBeNull();
    await db.exec(MIG);
    expect((await eins("select pg_get_functiondef('public.netz_signal_regler_waechter_tage()'::regprocedure) d")).d).toContain("netz_signal_regler_prio(v_sig, 3)");
  });
});
