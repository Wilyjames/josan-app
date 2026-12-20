// ============================================================
//  M12 · audit Glocke (05.12), lot 2 — D7, D8, D10 sous la clé neuve fuhrpark:glocke_lot2_1205 (AUS à la pose).
//   D7 (20261205100900) : TÜV 60 et Führerschein 60 — un « ma:<ref> » sans compte va à dispo:verwaltung, comme
//       glocke_senden (W2 27.10 : nom ou ref + « · ohne App-Konto — », ziel dokumente, daten umgeleitet_von / ohne_konto,
//       quelle_id inchangée) ; il ne compte plus « ohne_empfaenger ».
//   D8 (20261205100910) : TÜV (paliers 30/7/0/abgelaufen ET 60) — Kennzeichen absente ou vide → « Fahrzeug », comme l'ADAC.
//   D10 (20261205100920) : Führerschein 60 — sans state:verwaltung.maDokumente, l'ancienne fiche
//       (state:fuhrpark.fuehrerscheine) est lue seule, comme fuehrerscheineSicht au navigateur (V absent).
//  Clé AUS : le comportement d'hier, vérifié à chaque fois. PGlite, toutes les migrations. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const J = "2026-12-05T05:27:00.000Z";   // 06:27 Berlin
const TAG = (n) => new Date(Date.parse("2026-12-05T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const L2 = "fuhrpark:glocke_lot2_1205";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const tuev60 = async () => (await q("select public.fuhrpark_tuev60_ticken($1::timestamptz, false) r", [J]))[0].r;
const fs60 = async () => (await q("select public.fuhrpark_fs60_ticken($1::timestamptz, false) r", [J]))[0].r;
const zeilen = (quelle) => q("select an, quelle_id, text, ziel, daten from public.notifications where quelle_id like $1 order by quelle_id, an", [quelle]);

const FP = (fz, protokolle = [], fuehrerscheine = {}) => ({ fahrzeuge: fz, protokolle, zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine });

beforeAll(async () => {
  // M40-P8 (05.12), décision D78 (M3 11:55Z) : sans 20261205101300 (int6 : corps de M12 + lignes T6a, jugés dans
  // src/__tests__/m10-t45/a16-signal-regler-waechter-1204-pglite.test.js ⑤) — ce banc juge les corps du lot 2 seuls. Ajout seul.
  db = await basisAufbauen({ ohne: ["20261205101300_fuhrpark_signal_regler_nach_lot2.sql"] });
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter("fuhrpark:tuev_60_server_1204", "an");
  await schalter("fuhrpark:fuehrerschein_60_server_1204", "an");
  await schalter("fuhrpark:fz02_fristen_glocken", "an");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D7 · TÜV 60 : ma: sans compte → dispo:verwaltung", () => {
  it("clé AUS : hier (ohne_empfaenger, aucune ligne pour le ma:) ; clé AN : la ligne à dispo:verwaltung, quelle inchangée", async () => {
    await setzen("state:verwaltung", { maDokumente: [] });
    await setzen("state:fuhrpark", FP([{ id: "d7a", kennzeichen: "XX-D7 A", status: "verfuegbar", tuevBis: TAG(45) }],
      [{ id: "p1", fahrzeugId: "d7a", art: "uebernahme", maId: "ohne-konto-a" }]));
    const aus = await tuev60();
    expect(aus.ohne_empfaenger).toBe(1);
    expect(aus.umgeleitet).toBeUndefined();
    expect(await zeilen("fz-tuev:d7a:%:ma:%")).toEqual([]);

    await setzen("state:fuhrpark", FP([{ id: "d7b", kennzeichen: "XX-D7 B", status: "verfuegbar", tuevBis: TAG(45) }],
      [{ id: "p2", fahrzeugId: "d7b", art: "uebernahme", maId: "ohne-konto-b" }]));
    await schalter(L2, "an");
    const an = await tuev60();
    expect(an.ohne_empfaenger, "plus « ohne_empfaenger »").toBe(0);
    expect(an.umgeleitet).toBe(1);
    const z = await zeilen("fz-tuev:d7b:%:ma:%");
    expect(z.length).toBeGreaterThan(0);
    for (const x of z) {
      expect(x.an).toBe("dispo:verwaltung");
      expect(x.quelle_id).toBe(`fz-tuev:d7b:${TAG(45)}:60:ma:ohne-konto-b`);
      expect(x.text).toMatch(/^ohne-konto-b · ohne App-Konto — XX-D7 B — TÜV läuft in weniger als 2 Monaten ab \(\d{2}\.\d{2}\.\d{4}\)\.$/);
      expect(x.ziel).toEqual({ view: "dokumente" });
      expect(x.daten).toEqual({ umgeleitet_von: "ma:ohne-konto-b", ohne_konto: true });
    }
    expect((await tuev60()).umgeleitet ?? 0, "rejouer : rien de neuf (idempotent)").toBe(1);
    expect((await zeilen("fz-tuev:d7b:%:ma:%")).length).toBe(z.length);
    await schalter(L2, null);
  });
  it("un ma: AVEC compte reste au ma: (rien dévié)", async () => {
    await setzen("state:fuhrpark", FP([{ id: "d7c", kennzeichen: "XX-D7 C", status: "verfuegbar", tuevBis: TAG(45) }],
      [{ id: "p3", fahrzeugId: "d7c", art: "uebernahme", maId: "anna-a" }]));
    await schalter(L2, "an");
    const r = await tuev60();
    expect(r.ohne_empfaenger).toBe(0);
    expect(r.umgeleitet).toBeUndefined();
    expect((await zeilen("fz-tuev:d7c:%:ma:%")).map((x) => x.an)).toEqual(["ma:anna-a"]);
    await schalter(L2, null);
  });
});

describe("D7 · Führerschein 60 : ma: sans compte → dispo:verwaltung", () => {
  it("clé AUS : hier ; clé AN : dévié", async () => {
    await setzen("state:verwaltung", { maDokumente: [] });
    await setzen("state:fuhrpark", FP([], [], { "ohne-konto-c": { gueltigBis: TAG(45) } }));
    const aus = await fs60();
    expect(aus.ohne_empfaenger).toBe(1);
    expect(await zeilen("fz-fs:ohne-konto-c:%:ma:%")).toEqual([]);
    await setzen("state:fuhrpark", FP([], [], { "ohne-konto-d": { gueltigBis: TAG(45) } }));
    await schalter(L2, "an");
    const an = await fs60();
    expect(an.ohne_empfaenger).toBe(0);
    expect(an.umgeleitet).toBe(1);
    const z = await zeilen("fz-fs:ohne-konto-d:%:ma:%");
    expect(z.length).toBeGreaterThan(0);
    for (const x of z) {
      expect(x.an).toBe("dispo:verwaltung");
      expect(x.quelle_id).toBe(`fz-fs:ohne-konto-d:${TAG(45)}:60:ma:ohne-konto-d`);
      expect(x.text.startsWith("ohne-konto-d · ohne App-Konto — ")).toBe(true);
      expect(x.ziel).toEqual({ view: "dokumente" });
      expect(x.daten).toEqual({ umgeleitet_von: "ma:ohne-konto-d", ohne_konto: true });
    }
    await schalter(L2, null);
  });
});

describe("D8 · TÜV sans Kennzeichen : « Fahrzeug »", () => {
  const FZ = [
    { id: "d8a", status: "verfuegbar", tuevBis: TAG(45) },                            // 60, sans Kennzeichen
    { id: "d8b", kennzeichen: "", name: "Bus", status: "verfuegbar", tuevBis: TAG(20) }, // 30, Kennzeichen vide
    { id: "d8c", kennzeichen: null, status: "verfuegbar", tuevBis: TAG(3) },          // 7, null
    { id: "d8d", kennzeichen: "XX-D8 D", status: "verfuegbar", tuevBis: TAG(45) },    // témoin
  ];
  const texte = async () => Object.fromEntries([
    ...(await q("select o_quelle, o_text from public._fz_tuev60_soll($1::jsonb, $2::timestamptz) where o_an = 'dispo:fuhrpark'", [JSON.stringify(FP(FZ)), J])),
    ...(await q("select o_quelle, o_text from public._fz_tuev_soll($1::jsonb, $2::timestamptz) where o_an = 'dispo:fuhrpark'", [JSON.stringify(FP(FZ)), J])),
  ].map((x) => [x.o_quelle.split(":")[1], x.o_text]));
  it("clé AUS : hier (« undefined — », « null — ») ; clé AN : « Fahrzeug — », « Fahrzeug · Bus — » ; témoin inchangé", async () => {
    const aus = await texte();
    expect(aus.d8a.startsWith("undefined — TÜV läuft in weniger als 2 Monaten ab")).toBe(true);
    expect(aus.d8b.startsWith(" · Bus — TÜV läuft")).toBe(true);
    expect(aus.d8c.startsWith("null — TÜV läuft")).toBe(true);
    await schalter(L2, "an");
    const an = await texte();
    expect(an.d8a).toBe(aus.d8a.replace(/^undefined/, "Fahrzeug"));
    expect(an.d8b).toBe("Fahrzeug" + aus.d8b);
    expect(an.d8c).toBe(aus.d8c.replace(/^null/, "Fahrzeug"));
    expect(an.d8d).toBe(aus.d8d);
    expect(an.d8d.startsWith("XX-D8 D — ")).toBe(true);
    await schalter(L2, null);
  });
});

describe("D10 · Führerschein 60 sans maDokumente : l'ancienne fiche", () => {
  it("clé AUS : ohne_verwaltung, rien écrit ; clé AN : la fiche de state:fuhrpark.fuehrerscheine, comme sous maDokumente vide", async () => {
    await setzen("state:fuhrpark", FP([], [], { "anna-a": { gueltigBis: TAG(50) } }));
    await setzen("state:verwaltung", { andere: 1 });
    const n0 = (await q("select count(*)::int n from public.notifications"))[0].n;
    expect(await fs60()).toEqual({ lauf: "ohne_verwaltung" });
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(n0);
    await schalter(L2, "an");
    const r = await fs60();
    expect(r.lauf).toBe("gelaufen");
    expect(r.soll).toBe(2);
    const z = await zeilen("fz-fs:anna-a:%:60:%");
    expect(z.some((x) => x.an === "ma:anna-a")).toBe(true);
    expect(z.some((x) => x.an === "dispo:fuhrpark")).toBe(true);
    // une lecture TOMBÉE (illisible) reste refusée, clé AN ou non (n°266)
    await setzen("state:verwaltung", "{kaputt");
    expect(await fs60()).toEqual({ lauf: "nicht_gelesen" });
    await setzen("state:verwaltung", { maDokumente: [] });
    await schalter(L2, null);
  });
});

describe("corps et inverses (100920 → 100910 → 100900)", () => {
  const md5 = async (fn) => (await q("select md5(p.prosrc) m from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [fn]))[0].m;
  const POSE = { fuhrpark_tuev60_ticken: "00ec4adb5060e9126026b9935bafd232", fuhrpark_fs60_ticken: "a741984549e4569affad09bfbb4bf3bb", _fz_tuev_soll: "1568457f22668be738d441f117be44dd", _fz_tuev60_soll: "8a37bec80ed978b0b0372cd9dabfae39" };
  const BASIS = { fuhrpark_tuev60_ticken: "f8380c06ab9cb2d5191188f1d14d94f2", fuhrpark_fs60_ticken: "473ea6381088f9f42ccb67ef123d3a4e", _fz_tuev_soll: "f2d28c96c513a15b851004c2e5e7cd01", _fz_tuev60_soll: "0725754af1e6c427f59dd142d5190c2c" };
  const inv = (n) => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", n), "utf8");
  it("corps posés = ceux annoncés dans les en-têtes", async () => {
    for (const [fn, m] of Object.entries(POSE)) expect(await md5(fn), fn).toBe(m);
  });
  it("clé AN : chaque inverse refuse (55000), rien ne change", async () => {
    await schalter(L2, "an");
    for (const n of ["20261205100920_fuhrpark_glocke_lot2_d10_inverse.sql", "20261205100910_fuhrpark_glocke_lot2_d8_inverse.sql", "20261205100900_fuhrpark_glocke_lot2_d7_inverse.sql"]) {
      let code = null; try { await db.exec(inv(n)); } catch (e) { code = e.code; }
      expect(code, n).toBe("55000");
    }
    for (const [fn, m] of Object.entries(POSE)) expect(await md5(fn), fn).toBe(m);
    await schalter(L2, null);
  });
  it("clé AUS : 100920 rend le corps de 100900, puis 100910 et 100900 rendent les corps de base À L'OCTET ; droits inchangés", async () => {
    await db.exec(inv("20261205100920_fuhrpark_glocke_lot2_d10_inverse.sql"));
    expect(await md5("fuhrpark_fs60_ticken")).toBe("bbfc8f1d00283f4df7abf2b191f55f81");
    await db.exec(inv("20261205100910_fuhrpark_glocke_lot2_d8_inverse.sql"));
    await db.exec(inv("20261205100900_fuhrpark_glocke_lot2_d7_inverse.sql"));
    for (const [fn, m] of Object.entries(BASIS)) expect(await md5(fn), fn).toBe(m);
    const r = await q("select p.proname, p.prosecdef, p.proconfig, p.proacl::text acl from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1", [Object.keys(BASIS)]);
    for (const x of r) { expect(x.prosecdef, x.proname).toBe(true); expect(x.proconfig, x.proname).toEqual(["search_path=\"\""]); expect(x.acl ?? "", x.proname).not.toMatch(/authenticated=|anon=|service_role=|(^|[{,])=X\//); }
  });
});
