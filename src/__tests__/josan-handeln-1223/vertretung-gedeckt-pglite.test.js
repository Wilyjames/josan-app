// S2-HANDELN 23.12.2026 : « Vertretung ohne Recht » schweigt, wenn die Uhr das Recht am Tag selbst gibt, und nur dann. Alles ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const N = "20261223307000_josan_vertretung_gedeckt_1223", M = `supabase/migrations/${N}.sql`, I = `supabase/rollback/${N}_inverse.sql`, lies = (p) => fs.readFileSync(p, "utf8");
let db, HEUTE, nr = 0;
const q = async (s, p) => (await db.query(s, p)).rows, sub = (k) => KONTEN[k].sub, uuid = () => `00000000-0000-4000-8000-${String((nr += 1)).padStart(12, "0")}`;
const karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const plus = (n) => new Date(Date.parse(`${HEUTE}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const Z = (konto, f, art, ab = plus(-30), bis = null) => q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis) values ($1, $2, $3, $4, $5, $6)", [uuid(), sub(konto), f, art, ab, bis]);
const vertritt = (profil, vertretung) => q("insert into public.zwilling_vertretung (profil, vertretung) values ($1, $2) on conflict (profil) do update set vertretung = excluded.vertretung", [profil, vertretung]);
async function liste() {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: sub("master"), role: "authenticated" })]);
  const r = (await q("select public.n3_traeger_ohne_recht() r"))[0].r; await q("select set_config('request.jwt.claims', '', false)");
  return r.zeilen.map((x) => `${x.art}:${x.profil}:${x.funktion_id}`).sort();
}
/** LN-Ausgang : Hauptträger lnb (hat das Recht), Vertretung fuhrpark (hat es nicht) ; Verwaltung : Hauptträger einsatzleiter ohne Recht. */
async function welt() {
  await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where archiviert_am is null"); await q("update public.tagesbericht_zuordnungen set archiviert_am = now() where archiviert_am is null");
  for (const f of ["ln_ausgang", "verwaltung"]) await q("insert into public.tagesbericht_funktionen (id, name) values ($1, $1) on conflict (id) do update set archiviert_am = null", [f]);
  await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('s2_probe', 'Probe', $1::jsonb)", [JSON.stringify(["ln_ausgang", "verwaltung"].map((f, i) => ({ nr: i + 1, funktion_id: f, titel: f, frist_werktage: 1 })))]);
  await Z("lnb", "ln_ausgang", "haupt"); await Z("fuhrpark", "ln_ausgang", "vertretung"); await Z("einsatzleiter", "verwaltung", "haupt"); await vertritt("lnb", "fuhrpark");
}
const probe = async (fn) => { await db.exec("begin"); try { await welt(); await karte({ "n3:q2_reste_1213": "an" }); return await fn(); } finally { await db.exec("rollback"); } };
const VOLL = ["haupt:einsatzleiter:verwaltung", "vertretung:fuhrpark:ln_ausgang"], NUR_HAUPT = [VOLL[0]], UHR = { "fix:vertretung_recht_1217": "an" };

beforeAll(async () => { db = await basisAufbauen(); await db.exec(lies(M)); HEUTE = (await q("select ((now() at time zone 'Europe/Berlin')::date)::text t"))[0].t; }, 600_000);
afterAll(async () => { await db?.close(); });

describe("20261223307000", () => {
  it("Schlüssel aus : wie gestern ; an : die Vertretung schweigt, der Hauptträger ohne Recht nicht", async () => {
    expect(await probe(async () => { await karte({ "fix:vertretung_recht_1217": "aus" }); return liste(); })).toEqual(VOLL);
    expect(await probe(async () => { await karte(UHR); return liste(); })).toEqual(NUR_HAUPT);
  });
  it("die Uhr gäbe das Recht nicht : es meldet sich weiter", async () => {
    const faelle = {
      "keine Vertretung eingetragen": () => q("update public.zwilling_vertretung set vertretung = null where profil = 'lnb'"),
      "ein anderes Profil vertritt": () => vertritt("lnb", "material"),
      "kein Hauptträger": () => q("update public.tagesbericht_zuordnungen set archiviert_am = now() where funktion_id = 'ln_ausgang' and art = 'haupt'"),
      "Hauptträger abgelaufen": () => q("update public.tagesbericht_zuordnungen set gueltig_bis = $1 where funktion_id = 'ln_ausgang' and art = 'haupt'", [plus(-1)]),
      "Hauptträger hat das Recht selbst nicht": () => q("delete from public.role_permissions where permission = 'ansicht.ln' and rolle = public.rolle_aus_drole('disposition', 'lnb')"),
      "Hauptträger ist der Administrator (gibt die Uhr nie)": async () => { await q("update public.tagesbericht_zuordnungen set profil_id = $1 where funktion_id = 'ln_ausgang' and art = 'haupt'", [sub("master")]); await vertritt("master", "fuhrpark"); },
    };
    for (const [name, f] of Object.entries(faelle)) expect(await probe(async () => { await karte(UHR); await f(); return (await liste()).includes(VOLL[1]); }), name).toBe(true);
  });
  it("was die Uhr wirklich gibt, ist das, was hier als gedeckt gilt", async () => {
    const r = await probe(async () => {
      await karte(UHR); const hat = () => q("select exists (select 1 from public.role_permissions rp where rp.permission = 'ansicht.ln' and rp.rolle::text = any (public.rollen_von($1))) r", [sub("fuhrpark")]).then((x) => x[0].r), vor = await hat();
      await q("insert into public.zwilling_vertretung_recht (konto, profil, von, bis, grund) select k, 'lnb', $1, $1, 'Probe' from unnest(public.zwilling_verteil_konten('fuhrpark')) k", [HEUTE]); return [vor, await hat()];
    }); expect(r).toEqual([false, true]);
  });
  it("nur lesen, geschlossen für alle ; hin, zurück, wieder hin", async () => {
    expect(lies(M).replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete)\b/i);
    expect((await q("select prosecdef d, provolatile v, proconfig c, has_function_privilege('authenticated', oid, 'execute') a from pg_proc where proname = 'josan_vertretung_gedeckt'"))[0]).toEqual({ d: true, v: "s", c: ['search_path=""'], a: false });
    const koerper = () => q("select prosrc from pg_proc where proname = 'n3_traeger_ohne_recht'").then((x) => x[0].prosrc), neu = await koerper();
    await db.exec(lies(I)); const alt = await koerper(); expect(lies("supabase/migrations/20261213660700_n3_traeger_ohne_recht.sql")).toContain(alt); expect((await q("select count(*)::int n from pg_proc where proname = 'josan_vertretung_gedeckt'"))[0].n).toBe(0);
    await db.exec(lies(M)); await db.exec(lies(M)); expect(await koerper()).toBe(neu);
  });
});
