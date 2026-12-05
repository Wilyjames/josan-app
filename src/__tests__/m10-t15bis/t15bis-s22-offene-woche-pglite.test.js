// ============================================================
//  M10 · LOT T15-bis — S22 : la semaine OUVERTE au navigateur n'est PAS la semaine du jour (décision M10 105, M40 D19).
//  Le serveur lit la semaine ISO du jour de Berlin (tagesbericht_heute, décision 105 : confirmé). Le navigateur juge la
//  semaine qu'il a ouverte. Ce banc écrit l'écart, il ne le masque pas : semaine ouverte = semaine du jour → égalité ;
//  semaine ouverte = la précédente ou la suivante → le serveur rend toujours la semaine du jour, et pas celle de l'écran.
//  PGlite, toutes les migrations. DONNÉES INVENTÉES (sids « s1-t15c-* », Kästen « Baustelle n »). Aucun nom, aucune paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { unpackWeek, problemSchichten } from "../../lib/woche.js";

const SCHLUESSEL = "netz:signale_server_plan_1204";
const J = (x) => JSON.stringify(x);
const tag = (status, sid) => ["07:00-16:00", "Kunde A", "A-1", "", "", "", status, "", "", "", "", "", "", sid];
const leer = () => ["", "", "", "", "", "", "", "", "", "", "", "", ""];
const kasten = (n, d) => ({ a: `Teststraße ${n}`, rn: "", t: Array(7).fill(`Baustelle ${n}`), d, p: [], m: [] });
const WOCHEN = {
  "2026-11-23": { tag: "23.11-29.11.26", sids: ["s1-t15c-vor-a", "s1-t15c-vor-b"] },
  "2026-11-30": { tag: "30.11-06.12.26", sids: ["s1-t15c-heute-a"] },
  "2026-12-07": { tag: "07.12-13.12.26", sids: ["s1-t15c-nach-a", "s1-t15c-nach-b", "s1-t15c-nach-c"] },
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const lesen = async (t) => als(db, "chefin", async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r.woche);
// le navigateur : la semaine OUVERTE → unpackWeek → problemSchichten → les sids
const browser = (woche) => { const w = unpackWeek(woche); return problemSchichten(w).map((b) => w.blocks[b.block].days[b.tag].sid).sort(); };

beforeAll(async () => {
  db = await basisAufbauen();
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  for (const [m, w] of Object.entries(WOCHEN)) {
    const blocks = w.sids.map((sid, i) => kasten(i + 1, Array.from({ length: 7 }, (_, d) => (d === i ? tag("Problem", sid) : leer()))));
    const r = await als(db, "chefin", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r",
      [w.tag, J({ tag: w.tag, monday: new Date(`${m}T00:00:00`).toISOString(), blocks })]))[0].r);
    expect(r && r.ok !== false, `${w.tag} ${J(r)}`).toBe(true);
  }
  await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
  await q("select set_config('tb.heute', '2026-12-04', false)");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("T15-bis S22 · semaine ouverte ≠ semaine du jour (décision M10 105)", () => {
  it("semaine ouverte = semaine du jour : les faits du serveur = les Schichten « Problem » du navigateur", async () => {
    const ist = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === "plan:schicht_problem").map((x) => x.objekt).sort();
    expect(ist).toEqual(browser(await lesen(WOCHEN["2026-11-30"].tag)));
    expect(ist).toEqual(["s1-t15c-heute-a"]);
  });
  it("ÉCART ÉCRIT : semaine ouverte = la précédente ou la suivante → le serveur rend la semaine du jour, jamais celle de l'écran", async () => {
    const ist = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === "plan:schicht_problem").map((x) => x.objekt).sort();
    for (const m of ["2026-11-23", "2026-12-07"]) {
      const offen = browser(await lesen(WOCHEN[m].tag));
      expect(offen, m).toEqual([...WOCHEN[m].sids].sort());
      expect(ist, m).not.toEqual(offen);                                 // l'écran et le serveur disent deux choses
      expect(ist.filter((s) => offen.includes(s)), m).toEqual([]);       // aucune Schicht de la semaine ouverte au serveur
      expect(ist, m).toEqual(browser(await lesen(WOCHEN["2026-11-30"].tag)));   // le serveur suit le jour, pas l'écran
    }
  });
  it("le jour change de semaine (lundi 07.12) : le serveur passe à la nouvelle semaine du jour", async () => {
    await q("select set_config('tb.heute', '2026-12-07', false)");
    try {
      const ist = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === "plan:schicht_problem").map((x) => x.objekt).sort();
      expect(ist).toEqual(browser(await lesen(WOCHEN["2026-12-07"].tag)));
    } finally { await q("select set_config('tb.heute', '2026-12-04', false)"); }
  });
});
