// ============================================================
//  M10 · LOT T4a (04.12.2026) — le palier 60 jours du TÜV posé par le serveur (20261204200100).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (plaques « XX-T … », ids).
//   ① AUS (clé absente, puis « aus ») : rien lu, rien écrit ; p_morgens hors de 06:xx : rien
//   ② AN, horloge des gardiens arrêtée : rien
//   ③ AN : le palier 60 SEUL, mêmes ids / destinataires / textes / priorité que FuhrparkWaechter.jsx (parité avec le
//      JS : tuevGlockeStufen + fuhrparkGlockeEmpfaenger) ; rejouer = 0 ligne (aucun doublon le lendemain)
//   ④ source illisible : « nicht_gelesen », rien écrit
//   ⑤ volume : 1 200 véhicules — plafond 500, < 1 s, le reste au passage suivant
//   ⑥ droits : personne n'exécute la règle ni le tick
//   ⑦ inverse : les deux fonctions tombent, aucune ligne effacée
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { tuevGlockeStufen } from "../../modules/fuhrpark/tuevGlocke.js";
import { fuhrparkGlockeEmpfaenger } from "../../modules/fuhrpark/logic.js";
import { berlinDatum } from "../../lib/dates.js";

const J = "2026-12-04T05:00:00.000Z";   // 06:00 Berlin
const SCHLUESSEL = "fuhrpark:tuev_60_server_1204";
const FZ = (id, tuevBis, o = {}) => ({ id, kennzeichen: "XX-T " + id, status: "verfuegbar", tuevBis, ...o });
const FP = {
  fahrzeuge: [
    FZ("t60", "2027-02-02"),                                  // 60 j → palier 60
    FZ("t45", "2027-01-18", { name: "Kastenwagen" }),         // 45 j, Fahrer par protocole
    FZ("t31", "2027-01-04"),                                  // 31 j → 60
    FZ("t30", "2027-01-03"),                                  // 30 j → palier 30 (20261130020000), pas ici
    FZ("t61", "2027-02-03"),                                  // 61 j → rien
    FZ("tst", "2027-01-10", { status: "stillgelegt" }),       // hors service → rien
    FZ("tts", "2027-01-20T23:30:00.000Z"),                    // horodatage → jour de Berlin 21.01 → 60
    FZ("tab", "2026-11-01", { mitarbeiterId: "anna-a" }),     // expiré : pas ce lot
  ],
  protokolle: [{ id: "p1", fahrzeugId: "t45", art: "uebernahme", maId: "anna-a" }],
  zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine: {},
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${SCHLUESSEL}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${SCHLUESSEL}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHLUESSEL}": "${wert}"}'::jsonb`);
const ticken = async (jetzt = J, morgens = false) => (await q("select public.fuhrpark_tuev60_ticken($1::timestamptz, $2) r", [jetzt, morgens]))[0].r;
const zeilen = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel from public.notifications where typ = 'fz_tuev' and quelle_id like 'fz-tuev:%:60:%' order by quelle_id, empfaenger_id");
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:fuhrpark", FP);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T4a TÜV 60 · ① AUS : hier, à l'octet", () => {
  it("clé absente puis « aus » : {lauf: aus}, aucune ligne", async () => {
    const n0 = await alle();
    await schalter(null);
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter("aus");
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await alle()).toBe(n0);
  });
  it("AN, job hors de 06:xx Berlin : nicht_jetzt", async () => {
    await schalter("an");
    expect(await ticken("2026-12-04T06:19:00.000Z", true)).toEqual({ lauf: "nicht_jetzt" });
    await schalter(null);
  });
});

describe("T4a TÜV 60 · ② horloge des gardiens arrêtée", () => {
  it("uhr_aus, rien écrit", async () => {
    const n0 = await alle();
    await schalter("an");
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { expect(await ticken()).toEqual({ lauf: "uhr_aus" }); } finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
    expect(await alle()).toBe(n0);
    await schalter(null);
  });
});

describe("T4a TÜV 60 · ③ AN : le palier 60, comme le navigateur", () => {
  it("mêmes ids, destinataires, titres, textes, ziel, priorité que FuhrparkWaechter", async () => {
    await schalter("an");
    const r = await ticken(J, true);
    expect(r.lauf).toBe("gelaufen");
    expect(r.gekappt).toBe(0);
    // le navigateur (palier 60 seulement)
    const jetzt = new Date(J); const soll = [];
    for (const f of FP.fahrzeuge) {
      if (f.status === "stillgelegt") continue;
      for (const { stufe, abgelaufen } of tuevGlockeStufen(f, jetzt)) {
        if (abgelaufen || stufe !== 60) continue;
        const key = `fz-tuev:${f.id}:${f.tuevBis || "-"}:60`;
        for (const an of fuhrparkGlockeEmpfaenger(f, FP.protokolle, { abgelaufen }))
          soll.push({ id: `${key}:${an}`, an, text: `${f.kennzeichen}${f.name ? " · " + f.name : ""} — TÜV läuft in weniger als 2 Monaten ab (${berlinDatum(f.tuevBis)}).`,
            ziel: an.startsWith("ma:") ? { tab: "profil" } : { view: "fzwartung" } });
      }
    }
    expect(soll.length).toBe(9);   // t60, t31, tts : 2 chacun ; t45 : 3 ; aucun autre
    const z = await zeilen();
    expect([...new Set(z.map((x) => x.quelle_id))].sort()).toEqual(soll.map((s) => s.id).sort());
    for (const s of soll) {
      const reihe = z.filter((x) => x.quelle_id === s.id);
      expect(reihe.length).toBeGreaterThan(0);
      for (const x of reihe) expect([x.an, x.text, x.ziel, x.titel, x.p]).toEqual([s.an, s.text, s.ziel, "TÜV-Termin planen", "info"]);
    }
    const t45ma = z.filter((x) => x.quelle_id === "fz-tuev:t45:2027-01-18:60:ma:anna-a");
    expect(t45ma.map((x) => x.empfaenger_id)).toEqual([KONTEN.ma.sub]);
    expect(z.some((x) => x.quelle_id.includes(":t30:") || x.quelle_id.includes(":t61:") || x.quelle_id.includes(":tst:"))).toBe(false);
    expect(r.soll).toBe(9);
    const n = z.length;
    const r2 = await ticken(J, true);
    expect(r2.gesetzt).toBe(0);            // le lendemain (même palier) : aucun doublon
    expect((await zeilen()).length).toBe(n);
    await schalter(null);
  });
});

describe("T4a TÜV 60 · ④ ce qui ne se lit pas n'est pas « en ordre »", () => {
  it("state:fuhrpark illisible → nicht_gelesen ; absent → ohne_fuhrpark ; rien écrit", async () => {
    await schalter("an");
    const n0 = await alle();
    await setzen("state:fuhrpark", "{kaputt");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await setzen("state:fuhrpark", "\"text\"");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await q("delete from public.app_state where key = 'state:fuhrpark'");
    expect(await ticken()).toEqual({ lauf: "ohne_fuhrpark" });
    expect(await alle()).toBe(n0);
    await setzen("state:fuhrpark", FP);
    await schalter(null);
  });
});

describe("T4a TÜV 60 · ⑤ volume", () => {
  it("1 200 véhicules au palier 60 : plafond 500 par passage, < 1 s, le reste au suivant", async () => {
    const viele = Array.from({ length: 1200 }, (_, i) => FZ(`v${i}`, "2027-01-20"));
    await setzen("state:fuhrpark", { ...FP, fahrzeuge: viele });
    await schalter("an");
    const r = await ticken();
    if (process.env.T45_ZEIGEN) process.stdout.write(`TUEV60 VOLUMEN ${JSON.stringify(r)}\n`);
    expect(r.soll).toBe(2400);
    expect(r.gesetzt).toBe(500);
    expect(r.gekappt).toBeGreaterThan(0);
    expect(r.dauer_ms).toBeLessThan(1000);
    const r2 = await ticken();
    expect(r2.gesetzt).toBe(500);          // la suite, sans doublon
    expect(r2.dauer_ms).toBeLessThan(1000);
    await setzen("state:fuhrpark", FP);
    await schalter(null);
  }, 120000);
});

describe("T4a TÜV 60 · ⑥ droits", () => {
  it("personne n'exécute la règle ni le tick", async () => {
    for (const k of ["fuhrpark", "chefin", "master", "ma"]) {
      expect(await als(db, k, () => code(q("select * from public._fz_tuev60_soll('{}'::jsonb, now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.fuhrpark_tuev60_ticken(now(), false)")))).toBe("42501");
    }
    const sd = await q("select p.proname, p.prosecdef, p.proconfig from pg_proc p where p.proname in ('_fz_tuev60_soll', 'fuhrpark_tuev60_ticken') order by 1");
    expect(sd.map((x) => [x.proname, x.prosecdef, x.proconfig])).toEqual([
      ["_fz_tuev60_soll", true, ["search_path=\"\""]], ["fuhrpark_tuev60_ticken", true, ["search_path=\"\""]]]);
  });
});

describe("T4a TÜV 60 · ⑦ inverse", () => {
  it("les deux fonctions tombent, aucune ligne effacée, rien d'autre ne bouge", async () => {
    const n0 = await alle();
    const vorher = await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'");
    await db.exec("update public.app_config set value = value - 'fuhrpark:tuev_60_server_1204' - 'fuhrpark:fuehrerschein_60_server_1204' - 'fuhrpark:adac_frist_1204' - 'material:miete_ende_server_1204' - 'material:bestand_niedrig_server_1204' where key = 'read_from'");   // M10-A1 intégration 4 : les inverses refusent 55000 sous clé AN (banc a1-t45-inverse-garde) — on éteint d'abord, comme la fiche le demande
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261204200100_fuhrpark_tuev_60_server_inverse.sql"), "utf8")));
    expect((await q("select to_regprocedure('public.fuhrpark_tuev60_ticken(timestamptz, boolean)') a, to_regprocedure('public._fz_tuev60_soll(jsonb, timestamptz)') b"))[0]).toEqual({ a: null, b: null });
    const nachher = await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'");
    expect(nachher[0].n).toBe(vorher[0].n - 2);
    expect(await alle()).toBe(n0);
  });
});
