// ============================================================
//  NETZ G10 (M3 t31p) — 20261129901400 : Rückgabe mit Mangel, sur le corps actuel. Jour de Berlin fixé au 01.12.2026.
//   ① un texte non latin (cyrillique, arabe, emoji) est un Mangel — la régression de G9 est réparée ;
//   ② Josan : un dégât NEUF sur une ligne déjà cochée (autre texte) fait un fait ; recopié à l'identique, non ;
//   ③ vides en plus : « keine Mängel festgestellt », « Keine sichtbaren Vorschäden festgestellt », ue/oe/ae, « k.A. »,
//      accents NFD — et ce qui reste un défaut le reste ;
//   ④ témoin : le corps de 901300 ratait ①②③ ; ⑤ rien ne sort ; inverse = 901300 à l'octet ; droits ; rejouable.
//  Monde de la matrice RLS (toutes les migrations). Un véhicule par cas, sauf ②. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const RACINE = process.cwd();
const MIG = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901400_netz_g10_mangel.sql"), "utf8");
const INV = fs.readFileSync(path.join(RACINE, "supabase/rollback/20261129901400_netz_g10_mangel_inverse.sql"), "utf8");
const ALT = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901300_netz_g9_mangel.sql"), "utf8");
const TYP = "fuhrpark:rueckgabe_mangel";

const FREMD = ["царапина на двери", "خدش في الباب", "💥", "車のドアに傷", "Γρατζουνιά"];           // ① un Mangel chacun
const NICHTS = ["keine Mängel festgestellt", "Keine sichtbaren Vorschäden festgestellt", "wie uebernommen", "unveraendert",
  "k.A.", "K. A.", "keine Angaben", "Keine Mängel", "keine Schäden festgestellt", "keine Beschaedigungen",
  "— ok —", "alles ok", "wie bei Uebernahme"];                                                  // ③ aucun fait
const MANGEL = ["Mängel an der Tür", "kein Reserverad", "Kratzer, sonst keine Mängel festgestellt", "Spiegel fehlt"];  // ③ un fait

let n = 0;
const fahrzeuge = []; const protokolle = [];
const neu = (o, fz = null) => {
  const id = `p${++n}`; const f = fz || `fz${n}`;
  if (!fz) fahrzeuge.push({ id: f, status: "verfuegbar" });
  protokolle.push({ id, fahrzeugId: f, art: "rueckgabe", ts: "2026-11-25T09:00:00.000Z", ...o });
  return id;
};
const fremdIds = FREMD.map((m) => neu({ maengel: m }));
const nichtsIds = NICHTS.map((m) => neu({ maengel: m }));
const mangelIds = MANGEL.map((m) => neu({ maengel: m }));
const J = (zustand) => ({ formular: { version: 1, zustand, keineVorschaeden: false, schaedenDokumentiert: false } });
fahrzeuge.push({ id: "fzk", status: "verfuegbar" }, { id: "fzl", status: "verfuegbar" });
neu({ art: "uebernahme", maengel: "Kratzer Tür links", ts: "2026-11-20T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzk");
const beule = neu({ maengel: "Beule Kotflügel rechts", ts: "2026-11-25T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzk");   // ② neuf
neu({ art: "uebernahme", maengel: "Kratzer Tür links", ts: "2026-11-20T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzl");
const gleich = neu({ maengel: "kratzer tür LINKS.", ts: "2026-11-25T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzl");  // ② recopié
const ERWARTET = [...fremdIds, ...mangelIds, beule].sort();

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fakten = async () => (await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r;
const mangel = async () => (await fakten()).filter((f) => f.typ === TYP).map((f) => f.objekt).sort();

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`,
  [JSON.stringify({ "tagesbericht:netz": "an", "tagesbericht:netz_rueckgabe_mangel": "an" })]);
  await q("insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ fahrzeuge, ereignisse: [], versicherungen: [], protokolle })]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ G10 · 20261129901400 — Rückgabe mit Mangel", () => {
  it("① un texte non latin est un Mangel", async () => {
    const m = new Set(await mangel());
    FREMD.forEach((t, i) => expect(m.has(fremdIds[i]), t).toBe(true));
  });

  it("② Josan : un dégât neuf sur une ligne déjà cochée fait un fait ; recopié, non", async () => {
    const m = new Set(await mangel());
    expect([m.has(beule), m.has(gleich)]).toEqual([true, false]);
  });

  it("③ vides en plus (festgestellt, ue/oe/ae, k.A., NFD) ; les vrais défauts restent", async () => {
    const m = new Set(await mangel());
    NICHTS.forEach((t, i) => expect(m.has(nichtsIds[i]), JSON.stringify(t)).toBe(false));
    MANGEL.forEach((t, i) => expect(m.has(mangelIds[i]), JSON.stringify(t)).toBe(true));
    expect(await mangel()).toEqual(ERWARTET);
  });

  it("④ témoin : le corps de 901300 ratait le non latin, le dégât neuf Josan, et comptait les vides de ③", async () => {
    await db.exec(INV);
    const alt = new Set(await mangel());
    await db.exec(MIG);
    expect(fremdIds.some((id) => alt.has(id))).toBe(false);
    expect(alt.has(beule)).toBe(false);
    expect(nichtsIds.filter((id) => alt.has(id)).length).toBeGreaterThan(5);
  });

  it("⑤ rien ne sort ; inverse = 901300 à l'octet ; hors Mangel, 901300 à l'identique ; droits ; rejouable", async () => {
    const roh = JSON.stringify(await fakten());
    expect(roh).not.toMatch(/царапина|خدش|💥|Kratzer|Beule|Spiegel|[0-9a-f]{32}/i);
    const corps = (s) => s.slice(s.indexOf("create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()")).trimEnd();
    expect(corps(INV)).toBe(corps(ALT));
    const bis = (s) => { const c = corps(s).replace(/--.*$/gm, ""); return c.slice(0, c.indexOf("), pa as (")).replace(/\s+/g, " "); };
    const nach = (s) => { const c = corps(s).replace(/--.*$/gm, ""); return c.slice(c.indexOf("), pk as (")).replace(/\s+/g, " "); };
    expect(bis(MIG)).toBe(bis(ALT));
    expect(nach(MIG)).toBe(nach(ALT));
    const ex = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') x", [r]).then((x) => x[0].x);
    expect([await ex("service_role"), await ex("authenticated"), await ex("anon")]).toEqual([true, false, false]);
    expect((await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_fuhrpark'"))[0])
      .toEqual({ d: true, c: ["search_path=\"\""] });
    await db.exec(MIG); await db.exec(MIG);
    expect(await mangel()).toEqual(ERWARTET);
    const code = corps(MIG).replace(/--.*$/gm, "");
    expect(code).not.toMatch(/::date|\\d|\bdelete\s+from\b|\bdrop\s+|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
  });
});
