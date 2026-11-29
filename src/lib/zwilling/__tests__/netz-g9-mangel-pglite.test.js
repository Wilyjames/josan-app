// ============================================================
//  NETZ G9 (M3 t30p) — 20261129901300 : Rückgabe mit Mangel SANS faux positifs, sur le corps actuel.
//  Monde de la matrice RLS (toutes les migrations). Jour de Berlin fixé au 01.12.2026. Un véhicule par cas, sauf ③.
//   ① texte libre : toutes les formules « rien » de M3 (et leurs variantes : majuscules accentuées, tirets, points) → aucun fait ;
//      un vrai défaut (« kein Reserverad », « keine Kratzer, aber Delle », « ÖLVERLUST ») → un fait ;
//   ② formulaire Josan : les cases seules — une Bemerkung sans case cochée ne fait rien ; une case « mangel » ou
//      « schaedenDokumentiert » fait un fait ;
//   ③ un défaut recopié du protocole précédent du même véhicule ne fait rien ; un défaut de plus, si ; un protocole révoqué
//      ne compte pas comme « précédent » ;
//   ④ rien du protocole ne sort (ni texte, ni md5 de signature) ;
//   ⑤ les autres cas inchangés ; droits ; rejouable ; l'inverse rend 901200 à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const RACINE = process.cwd();
const MIG = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901300_netz_g9_mangel.sql"), "utf8");
const INV = fs.readFileSync(path.join(RACINE, "supabase/rollback/20261129901300_netz_g9_mangel_inverse.sql"), "utf8");
const ALT = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901200_netz_d2_rueckgabe_mangel.sql"), "utf8");
const TYP = "fuhrpark:rueckgabe_mangel";

// ① les formules de M3 (t30p) et leurs variantes : AUCUN fait
const NICHTS = ["keine Schäden", "keine neuen Mängel", "alles ok", "i.O.", "o.k.", "in Ordnung", "nichts", "wie übernommen", "—",
  "KEINE MÄNGEL", "Keine Auffälligkeiten.", "OK", "– keine –", "ohne Befund", "keine", "", null, "Keine sichtbaren Schäden",
  "Alles in Ordnung!", "wie bei Übernahme", "unverändert", "-", "n/a", "keine Beanstandungen", "o. B.", "Keine weiteren Mängel"];
// ① de vrais défauts : UN fait chacun
const MANGEL = ["Kratzer Stoßstange", "kein Reserverad", "keine Kratzer, aber Delle vorne", "ÖLVERLUST", "Delle", "Warnweste fehlt",
  "keine Schäden außer Steinschlag"];

let n = 0;
const fahrzeuge = [];
const protokolle = [];
const neu = (o, fz = null) => {
  const id = `p${++n}`; const f = fz || `fz${n}`;
  if (!fz) fahrzeuge.push({ id: f, status: "verfuegbar" });
  protokolle.push({ id, fahrzeugId: f, art: "rueckgabe", ts: "2026-11-25T09:00:00.000Z", maName: "x", km: 1, ...o });
  return id;
};
const nichtsIds = NICHTS.map((m) => neu({ maengel: m }));
const mangelIds = MANGEL.map((m) => neu({ maengel: m }));
// ② Josan
const J = (zustand, extra = {}) => ({ formular: { version: 1, zustand, keineVorschaeden: false, schaedenDokumentiert: false, bemerkungen: null, ...extra } });
const jOk = neu({ maengel: "Tank halb, Fahrzeug sauber", ...J({ karosserie: "ok", reifen: "ok" }) });
const jKeine = neu({ maengel: "Bemerkung zur Übergabe", ...J({}, { keineVorschaeden: true }) });
const jMangel = neu({ maengel: "Tank halb", ...J({ karosserie: "mangel", reifen: "ok" }) });
const jDoku = neu({ maengel: null, ...J({ karosserie: "ok" }, { schaedenDokumentiert: true }) });
// ③ recopié (texte), recopié (Josan), un de plus, précédent révoqué
fahrzeuge.push({ id: "fzc", status: "verfuegbar" }, { id: "fzd", status: "verfuegbar" }, { id: "fzj", status: "verfuegbar" }, { id: "fzr", status: "verfuegbar" });
neu({ art: "uebernahme", maengel: "Kratzer hinten", ts: "2026-11-20T08:00:00.000Z" }, "fzc");
const kopie = neu({ maengel: "kratzer  HINTEN.", ts: "2026-11-25T08:00:00.000Z" }, "fzc");
neu({ art: "uebernahme", maengel: "Kratzer hinten", ts: "2026-11-20T08:00:00.000Z" }, "fzd");
const mehr = neu({ maengel: "Kratzer hinten, Delle neu", ts: "2026-11-25T08:00:00.000Z" }, "fzd");
neu({ art: "uebernahme", ts: "2026-11-20T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzj");
const jKopie = neu({ ts: "2026-11-24T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzj");
neu({ art: "uebernahme", ts: "2026-11-26T08:00:00.000Z", ...J({ karosserie: "mangel" }) }, "fzj");
const jMehr = neu({ ts: "2026-11-27T08:00:00.000Z", ...J({ karosserie: "mangel", reifen: "mangel" }) }, "fzj");
neu({ art: "uebernahme", maengel: "Kratzer", ts: "2026-11-20T08:00:00.000Z", widerrufen: true }, "fzr");
const nachWiderruf = neu({ maengel: "Kratzer", ts: "2026-11-25T08:00:00.000Z" }, "fzr");
const ERWARTET = [...mangelIds, jMangel, jDoku, mehr, jMehr, nachWiderruf].sort();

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

describe("NETZ G9 · 20261129901300 — Rückgabe mit Mangel sans faux positifs", () => {
  it("① texte libre : chaque formule « rien » ne fait aucun fait ; chaque vrai défaut en fait un", async () => {
    const m = new Set(await mangel());
    NICHTS.forEach((t, i) => expect(m.has(nichtsIds[i]), JSON.stringify(t)).toBe(false));
    MANGEL.forEach((t, i) => expect(m.has(mangelIds[i]), JSON.stringify(t)).toBe(true));
  });

  it("② Josan : les cases seules (Bemerkungen ignorées)", async () => {
    const m = new Set(await mangel());
    expect([m.has(jOk), m.has(jKeine), m.has(jMangel), m.has(jDoku)]).toEqual([false, false, true, true]);
  });

  it("③ recopié : rien ; un défaut de plus : un fait ; un précédent révoqué ne compte pas", async () => {
    const m = new Set(await mangel());
    expect([m.has(kopie), m.has(mehr), m.has(jKopie), m.has(jMehr), m.has(nachWiderruf)]).toEqual([false, true, false, true, true]);
    expect(await mangel()).toEqual(ERWARTET);
  });

  it("④ rien du protocole ne sort", async () => {
    const roh = JSON.stringify(await fakten());
    expect(roh).not.toMatch(/Kratzer|Delle|Reserverad|Warnweste|"t:|"j:|[0-9a-f]{32}|karosserie/i);
  });

  it("⑤ autres cas inchangés ; droits ; rejouable ; inverse = 901200 à l'octet", async () => {
    const corps = (s) => s.slice(s.indexOf("create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()")).trimEnd();
    expect(corps(INV)).toBe(corps(ALT));
    const ex = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') x", [r]).then((x) => x[0].x);
    expect([await ex("service_role"), await ex("authenticated"), await ex("anon")]).toEqual([true, false, false]);
    expect((await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_fuhrpark'"))[0])
      .toEqual({ d: true, c: ["search_path=\"\""] });
    // hors du cas Mangel, le corps neuf retombe exactement sur 901200
    const ohneMangel = (s) => {
      const c = corps(s).replace(/--.*$/gm, "");
      return c.slice(0, c.indexOf("), pa as (") >= 0 ? c.indexOf("), pa as (") : c.indexOf("), pk as (")).replace(/\s+/g, " ");
    };
    expect(ohneMangel(MIG)).toBe(ohneMangel(ALT));
    await db.exec(INV);
    const alt = await mangel();
    // le corps d'avant : les faux positifs de M3 (« keine Schäden », une Bemerkung Josan, un défaut recopié) — et il manquait
    //  la case « schaedenDokumentiert » sans texte
    expect([alt.includes(nichtsIds[0]), alt.includes(jOk), alt.includes(kopie), alt.includes(jDoku)]).toEqual([true, true, true, false]);
    await db.exec(MIG); await db.exec(MIG);
    expect(await mangel()).toEqual(ERWARTET);
    const code = corps(MIG).replace(/--.*$/gm, "");
    expect(code).not.toMatch(/::date|\\d|\bdelete\s+from\b|\bdrop\s+|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|kennzeichen|maName|unterschrift/i);
  });
});
