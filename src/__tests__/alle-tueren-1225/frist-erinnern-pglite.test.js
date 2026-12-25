// FONCTIONS-1 (25.12.2026) · 20261224019200 (PGlite, arbre entier, données inventées) : une Frist dépassée prévient la personne qui la portait, une fois ; la Geschäftsführung après trois jours ouvrés
//  ou sans porteur, sans nom ; coché : la cloche suit et se retire ; absent, week-end, clé éteinte : rien ; aucun droit pour l'app ; l'inverse garde les coches.
import { anwendenOhneLesen } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const lies = (f) => anwendenOhneLesen(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224019200_tagesbericht_frist_erinnern_1225", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), Q = "tagesbericht:frist-ueberfaellig";
const AN = { "vernetzung:alle_tueren_1225": "an", "tagesbericht:modul": "an", "tagesbericht:fristen": "an" }, uid = (i) => `00000000-0000-4000-8000-0000122500${String(i).padStart(2, "0")}`;
const BEA = uid(1), CARL = uid(2), GF = KONTEN.chefin.sub;
let db;
const q = async (s, p) => (await db.query(s, p)).rows, karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const lauf = async (d) => (await q("select public.tagesbericht_frist_erinnern_1225($1::date) r", [d]))[0].r;
const glocke = async (wer) => (await q("select titel, text, an, ziel, gelesen_am, zurueckgezogen_am from public.notifications where empfaenger_id = $1 and quelle_id = $2", [wer, Q]))[0] || null;
const haken = async (wer, frist, tag, zurueck = false) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: wer, role: "authenticated" })]); await db.exec("set role authenticated");
  try { return (await q("select public.tagesbericht_frist_erledigen($1::uuid, $2::date, $3) r", [frist, tag, zurueck]))[0].r; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); } };

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), '2026-12-09')::date $$;");
  for (const [id, name] of [[BEA, "Bea Erfunden"], [CARL, "Carl Erfunden"]]) { await q("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@probe.test`]); await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', $3, true) on conflict (id) do update set drole = 'verwaltung', name = excluded.name, role = 'disposition', aktiv = true", [id, `${id}@probe.test`, name]); }
  await q("insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('buch', 'Buchhaltung', 901, false), ('post', 'Post', 902, false)");
  await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, 'buch', 'Umsatzsteuer', 1, '2026-01-01'), ($2, 'post', 'Postausgang', 1, '2026-01-01')", [uid(11), uid(12)]);
  await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($2, $1, 'buch', 'haupt', '2026-01-01')", [BEA, uid(31)]);
  await q("insert into public.tagesbericht_fristen (id, thema_id, regel, gueltig_ab) values ($1, $2, '{\"art\":\"monatlich\",\"tag\":8}', '2026-12-01')", [uid(21), uid(11)]);   // Dienstag, 08.12.
  await karte(AN);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224019200 · eine überfällige Frist erinnert", () => {
  it("ein Schlüssel aus, Wochenende, noch nicht fällig : nichts", async () => {
    for (const k of Object.keys(AN)) { await karte({ [k]: "aus" }); expect(await lauf("2026-12-09")).toEqual({ lauf: "aus" }); await karte({ [k]: "an" }); }
    expect(await lauf("2026-12-12")).toEqual({ lauf: "kein_werktag" }); await lauf("2026-12-08"); expect(await glocke(BEA)).toBeNull(); expect(await glocke(GF)).toBeNull();
  });
  it("am Tag danach : eine Glocke an die Person, die sie trug ; sonst niemand ; noch einmal : keine zweite", async () => {
    expect(await lauf("2026-12-09")).toMatchObject({ lauf: "getan", gesendet: 1 });
    expect(await glocke(BEA)).toMatchObject({ titel: "Überfällige Frist", text: "Noch offen: Umsatzsteuer (08.12.). Bitte in „Mein Tagesbericht“ erledigen und abhaken.", an: `konto:${BEA}`, ziel: { view: "tagesbericht" }, zurueckgezogen_am: null });
    expect(await glocke(CARL)).toBeNull(); expect(await glocke(GF)).toBeNull(); expect(await lauf("2026-12-10")).toMatchObject({ unveraendert: 1 });
  });
  it("gelesen und immer noch offen : erst am Montag wieder", async () => {
    await q("update public.notifications set gelesen_am = now() where empfaenger_id = $1 and quelle_id = $2", [BEA, Q]); expect((await lauf("2026-12-10")).unveraendert).toBe(1);
    expect((await lauf("2026-12-14")).gesendet).toBe(1); expect((await glocke(BEA)).text).toMatch(/· erneut \d\d\.\d\d\.$/);
  });
  it("nach drei Werktagen : die Geschäftsführung, mit der Funktion und ohne Namen", async () => {
    await lauf("2026-12-11"); const g = await glocke(GF); expect(g.text).toBe("Seit mindestens drei Werktagen offen oder ohne zuständige Person: Buchhaltung (1)."); expect(g.ziel).toEqual({ view: "tagesberichte_team" }); expect(JSON.stringify(g)).not.toContain("Erfunden");
  });
  it("abgehakt : die Glocke geht sofort weg ; zurückgenommen : sie kommt beim nächsten Lauf", async () => {
    await db.query("select set_config('tb.heute', '2026-12-11', false)"); await haken(BEA, uid(21), "2026-12-08"); expect((await glocke(BEA)).zurueckgezogen_am).not.toBeNull();
    expect(await lauf("2026-12-11")).toMatchObject({ leitung_zurueckgezogen: 1 }); await haken(BEA, uid(21), "2026-12-08", true); expect((await lauf("2026-12-11")).gesendet).toBe(1); expect((await glocke(BEA)).zurueckgezogen_am).toBeNull();
  });
  it("eine Frist ohne zuständige Person geht am ersten Tag an die Geschäftsführung", async () => {
    await q("insert into public.tagesbericht_fristen (id, thema_id, regel, gueltig_ab) values ($1, $2, '{\"art\":\"monatlich\",\"tag\":10}', '2026-12-01')", [uid(22), uid(12)]);
    await lauf("2026-12-11"); expect((await glocke(GF)).text).toContain("Buchhaltung (1), Post (1)");
  });
  it("Rechte : nur der Server ; zweimal gespielt gleich ; zurück : Glocken zurückgezogen, Haken bleiben", async () => {
    const r = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname ~ '^tagesbericht_frist.*_1225$' and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute') or not p.prosecdef)"); expect(r).toEqual([]);
    const n = (await q("select count(*)::int n from public.tagesbericht_frist_erledigt"))[0].n; await db.exec(MIG); await db.exec(INV); await db.exec(INV); expect((await glocke(BEA)).zurueckgezogen_am).not.toBeNull(); expect((await q("select count(*)::int n from public.tagesbericht_frist_erledigt"))[0].n).toBe(n);
    await haken(BEA, uid(21), "2026-12-08"); await db.exec(MIG);
  });
});
