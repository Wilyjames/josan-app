// ============================================================
//  03.11.2026 · LOT H — DEUX LECTURES LENTES, LE MÊME RÉSULTAT.
//   ① stammdaten_fichen_lesen (20261103177100) : config.write une fois par
//     appel — l'ancienne (20261027040750, rejouée sous un autre nom) et la
//     nouvelle rendent la même chose (PIN compris ou masqué), ou la même
//     erreur, pour les 16 rôles, avec et sans p_refs ;
//   ② verlauf_richtigstellungen (20261103177200) : sans cible, l'action seule
//     (index) — mêmes lignes que l'ancienne (20261101572000) pour les 16
//     rôles, sans cible (action sans rectification), avec les cibles du
//     serveur, avec p_ziele du client ;
//   ③ la porte ne change pas : definer, STABLE, anon refusé, rejouable.
//  Les chiffres sont dans les en-têtes des migrations. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const STAMM_ALT = "20261027040750_app_state_stammdaten_projektion.sql";
const STAMM_NEU = "20261103177100_lot_h_stammdaten_fichen_pin_einmal.sql";
const RICHT_ALT = "20261101572000_r3638_verlauf_richtigstellungen.sql";
const RICHT_NEU = "20261103177200_lot_h_verlauf_richtigstellungen_ohne_ziele.sql";
const R = "eintrag_richtiggestellt";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000f78${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const ergebnis = async (fn) => { try { return { ok: await fn() }; } catch (e) { return { fehler: e.code || e.message }; } };

/** Le texte d'une fonction tel qu'une migration le pose, sous un autre nom. */
function alteFassung(datei, name) {
  const m = readFileSync(`supabase/migrations/${datei}`, "utf8");
  const i = m.indexOf(`create or replace function public.${name}(`);
  const tag = /\bas\s+(\$[a-z_]*\$)/i.exec(m.slice(i));
  const auf = tag ? i + tag.index + tag[0].length : -1;
  const j = tag ? m.indexOf(tag[1] + ";", auf) + tag[1].length + 1 : -1;
  expect(i >= 0 && auf > i && j > auf, datei).toBe(true);
  return m.slice(i, j).replace(`public.${name}(`, `public.${name}_alt(`);
}

beforeAll(async () => {
  db = await r32Base();
  await db.exec(alteFassung(STAMM_ALT, "stammdaten_fichen_lesen"));
  await db.exec(alteFassung(RICHT_ALT, "verlauf_richtigstellungen"));
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.loth2@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.loth2@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (let i = 0; i < 30; i++) await q("insert into public.mitarbeiter (name, source_key, pin) values ($1, $2, $3)", [`Person ${i}`, i % 7 ? `lh-${i}` : null, String(1000 + i)]);
  const ins = (w) => db.query(
    `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
     values ($1, 'loth.test', $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, false, $11)`, w);
  const DOM = ["plan", "lohn", "kraftstoff", "material", "system"];
  for (let i = 0; i < 400; i++) {
    const r = ROLLEN[i % 16];
    const kond = i % 9 === 0;
    await ins([new Date(Date.now() - (i % 40) * 86400000 - i * 1000).toISOString(), DOM[i % 5], kond ? "buero_kondition" : (i % 3 ? "loth_a" : "loth_b"),
      uid(i % 16), `Test ${r}`, ROLLEN[(i * 7) % 16], i % 11 === 0 ? `ma:${uid(i % 16)}` : `{"tag": ${i % 7}}`, kond ? "1 234,00 €" : "A", kond ? "1 500,00 €" : "B",
      JSON.stringify({ ...(i % 19 === 0 ? {} : { id: "lh-" + i }), details: { wer: i % 5 === 0 ? `${ROLLEN[(i + 1) % 16]}.loth2` : "Bank", ...(kond ? { abweichungCent: 1 } : {}) } }),
      i % 31 === 0 ? "andere" : "verlauf"]);
  }
  for (let k = 0; k < 12; k++) {
    await ins([new Date(Date.now() - k * 3600000).toISOString(), "plan", R, uid(k % 16), `Test ${ROLLEN[k % 16]}`, ROLLEN[k % 16],
      JSON.stringify({ korrigiert: "lh-" + (k * 23) }), null, null, JSON.stringify({ id: "rk-" + k }), "verlauf"]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT H — lectures lentes, même résultat", () => {
  it("① stammdaten_fichen_lesen : ancienne == nouvelle, 16 rôles, avec et sans p_refs", async () => {
    let mitPin = 0, gelesen = 0;
    for (const r of ROLLEN) {
      for (const refs of [null, ["lh-1", "lh-2", "gibts-nicht"]]) {
        const [a, n] = await als(r, async () => [
          await ergebnis(async () => (await q("select public.stammdaten_fichen_lesen_alt($1::text[]) f", [refs]))[0].f),
          await ergebnis(async () => (await q("select public.stammdaten_fichen_lesen($1::text[]) f", [refs]))[0].f)]);
        expect(n, `${r} refs=${refs}`).toEqual(a);
        if (a.ok) { gelesen++; if (a.ok.some((x) => x.pin != null)) mitPin++; }
      }
    }
    expect(gelesen, "aucun rôle ne lit les fiches").toBeGreaterThan(0);
    expect(mitPin, "aucun rôle ne voit un PIN").toBeGreaterThan(0);
  });
  it("② verlauf_richtigstellungen : ancienne == nouvelle, 16 rôles, sans cible / cibles du serveur / p_ziele", async () => {
    let leer = 0, voll = 0;
    for (const r of ROLLEN) {
      for (const [aktion, ziele] of [["loth_b", null], ["loth_b", ["lh-5", "lh-40"]], [R, null], [R, ["lh-7"]], ["gibt_es_nicht", null], ["  ", null]]) {
        const sql = (fn) => `select * from public.${fn}($1, 5000, $2::text[]) order by server_id`;
        const [a, n] = await als(r, async () => [await ergebnis(() => q(sql("verlauf_richtigstellungen_alt"), [aktion, ziele])),
          await ergebnis(() => q(sql("verlauf_richtigstellungen"), [aktion, ziele]))]);
        expect(n, `${r} ${aktion} ${ziele}`).toEqual(a);
        if (a.ok && a.ok.length) { if (aktion === "loth_b" && !ziele) leer++; else voll++; }
      }
    }
    expect(leer, "le chemin sans cible n'a rien rendu").toBeGreaterThan(0);
    expect(voll).toBeGreaterThan(0);
  });
  it("③ même porte : definer, STABLE, anon refusé, rejouable", async () => {
    for (const [sig, datei] of [["public.stammdaten_fichen_lesen(text[])", STAMM_NEU], ["public.verlauf_richtigstellungen(text, integer, text[])", RICHT_NEU]]) {
      expect((await q("select has_function_privilege('anon', $1, 'execute') d", [sig]))[0].d, sig).toBe(false);
      expect((await q("select has_function_privilege('authenticated', $1, 'execute') d", [sig]))[0].d, sig).toBe(true);
      expect((await q("select provolatile v, prosecdef s from pg_proc where oid = $1::regprocedure", [sig]))[0], sig).toEqual({ v: "s", s: true });
      await db.exec(__anwenden(() => readFileSync(`supabase/migrations/${datei}`, "utf8")));
    }
    expect((await q("select count(*)::int n from pg_proc where proname in ('stammdaten_fichen_lesen', 'verlauf_richtigstellungen')"))[0].n).toBe(2);
  });
});
