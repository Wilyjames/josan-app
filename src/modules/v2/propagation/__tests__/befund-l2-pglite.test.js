// V2-TERRAIN LOT L2 (18.12.2026) — banc PGlite de 20261218525000_v2_befund_l2 : fahrer_fehlt, unterkunft_weg, lv_knapp,
// verantwortlich_fehlt reflétés depuis les cloches et la règle serveur existantes. Clé concept:v2_befund_l2_1218 AUS : rien lu.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261218525000_v2_befund_l2.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const sub = (k) => KONTEN[k].sub;
const KEY = "concept:v2_befund_l2_1218";
const JETZT = "2026-12-16T09:00:00Z";   // mercredi 10:00 Berlin, jour ouvré
const plus = (min) => new Date(Date.parse(JETZT) + min * 60e3).toISOString();
const ARTEN = ["fahrer_fehlt", "unterkunft_weg", "lv_knapp", "verantwortlich_fehlt"];

let W;
let q;
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [KEY]: an ? "an" : "aus" })]);
const ticken = (jetzt = JETZT) => als("service", "select public.v2_befund_l2_ticken($1::timestamptz) r", [jetzt]);
const fakten = () => q(`select id, herkunft, objekt_art, objekt_ref, offen, titel, inhaber, frist::text frist, daten from public.zwilling_fakten
  where quelle = 'ereignis' and herkunft = any($1) order by id`, [ARTEN]);
const glocke = (an, typ, quelleId, titel, vorMin = 60) => q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, created_at)
  values ($1, $2, 'wichtig', $3, 'Text mit Namen Anna', $4, $5::timestamptz)
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update set titel = excluded.titel, created_at = excluded.created_at, zurueckgezogen_am = null`,
  [sub(an), typ, titel, quelleId, plus(-vorMin)]);   // une ré-émission remplace la cloche (index notifications_quelle_uq), comme l'app

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("aucune table, aucun DELETE, aucune fonction existante redéfinie ; ni paie ni motif ; n'écrit que zwilling_fakten", () => {
    const code = ohneKomm(MIG);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|create\s+(temporary\s+)?table|\bdrop\s+(table|function)/i);
    expect(code).not.toMatch(/lohn|kvs:|state:ist|state:anwesen|zeitbefund|grund|motiv/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["v2_befund_l2_an", "v2_befund_l2_ticken"]);
    expect(code.match(/(insert into|update) public\.\w+/g).every((x) => x.endsWith("public.zwilling_fakten"))).toBe(true);
    expect(MIG).toContain("perform cron.schedule('v2-befund-l2', '*/15 * * * *', $c$ select public.v2_befund_l2_ticken(now()) $c$);");
  });
  it("l'inverse : job, deux fonctions, contrainte d'avant ; garde 55000 ; aucun DELETE", () => {
    const code = ohneKomm(INV);
    expect(code).not.toMatch(/\b(delete|truncate)\b/i);
    expect([...code.matchAll(/drop function if exists public\.(\w+)\(/g)].map((m) => m[1]).sort()).toEqual(["v2_befund_l2_an", "v2_befund_l2_ticken"]);
    expect(code).toContain("'ablauf', 'material'));");
    expect(code).toContain("errcode = '55000'");
  });
});

describe("② clé AUS et droits", () => {
  it("AUS : le tick ne LIT rien (espions sur chaque table lue AN) et n'écrit rien", async () => {
    await glocke("einsatzleiter", "fahrgemeinschaft_fahrer_fehlt", "fahrt-fahrer-fehlt:anna-a:2026-12-16", "Fahrer fehlt — Schicht nicht durchgeführt");
    await q("insert into public.tagesbericht_funktionen (id, name) values ('disposition', 'Disposition')");
    await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('l2_probe', 'Probe', $1::jsonb)", [J([{ nr: 1, funktion_id: "disposition", titel: "A" }])]);   // 005800 : seule une fonction qu'un Ablauf emploie attend quelqu'un
    await schalter(false);
    await W.exec("begin");
    try {
      await W.exec("create table public._l2_spion (t text); create function public._l2_lu(t text) returns boolean language sql volatile as $$ insert into public._l2_spion values (t); select true $$;");
      for (const t of ["notifications", "tagesbericht_funktionen", "zwilling_fakten"]) {
        await W.exec(`alter table public.${t} rename to ${t}_echt; create view public.${t} as select * from public.${t}_echt where public._l2_lu('${t}');`);
      }
      expect((await q("select public.v2_befund_l2_ticken($1::timestamptz) r", [JETZT]))[0].r).toEqual({ aus: true });
      expect((await q("select count(*)::int n from public._l2_spion"))[0].n).toBe(0);
      await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ [KEY]: "an" })]);
      await q("select public.v2_befund_l2_ticken($1::timestamptz) r", [JETZT]).catch(() => null);
      expect((await q("select count(*)::int n from public._l2_spion where t = 'notifications'"))[0].n).toBeGreaterThan(0);   // témoin
    } finally { await W.exec("rollback"); }
    expect(await fakten()).toEqual([]);
  });
  it("service_role seul (authenticated, anon : 42501)", async () => {
    await schalter(true);
    for (const k of ["chefin", "einsatzleiter", "ma", "anon"]) expect(await als(k, "select public.v2_befund_l2_ticken() r")).toBe("42501");
    expect(await fakten()).toEqual([]);
  });
});

describe("③ les quatre reflets", () => {
  it("chaque source donne son fait — sans maId, sans nom, sans texte de cloche ; une cloche par destinataire = un fait", async () => {
    await glocke("fuhrpark", "fahrgemeinschaft_fahrer_fehlt", "fahrt-fahrer-fehlt:anna-a:2026-12-16", "Fahrer fehlt — Schicht nicht durchgeführt");   // 2e destinataire
    await glocke("ma", "unterkunft_zugewiesen", "uk-belegt:anna-a:auf-7", "Aufenthalt zugewiesen", 300);
    await glocke("ma", "unterkunft_zugewiesen", "uk-belegt:anna-a:auf-7", "Aufenthalt entfernt", 30);
    await glocke("ma", "unterkunft_zugewiesen", "uk-belegt:bernd-b:auf-8", "Aufenthalt zugewiesen", 30);   // pas retiré : rien
    await glocke("projektmanager", "lv_verbrauch", "lv-verbrauch:p-1:los-2:pm", "LV knapp");
    await glocke("chefin", "lv_verbrauch", "lv-verbrauch:p-1:los-2:gf", "LV knapp");
    const r = await ticken();
    expect(r).toMatchObject({ aus: false, gemeldet: 4 });
    const f = await fakten();
    expect(f.map((x) => [x.herkunft, x.objekt_art, x.offen])).toEqual([
      ["fahrer_fehlt", "fahrzeug", true], ["lv_knapp", "lv_position", true], ["unterkunft_weg", "unterkunft", true], ["verantwortlich_fehlt", "funktion", true]]);
    const fg = f.find((x) => x.herkunft === "fahrer_fehlt");
    expect(fg.objekt_ref).toMatch(/^fg-[0-9a-f]{16}$/);
    expect(fg.frist).toBe("2026-12-16");
    expect(f.find((x) => x.herkunft === "unterkunft_weg").objekt_ref).toBe("auf-7");
    expect(f.find((x) => x.herkunft === "lv_knapp").objekt_ref).toBe("p-1:los-2");
    expect(f.find((x) => x.herkunft === "verantwortlich_fehlt")).toMatchObject({ objekt_ref: "disposition", titel: "Funktion ungedeckt: Disposition — Vertretung oder Übergabe klären", frist: "2026-12-16", inhaber: ["teamleiter", "chefin"] });
    const alles = JSON.stringify(f);
    expect(alles).not.toMatch(/anna|bernd|Anna|Text mit/);
    for (const k of Object.values(KONTEN)) expect(alles).not.toContain(k.sub);
    await ticken(plus(15));
    expect((await fakten()).length).toBe(4);   // pas de doublon
  });
  it("la source ne le dit plus → fermé ; elle le redit → rouvert ; un fait d'une autre origine n'est jamais fermé ici", async () => {
    await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel) values ('ereignis:lv_knapp:lv_position:p-9:los-9', 'ereignis', 'lv_knapp', 'lv_knapp', 'lv_position', 'p-9:los-9', 'Fremd')");
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id like 'fahrt-fahrer-fehlt:%' or quelle_id like 'lv-verbrauch:%'");
    await glocke("ma", "unterkunft_zugewiesen", "uk-belegt:anna-a:auf-7", "Aufenthalt zugewiesen", 5);   // réécrite
    await q("update public.tagesbericht_funktionen set archiviert_am = now() where id = 'disposition'");
    expect((await ticken(plus(30))).geschlossen).toBe(4);
    const f = await fakten();
    expect(f.filter((x) => x.daten && x.daten.l2).every((x) => x.offen === false)).toBe(true);
    expect(f.find((x) => x.objekt_ref === "p-9:los-9").offen).toBe(true);
    await glocke("projektmanager", "lv_verbrauch", "lv-verbrauch:p-1:los-2:pm", "LV knapp", 1);
    await ticken(plus(45));
    expect((await fakten()).find((x) => x.objekt_ref === "p-1:los-2").offen).toBe(true);
  });
});

describe("④ inverse", () => {
  it("refuse (55000) tant qu'un fait « funktion » existe ; rien n'est changé", async () => {
    let code = null;
    await W.exec("begin");
    try { await W.exec(INV); } catch (e) { code = e.code; }
    await W.exec("rollback");
    expect(code).toBe("55000");
    expect((await q("select count(*)::int n from pg_proc where proname like 'v2_befund_l2_%'"))[0].n).toBe(2);
  });
  it("sans fait « funktion » : fonctions retirées, contrainte d'avant (material oui, funktion non), faits gardés ; rejouable", async () => {
    await W.exec("begin");
    try {
      await q("update public.zwilling_fakten set objekt_art = null where objekt_art = 'funktion'");   // dans la transaction annulée
      const vorher = (await q("select count(*)::int n from public.zwilling_fakten"))[0].n;
      await W.exec(INV);
      expect((await q("select count(*)::int n from pg_proc where proname like 'v2_befund_l2_%'"))[0].n).toBe(0);
      const def = (await q("select pg_get_constraintdef(oid) d from pg_constraint where conname = 'zwilling_fakten_objekt_art_check'"))[0].d;
      expect(def).toContain("'material'");
      expect(def).not.toContain("'funktion'");
      expect((await q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
      await W.exec(MIG);
      expect((await q("select count(*)::int n from pg_proc where proname like 'v2_befund_l2_%'"))[0].n).toBe(2);
    } finally { await W.exec("rollback"); }
  });
});
