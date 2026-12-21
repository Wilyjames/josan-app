// =============================================================================
// Z1 LOT N3 (13.12.2026) — Fuhrpark : ① la cloche TÜV se retire au serveur quand l'échéance est réglée
// (business:fz_tuev_sortie_1213, n3_fz_tuev_aufraeumen) ; ② une panne met le véhicule hors « verfuegbar »
// (business:fz_panne_werkstatt_1213, panneMelden / panneStatusSetzen).
// Chaque partie reproduit d'abord le défaut (clé AUS = le comportement d'hier), puis le corrige (clé AN).
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { PANNE_WERKSTATT_SCHALTER, fahrzeugeNachPanne, fahrzeugeNachReparatur } from "../../modules/fuhrpark/panneWerkstatt1213.js";
import { statusInfo as fahrzeugStatusInfo } from "../../modules/fuhrpark/logic.js";
import { basisAufbauen, als, code, KONTEN } from "../droits-fuites/_basis.js";

afterEach(() => F._readFromFuerBank({}));
const J = new Date("2026-12-13T09:00:00.000Z");
const FZ = (id, tuevBis, o = {}) => ({ id, kennzeichen: `T-FZ ${id.toUpperCase()}`, name: `Test ${id}`, typ: "bus", status: "verfuegbar", mitarbeiterId: null, tuevBis, ...o });
const ETAT = (fahrzeuge) => ({ fahrzeuge, zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [],
  versicherungen: [], fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], protokolle: [] });
const FLOTTE = [FZ("neu", "2026-12-18"), FZ("bleibt", "2026-12-18"), FZ("still", "2026-12-01"), FZ("weg", "2026-12-01"), FZ("ohne", "")];

describe("f-n3 ① TÜV : le serveur retire la cloche d'une échéance réglée (PGlite)", () => {
  let db;
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const KEY = "business:fz_tuev_sortie_1213";
  const schalter = (an) => q(an
    ? `insert into public.app_config (key, value) values ('read_from', '{"${KEY}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`
    : `update public.app_config set value = value - '${KEY}' where key = 'read_from'`);
  const flotte = (f) => q("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ETAT(f))]);
  const aktiv = async () => (await q("select distinct quelle_id from public.notifications where typ = 'fz_tuev' and zurueckgezogen_am is null order by 1")).map((r) => r.quelle_id);
  const aufraeumen = async () => (await q("select public.n3_fz_tuev_aufraeumen($1::timestamptz) r", [J.toISOString()]))[0].r;
  beforeAll(async () => {
    db = await basisAufbauen();
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await flotte(FLOTTE);
    await q("select public.fuhrpark_glocken_ticken($1::timestamptz, false)", [J.toISOString()]);
    // une cloche posée par le navigateur pour le véhicule sans date (forme « - ») : elle doit rester
    await q("set session_replication_role = replica");
    await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id)
             values ($1, 'fz_tuev', 'wichtig', 'TÜV-Datum fehlt', 'T-FZ OHNE', 'fz-tuev:ohne:-:unbekannt:dispo:fuhrpark')`, [KONTEN.fuhrpark.sub]);
    await q("set session_replication_role = origin");
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("le décor : le tick a posé les cloches des quatre échéances (stillgelegt compris : la maison sonne « abgelaufen »)", async () => {
    const a = await aktiv();
    for (const id of ["neu", "bleibt", "weg"]) expect(a.some((x) => x.startsWith(`fz-tuev:${id}:`))).toBe(true);
    expect(a).toContain("fz-tuev:ohne:-:unbekannt:dispo:fuhrpark");
  });

  it("AUS — le défaut : TÜV renouvelé, véhicule retiré ou stillgelegt, et les cloches restent ; la fonction ne lit rien", async () => {
    await flotte([FZ("neu", "2028-12-01"), FZ("bleibt", "2026-12-18"), FZ("still", "2026-12-01", { status: "stillgelegt" }), FZ("ohne", "")]);
    const vor = await aktiv();
    await q("select public.fuhrpark_glocken_ticken($1::timestamptz, false)", [J.toISOString()]);
    expect((await aktiv()).filter((x) => vor.includes(x))).toEqual(vor);   // le tick d'hier ne retire rien
    expect(await aufraeumen()).toEqual({ lauf: "aus" });
    expect((await aktiv()).filter((x) => vor.includes(x))).toEqual(vor);
  }, 120000);

  it("AN, horloge éteinte : rien ; flotte vide ou illisible : rien retiré", async () => {
    await schalter(true);
    const vor = await aktiv();
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect((await aufraeumen()).lauf).toBe("uhr_aus");
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    const echt = (await q("select value from public.app_state where key = 'state:fuhrpark'"))[0].value;
    await flotte([]);
    expect((await aufraeumen()).lauf).toBe("leer");
    await q("update public.app_state set value = '\"kaputt\"' where key = 'state:fuhrpark'");
    expect((await aufraeumen()).lauf).toBe("nicht_gelesen");
    expect(await aktiv()).toEqual(vor);
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [typeof echt === "string" ? echt : JSON.stringify(echt)]);
    await schalter(false);
  }, 120000);

  it("AN : renouvelé / retiré / stillgelegt → retirées (jamais effacées) ; échéance inchangée et forme « - » : gardées ; rejouer = 0", async () => {
    await schalter(true);
    const vorN = (await q("select count(*)::int n from public.notifications where typ = 'fz_tuev'"))[0].n;
    const r = await aufraeumen();
    expect(r.lauf).toBe("gelaufen");
    expect(r.zurueckgezogen).toBeGreaterThan(0);
    const a = await aktiv();
    expect(a.filter((x) => /^fz-tuev:(neu|weg|still):/.test(x))).toEqual([]);
    expect(a.some((x) => x.startsWith("fz-tuev:bleibt:2026-12-18:"))).toBe(true);
    expect(a).toContain("fz-tuev:ohne:-:unbekannt:dispo:fuhrpark");
    expect((await q("select count(*)::int n from public.notifications where typ = 'fz_tuev'"))[0].n).toBe(vorN);   // aucun DELETE
    expect((await aufraeumen()).zurueckgezogen).toBe(0);
    await schalter(false);
  }, 120000);

  it("droits : exécutable par personne (MA, Fuhrpark, anon) ; le job existe si pg_cron est là", async () => {
    for (const k of ["ma", "fuhrpark", "chefin"]) expect(await code(als(db, k, () => db.query("select public.n3_fz_tuev_aufraeumen(now())")))).toBe("42501");
    expect((await q("select has_function_privilege('anon', 'public.n3_fz_tuev_aufraeumen(timestamptz)', 'execute') a"))[0].a).toBe(false);
  });

  it("l'inverse : refusé clé AN ; clé AUS : la fonction part, aucune cloche ne revient ni ne s'efface", async () => {
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200400_n3_fz_tuev_sortie_inverse.sql"), "utf8");
    await schalter(true);
    expect(await code(db.exec(inv))).toBe("55000");
    await schalter(false);
    const vorN = (await q("select count(*)::int n from public.notifications where typ = 'fz_tuev'"))[0].n;
    const vorA = await aktiv();
    await db.exec(inv);
    expect((await q("select to_regprocedure('public.n3_fz_tuev_aufraeumen(timestamptz)') p"))[0].p).toBeNull();
    expect((await q("select count(*)::int n from public.notifications where typ = 'fz_tuev'"))[0].n).toBe(vorN);
    expect(await aktiv()).toEqual(vorA);
  });
});

describe("f-n3 ② une panne met le véhicule hors « verfuegbar » (portes réelles)", () => {
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    await sSet(FUHRPARK_KEY, ETAT([FZ("ok", "2027-03-01", { mitarbeiterId: "t-ben" }), FZ("still", "2027-03-01", { status: "stillgelegt" })]));
  });
  const fz = async (id) => (await sGet(FUHRPARK_KEY, null)).fahrzeuge.find((f) => f.id === id);
  const melden = (fahrzeugId = "ok") => fuhrparkRepository.panneMelden({ fahrzeugId, maId: "t-ben", maName: "Test Ben", beschreibung: "Test Motorleuchte an" });
  const bisErledigt = async (id) => {
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "geschaetzt", kosten: 120 });
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(id, { panneStatus: "erledigt" });
  };

  it("AUS — le défaut : la panne déclarée laisse le véhicule « verfuegbar » (attribuable)", async () => {
    const e = await melden();
    expect((await fz("ok")).status).toBe("verfuegbar");
    await bisErledigt(e.id);
    expect((await fz("ok")).status).toBe("verfuegbar");
  });

  it("AN : panne → « werkstatt » (chip orange « Werkstatt ») ; erledigt → de nouveau « verfuegbar »", async () => {
    F._readFromFuerBank({ [PANNE_WERKSTATT_SCHALTER]: "an" });
    const e = await melden();
    const f = await fz("ok");
    expect([f.status, f.panneWerkstatt]).toEqual(["werkstatt", { panneId: e.id, vorher: "verfuegbar" }]);
    expect(fahrzeugStatusInfo(f.status)).toEqual({ farbe: "orange", label: "Werkstatt" });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "geschaetzt", kosten: 120 });
    expect((await fz("ok")).status).toBe("werkstatt");   // une étape intermédiaire ne libère pas
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "erledigt" });
    const g = await fz("ok");
    expect([g.status, "panneWerkstatt" in g]).toEqual(["verfuegbar", false]);
  });

  it("AN : un statut changé à la main entre-temps n'est jamais écrasé ; stillgelegt ne bouge pas", async () => {
    F._readFromFuerBank({ [PANNE_WERKSTATT_SCHALTER]: "an" });
    const e = await melden();
    const S = await sGet(FUHRPARK_KEY, null);
    await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: S.fahrzeuge.map((f) => (f.id === "ok" ? { ...f, status: "stillgelegt" } : f)) });
    await bisErledigt(e.id);
    expect((await fz("ok")).status).toBe("stillgelegt");
    await melden("still");
    expect((await fz("still")).status).toBe("stillgelegt");
  });

  it("pur : deux pannes sur le même véhicule — seule celle qui l'a mis en werkstatt le libère", () => {
    const a = fahrzeugeNachPanne([FZ("x", "2027-01-01", { status: "unterwegs" })], "x", "p1");
    expect(a[0]).toMatchObject({ status: "werkstatt", panneWerkstatt: { panneId: "p1", vorher: "unterwegs" } });
    expect(fahrzeugeNachPanne(a, "x", "p2")).toBe(a);            // déjà en werkstatt : rien
    expect(fahrzeugeNachReparatur(a, "x", "p2")).toBe(a);        // l'autre panne ne libère pas
    expect(fahrzeugeNachReparatur(a, "x", "p1")[0].status).toBe("verfuegbar");
    const leer = [];
    expect(fahrzeugeNachPanne(leer, "x", "p1")).toBe(leer);
  });
});
