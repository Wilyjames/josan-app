// ============================================================
//  LOT S2 (03.11.2026) — 20261103180310_s2_profil_folgt_austritt.sql
//   ① einmalig : aktive Profile auf inaktiver / ausgetretener Fiche → aus ;
//      Austritt HEUTE, Zukunft, aktive Fiche, Testkonto, gelöschte Fiche → bleiben ;
//      Verknüpfung per mitarbeiter_uuid UND per Text (source_key, id) ;
//   ② der Auslöser : Fiche aktiv = false / Austritt gestern → Profil sofort aus ;
//   ③ Wiedereintritt : Fiche wieder aktiv → Profil bleibt aus ; von Hand wieder an,
//      und es bleibt an ;
//   ④ cron täglich ; rejouiert : nichts ändert sich ; Rechte ; Journalzeile.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBisVor, uuid, konto } from "./_s2-welt.js";

const MIG = "20261103180310";
const DATEI = "20261103180310_s2_profil_folgt_austritt.sql";
const M = (n) => `00000000-0000-4000-8000-00000052aa${String(n).padStart(2, "0")}`;
let w, q;
const aktiv = async (id) => (await q("select aktiv from public.profiles where id = $1", [id]))[0].aktiv;
const heute = async () => (await q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;

beforeAll(async () => {
  w = await weltBisVor(MIG);
  q = w.q;
  const fiche = (n, sk, extra) => q(`insert into public.mitarbeiter (id, name, source_key, aktiv, austritt, deleted_at)
                                     values ($1, $2, $3, $4, $5::date, $6::timestamptz)`,
    [M(n), "MA " + n, sk, extra.aktiv, extra.austritt ?? null, extra.deleted ?? null]);
  await fiche(1, "ma:s2-inaktiv", { aktiv: false });
  await fiche(2, "ma:s2-gestern", { aktiv: true, austritt: "2026-01-01" });
  await fiche(3, "ma:s2-heute", { aktiv: true, austritt: (await heute()) });
  await fiche(4, "ma:s2-zukunft", { aktiv: true, austritt: "2099-12-31" });
  await fiche(5, "ma:s2-aktiv", { aktiv: true });
  await fiche(6, "ma:s2-test", { aktiv: false });
  await fiche(7, "ma:s2-geloescht", { aktiv: false, deleted: "2026-10-01" });
  await fiche(8, "ma:s2-text", { aktiv: false });
  await fiche(9, "ma:s2-dispo", { aktiv: false });
  await konto(q, uuid(1), { email: "inaktiv@s2.test", role: "mitarbeiter", mitarbeiter_id: "s2-inaktiv" });
  await konto(q, uuid(2), { email: "gestern@s2.test", role: "mitarbeiter", mitarbeiter_id: "s2-gestern" });
  await konto(q, uuid(3), { email: "heute@s2.test", role: "mitarbeiter", mitarbeiter_id: "s2-heute" });
  await konto(q, uuid(4), { email: "zukunft@s2.test", role: "mitarbeiter", mitarbeiter_id: "s2-zukunft" });
  await konto(q, uuid(5), { email: "aktiv@s2.test", role: "mitarbeiter", mitarbeiter_id: "s2-aktiv" });
  await konto(q, uuid(6), { email: "probe@josan-test.invalid", role: "mitarbeiter", mitarbeiter_id: "s2-test" });
  await konto(q, uuid(7), { email: "weg@s2.test", role: "mitarbeiter", mitarbeiter_id: "s2-geloescht" });
  // Text-Verknüpfung ohne uuid : mitarbeiter_id = id::text
  await konto(q, uuid(8), { email: "text@s2.test", role: "mitarbeiter", mitarbeiter_id: M(8) });
  await q("update public.profiles set mitarbeiter_uuid = null where id = $1", [uuid(8)]);
  // ein Dispo-Konto mit eigener Akte, die ausgetreten ist
  await konto(q, uuid(9), { email: "dispo@s2.test", role: "disposition", drole: "lnb", mitarbeiter_id: "s2-dispo" });
  await w.eine(DATEI);
}, 300000);
afterAll(async () => { if (w) await w.db.close(); });

describe("S2 · Profil folgt dem Austritt", () => {
  it("① einmalig : inaktiv, Austritt vorbei, Text-Verknüpfung, Dispo mit Akte → aus", async () => {
    expect(await aktiv(uuid(1))).toBe(false);
    expect(await aktiv(uuid(2))).toBe(false);
    expect(await aktiv(uuid(8))).toBe(false);
    expect(await aktiv(uuid(9))).toBe(false);
  });
  it("① bleiben an : Austritt heute, in der Zukunft, aktive Fiche, Testkonto, gelöschte Fiche", async () => {
    expect(await aktiv(uuid(3))).toBe(true);
    expect(await aktiv(uuid(4))).toBe(true);
    expect(await aktiv(uuid(5))).toBe(true);
    expect(await aktiv(uuid(6))).toBe(true);
    expect(await aktiv(uuid(7))).toBe(true);
  });
  it("① eine Journalzeile nennt Zahl und ids, keine Namen", async () => {
    const r = await q(`select payload from public.event_log where typ = 'sicherheit.profile_ausgetreten' order by id`);
    expect(r.length).toBe(1);
    expect(r[0].payload.anzahl).toBe(4);
    expect([...r[0].payload.profile].sort()).toEqual([uuid(1), uuid(2), uuid(8), uuid(9)].sort());
    expect(JSON.stringify(r[0].payload)).not.toMatch(/MA \d|@s2\.test/);
  });
  it("② der Auslöser : Fiche aus → Konto sofort aus ; Austritt gestern → aus", async () => {
    await q("update public.mitarbeiter set aktiv = false where id = $1", [M(5)]);
    expect(await aktiv(uuid(5))).toBe(false);
    await q("update public.mitarbeiter set austritt = '2026-02-02' where id = $1", [M(4)]);
    expect(await aktiv(uuid(4))).toBe(false);
    // eine andere Spalte bewegt nichts
    await q("update public.mitarbeiter set tel = '01' where id = $1", [M(3)]);
    expect(await aktiv(uuid(3))).toBe(true);
  });
  it("③ Wiedereintritt : das Konto bleibt aus ; von Hand wieder an, und es bleibt an", async () => {
    await q("update public.mitarbeiter set aktiv = true, austritt = null where id = $1", [M(5)]);
    expect(await aktiv(uuid(5))).toBe(false);
    await q("update public.profiles set aktiv = true where id = $1", [uuid(5)]);
    await q("update public.mitarbeiter set tel = '02' where id = $1", [M(5)]);
    expect(await q("select public.s2_profile_austritt_abgleichen() n")).toEqual([{ n: 0 }]);
    expect(await aktiv(uuid(5))).toBe(true);
  });
  it("④ täglich in cron ; rejouiert : nichts ändert sich", async () => {
    const job = await q("select schedule, command from cron.job where jobname = 's2-profil-austritt'");
    expect(job).toEqual([{ schedule: "7 1 * * *", command: "select public.s2_profile_austritt_abgleichen()" }]);
    const vor = await q("select id, aktiv from public.profiles order by id");
    await w.eine(DATEI);
    expect(await q("select id, aktiv from public.profiles order by id")).toEqual(vor);
    expect((await q("select count(*)::int n from cron.job where jobname = 's2-profil-austritt'"))[0].n).toBe(1);
  });
  it("④ Rechte : niemand ausser dem Eigentümer (und service_role) ruft den Abgleich", async () => {
    const r = await q(`select has_function_privilege('authenticated', 'public.s2_profile_austritt_abgleichen(uuid)', 'execute') a,
                              has_function_privilege('anon', 'public.s2_profile_austritt_abgleichen(uuid)', 'execute') b,
                              has_function_privilege('service_role', 'public.s2_profile_austritt_abgleichen(uuid)', 'execute') c`);
    expect(r).toEqual([{ a: false, b: false, c: true }]);
  });
});
