// ============================================================
//  SUIVI 24 h de la cloche anrufen (140200, en prod le 06.11 à 19:02Z) :
//  docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140200/suivi-24h.json.
//  Ce banc établit que chaque requête est UNE lecture, qu'elle tourne sur la
//  chaîne des migrations, qu'elle ne rend que des nombres, et qu'elle compte
//  juste : une Notfall d'un MA lié à une fiche (Melder), une d'un MA sans
//  fiche (sans Melder), une ligne sans absender. DONNÉES INVENTÉES.
//  La borne « depuis la pose » est remplacée par -infinity : le banc ne dépend
//  pas de l'heure.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const SUIVI = JSON.parse(fs.readFileSync(path.join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "POSE-GLOCKE-140200", "suivi-24h.json"), "utf8"));
const ABFRAGEN = Object.entries(SUIVI).filter(([n]) => !n.startsWith("_"));
const POSE = "timestamptz '2026-11-06 19:02:00+00'";
const ohneZeit = (q) => q.split(POSE).join("timestamptz '-infinity'");

const DISPO = "00000000-0000-4000-8000-0000a5100001";
const MA1 = "00000000-0000-4000-8000-0000a5100002";   // lié à une fiche vivante
const MA2 = "00000000-0000-4000-8000-0000a5100003";   // sans fiche
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const lecture = (sql) => {
  const ohne = String(sql).replace(/'(?:[^']|'')*'/g, "''").trim();
  return /^(select|with)\b/i.test(ohne) && !/;\s*\S/.test(ohne)
    && !/\b(insert|update|delete|merge|truncate|drop|alter|create|grant|revoke|copy|call|do)\b/i.test(ohne)
    && !/(senden|uebernehmen|setzen|schreiben|set_config)\s*\(/i.test(ohne);
};
const lesen = async (n) => Object.fromEntries(Object.entries((await q(ohneZeit(SUIVI[n])))[0]).map(([k, v]) => [k, Number(v)]));
const meldung = (id) => ({ id, an: "dispo:einsatzleiter", typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall", text: "t", ziel: { view: "msgs" } });
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await supabaseTischrechte(db);
  const m1 = (await q("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-S01', 'Melder Eins') returning id"))[0].id;
  await db.exec(`insert into auth.users (id, email) values ('${DISPO}', 'l@suivi.test'), ('${MA1}', 'm1@suivi.test'), ('${MA2}', 'm2@suivi.test')`);
  await q(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
    ($1, 'l@suivi.test', 'disposition', 'einsatzleiter', '{}', true, null, null),
    ($2, 'm1@suivi.test', 'mitarbeiter', null, '{}', true, 'MA-S01', $4),
    ($3, 'm2@suivi.test', 'mitarbeiter', null, '{}', true, null, null)`, [DISPO, MA1, MA2, m1]);
  await als(MA1, () => q("select public.glocke_senden($1::jsonb)", [JSON.stringify([meldung("ma-meldung:s1:dispo:einsatzleiter")])]));
  await als(MA2, () => q("select public.glocke_senden($1::jsonb)", [JSON.stringify([meldung("ma-meldung:s2:dispo:einsatzleiter")])]));
  //  une ligne sans absender (la forme d'une reprise par glocke_uebernehmen)
  await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id) values ($1, 'dispo', 'ma_absage', 'info', 'Absage', 'kv-reprise-1')`, [DISPO]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("suivi 24 h de la cloche anrufen", () => {
  it("① six lectures nommées, une instruction chacune, nombres seulement", async () => {
    expect(ABFRAGEN.map(([n]) => n)).toEqual(["s1_meldungen", "s2_ohne_melder", "s3_aufrufe", "s4_garde", "s5_kv", "s6_funktionen"]);
    for (const [n, sql] of ABFRAGEN) {
      expect(lecture(sql), n).toBe(true);
      expect(sql.includes(POSE) || ["s3_aufrufe", "s5_kv", "s6_funktionen"].includes(n), `${n} borné à la pose`).toBe(true);
      const r = await q(ohneZeit(sql));
      expect(r, n).toHaveLength(1);
      for (const [k, v] of Object.entries(r[0])) expect(/^\d+$/.test(String(v)), `${n}.${k} = ${v}`).toBe(true);
    }
  });

  it("② s1 / s2 : une Notfall avec Melder (MA à fiche), une sans (MA sans fiche), une ligne sans absender", async () => {
    const s1 = await lesen("s1_meldungen");
    expect(s1.meldungen).toBe(3);
    expect(s1.meldungen_mit_melder).toBe(1);
    expect(s1.notfall_mit_melder).toBeGreaterThanOrEqual(1);
    expect(s1.notfall_zeilen).toBeGreaterThanOrEqual(s1.notfall_mit_melder + 1);
    const s2 = await lesen("s2_ohne_melder");
    expect(s2.von_ma_ohne_melder).toBeGreaterThanOrEqual(1);
    expect(s2.von_ma_ohne_fiche).toBe(s2.von_ma_ohne_melder);
    expect(s2.buero_mit_melder).toBe(0);
    expect(s2.ohne_absender).toBe(1);
  });

  it("③ s4 / s5 / s6 : aucune fuite, et les trois fonctions sont celles de 140200", async () => {
    expect(await lesen("s4_garde")).toEqual({ mit_anrufen: 0, melder_ausser_typ: 0, melder_ohne_fiche: 0 });
    expect(await lesen("s5_kv")).toEqual({ mit_anrufen: 0, mit_anrufen_ma: 0 });
    expect(await lesen("s6_funktionen")).toEqual({ senden_140200: 1, uebernehmen_140200: 1, meldungen_140200: 1 });
  });

  it("④ s3 tourne même sans statistiques de fonctions (gezaehlt = 0 : track_functions éteint)", async () => {
    const s3 = await lesen("s3_aufrufe");
    expect(Object.keys(s3)).toEqual(["senden", "uebernehmen", "meldungen", "gezaehlt"]);
  });
});
