// SRV2-SCHNELL (24.12.2026) — 20261224001000 : le relais des mails lit les en-têtes rangés au lieu d'ouvrir toutes les fiches.
//  MÊME RÉPONSE, MÊME ORDRE, pour 600 fiches inventées (formes propres et tordues), en-têtes à jour ou non. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224001000_ln_mail_aus_koepfen_1224";
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
const hin = () => db.exec(lies(`supabase/migrations/${N}.sql`)), her = () => db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async () => (await q("select md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.oid = 'public.ln_mail_lns(date,date)'::regprocedure"))[0];
let keim = 7; const z = (n) => { keim = (keim + 0x6d2b79f5) | 0; let t = Math.imul(keim ^ (keim >>> 15), 1 | keim); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }, aus = (l) => l[z(l.length)];
const VON = [["2026-12-01", "2026-12-31"], ["2026-12-07", "2026-12-13"], ["2026-01-01", "2027-12-31"], ["2027-06-01", "2027-06-02"], [null, null]];
const lesen = async () => { const r = []; for (const v of VON) { try { r.push((await q("select coalesce(json_agg(l), '[]')::text r from public.ln_mail_lns($1::date, $2::date) l", v))[0].r); } catch (e) { r.push(`${e.code} ${e.message}`); } } return r; };
const beide = async (wort, mind = 0) => { await her(); const alt = await lesen(); await hin(); const neu = await lesen(); expect(neu, wort).toEqual(alt); if (mind) expect(JSON.parse(alt[0]).length, wort).toBeGreaterThan(mind); return alt; };
/** Pose la liste comme un import (sans la Notbremse), puis range les en-têtes par la fonction du déclencheur, sauf koepfe = false. */
const setzen = async (l, koepfe = true) => {
  await db.exec("set session_replication_role = replica");
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [typeof l === "string" ? l : JSON.stringify(l)]);
  if (koepfe) await q("select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at) from public.app_state a where a.key = 'state:dokumente'");
  await db.exec("set session_replication_role = origin");
};
const frisch = async () => (await q("select exists (select 1 from public.app_state a join public.dokumente_kopf_stand s on s.key = a.key where a.key = 'state:dokumente' and s.gueltig and s.je_fiche and s.eindeutig is true and s.version = a.version and s.am is not distinct from a.updated_at and s.laenge = octet_length(a.value)) f"))[0].f;

const entscheid = (v) => aus([
  { art: "freigabe", am: "2026-12-08T10:00:00Z", von: "x", version: v, nachher: { dateiId: `dat-${z(99)}` } }, { art: "freigabe", am: "", von: "x", version: v, nachher: { dateiId: "dat-1" } },
  { art: "freigabe_zurueckgenommen", am: "2026-12-08T11:00:00Z", von: "x", version: v }, { art: "freigabe", am: "2026-12-08", von: "x", version: `${v}`, nachher: { dateiId: "a b" } },
  { art: "freigabe", am: "2026-12-08", von: "x", version: v, nachher: { dateiId: "mit leer" } }, "text", null, 3]);
const fiche = (i) => {
  const v = 1 + z(3), d = { id: `d${i}`, vorlage: aus(["LNW-INFRAGO", "LNW-A", "LNW-PAPIER", "RECHNUNG", "LNW-", "", null, 5]), version: aus([v, v, v, `${v}`, 1.6, null]), anr: aus(["A1", "", null]), baustelle: aus(["Ort 1", { a: 1 }]),
    zeitraum: aus([{ von: `2026-12-${String(1 + z(28)).padStart(2, "0")}` }, { von: `2026-12-${String(1 + z(28)).padStart(2, "0")}T10:00:00Z` }, { von: "morgen" }, null, "x"]), lnNummer: aus(["F-2026-0001", "", "frei", undefined]),
    felder: aus([{ lnNr: { wert: "G-2026-0099" }, anr: { wert: "A" }, stunden: { wert: "8" } }, { lnNr: "x" }, ["a"], "text", undefined, null]), tabellen: { t: [{ a: i }] }, unterschriften: aus([undefined, [{ bild: "data:image/png;base64,AAAA", name: "x" }]]),
    zustand: aus(["gesendet", "abgelehnt", "archiviert", null, "Entwurf"]), lnProjekt: aus(["p1", "", undefined]), variante: aus(["b", "", undefined]), entscheidungen: aus([undefined, "x", Array.from({ length: z(5) }, () => entscheid(v)), [{ art: "freigabe", am: "2026-12-08", von: "x", version: v, nachher: { dateiId: `dat-${i}` } }]]) };
  if (z(3)) d.wurzel = aus([`d${z(600)}`, "", `w${z(40)}`]);
  return d;
};
const LISTE = Array.from({ length: 600 }, (_, i) => fiche(i));
beforeAll(async () => { db = (await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING })).db; }, 900000);
afterAll(async () => { await db?.close(); });

it("600 fiches, en-têtes à jour : même réponse, même ordre ; rejouable, retour exact, droits inchangés", async () => {
  await her(); const d0 = await def(); await hin(); const d1 = await def(); expect(d1.d).not.toBe(d0.d); expect(d1.a).toBe(d0.a); await hin(); expect(await def()).toEqual(d1); await her(); expect(await def()).toEqual(d0);
  await setzen(LISTE); expect(await frisch()).toBe(true); const alt = await beide("à jour", 60);
  expect(alt[0]).toContain('"freigegeben":true'); expect(alt[0]).toContain('"freigegeben":false'); expect(alt[0]).toContain("G-2026-0099");
  // le chemin neuf est bien pris : un mot changé dans les seuls en-têtes se voit
  await db.exec("begin"); await db.exec("set local session_replication_role = replica"); await q("update public.dokumente_kopf_zeile set kopf = kopf || '{\"zustand\":\"nur-im-kopf\"}' where key = 'state:dokumente'"); expect((await lesen())[0]).toContain("nur-im-kopf"); await db.exec("rollback");
}, 300000);

it("en-têtes en retard, absents, fiches sans id ou en double, valeur cassée ou vide : le chemin d'hier, même réponse", async () => {
  await setzen(LISTE); await setzen(LISTE.slice(0, 300).map((d) => ({ ...d, zustand: "gesendet" })), false); expect(await frisch()).toBe(false); await beide("en retard", 20);
  await setzen(LISTE); expect(await frisch()).toBe(true); await db.exec("begin"); await q("delete from public.dokumente_kopf_stand"); await q("delete from public.dokumente_kopf_zeile"); await beide("sans en-têtes", 60); await db.exec("rollback");
  await setzen([...LISTE, LISTE[0], { vorlage: "LNW-X" }, "x", null]); expect(await frisch()).toBe(false); await beide("doubles", 60);
  await setzen([{ id: "d1", vorlage: "LNW-X", version: 1, zeitraum: { von: "2026-13-45" } }]); expect((await beide("date impossible"))[0]).toMatch(/^22/);
  for (const w of ["", "kaputt", "{}", "[]", "null"]) { await setzen(w); await beide(`« ${w} »`); }
  await db.exec("set session_replication_role = replica"); await q("delete from public.app_state where key = 'state:dokumente'"); await db.exec("set session_replication_role = origin"); await beide("rien");
}, 300000);
