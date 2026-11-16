// ============================================================
//  A.mig · 14.11.2026 · train 42 · A19 — 20261113433710 : fil archivé et message retiré, verrou au serveur,
//  sous read_from["chat:archiv_verrou"] = "an" (greffe de chat_nach_abschluss_garde, T11).
//   ① AUS : un message dans un fil passé (J+5) passe ; un message retiré se « dé-retire » (comme aujourd'hui) ;
//   ② AN : J+5 refusé (42501), J+1 écrit encore (nachtGnade), le message retiré ne change plus ;
//      quittance de lecture et Disposition non jugées ; T11 « ein » garde la main sur la date ;
//   ③ rejeu : une seule greffe ; fonctions fermées (ni anon ni authenticated).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433710_a19_chat_archiv_verrou_serveur.sql"), "utf8");
const p2 = (n) => String(n).padStart(2, "0");
function schichtKonv(tage) {
  const heute = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const j = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - tage);
  const mo = new Date(j); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
  const so = new Date(mo); so.setDate(so.getDate() + 6);
  return `s_${p2(mo.getDate())}-${p2(mo.getMonth() + 1)}-${p2(so.getDate())}-${p2(so.getMonth() + 1)}-${String(so.getFullYear()).slice(2)}_b0_t${(j.getDay() + 6) % 7}`;
}
const K5 = "chat:konv:" + schichtKonv(5), K1 = "chat:konv:" + schichtKonv(1), K0 = "chat:konv:" + schichtKonv(0);
const FREMD = { id: "m-dora", vonId: "dora-d", text: "Vorher", ts: "2026-10-01T08:00:00Z" };
const EIGEN = { id: "m-anna0", vonId: "anna-a", vonName: "Anna Arndt", text: "Bin da", ts: "2026-10-01T07:00:00Z" };
const WEG = { id: "m-anna1", vonId: "anna-a", vonName: "Anna Arndt", text: "", ts: "2026-10-01T07:05:00Z", zurueckgezogen: true, zurueckgezogenAm: "2026-10-01T07:10:00Z" };
const START = () => ({ messages: [EIGEN, WEG, FREMD] });

let db;
const schalter = (k, w) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [k])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [k, w]));
const setzen = async () => { for (const k of [K5, K1, K0]) await db.query("update public.app_state set value = $2 where key = $1", [k, JSON.stringify(START())]); };
const voll = async (k) => JSON.parse((await db.query("select value from public.app_state where key = $1", [k])).rows[0].value);
async function schreiben(wer, key, umbauen) {
  const w = await voll(key); umbauen(w);
  return code(als(db, wer, async () => {
    const r = await db.query("update public.app_state set value = $2 where key = $1 returning key", [key, JSON.stringify(w)]);
    if (!r.rows.length) throw Object.assign(new Error("keine Zeile (RLS)"), { code: "rls" });
  }));
}
const neu = (id) => (w) => { w.messages = [...w.messages, { id, vonId: "anna-a", vonName: "Anna Arndt", text: "Noch eine Frage", ts: new Date().toISOString() }]; };
const entziehen = (w) => { w.messages = w.messages.map((m) => (m.id === "m-anna1" ? { ...m, text: "Doch wieder da", zurueckgezogen: false } : m)); };
const liest = (w) => { w.messages = w.messages.map((m) => (m.id === "m-anna1" || m.id === "m-dora" ? { ...m, gelesenVon: ["anna-a"] } : m)); };

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of [K5, K1, K0]) await db.query("insert into public.app_state (key, value, updated_at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(START())]);
}, 600000);

describe("A19 · 433710 · fil archivé / message retiré", () => {
  it("① AUS : rien ne change (fil passé écrit, message retiré se corrige)", async () => {
    await schalter("chat:archiv_verrou", null); await setzen();
    expect(await schreiben("ma", K5, neu("m-aus"))).toBe("ok");
    expect(await schreiben("ma", K0, entziehen)).toBe("ok");
    expect((await voll(K0)).messages.find((m) => m.id === "m-anna1").text).toBe("Doch wieder da");
  });

  it("② AN : J+5 refusé, J+1 et J écrivent ; le message retiré ne change plus", async () => {
    await schalter("chat:archiv_verrou", "an"); await setzen();
    expect(await schreiben("ma", K5, neu("m-an5"))).toBe("42501");
    expect(await voll(K5)).toEqual(START());
    expect(await schreiben("ma", K1, neu("m-an1"))).toBe("ok");
    expect(await schreiben("ma", K0, neu("m-an0"))).toBe("ok");
    expect(await schreiben("ma", K0, entziehen)).toBe("42501");
    expect(await schreiben("ma", K0, (w) => { w.messages = w.messages.map((m) => (m.id === "m-anna1" ? { ...m, dateiId: "f-x" } : m)); })).toBe("42501");
    await schalter("chat:archiv_verrou", null);
  });

  it("② AN : quittance de lecture passe, même sur un fil passé ; la Disposition n'est pas jugée", async () => {
    await schalter("chat:archiv_verrou", "an"); await setzen();
    expect(await schreiben("ma", K5, liest)).toBe("ok");
    expect(await schreiben("einsatzleiter", K5, (w) => { w.messages.push({ id: "m-dispo", vonId: "dispo", text: "Info", ts: new Date().toISOString() }); })).not.toBe("42501");
    await schalter("chat:archiv_verrou", null);
  });

  it("② AN + T11 « ein » : la date suit T11 (J+5 écrit, N = 30) ; le retrait reste verrouillé", async () => {
    await schalter("chat:archiv_verrou", "an"); await schalter("chat:nach_abschluss", "ein"); await setzen();
    expect(await schreiben("ma", K5, neu("m-t11"))).toBe("ok");
    expect(await schreiben("ma", K5, entziehen)).toBe("42501");
    await schalter("chat:nach_abschluss", null); await schalter("chat:archiv_verrou", null);
  });

  it("③ rejeu : une seule greffe ; fonctions fermées", async () => {
    await db.exec(MIG);
    const d = (await db.query("select pg_get_functiondef('public.chat_nach_abschluss_garde()'::regprocedure) d")).rows[0].d;
    expect(d.split("433710 A19").length - 1).toBe(1);
    const x = (await db.query(`select r, f, has_function_privilege(r, f, 'EXECUTE') e
      from unnest(array['anon','authenticated']) r, unnest(array['public.chat_nach_abschluss_garde()','public.chat_archiv_verrou_pruefen(text,text,text,jsonb)']) f order by 1, 2`)).rows.map((z) => z.e);
    expect(x).toEqual([false, false, false, false]);
    await schalter("chat:archiv_verrou", "an"); await setzen();
    expect(await schreiben("ma", K5, neu("m-rejeu"))).toBe("42501");
    await schalter("chat:archiv_verrou", null);
  });
});
