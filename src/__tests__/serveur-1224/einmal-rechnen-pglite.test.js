// ============================================================
//  Z1, audit du serveur (25.12.2026) · 20261224016400 : ce qui se répète n'est calculé qu'une fois, mêmes réponses (PGlite, monde de banc).
//   ① mondes tirés au sort (comptes, Träger choisis, tâches, ordres) : même texte ou même refus avant et après, pour plusieurs comptes ; ② le repère des Träger tombe dès qu'un compte
//   ou un Träger est écrit, dans la même instruction ; ③ les tâches d'un Ablauf : « _ » est un joker de LIKE, il le reste ; ④ les mots de l'ouverture, table par table ; la fonction
//   neuve ne répond qu'au bureau actif ; ⑤ rejeu, retour exact, corps Windows.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224016400_einmal_rechnen_1225", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db, P, PROFILE, TABELLEN; const q = async (s, p) => (await db.query(s, p)).rows;
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const als = async (id, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(id ? { sub: id, role: "authenticated" } : { role: "anon" })]); await db.exec(`set local role ${id ? "authenticated" : "anon"}`); return await fn(); } finally { await db.exec("rollback"); } };
const frage = (id, s, p) => als(id, async () => { try { return String((await q(s, p))[0].t).replace(/"gelesen_am": "[^"]*"/g, '"gelesen_am": 0'); } catch (e) { return `${e.code} ${e.message}`; } });
let s = 5; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; }, aus = (l) => l[z(l.length)];
const chefin = KONTEN.find((k) => k.drole === "chefin").id, heute = async () => (await q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
const stand = async () => JSON.stringify(await q("select p.oid::regprocedure::text f, md5(replace(pg_get_functiondef(p.oid), e'\\r', '')) d, proacl::text a from pg_proc p where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const FRAGEN = ["select public.zwilling_schirm_mein_lesen()::text t", "select public.zwilling_mein_zwilling_profil_lesen()::text t", "select public.zwilling_regler_lesen()::text t", "select md5(public.zwilling_katalog_lesen()::text) t", "select public.zwilling_schirm_auftraege_gruppen()::text t"];
const MODELLE = ["a_b", "axb", "ab", "a", "urlaub_x", "urlaubsx", "a%b", "Ab_c", "a_b_c"];
const innen = async () => ({ konten: await q("select b, public.zwilling_hp_konten(b)::text k from unnest(public.zwilling_buero_profile() || array['gibts_nicht', '', null]) b"),
  profile: await q("select p.id::text i, public.zwilling_hp_konto_profile(p.id)::text k from public.profiles p order by p.id"),
  schritte: await q("select m, (select jsonb_agg(to_jsonb(x)) from public.zwilling_schritt_aufgaben(m, 28) x)::text t from unnest($1::text[]) m", [MODELLE]) });
const lauf = async (wer) => { const o = { innen: await innen() }; for (const k of wer) for (const f of FRAGEN) o[`${k} ${f}`] = await frage(k, f); return o; };
const welt = () => frei(async () => {
  for (const id of P) await q("update public.profiles set aktiv = $2, droles = $3 where id = $1", [id, id === chefin || z(6) > 0, Array.from({ length: z(4) }, () => aus(PROFILE))]);
  await db.exec("delete from public.zwilling_profil_traeger; delete from public.zwilling_auftraege");
  for (let i = 0; i < z(6); i++) await q("insert into public.zwilling_profil_traeger (profil, konto, entfernt_am) values ($1, $2, $3) on conflict do nothing", [aus(PROFILE), aus(P), z(3) ? null : new Date().toISOString()]);
  const todos = Array.from({ length: z(60) }, (_, i) => aus([
    { id: `kette:funktion_folge:${aus(MODELLE)}:r${i}:folge_${1 + z(9)}`, createdAt: new Date(Date.now() - z(40) * 864e5).toISOString(), status: aus(["offen", "erledigt", "geprueft", "storniert", "verworfen", null]), erledigtAm: aus([new Date().toISOString(), "", "bald"]) },
    { id: `kette:funktion_folge:a:b:x${i}:folge_1`, createdAt: "2026-12-20T08:00:00Z", status: "offen" }, { id: `kette:funktion_folge:a::folge_2`, createdAt: new Date().toISOString() }, { id: `anders:${i}`, createdAt: "x" }, "kein Objekt", null]));
  await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [z(12) ? JSON.stringify({ todos }) : aus(["", "{", "[]", '{"todos":7}'])]);
  for (let i = 0; i < z(40); i++) await q("insert into public.zwilling_auftraege (id, schluessel, geste, ablauf, schritt, entwurf, stufe, status, erstellt_am) values (gen_random_uuid(), $1, $2, $3, 's1', '{\"x\":1}', $4, $5, now() - make_interval(hours => $6))",
    [`z1-${s}-${i}`, aus(["g.a", "g.b"]), aus(["D2.ln.mahnen", "a.lohn_x", "DL.netz.vorschuss", "lohn", "D1.app.krankmeldung", "", null]), aus([2, 3, 4]), aus(["vorschlag", "wartet_ja", "faellig", "fehler", "ausgefuehrt"]), z(200)]);
});

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(lies("supabase/rollback/20261224016500_ablauf_faecher_1225_inverse.sql"));   // posée plus tard, elle a son propre essai
  const an = ["tagesbericht:modul", "zwilling:mein_zwilling_1205", "fix:eine_abwesenheit_1217", "zwilling:ja_nur_zustaendige_1223", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "zwilling:nach_planspiel_1223", "zwilling:regler_1213", "zwilling:q2_konzept_1213", "zwilling:katalog_verteilung_1213", "zwilling:ein_zustand_1213", "fix:nur_hauptprofil_1213", "perf:abwesenheit_einmal_1222", "perf:zwilling_regler_lesen_1222"];
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(an.map((x) => [x, "an"])))]);
  P = KONTEN.map((k) => k.id); PROFILE = (await q("select unnest(public.zwilling_buero_profile()) p")).map((x) => x.p);
  TABELLEN = (await q("select relname::text n from pg_class where relnamespace = 'public'::regnamespace order by relname")).map((x) => x.n);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224016400 : einmal gerechnet, dieselben Antworten", () => {
  it("① gezogene Welten : dieselben Texte, dieselben Ablehnungen", async () => {
    const arten = {}; let schritte = 0, neben = 0;
    for (let i = 0; i < 30; i++) {
      await welt(); const wer = i ? [chefin, aus(P)] : P; let tag, vor, nach;
      do { await db.exec(INV); tag = await heute(); vor = await lauf(wer); await db.exec(MIG); nach = await lauf(wer); } while (tag !== await heute());
      expect(nach).toEqual(vor);
      for (const f of FRAGEN) { const t = vor[`${chefin} ${f}`]; if (/^([{]|[0-9a-f]{32}$)/.test(t)) arten[f] = (arten[f] || 0) + 1; }
      schritte += vor.innen.schritte.filter((x) => x.t).length; neben += vor.innen.konten.filter((x) => x.k !== "{}").length;
    }
    for (const f of FRAGEN) expect(arten[f], f).toBe(30); expect(schritte).toBeGreaterThan(60); expect(neben).toBeGreaterThan(200);
  }, 900000);
  it("② ein Konto oder ein Träger ändert sich mitten in der Anweisung : sofort die neue Antwort ; und je Profil nur einmal gerechnet", async () => {
    await frei(async () => { await db.exec("delete from public.zwilling_profil_traeger"); await q("update public.profiles set aktiv = true, droles = '{}'"); });
    const [r] = await q("select id from public.profiles where drole = 'qm' limit 1");
    await db.exec(`create or replace function pg_temp.probe(p uuid) returns text[] language plpgsql as $$ declare o text[]; begin
      o := o || public.zwilling_hp_konten('qm')::text; update public.profiles set aktiv = false where id = p; o := o || public.zwilling_hp_konten('qm')::text; update public.profiles set aktiv = true where id = p; o := o || public.zwilling_hp_konten('qm')::text;
      insert into public.zwilling_profil_traeger (profil, konto) values ('qm', '${chefin}'); o := o || public.zwilling_hp_konten('qm')::text; delete from public.zwilling_profil_traeger; o := o || public.zwilling_hp_konten('qm')::text; return o; end $$`);
    await db.exec("begin; set local session_replication_role = replica"); const [{ o }] = await q("select pg_temp.probe($1) o", [r.id]); await db.exec("rollback");
    expect(o[0]).toContain(r.id); expect(o[1]).not.toContain(r.id); expect(o[2]).toBe(o[0]); expect(o[3]).toBe(`{${chefin}}`); expect(o[4]).toBe(o[0]);
    const wie = "select coalesce(sum(calls), 0)::int n from pg_stat_xact_user_functions where funcname = 'zwilling_hp_traeger'";
    await db.exec("begin; set local track_functions = 'all'"); const vor = (await q(wie))[0].n; await q("select count(public.zwilling_hp_konten(b)) from generate_series(1, 20), unnest(public.zwilling_buero_profile()) b"); const n = (await q(wie))[0].n - vor; await db.exec("rollback"); expect(n).toBe(PROFILE.length);
  });
  it("③ die Worte der Öffnung : jede Tabelle, jedes Konto ; die neue Funktion sagt nur, was die alte schon sagt, und nur dem aktiven Büro", async () => {
    await frei(async () => { await q("update public.profiles set aktiv = true"); await db.exec("update public.profiles set aktiv = false where drole = 'qm'"); });
    const namen = [...TABELLEN, "gibt_es_nicht", "Gross", "a;b"], teile = []; for (let i = 0; i < namen.length; i += 190) teile.push([...namen.slice(i, i + 190), namen[i], null]);
    const alles = async () => { const o = []; for (const k of [...P, null]) for (const t of teile) o.push(await frage(k, "select public.planspiel_lese_sicht_1223($1::text[], array['state:koordination', 'app:ui'])::text t", [t])); o.push(await frage(chefin, "select public.planspiel_lese_sicht_1223($1::text[])::text t", [namen.slice(0, 201)])); return o; };
    await db.exec(INV); const vor = await alles(); await db.exec(MIG); expect(await alles()).toEqual(vor);
    const worte = vor.join(" "); for (const w of ["offen", "zu", "leer", "tuer", "unbekannt"]) expect(worte, w).toContain(`"${w}"`); expect(worte).toContain("22023"); expect(worte).toContain("42501");
    for (const t of teile) expect(JSON.parse(await frage(chefin, "select public.planspiel_zeilen_vergleich_alle_1225($1)::text t", [t]))).toEqual(JSON.parse(await frage(chefin, "select jsonb_object_agg(x, public.planspiel_zeilen_vergleich_1223(x, 0))::text t from (select distinct x from unnest($1::text[]) x where x is not null) y", [t])));
    const zu = KONTEN.find((k) => k.drole === "qm").id; expect(await frage(zu, "select coalesce(public.planspiel_zeilen_vergleich_alle_1225(array['profiles'])::text, 'nichts') t")).toBe("nichts"); expect(await frage(null, "select public.planspiel_zeilen_vergleich_alle_1225(array['profiles'])::text t")).toMatch(/^42501/);
  }, 600000);
  it("④ zweimal, zurück, wieder : jedes Mal genau derselbe Stand, auch mit Windows-Zeilenenden ; ein unbekannter Text hält an", async () => {
    await db.exec(MIG); const neu = await stand(); await db.exec(MIG); expect(await stand()).toBe(neu); await db.exec(INV); const alt = await stand(); expect(alt).not.toBe(neu); await db.exec(INV); expect(await stand()).toBe(alt);
    for (const f of ["zwilling_hp_konten(text)", "zwilling_schritt_aufgaben(text,integer)", "planspiel_lese_sicht_1223(text[],text[])"]) await db.exec((await q("select pg_get_functiondef($1::regprocedure) d", [`public.${f}`]))[0].d.replace(/\r?\n/g, "\r\n"));
    await db.exec(MIG); expect(await stand()).toBe(neu); await db.exec(INV); expect(await stand()).toBe(alt);
    await db.exec((await q("select pg_get_functiondef('public.zwilling_hp_konten(text)'::regprocedure) d"))[0].d.replace("#variable_conflict use_column", "#variable_conflict use_column -- anders")); await expect(db.exec(MIG)).rejects.toThrow(/Anker nicht genau einmal/);
  });
});
