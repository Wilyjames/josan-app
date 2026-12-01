// ============================================================
//  11.11.2026 · M2.s-komm · LOT 3 — messages directs Dispo (state:dispomsgs), sous
//  un vrai Postgres (PGlite). VOR = sans les migrations 423xxx, NACH = avec.
//   S-KOMM-12 · 423200 vermerken / reagieren / feld : même liste écrite, temps linéaire
//  Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN as K, meine, vorOhne } from "./_welt.js";

const M = ["20261111423200_s_komm_dispo_nachricht_linear.sql"];
const N = 2000;
const W = {};
const q = (db, n, s, a = []) => als(db, n, () => db.query(s, a));
const c = (db, n, s, a = []) => code(q(db, n, s, a));
const liste = async (db) => JSON.parse((await db.query("select value from public.app_state where key = 'state:dispomsgs'")).rows[0].value);
// les horodatages posés par le serveur diffèrent d'un monde à l'autre : on les neutralise pour comparer
const ohneZeit = (l) => JSON.parse(JSON.stringify(l).replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z/g, "T"));

async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:dispomsgs', '[]', 1) on conflict (key) do nothing");
  await db.query(`update public.app_state set value = (select jsonb_agg(jsonb_build_object('id', 'm' || i, 'from', $1::text, 'fromId', $2::text,
       'to', jsonb_build_array($3::text), 'toIds', jsonb_build_array($4::text), 'text', 'Nachricht Nummer ' || i || ' ' || repeat('lorem ', 15),
       'ts', '2026-11-01T08:00:00.000Z', 'zugestellt', '{}'::jsonb) order by i)::text
     from generate_series(1, $5::int) i) where key = 'state:dispomsgs'`, [K.tom.email, K.tom.sub, K.eva.email, K.eva.sub, N]);
}
// le même scénario dans les deux mondes ; rend les valeurs rendues et les temps
async function spiel(db) {
  const z = {}, r = {};
  const mess = async (k, wer, s, a) => { const t = performance.now(); r[k] = (await q(db, wer, s, a)).rows[0].r; z[k] = performance.now() - t; };
  await mess("vermerken", "eva", "select public.dispo_nachricht_vermerken($1, 'gelesen') r", [["m7", "m1999", "gibtsnicht"]]);
  await mess("nochmal", "eva", "select public.dispo_nachricht_vermerken($1, 'gelesen') r", [["m7"]]);
  await mess("reagieren", "eva", "select public.dispo_nachricht_reagieren('m7', '👍') r");
  await mess("feld", "tom", "select public.dispo_nachricht_feld('m8', 'zuruecknehmen') r");
  await mess("aufgabe", "eva", "select public.dispo_nachricht_feld('m9', 'aufgabe_vermerkt', 'auf-1') r");
  return { z, r, l: await liste(db) };
}

beforeAll(async () => {
  expect(meine()).toEqual(expect.arrayContaining(M));
  W.vor = await weltAufbauen({ ohne: vorOhne() });   // M9 (01.12) rouges-base-5 : + les migrations plus récentes qui touchent une fonction née dans la plage (hier : ohne: meine())
  W.nach = await weltAufbauen();
  await decor(W.vor); await decor(W.nach);
  W.v = await spiel(W.vor); W.n = await spiel(W.nach);
}, 900000);
afterAll(async () => { await W.vor?.close(); await W.nach?.close(); });

describe("S-KOMM-12 · messages directs Dispo : même résultat, temps linéaire", () => {
  it("la liste écrite est la même, message par message, dans le même ordre", () => {
    expect(W.n.l.length).toBe(N);
    expect(W.n.l.map((m) => m.id)).toEqual(W.v.l.map((m) => m.id));
    expect(ohneZeit(W.n.l)).toEqual(ohneZeit(W.v.l));
  });
  it("les valeurs rendues sont les mêmes ; le rejeu d'un accusé ne compte rien", () => {
    expect(ohneZeit(W.n.r)).toEqual(ohneZeit(W.v.r));
    expect(W.n.r.vermerken).toBe(4);          // m7 et m1999 : zugestellt + readBy chacun ; l'id inconnu ne compte pas
    expect(W.n.r.nochmal).toBe(0);
    const m7 = W.n.l.find((m) => m.id === "m7"), m8 = W.n.l.find((m) => m.id === "m8"), m9 = W.n.l.find((m) => m.id === "m9");
    expect(m7.readBy).toEqual([K.eva.email]);
    expect(m7.reaktionen).toEqual({ "👍": [K.eva.sub] });
    expect(m8).toMatchObject({ text: "", zurueckgezogen: true });
    expect(m9.aufgabe.id).toBe("auf-1");
  });
  it("les gardes n'ont pas bougé : tiers 42501, id inconnu 22023, Mitarbeiter refusé", async () => {
    expect(await c(W.nach, "lea", "select public.dispo_nachricht_reagieren('m7', '👍')")).toBe("42501");
    expect(await c(W.nach, "lea", "select public.dispo_nachricht_feld('m7', 'zuruecknehmen')")).toBe("42501");
    expect(await c(W.nach, "eva", "select public.dispo_nachricht_reagieren('gibtsnicht', '👍')")).toBe("22023");
    expect(await c(W.nach, "eva", "select public.dispo_nachricht_feld('m7', 'quatsch')")).toBe("22023");
    expect((await q(W.nach, "lea", "select public.dispo_nachricht_vermerken($1, 'gelesen') r", [["m7"]])).rows[0].r).toBe(0);
    expect(await c(W.nach, "anna", "select public.dispo_nachricht_vermerken($1, 'gelesen')", [["m7"]])).not.toBe("ok");
  });
  it(`mesure à ${N} messages : au moins 3 fois plus vite par geste`, () => {
    for (const k of ["vermerken", "reagieren", "feld"]) {
      process.stderr.write(`S-KOMM-12 dispo_nachricht ${k} (${N} messages) : avant ${W.v.z[k].toFixed(0)} ms · après ${W.n.z[k].toFixed(0)} ms\n`);
      expect(W.n.z[k]).toBeLessThan(W.v.z[k] / 3);
    }
  });
});
