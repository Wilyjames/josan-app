// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-15 (J1) : josan_lernen_garde accepte
//  le profil SECONDAIRE (droles). Migration 20261113432820_a2m_josan_zweitprofile.sql.
//  ① compte lohn + droles {verwaltung} : l'avis en « verwaltung » passe, rangé sous
//    « verwaltung » ; ② profil principal comme avant ; un profil que le compte n'a pas → 42501 ;
//  ③ interrupteur AUS → 42501 comme avant ; ④ anon → 42501, garde fermée ; ⑤ rejouable.
//  DONNÉES INVENTÉES, PGlite locale. Rouge sans la migration : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432820_a2m_josan_zweitprofile.sql";
const ROT = process.env.M_ROT === "1";
let db;
const schalter = (an) => db.query(an
  ? "update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"josan.lernen\":\"ein\"}'::jsonb where key = 'read_from'"
  : "update public.app_config set value = value - 'josan.lernen' where key = 'read_from'");
const avis = (wer, profil) => als(db, wer, () => db.query("select public.josan_rueckmeldung_setzen($1, 'fam-erfunden', 'Frage erfunden?', 'hilfreich') r", [profil]));

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ⑤ rejouable
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.query("update public.profiles set droles = array['verwaltung'] where id = $1", [KONTEN.probe.sub]);   // probe : drole lohn
}, 600000);
afterAll(async () => { await db?.close(); });

describe("J1 — l'avis de l'assistant dans un profil secondaire", () => {
  it("③ AUS : 42501, comme avant", async () => {
    await schalter(false);
    expect(await code(avis("probe", "lohn"))).toBe("42501");
  });
  it("① le profil SECONDAIRE donne son avis, rangé sous ce profil", async () => {
    await schalter(true);
    expect(await code(avis("probe", "verwaltung"))).toBe("ok");
    const r = (await db.query("select profil from public.josan_rueckmeldung where konto = $1", [KONTEN.probe.sub])).rows.map((x) => x.profil);
    expect(r).toEqual(["verwaltung"]);
    const l = (await als(db, "probe", () => db.query("select public.josan_rueckmeldung_lesen('verwaltung') l"))).rows[0].l;
    expect(l).toEqual([{ familie: "fam-erfunden", nein: 0, hilfreich: 1 }]);
  });
  it("② le principal comme avant ; un profil que le compte n'a pas → 42501", async () => {
    await schalter(true);
    expect(await code(avis("probe", "lohn"))).toBe("ok");
    expect(await code(avis("probe", "fuhrpark"))).toBe("42501");
    expect(await code(avis("tom", "verwaltung"))).toBe("42501");
    expect(await code(avis("anna", "mitarbeiter"))).toBe("ok");
    expect(await code(avis("alt", "verwaltung"))).toBe("42501");   // compte inactif
  });
  it("④ anon → 42501 ; la garde reste fermée aux rôles clients", async () => {
    await schalter(true);
    expect(await code(avis(null, "lohn"))).toBe("42501");
    const g = (await db.query("select has_function_privilege('anon', 'public.josan_lernen_garde(text)', 'execute') an, has_function_privilege('authenticated', 'public.josan_lernen_garde(text)', 'execute') au")).rows[0];
    expect(g).toEqual({ an: false, au: false });
  });
});
