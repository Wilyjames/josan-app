// ============================================================
//  T08 (12.11.2026) · M1.ba-13 — migration 20261112990000 (nom provisoire), interrupteur
//  read_from["fuhrpark:protokoll_datum"] (AUS). « chevauchement refusé côté serveur » : deux mondes,
//  SANS la migration (avant : tout passe) et AVEC (Schalter AUS = avant ; EIN = futur, passé sans motif et
//  chevauchement refusés, 42501). Écriture en REST direct (le chemin qui contourne l'app). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const MIG = "20261112990000_t08_fuhrpark_protokoll_datum.sql";
const K = "state:fuhrpark";
const H = 3600000;
const vor = (h) => new Date(Date.now() - h * H).toISOString();
const P = (o) => ({ fahrzeugId: "F1", kennzeichen: "X-T 8", zustand: "gut", unterschriftId: "s", ...o });
const START = { fahrzeuge: [{ id: "F1", kennzeichen: "X-T 8", mitarbeiterId: "MA-B" }], protokolle: [
  P({ id: "p1", maId: "MA-A", maName: "Anna", art: "uebernahme", km: 1000, ts: vor(50) }),
  P({ id: "p2", maId: "MA-A", maName: "Anna", art: "rueckgabe", km: 1200, ts: vor(40) }),
  P({ id: "p3", maId: "MA-B", maName: "Bruno", art: "uebernahme", km: 1200, ts: vor(26) })] };
const mit = (neu) => ({ ...START, protokolle: [...START.protokolle, P({ id: "n1", ts: new Date().toISOString(), ...neu })] });
const FAELLE = {
  "Rückgabe Bruno vor 14 h, mit Motiv": [mit({ maId: "MA-B", maName: "Bruno", art: "rueckgabe", km: 1350, zeitpunkt: vor(14), zeitpunktGrund: "gestern Abend" }), "ok"],
  "Rückgabe Bruno in 2 h (Zukunft)": [mit({ maId: "MA-B", maName: "Bruno", art: "rueckgabe", km: 1350, zeitpunkt: vor(-2), zeitpunktGrund: "egal egal" }), "42501"],
  "Rückgabe Bruno vor 2 h ohne Motiv": [mit({ maId: "MA-B", maName: "Bruno", art: "rueckgabe", km: 1350, zeitpunkt: vor(2) }), "42501"],
  "Übernahme Carla vor 45 h (Anna gab erst vor 40 h zurück)": [mit({ maId: "MA-C", maName: "Carla", art: "uebernahme", km: 1100, zeitpunkt: vor(45), zeitpunktGrund: "nachgetragen" }), "42501"],
  "Rückgabe Anna vor 20 h (Bruno hatte ihn)": [mit({ maId: "MA-A", maName: "Anna", art: "rueckgabe", km: 1250, zeitpunkt: vor(20), zeitpunktGrund: "nachgetragen" }), "42501"],
  "Übernahme Carla vor 45 h, km über dem späteren": [mit({ maId: "MA-A", maName: "Anna", art: "uebernahme", km: 9999, zeitpunkt: vor(45), zeitpunktGrund: "nachgetragen" }), "42501"],
  "Übernahme Carla vor 3 h (Weitergabe von Bruno)": [mit({ maId: "MA-C", maName: "Carla", art: "uebernahme", km: 1300, zeitpunkt: vor(3), zeitpunktGrund: "Schlüssel gestern" }), "ok"],
  "ohne zeitpunkt (heute), auch wenn unstimmig": [mit({ maId: "MA-A", maName: "Anna", art: "rueckgabe", km: 1250 }), "ok"],
  "zeitpunkt nachträglich an altem Eintrag, ohne Motiv": [{ ...START, protokolle: [...START.protokolle.map((p) => (p.id === "p2" ? { ...p, zeitpunkt: p.ts } : p))] }, "42501"],
};
let alt, neu;
async function schreibe(db, wer, wert, start = START) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(start)]);
    return await als(db, wer, async () => {
      await db.exec("savepoint s");
      try { const r = await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), K]); return r.affectedRows === 0 ? "0 Zeilen" : "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code; }
    });
  } finally { await db.exec("rollback"); }
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"fuhrpark:protokoll_datum": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"fuhrpark:protokoll_datum": "an"}'::jsonb`
  : "update public.app_config set value = value - 'fuhrpark:protokoll_datum' where key = 'read_from'");
async function matrix(db, wer) { const o = {}; for (const [k, [w]] of Object.entries(FAELLE)) o[k] = await schreibe(db, wer, w); return o; }
const erwartet = Object.fromEntries(Object.entries(FAELLE).map(([k, [, e]]) => [k, e]));
const alleOk = Object.fromEntries(Object.keys(FAELLE).map((k) => [k, "ok"]));

beforeAll(async () => { alt = await basisAufbauen({ ohne: [MIG] }); neu = await basisAufbauen(); }, 240000);
afterAll(async () => { if (alt) await alt.close(); if (neu) await neu.close(); });

describe("T08 · serveur — chevauchement refusé côté serveur (derrière l'interrupteur)", () => {
  it("SANS la migration (la prod d'aujourd'hui), Schalter EIN ou non : tout passe — c'est le défaut", async () => {
    await schalter(alt, true);
    expect(await matrix(alt, "fuhrpark")).toEqual(alleOk);
  });
  it("AVEC, Schalter AUS : identique à aujourd'hui", async () => {
    await schalter(neu, false);
    expect(await matrix(neu, "fuhrpark")).toEqual(alleOk);
  });
  it("AVEC, Schalter EIN : date passée acceptée ; futur, passé sans motif, chevauchement, km refusés (42501)", async () => {
    await schalter(neu, true);
    expect(await matrix(neu, "fuhrpark")).toEqual(erwartet);
    // le motif est nommé
    await neu.exec("begin");
    try {
      await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(START)]);
      const msg = await als(neu, "fuhrpark", async () => { await neu.exec("savepoint m"); try { await neu.query("update public.app_state set value = $1, version = 2 where key = $2", [JSON.stringify(FAELLE["Rückgabe Anna vor 20 h (Bruno hatte ihn)"][0]), K]); return ""; } catch (e) { await neu.exec("rollback to savepoint m"); return e.message; } });
      expect(msg).toMatch(/hatte Bruno das Fahrzeug/);
    } finally { await neu.exec("rollback"); }
  });
  it("EIN : un protocole déjà daté qui ne change pas n'est pas rejugé (une écriture voisine passe)", async () => {
    const datiert = { ...START, protokolle: START.protokolle.map((p) => (p.id === "p2" ? { ...p, zeitpunkt: p.ts } : p)) };   // illégal s'il arrivait aujourd'hui (sans motif)
    const danach = { ...datiert, fahrzeuge: [{ ...datiert.fahrzeuge[0], notiz: "Winterreifen" }] };
    expect(await schreibe(neu, "fuhrpark", danach, datiert)).toBe("ok");   // le décor est posé sans claims (le déclencheur ne juge que les comptes)
  });
  it("EIN : la fonction pure, appelée seule, rend la même réponse que la règle client (jumeau)", async () => {
    const r = (neuP) => neu.query("select public.fuhrpark_protokoll_zeit_fehler($1::jsonb, $2::jsonb, now()) f", [JSON.stringify(neuP), JSON.stringify(START.protokolle)]).then((x) => x.rows[0].f);
    expect(await r(P({ id: "x", maId: "MA-B", maName: "Bruno", art: "rueckgabe", km: 1300, zeitpunkt: vor(1), zeitpunktGrund: "gestern" }))).toBeNull();
    expect(await r(P({ id: "x", art: "rueckgabe", zeitpunkt: "gestern" }))).toMatch(/Ungültiger/);
  });
});
