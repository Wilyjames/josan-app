// C2-VITESSE-SERVEUR (23.12.2026) — 20261223646000 : seules les fiches changées refont leur en-tête. LES LIGNES, LE STAND ET LA TRACE DES RETRAITS SONT LES MÊMES.
//  La même suite d’écritures est jouée deux fois depuis la même base,
//  avec la fonction d'hier puis avec celle du jour, et tout est comparé après CHAQUE écriture. Fiches ajoutées, retirées, changées, mélangées ;
//  id absent, nombre, en double ; liste vide, pas une liste, illisible, nulle ; version sans changement de texte. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261223646000_dokumente_koepfe_nur_geaenderte_1223", F = "public.dokumente_kopf_stand_nachfuehren_1223(text,text,text,bigint,timestamptz)";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
let db, graine = 5;
const rnd = (n) => { graine = (graine * 1103515245 + 12345) % 2147483648; return Math.floor((graine / 2147483648) * n); };
const eins = (a) => a[rnd(a.length)];
const q = async (s, p) => (await db.query(s, p)).rows;
const defs = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' order by 1"));
let nr = 0;
const fiche = (id = `d${nr++}`) => ({ id, wurzel: eins([undefined, "", `w${rnd(9)}`]), version: rnd(4), zustand: eins(["entwurf", "fertig", "ersetzt"]), felder: { anr: `A${rnd(5)}`, frei: "ä€" + rnd(99) }, tabellen: { t: rnd(50) }, unterschriften: rnd(3) ? undefined : [{ name: "Probe Person", maId: `p-${rnd(5)}`, bild: "data:image/png;base64,AAAA" }], umlauf: rnd(3) ? undefined : [{ von: "Probe Eins", maId: `p-${rnd(5)}`, an: ["x", 3] }], zuErgaenzen: eins([undefined, [{ feld: "a", pflicht: true }], [{ feld: "a", pflicht: "ja", quittung: { motiv: "ok" } }]]) });
const folge = () => {
  const s = []; let l = Array.from({ length: 12 }, () => fiche()); s.push(JSON.stringify(l));
  for (let k = 0; k < 160; k += 1) {
    const w = rnd(14); l = JSON.parse(JSON.stringify(l));
    if (w < 3) l.splice(rnd(l.length + 1), 0, fiche()); else if (w < 5) l.splice(rnd(l.length + 1), 1 + rnd(2)); else if (w < 8 && l.length) { const i = rnd(l.length); l[i] = { ...fiche(l[i].id) }; } else if (w === 8 && l.length) l[rnd(l.length)].tabellen = { t: `nur Tabelle ${k}` };
    else if (w === 9) l.reverse(); else if (w === 10) l = [];
    else if (w === 11) { s.push(eins(["{kaputt", JSON.stringify({ a: 1 }), null, "[]", JSON.stringify([...l, null]), JSON.stringify([...l, { id: 7 }]), JSON.stringify([...l, { zustand: "ohne id" }]), JSON.stringify([fiche("doppelt"), ...l, fiche("doppelt")])])); s.push(JSON.stringify(l)); }
    else if (w === 12) { s.push({ nurVersion: true }); continue; }
    s.push(w === 13 ? JSON.stringify(l, null, 1) : JSON.stringify(l));
  }
  return s;
};
const spielen = async (s) => {
  const bilder = [];
  await db.exec("begin"); await q("select set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true)");
  try {
    await q("update public.app_state set value = '[]', version = version + 1, updated_at = now() where key = 'state:dokumente'");
    let marke = 0;
    for (const x of s) {
      if (x && x.nurVersion) await q("update public.app_state set version = version + 1, updated_at = now() + version * interval '1 second' where key = 'state:dokumente'");
      else await q("update public.app_state set value = $1, version = version + 1, updated_at = now() + version * interval '1 second' where key = 'state:dokumente'", [x]);
      // « seit » : un numéro neuf ou non (le numéro lui-même compte aussi les essais)
      bilder.push(JSON.stringify([await q("select id, pos, wurzel, kopf, pflicht, wahl, kopf_t, beteiligt, seit > $1 neu, ord_seit > $1 ord_neu from public.dokumente_kopf_zeile where key = 'state:dokumente' order by id collate \"C\"", [marke]),
        await q("select version, laenge, gueltig, liste, n, pflicht, ids, eindeutig, je_fiche, am = (select updated_at from public.app_state where key = 'state:dokumente') am from public.dokumente_kopf_stand where key = 'state:dokumente'"), await q("select id, seit > $1 neu from public.dokumente_kopf_weg where key = 'state:dokumente' order by id collate \"C\"", [marke])]));
      marke = Number((await q("select nextval('public.dokumente_kopf_zug') n"))[0].n);
    }
  } finally { await db.exec("rollback"); }
  return bilder;
};
beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; await db.exec("set session_replication_role = origin"); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); }, 600000);
afterAll(async () => { await db?.close(); });

describe("646000 : les en-têtes des seules fiches changées", () => {
  it("trois suites de plus de 160 écritures : même état après chacune ; la voie courte sert vraiment ; retour exact", async () => {
    const d0 = await defs(); const S = [folge(), folge(), folge()]; const alt = []; for (const s of S) alt.push(await spielen(s));
    await db.exec(lies(`supabase/migrations/${N}.sql`)); const d1 = await defs(); expect(d1).not.toBe(d0);
    expect((await q(`select has_function_privilege('authenticated', '${F}', 'execute') a, has_function_privilege('anon', '${F}', 'execute') b`))[0]).toEqual({ a: false, b: false });
    for (const [i, s] of S.entries()) { const neu = await spielen(s); for (let k = 0; k < s.length; k += 1) expect(neu[k], `Folge ${i}, Schreiben ${k} : ${JSON.stringify(s[k]).slice(0, 200)}`).toBe(alt[i][k]); }
    // une fiche changée parmi 200 : un seul en-tête recalculé (hier : 200)
    const l = Array.from({ length: 200 }, () => fiche()); await db.exec("begin; set local track_functions = 'all'"); await q("select set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true)"); await q("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = 'state:dokumente'", [JSON.stringify(l)]);
    const n = async () => (await q("select coalesce(sum(calls), 0)::int c from pg_stat_xact_user_functions where funcname = 'dokument_kopf_aus'"))[0].c; const vor = await n(); l[50] = { ...l[50], zustand: "anders" };
    await q("update public.app_state set value = $1, version = version + 1, updated_at = now() + interval '1 second' where key = 'state:dokumente'", [JSON.stringify(l)]); expect((await n()) - vor).toBe(1); await db.exec("rollback");
    await db.exec(lies(`supabase/migrations/${N}.sql`)); expect(await defs()).toBe(d1); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); expect(await defs()).toBe(d0);
  }, 900000);
});
