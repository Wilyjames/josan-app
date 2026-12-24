// ============================================================
//  HOTFIX 29.11.2026 · « un Mitarbeiter ne voit pas ses Schichten » — LE CHEMIN DE LECTURE MA DE plan:week:<tag>.
//  Monde de la matrice RLS (droits de PRODUCTION), toutes les migrations, read_from comme en prod pour ce chemin
//  (ma:schichten_nur_versendet = an). DONNÉES INVENTÉES.
//   ① semaine ENTIÈREMENT PASSÉE, jamais envoyée (forme de la KW45) : ses cases restent visibles (variante b) ;
//      une semaine où il n'a AUCUNE case reste sans case pour lui (rien à montrer, rien d'inventé) ;
//   ② semaine à venir JAMAIS envoyée : blocs vides — le correctif ne montre aucune Schicht non envoyée ;
//   ③ LACUNE FERMÉE (rouge avant 20261129901800) : semaine à venir ENVOYÉE sous le nom de SA case (state:wa
//      « <tag>_<nom de la case> », la case porte SA maId) alors que sa fiche porte une autre graphie (renommage
//      après l'envoi) : avant, la semaine entière était vidée ; après, elle est rendue comme envoyée ;
//   ④ la même clé d'envoi ne vaut pas pour une case qui porte la maId d'un AUTRE : toujours vide ;
//   ⑤ fonctions fermées à anon/authenticated ; rejeu sans effet.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const MIG_DATEI = path.join(process.cwd(), "supabase/migrations/20261129901800_hf_b6_woche_gesendet_per_zellname.sql");
const p2 = (n) => String(n).padStart(2, "0");
/** L'étiquette « jj.mm-jj.mm.aa » de la semaine décalée de `wochen` (0 = en cours), comme la Dispo l'écrit. */
function wochenTag(wochen) {
  const h = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const mo = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7) + 7 * wochen);
  const so = new Date(mo); so.setDate(so.getDate() + 6);
  return { tag: `${p2(mo.getDate())}.${p2(mo.getMonth() + 1)}-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`, mo };
}
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Une semaine d'un Kasten : la ligne 0 porte `zelle` (nom, maId) du lundi au mercredi. */
function woche({ tag, mo }, zelle) {
  return packWeek(unpackWeek(packWeek({ tag, monday: mo.toISOString(), blocks: [{
    addr: "Musterweg 3", rechnr: "", titles: Array(7).fill("Baustelle Nord"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s-${d}`, uhrzeit: d < 3 ? "07:00-15:00" : "", kunde: "Kunde X" })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 && zelle ? { funktion: "SAS", gemeldet: zelle.name, abgerechnet: "", auto: "", maId: zelle.maId } : leer())) }],
    mat: [],
  }] })));
}
const ZUKUNFT = wochenTag(1), VERGANGEN = wochenTag(-3);
const ALT = { name: "Testkraft Ein", maId: "tk-1" };   // la graphie de la case au moment de l'envoi (fiche renommée depuis)
let db;
const setze = (key, value) => db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]);
/** Ce que la session du Mitarbeiter (KONTEN.ma) lit de plan:week:<tag> — la porte du client (app_state_eigen_lesen). */
async function sicht(w) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await db.query("select public.app_state_eigen_lesen($1) r", ["plan:week:" + w.tag])).rows[0].r;
    return r && r.value != null ? JSON.parse(r.value) : null;
  } finally { await db.exec("rollback"); }
}
/** Les cases de la ligne 0 qui portent `maId` dans la valeur projetée. */
const meine = (p, maId) => (p && p.blocks || []).flatMap((b) => ((b.p || [])[0] || []).filter((c) => Array.isArray(c) && c[4] === maId)).length;
const istLeer = (p) => !!p && p.blocks.every((b) => b.a === "" && Array.isArray(b.d) && b.d.length === 0);

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:schichten_nur_versendet":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await setze("app:stammdaten", { mitarbeiter: [{ id: "tk-1", name: "Testkraft Eins" }, { id: "tk-2", name: "Testkraft Zwei" }] });
  await setze("state:wa", {});
  await db.query("update public.profiles set mitarbeiter_id = 'tk-1', name = 'Testkraft Eins' where id = $1", [KONTEN.ma.sub]);   // la session de la matrice, sous les libellés de ce banc
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("HF 29.11 · lecture MA de plan:week — toutes ses Schichten envoyées ou passées, aucune autre", () => {
  it("① semaine passée jamais envoyée : ses 3 cases visibles ; semaine sans case à lui : aucune", async () => {
    await setze("plan:week:" + VERGANGEN.tag, woche(VERGANGEN, { name: "Testkraft Eins", maId: "tk-1" }));
    expect(meine(await sicht(VERGANGEN), "tk-1")).toBe(3);
    await setze("plan:week:" + VERGANGEN.tag, woche(VERGANGEN, { name: "Testkraft Zwei", maId: "tk-2" }));
    const p = await sicht(VERGANGEN);
    expect(meine(p, "tk-1")).toBe(0);
    expect(meine(p, "tk-2")).toBe(0);   // la case d'un collègue d'un Kasten où elle n'est pas : jamais rendue
  });
  it("② semaine à venir jamais envoyée : vide (aucune Schicht non envoyée n'apparaît)", async () => {
    await setze("plan:week:" + ZUKUNFT.tag, woche(ZUKUNFT, ALT));
    await setze("state:wa", {});
    expect(istLeer(await sicht(ZUKUNFT))).toBe(true);
  });
  it("③ envoyée sous le nom de SA case (sa maId), fiche renommée depuis : rendue comme envoyée", async () => {
    await setze("plan:week:" + ZUKUNFT.tag, woche(ZUKUNFT, ALT));
    await setze("state:wa", { [`${ZUKUNFT.tag}_testkraft ein`]: "2026-11-28T18:00:00.000Z" });
    const p = await sicht(ZUKUNFT);
    expect(istLeer(p)).toBe(false);
    expect(meine(p, "tk-1")).toBe(3);
  });
  it("④ la même clé d'envoi ne vaut pas pour une case qui porte la maId d'un autre", async () => {
    await setze("plan:week:" + ZUKUNFT.tag, woche(ZUKUNFT, { name: "Testkraft Ein", maId: "tk-2" }));
    await setze("state:wa", { [`${ZUKUNFT.tag}_testkraft ein`]: "2026-11-28T18:00:00.000Z" });
    expect(istLeer(await sicht(ZUKUNFT))).toBe(true);
    await setze("state:wa", {});
  });
  it("⑤ fonctions fermées à anon/authenticated ; rejeu sans effet", async () => {
    const x = (await db.query(`select bool_or(has_function_privilege(r, f, 'EXECUTE')) e from unnest(array['anon','authenticated']) r,
      unnest(array['public.app_state_b6_woche_sichtbar(text,text)','public.app_state_ma_projektion(text,text,jsonb)']) f`)).rows[0].e;
    expect(x).toBe(false);
    const vor = (await db.query("select pg_get_functiondef('public.app_state_b6_woche_sichtbar(text,text)'::regprocedure) d")).rows[0].d;
    await db.exec(__anwenden(() => fs.readFileSync(MIG_DATEI, "utf8"))); await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261129960000_hf_b6bis_woche_gesendet_per_maid.sql"), "utf8")));   // M9 B6bis (29.11) : le rejeu suit la chaîne de la fonction, 901800 puis 960000 (sa dernière définition) (hier : 901800 seul, alors la dernière)
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261223671000_ma_woche_nur_eine_sicht_1224.sql"), "utf8")));   // SRV2 (24.12) : la dernière de la chaîne, une semaine passée est jugée d'abord
    const nach = (await db.query("select pg_get_functiondef('public.app_state_b6_woche_sichtbar(text,text)'::regprocedure) d")).rows[0].d;
    expect(nach).toBe(vor);
    expect(nach.split("901800 HF").length - 1).toBeGreaterThan(0);
  });
});
