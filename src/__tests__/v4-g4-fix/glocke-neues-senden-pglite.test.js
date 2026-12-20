// ============================================================
//  M3 vague 4 · G4-fix, réserve 1 (30.11.2026) — glocke:meneurs_keine_auferstehung_1130 : UN RENVOI EST UN NOUVEL
//  ÉPISODE (20261130198600, option (b) de la fiche : « gesendet » porté dans daten).
//  Les VRAIS meneurs bestaetigung_erinnern et bestaetigung_einsatzplanung_erinnern, sur e6_glocke_setzen ; seule leur
//  source (bestaetigung_offen_anwesend : qui n'a pas confirmé, depuis quel envoi) est remplacée par une ligne fixe —
//  la règle de la cloche est jugée ici, pas celle des absences.
//  Deux mondes : SANS 198600 (le corps de 198000 : sous AN, l'étage 1 d'une semaine renvoyée se tait — le rouge),
//  puis AVEC. Sous AUS, les deux mondes écrivent les mêmes lignes et rendent les mêmes comptes.
//  G4FIX_OHNE=1 : la migration n'est pas posée (le banc doit être rouge). Comptes, textes INVENTÉS.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FIX = "20261130198600_g4fix_glocke_neues_senden.sql";
const INVERSE = "20261130198600_g4fix_glocke_neues_senden_inverse.sql";
const K1064 = "glocke:keine_auferstehung_1064", KNEU = "glocke:meneurs_keine_auferstehung_1130";
const MA_KONTO = "00000000-0000-4000-8000-0000001986a1", EL_KONTO = "00000000-0000-4000-8000-0000001986a2";
const MA = "g4fix-ma-1", TAG = "2026-W49";
const NAMEN = ["e6_glocke_setzen", "bestaetigung_erinnern", "bestaetigung_einsatzplanung_erinnern"];
const VORHER = { bestaetigung_einsatzplanung_erinnern: "c0358aca02374b203f663d29cad0562c",
  bestaetigung_erinnern: "a527b17598ce4dd346d725804e19e145", e6_glocke_setzen: "d5ca3aa055e8360f4b952b9f837130f0" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (k, an) => q(`update public.app_config set value = ${an ? "value || jsonb_build_object($1::text, 'an')" : "value - $1::text"} where key = 'read_from'`, [k]);

// les deux meneurs : leur fonction, leur cloche d'étage 1, le compte qui la reçoit
const LAEUFER = {
  be: { fn: "bestaetigung_erinnern", quelle: `bestaetigung-erinnerung:${TAG}:${MA}:1`, konto: MA_KONTO },
  ep: { fn: "bestaetigung_einsatzplanung_erinnern", quelle: `bestaetigung-ep:${TAG}:${MA}:1`, konto: EL_KONTO },
};
// la source remplacée : la personne MA n'a pas confirmé la semaine TAG, envoyée à g4f.gesendet (vide : tout confirmé)
const offenStub = () => db.exec(`create or replace function public.bestaetigung_offen_anwesend(p_jetzt timestamptz, p_wa jsonb,
  p_conf2 jsonb, p_conf jsonb, p_antraege jsonb, p_freigaben jsonb)
  returns table (tag text, wk text, name text, ma_id text, beginn timestamp, gesendet timestamptz)
  language sql stable as $$ select '${TAG}'::text, 'b0'::text, 'Ge Vier'::text, '${MA}'::text, null::timestamp,
    nullif(current_setting('g4f.gesendet', true), '')::timestamptz where nullif(current_setting('g4f.gesendet', true), '') is not null $$;`);
const offen = (gesendet) => q("select set_config('g4f.gesendet', $1, false)", [gesendet || ""]);
// midi à Berlin, n jours après le jour (Berlin) de t : l'heure du cron (7–21 h)
const mittag = async (t, n) => (await eins(`select ((((($1::timestamptz) at time zone 'Europe/Berlin')::date + $2::int) + time '12:00') at time zone 'Europe/Berlin')::text t`, [t, n])).t;
const lauf = async (l, jetzt) => (await eins(`select public.${l.fn}($1::timestamptz) r`, [jetzt])).r;
const stand = async (l) => eins(`select zurueckgezogen_am is not null zurueck, gelesen_am is not null gelesen, typ, titel, text, ziel, daten
  from public.notifications where quelle_id = $1 and empfaenger_id = $2`, [l.quelle, l.konto]);
const iso = (ms) => new Date(Date.now() + ms).toISOString();
const ohneZeit = (r) => r && Object.fromEntries(Object.entries(r).filter(([k]) => k !== "unlesbar_7_tage"));

/** Une semaine envoyée (G1), rappelée à J+1 (lue), RENVOYÉE (G2), puis : ① le lendemain du renvoi ; ② tout confirmé
 *  (retrait sans renvoi) ; ③ de nouveau ouverte, MÊME envoi G2. */
async function szenario(l, mitNeu) {
  await q("delete from public.notifications where quelle_id like 'bestaetigung-%'");   // banc : chaque scénario part à vide
  await schalter(K1064, true); await schalter(KNEU, mitNeu);
  const G1 = iso(-3 * 86400e3), G2 = iso(-3600e3);
  const o = { r: [] };
  await offen(G1);
  const a = await mittag(G1, 1);
  o.r.push(ohneZeit(await lauf(l, a)));
  await q("update public.notifications set created_at = $2::timestamptz, gelesen_am = $2::timestamptz where quelle_id = $1", [l.quelle, a]);
  o.erst = await stand(l);
  await offen(G2);                                                         // la semaine est RENVOYÉE
  o.r.push(ohneZeit(await lauf(l, await mittag(G2, 0))));
  o.renvoi = await stand(l);
  o.r.push(ohneZeit(await lauf(l, await mittag(G2, 1))));
  o.lendemain = await stand(l);                                            // ① l'étage 1 doit sonner de nouveau
  await q("update public.notifications set gelesen_am = now() where quelle_id = $1", [l.quelle]);
  await offen(null);                                                       // tout confirmé : la cloche est retirée
  o.r.push(ohneZeit(await lauf(l, await mittag(G2, 1))));
  o.confirme = await stand(l);
  await offen(G2);                                                         // de nouveau ouverte, même envoi
  o.r.push(ohneZeit(await lauf(l, await mittag(G2, 2))));
  o.sansRenvoi = await stand(l);                                           // ② pas de résurrection
  o.G2 = G2;
  return o;
}
/** Cloche posée sous AUS (daten sans « gesendet »), lue ; la clé s'allume ; même envoi : rien n'est réécrit. */
async function allumage(l) {
  await q("delete from public.notifications where quelle_id like 'bestaetigung-%'");
  await schalter(K1064, true); await schalter(KNEU, false);
  const G1 = iso(-3 * 86400e3);
  await offen(G1);
  await lauf(l, await mittag(G1, 1));
  await q("update public.notifications set gelesen_am = now() where quelle_id = $1", [l.quelle]);
  await schalter(KNEU, true);
  const r = await lauf(l, await mittag(G1, 2));
  const s = await stand(l);
  await schalter(KNEU, false);
  const r2 = await lauf(l, await mittag(G1, 2));                           // et s'éteint : rien non plus
  return { r, s, r2, s2: await stand(l) };
}
const attribute = () => q(`select p.proname, p.prosecdef, p.proconfig::text cfg, p.proacl::text acl, p.provolatile,
  obj_description(p.oid, 'pg_proc') kommentar from pg_proc p where p.proname = any($1) order by 1`, [NAMEN]);
const md5 = async () => Object.fromEntries((await q("select proname, md5(prosrc) m from pg_proc where proname = any($1)", [NAMEN])).map((x) => [x.proname, x.m]));

const rot = {}, gruen = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const f of alle) if (f !== FIX) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'g4f-ma@g4f.test'), ($2, 'g4f-el@g4f.test')", [MA_KONTO, EL_KONTO]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv, mitarbeiter_id) values ($1, 'g4f-ma@g4f.test', 'mitarbeiter', 'mitarbeiter', 'Ge Vier', true, $2)", [MA_KONTO, MA]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'g4f-el@g4f.test', 'disposition', 'einsatzleiter', 'El Vier', true)", [EL_KONTO]);
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  for (const k of ["state:wa", "state:conf2"]) await q("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do update set value = '{}'", [k]);
  await offenStub();
  rot.attr = await attribute(); rot.md5 = await md5();
  for (const [k, l] of Object.entries(LAEUFER)) { rot[k] = { an: await szenario(l, true), aus: await szenario(l, false) }; }
  rot.mitFix = alle.includes(FIX) && process.env.G4FIX_OHNE !== "1";
  if (rot.mitFix) { await spielen(db, FIX); await spielen(db, FIX); }       // rejouable
  gruen.attr = await attribute(); gruen.md5 = await md5();
  for (const [k, l] of Object.entries(LAEUFER)) {
    gruen[k] = { an: await szenario(l, true), aus: await szenario(l, false), allumage: await allumage(l) };
  }
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("G4-fix · réserve 1 — un renvoi rend l'Erinnerung d'étage 1, un simple retrait reste respecté (198600)", () => {
  for (const k of Object.keys(LAEUFER)) {
    it(`${k} : le scénario sonne (J+1), puis le renvoi retire l'étage 1`, () => {
      for (const w of [rot[k].an, gruen[k].an]) {
        expect(w.erst).toMatchObject({ zurueck: false, gelesen: true });
        expect(w.renvoi).toMatchObject({ zurueck: true });
      }
    });
    it(`${k} ① SANS 198600, AN : le lendemain du renvoi, l'étage 1 reste muet (rouge mesuré)`, () => {
      expect(rot[k].an.lendemain).toMatchObject({ zurueck: true });
    });
    it(`${k} ① AVEC, AN : le lendemain du renvoi, l'étage 1 sonne de nouveau (« lu » effacé, l'envoi en daten)`, () => {
      expect(rot.mitFix).toBe(true);
      expect(gruen[k].an.lendemain).toMatchObject({ zurueck: false, gelesen: false, text: rot[k].an.erst.text });
      expect(gruen[k].an.lendemain.daten.gesendet).toBe(gruen[k].an.G2.replace(/Z$/, "000Z"));
    });
    it(`${k} ② AVEC, AN : retrait sans renvoi (tout confirmé, puis de nouveau ouverte, même envoi) — pas de résurrection`, () => {
      expect(gruen[k].an.confirme).toMatchObject({ zurueck: true });
      expect(gruen[k].an.sansRenvoi).toMatchObject({ zurueck: true, gelesen: true });
    });
    it(`${k} ③ AUS : les deux mondes écrivent les mêmes lignes et rendent les mêmes comptes (aucun « gesendet » en table)`, () => {
      const sans = ({ G2, ...x }) => x;   // eslint-disable-line no-unused-vars
      expect(sans(gruen[k].aus)).toEqual(sans(rot[k].aus));
      expect(JSON.stringify(gruen[k].aus)).not.toContain('"gesendet"');
      expect(gruen[k].aus.lendemain).toMatchObject({ zurueck: false, gelesen: false });   // AUS : comme avant, elle revient
    });
    it(`${k} ④ AVEC : une cloche ouverte posée sous AUS n'est réécrite ni à l'allumage ni à l'extinction (même envoi)`, () => {
      const a = gruen[k].allumage;
      expect(a.r).toMatchObject({ erinnert: 0, unveraendert: 1 });
      expect(a.s).toMatchObject({ zurueck: false, gelesen: true });
      expect(a.s.daten.gesendet).toBeUndefined();
      expect(a.r2).toMatchObject({ erinnert: 0, unveraendert: 1 });
      expect(a.s2).toMatchObject({ zurueck: false, gelesen: true });
    });
  }
  it("⑤ les huit autres appelants d'e6 : un daten sans « gesendet » se juge comme sous 198000 (AN : retiré à l'identique reste retiré)", async () => {
    await schalter(K1064, true); await schalter(KNEU, true);
    const setzen = (d) => eins("select public.e6_glocke_setzen($1, 'g4fix-e6:1', 'g4_test', 'wichtig', 'G4 Test', 'Text', '{\"view\":\"x\"}'::jsonb, $2::jsonb) r", ["konto:" + MA_KONTO, d]);
    expect((await setzen('{"a":1}')).r).toMatchObject({ geschrieben: 1 });
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'g4fix-e6:1'");
    expect((await setzen('{"a":1}')).r).toMatchObject({ geschrieben: 0, unveraendert: 1 });
    expect((await setzen('{"a":2}')).r).toMatchObject({ geschrieben: 1 });
  });
  it("⑥ droits, attributs, commentaires identiques ; md5 d'avant = prod, md5 d'après dans l'en-tête", () => {
    expect(gruen.attr).toEqual(rot.attr);
    expect(rot.md5).toEqual(VORHER);
    const kopf = fs.readFileSync(new URL("../../../supabase/migrations/" + FIX, import.meta.url), "utf8");
    for (const n of NAMEN) { expect(gruen.md5[n]).not.toBe(VORHER[n]); expect(kopf).toContain(gruen.md5[n]); }
  });
  it("⑦ l'inverse rend l'état de 198000 (les trois corps de production)", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(new URL("../../../supabase/rollback/" + INVERSE, import.meta.url), "utf8")));
    expect(await md5()).toEqual(VORHER);
    expect(await attribute()).toEqual(rot.attr);
  });
});
