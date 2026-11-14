// ============================================================
//  A.mig · 14.11.2026 · train 42 · B6 — 20261113433655 : la projection MA de plan:week:<tag> ne rend que les
//  semaines envoyées (state:wa « <tag>_<nom> »), sous read_from["ma:schichten_nur_versendet"] = "an".
//   ① AUS : la semaine à venir jamais envoyée est rendue avec ses cases (comme aujourd'hui) ;
//   ② AN : semaine à venir non envoyée → blocs vides ; envoyée → comme avant ; marque « false » → vide ;
//      semaine entièrement passée non envoyée → visible (variante b) ; envoi à un AUTRE nom → vide ;
//   ③ rejeu : une seule greffe ; fonctions fermées ; B7 (433650) toujours en place.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433655_b6_schichten_unversendet_projektion.sql"), "utf8");
const p2 = (n) => String(n).padStart(2, "0");
/** L'étiquette « jj.mm-jj.mm.aa » de la semaine décalée de `wochen` (0 = en cours). */
function wochenTag(wochen) {
  const h = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const mo = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7) + 7 * wochen);
  const so = new Date(mo); so.setDate(so.getDate() + 6);
  return { tag: `${p2(mo.getDate())}.${p2(mo.getMonth() + 1)}-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`, mo };
}
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche({ tag, mo }) {
  return packWeek(unpackWeek(packWeek({ tag, monday: mo.toISOString(), blocks: [{
    addr: "Musterweg 3", rechnr: "", titles: Array(7).fill("Baustelle Nord"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s-${d}`, uhrzeit: d < 3 ? "07:00-15:00" : "", kunde: "Kunde X" })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 ? { funktion: "SAS", gemeldet: "Anna Arndt", abgerechnet: "", auto: "" } : leer())) }],
    mat: [],
  }] })));
}
const ZUKUNFT = wochenTag(1), VERGANGEN = wochenTag(-2);
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:schichten_nur_versendet":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'ma:schichten_nur_versendet' where key = 'read_from'");
const wa = (karte) => db.query(`insert into public.app_state (key, value, updated_at) values ('state:wa', $1, now())
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
async function sicht(w) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    const v = (await db.query("select public.app_state_ma_projektion('plan_woche', $1, $2::jsonb) p", ["plan:week:" + w.tag, JSON.stringify(woche(w))])).rows[0].p;
    return typeof v === "string" ? JSON.parse(v) : v;
  } finally { await db.exec("rollback"); }
}
const istLeer = (p) => p.blocks.every((b) => b.a === "" && Array.isArray(b.d) && b.d.length === 0);

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await wa({});
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("B6 · 433655 · Schichten nur versendet", () => {
  let heute;
  it("① AUS : la semaine à venir non envoyée garde ses cases", async () => {
    await schalter(false);
    heute = await sicht(ZUKUNFT);
    expect(istLeer(heute)).toBe(false);
    expect(heute.blocks[0].a).toBe("Musterweg 3");
  });
  it("② AN : non envoyée → vide ; envoyée → comme avant ; passée → visible ; autre nom ou false → vide", async () => {
    await schalter(true);
    await wa({});
    expect(istLeer(await sicht(ZUKUNFT))).toBe(true);
    expect(istLeer(await sicht(VERGANGEN))).toBe(false);
    await wa({ [`${ZUKUNFT.tag}_bernd baum`]: true, [`${ZUKUNFT.tag}_anna arndt`]: false });
    expect(istLeer(await sicht(ZUKUNFT))).toBe(true);
    await wa({ [`${ZUKUNFT.tag}_Anna Arndt`]: "2026-11-10T08:00:00Z" });
    expect(await sicht(ZUKUNFT)).toEqual(heute);
    await wa({});
    await schalter(false);
  });
  it("③ rejeu : une seule greffe ; fonctions fermées ; B7 en place", async () => {
    await db.exec(MIG);
    const d = (await db.query("select pg_get_functiondef('public.app_state_ma_projektion(text,text,jsonb)'::regprocedure) d")).rows[0].d;
    expect(d.split("433655 B6").length - 1).toBe(1);
    const v = (await db.query("select pg_get_functiondef('public.app_state_ma_verborgen(text)'::regprocedure) d")).rows[0].d;
    expect(v.split("433650 B7").length - 1).toBe(1);
    const x = (await db.query(`select bool_or(has_function_privilege(r, f, 'EXECUTE')) e from unnest(array['anon','authenticated']) r,
      unnest(array['public.app_state_b6_woche_sichtbar(text,text)','public.app_state_b6_woche_leer(jsonb)','public.app_state_ma_projektion(text,text,jsonb)']) f`)).rows[0].e;
    expect(x).toBe(false);
    await schalter(true);
    expect(istLeer(await sicht(ZUKUNFT))).toBe(true);
    await schalter(false);
  });
});
