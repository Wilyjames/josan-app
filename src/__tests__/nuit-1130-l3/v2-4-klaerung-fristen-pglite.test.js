// ============================================================
//  NUIT 30.11 · L3 vague 2 · (4) C11 — la Klärung LN a une échéance (2 jours
//  ouvrés) et le SERVEUR relance : l3_klaerung_fristen_ticken()
//  (migration 20261130121000_l3_klaerung_fristen_glocken.sql), PGlite, toutes
//  les migrations ; plus le côté écran (klaerung.js, klaerungFrist.js).
//   ① rouge sur la base : la migration n'existe pas
//   ② AUS : le tick ne pose ni ne retire rien ; waechter_uhr.aktiv = false → « aus »
//   ③ PARITÉ : l'échéance du serveur = celle de l'écran (klaerungFristVon)
//   ④ AN : offen en retard → dispo:einsatzleiter ; beantwortet en retard → dispo:lnb ;
//      à l'heure / close : rien ; rejouer = 0 ; répondre ou clore → retiré, sans DELETE
//   ⑤ la nuit : rien n'est posé ; source illisible : aucun balayage ; personne n'exécute
//   ⑥ écran : sous AN, la question naît avec sa Frist (2 jours ouvrés) ; AUS : sans
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { klaerungFristVon, plusWerktage, klaerungUeberfaellig, KLAERUNG_FRIST_SCHALTER } from "../../modules/ln/klaerungFrist.js";

const MIG = "20261130121000_l3_klaerung_fristen_glocken.sql";
const J = "2026-11-30T09:00:00.000Z";          // lundi 10:00 à Berlin
const NACHT = "2026-12-01T01:00:00.000Z";      // 02:00 à Berlin
const EL = "00000000-0000-4000-8000-0000000c3101", LNB = "00000000-0000-4000-8000-0000000c3102";
const REF = { weekTag: "23.11-29.11.26", bi: 0, tag: 2 };
const KL = [
  { id: "k-alt", ref: REF, baustelle: "BS-A", frage: "?", status: "offen", createdAt: "2026-11-25T08:00:00.000Z" },          // mer. → ven. 27 : en retard
  { id: "k-ven", ref: REF, baustelle: "BS-B", frage: "?", status: "offen", createdAt: "2026-11-27T15:00:00.000Z" },          // ven. → mar. 01.12 : à l'heure
  { id: "k-ant", ref: REF, baustelle: "BS-C", frage: "?", status: "beantwortet", createdAt: "2026-11-20T08:00:00.000Z" },    // en retard, répondu
  { id: "k-zu", ref: REF, baustelle: "BS-D", frage: "?", status: "abgeschlossen", createdAt: "2026-11-01T08:00:00.000Z" },
  { id: "k-frist", ref: REF, baustelle: "BS-E", frage: "?", status: "offen", createdAt: "2026-11-29T08:00:00.000Z", frist: "2026-11-28" },
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ticken = async (jetzt = J) => (await q("select public.l3_klaerung_fristen_ticken($1::timestamptz) r", [jetzt]))[0].r;
const setzen = (s) => q("insert into public.app_state (key, value, version) values ('state:lnklaerung', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [typeof s === "string" ? s : JSON.stringify(s)]);
const schalter = (v) => q(v == null
  ? "update public.app_config set value = value - $1::text where key = 'read_from'"
  : "update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", v == null ? [KLAERUNG_FRIST_SCHALTER] : [KLAERUNG_FRIST_SCHALTER, v]);
const glocken = () => q(`select empfaenger_id e, an, quelle_id, prioritaet::text p, zurueckgezogen_am is not null weg
  from public.notifications where typ = 'ln_klaerung_ueberfaellig' order by quelle_id, empfaenger_id`);
const da = migrationsListe().includes(MIG);

beforeAll(async () => {
  if (!da) return;
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f < MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'el@l3.test'), ($2, 'lnb@l3.test')", [EL, LNB]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'el@l3.test', 'disposition', 'einsatzleiter', 'Ein Satz', true), ($2, 'lnb@l3.test', 'disposition', 'lnb', 'Ell Enn', true)", [EL, LNB]);
  await spielen(db, MIG);
  await spielen(db, MIG);   // rejouable
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await setzen(KL);
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("L3 v2 (4) · Klärung : échéance et relance serveur", () => {
  it("① la migration existe (base : aucune échéance, aucune relance)", () => {
    expect(da).toBe(true);
  });

  it("② AUS : rien ; waechter_uhr.aktiv = false → « aus »", async () => {
    expect((await ticken()).lauf).toBe("schalter_aus");
    expect(await glocken()).toEqual([]);
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    await schalter("an");
    expect((await ticken()).lauf).toBe("aus");
    expect(await glocken()).toEqual([]);
    await q("update public.waechter_uhr set aktiv = true where id = 1");
  });

  it("③ PARITÉ : l'échéance du serveur est celle de l'écran", async () => {
    const soll = (await q("select o_quelle from public._l3_klaerung_soll($1::jsonb, $2::timestamptz) order by 1", [JSON.stringify(KL), J])).map((x) => x.o_quelle);
    const client = KL.filter((k) => klaerungUeberfaellig(k, "2026-11-30"))
      .map((k) => `${k.status === "offen" ? "ln-klaerung-ueberfaellig" : "ln-klaerung-abschliessen"}:${k.id}:${klaerungFristVon(k)}`).sort();
    expect(soll).toEqual(client);
    expect(soll).toEqual(["ln-klaerung-abschliessen:k-ant:2026-11-24", "ln-klaerung-ueberfaellig:k-alt:2026-11-27", "ln-klaerung-ueberfaellig:k-frist:2026-11-28"]);
    expect((await q("select public._l3_plus_werktage('2026-11-27'::date, 2)::text d"))[0].d).toBe(plusWerktage("2026-11-27"));
  });

  it("④ AN : offen → Einsatzleitung, beantwortet → LN-Management ; rejouer = 0", async () => {
    await schalter("an");
    const r = await ticken();
    expect(r).toMatchObject({ lauf: "gelaufen", soll: 3, gesetzt: 3, zurueckgezogen: 0 });
    const g = await glocken();
    expect(g.map((x) => [x.an, x.quelle_id, x.e])).toEqual([
      ["dispo:lnb", "ln-klaerung-abschliessen:k-ant:2026-11-24", LNB],
      ["dispo:einsatzleiter", "ln-klaerung-ueberfaellig:k-alt:2026-11-27", EL],
      ["dispo:einsatzleiter", "ln-klaerung-ueberfaellig:k-frist:2026-11-28", EL],
    ]);
    expect((await ticken()).gesetzt).toBe(0);
  });

  it("④ répondre, clore : la relance est retirée (sans DELETE)", async () => {
    const neu = KL.map((k) => (k.id === "k-alt" ? { ...k, status: "beantwortet" } : k.id === "k-ant" ? { ...k, status: "abgeschlossen" } : k));
    await setzen(neu);
    const r = await ticken();
    expect(r.zurueckgezogen).toBe(2);
    const g = await glocken();
    expect(g.filter((x) => !x.weg).map((x) => x.quelle_id)).toEqual(["ln-klaerung-abschliessen:k-alt:2026-11-27", "ln-klaerung-ueberfaellig:k-frist:2026-11-28"]);
    expect(g.length).toBe(4);   // les retirées restent, datées
  });

  it("⑤ la nuit : rien n'est posé ; source illisible : aucun balayage ; personne n'exécute", async () => {
    await setzen([...KL, { id: "k-neu", ref: REF, status: "offen", createdAt: "2026-11-02T08:00:00.000Z" }]);
    const r = await ticken(NACHT);
    expect(r.setzen).toBe(false); expect(r.gesetzt).toBe(0);
    await setzen("{kaputt");
    expect((await ticken()).quelle).toBe("ohne_quelle");
    const vor = (await glocken()).filter((x) => !x.weg).length;
    expect(vor).toBeGreaterThan(0);
    for (const rolle of ["authenticated", "anon"]) {
      await db.exec(`set role ${rolle}`);
      let fehler = null;
      try { await db.query("select public.l3_klaerung_fristen_ticken(now())"); } catch (e) { fehler = e; }
      await db.exec("reset role");
      expect(fehler, rolle).not.toBe(null);
    }
  });
});

describe("L3 v2 (4) · écran : la question naît avec sa Frist", () => {
  afterEach(async () => { const { _readFromFuerBank } = await import("../../data/backendFlag.js"); _readFromFuerBank(null); });
  it("AN : frist = 2 jours ouvrés après le jour (Berlin) ; AUS : aucune frist", async () => {
    const { MEM, setDemo } = await import("../../lib/storage.js");
    setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
    const { _readFromFuerBank } = await import("../../data/backendFlag.js");
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    const { klaerungRepository } = await import("../../modules/ln/klaerung.js");
    setVerlaufAkteur({ name: "Bank LNB", rolle: "lnb", drole: "lnb", droles: ["lnb"] });
    _readFromFuerBank({});
    const a = await klaerungRepository.fragen({ ref: REF, baustelle: "BS", frage: "Wer war da?" }, "Bank LNB");
    expect(a.frist).toBeUndefined();
    _readFromFuerBank({ [KLAERUNG_FRIST_SCHALTER]: "an" });
    const b = await klaerungRepository.fragen({ ref: REF, baustelle: "BS", frage: "Wer war noch da?" }, "Bank LNB");
    expect(b.frist).toBe(klaerungFristVon({ createdAt: b.createdAt }));
    expect(b.frist > b.createdAt.slice(0, 10)).toBe(true);
    setVerlaufAkteur(null);
  });
});
