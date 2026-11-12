// ============================================================
//  T40 · A.t40 · 12.11.2026 — ALERTE CARBURANT PAR LE SERVEUR.
//  Migration 20261112402140_t40_ks_schaetzung_glocke_server.sql, PGlite, toutes
//  les migrations jusqu'à elle. DONNÉES INVENTÉES.
//  LA RÈGLE N'EST PAS RECOPIÉE : le lot vient de la VRAIE fonction JS
//  (verbrauchSchaetzung.js#wochenVerbrauch → verbrauchAlarmGlocken, la fixture
//  du banc lot-g-455) ; le serveur ne décide que de l'écriture.
//   ① un dépassement → 1 cloche (chez Kraftstoff)
//   ② deux passages → toujours 1 (même un montant qui monte ne la renvoie pas)
//   ③ pas de dépassement → 0 ; retour sous le seuil → retirée, sans DELETE ;
//     nouveau dépassement → elle repart (une par dépassement)
//   ④ AUS (interrupteur absent ou « aus ») → 0, rien d'écrit
//   ⑤ hors famille refusé ; personne d'autre que service_role n'exécute
//  ROUGE SANS LE CORRECTIF : T40_OHNE=1 joue le monde sans la migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { wochenVerbrauch, verbrauchAlarmGlocken } from "../../modules/kraftstoff/verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../modules/einsatzsteuerung/logic.js";

const MIG = "20261112402140";
const KF = "00000000-0000-4000-8000-0000000a4001";
const MA = [{ id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" }];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const tagX = (gemeldet, maId) => ({ gemeldet, maId, auto: "X", funktion: "SAKRA" });
const woche = () => ({
  tag: "KW41-2026", monday: "2026-10-05",
  blocks: [{
    titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
    days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}],
    pers: [{ perDay: [tagX("Anna Fahrer", "ma-1"), tagX("Anna Fahrer", "ma-1"), {}, {}, {}, {}, {}] }],
  }],
});
const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU },
  { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const FZ = [{ id: "fz-1", kennzeichen: "SP-JS 1", mitarbeiterId: "ma-1", verbrauch: 6 }];
// la règle de l'écran, telle quelle : 2 jours × 100 km × 6 l × 2 €/l = 24 € estimés
const lotFuer = (betrag) => verbrauchAlarmGlocken([wochenVerbrauch({ week: woche(), mitarbeiter: MA, matrix,
  fahrzeuge: FZ, preisEurL: 2, anfragen: [{ id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen",
    schichtId: "KW41-2026_0_0_0", betragFreigegeben: betrag }] })]);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(wert == null ? {} : { "kraftstoff:alarm_server": wert })]);
const fuehren = async (lot) => (await q("select public.ks_schaetz_glocken_fuehren($1::jsonb) r", [JSON.stringify(lot)]))[0].r;
const glocken = () => q("select empfaenger_id, quelle_id, text, created_at, zurueckgezogen_am from public.notifications where typ = 'kraftstoff_ueber_schaetzung' order by quelle_id");
const lebend = async () => (await glocken()).filter((g) => g.zurueckgezogen_am === null);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const bis = process.env.T40_OHNE === "1" ? (f) => f < MIG : (f) => f <= MIG;
  for (const f of migrationsListe()) if (bis(f.split("_")[0])) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'kf@t40.test')", [KF]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf@t40.test', 'disposition', 'kraftstoff', 'Karl Kraft', true)", [KF]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T40 · la cloche du dépassement, menée par le serveur", () => {
  it("la règle JS dit bien : 40 € dépasse, 20 € non (la fixture)", () => {
    expect(lotFuer(40).lot.length).toBe(1);
    expect(lotFuer(20).lot.length).toBe(0);
  });

  it("④ AUS → 0 : interrupteur absent, puis « aus »", async () => {
    await schalter(null);
    expect(await fuehren(lotFuer(40))).toEqual({ aus: true });
    await schalter("aus");
    expect(await fuehren(lotFuer(40))).toEqual({ aus: true });
    expect(await glocken()).toEqual([]);
  });

  it("③ pas de dépassement → 0", async () => {
    await schalter("an");
    expect(await fuehren(lotFuer(20))).toMatchObject({ gesetzt: 0, zurueckgezogen: 0 });
    expect(await glocken()).toEqual([]);
  });

  it("① un dépassement → 1 cloche, chez Kraftstoff", async () => {
    expect(await fuehren(lotFuer(40))).toMatchObject({ gesetzt: 1, zurueckgezogen: 0, verworfen: 0 });
    const g = await glocken();
    expect(g.length).toBe(1);
    expect(g[0]).toMatchObject({ empfaenger_id: KF, quelle_id: "ks-schaetzung:KW41-2026:ma-1", zurueckgezogen_am: null });
  });

  it("② deux passages → toujours 1, rien de réécrit (même un montant qui monte)", async () => {
    const vorher = await glocken();
    expect(await fuehren(lotFuer(40))).toMatchObject({ gesetzt: 0, zurueckgezogen: 0 });
    expect(await fuehren(lotFuer(55))).toMatchObject({ gesetzt: 0, zurueckgezogen: 0 });
    const nachher = await glocken();
    expect(nachher.length).toBe(1);
    expect(String(nachher[0].created_at)).toBe(String(vorher[0].created_at));
    expect(nachher[0].text).toBe(vorher[0].text);
  });

  it("③ bis : retour sous le seuil → retirée, jamais supprimée ; nouveau dépassement → elle repart", async () => {
    expect(await fuehren(lotFuer(20))).toMatchObject({ gesetzt: 0, zurueckgezogen: 1 });
    expect(await lebend()).toEqual([]);
    expect((await glocken()).length, "pas de DELETE").toBe(1);
    expect(await fuehren(lotFuer(40))).toMatchObject({ gesetzt: 1 });
    expect((await lebend()).length).toBe(1);
  });

  it("⑤ hors famille refusé ; personne d'autre que service_role n'exécute", async () => {
    const r = await fuehren({ lot: [{ id: "autre:1", an: "dispo:kraftstoff", typ: "nachricht" }], jeWoche: [{ praefix: "autre:" }] });
    expect(r).toMatchObject({ gesetzt: 0, zurueckgezogen: 0, verworfen: 2 });
    const rechte = (await q(`select r.rolname, has_function_privilege(r.rolname, 'public.ks_schaetz_glocken_fuehren(jsonb)', 'execute') x
      from pg_roles r where r.rolname in ('anon', 'authenticated', 'service_role') order by 1`)).map((z) => [z.rolname, z.x]);
    expect(rechte).toEqual([["anon", false], ["authenticated", false], ["service_role", true]]);
  });
});
