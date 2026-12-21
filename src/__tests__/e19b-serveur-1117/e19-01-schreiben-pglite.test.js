// ============================================================================
//  e19b · SERVEUR (17.11.2026, décision de M6) — porte C15 e19_01, scharf AUS.
//  Migration 20261117110000. e19 reste éteint et n'est pas touchée.
//   ⓪ la porte existe, AUS ; e19 et sa table inchangées ;
//   ① AUS : chaque lecture et chaque écriture (15 profils + MA + un compte à deux profils,
//      10 clés, création d'un fil) = celles d'AVANT la migration, à l'octet ;
//   ② EIN, LECTURE : a_lohn / a_verwaltung / a_chefin seulement pour l'Abteilung ou
//      sonder.chat_alle_abteilungen ; les 7 boîtes ouvertes : comme AUS ;
//   ③ EIN, ÉCRITURE (mettre à jour un fil, en créer un) : seulement l'Abteilung ou
//      sonder.chat_alle_abteilungen ; refus = 42501 (ou 0 ligne si la lecture est fermée) ;
//   ④ EIN : MA, écriture sans claims : comme AUS ; le compte à deux profils (fuhrpark + lohn,
//      C14 éteint) garde Lohn ;
//   ⑤ seulement fermer : rien de ce qui était refusé AUS n'est permis EIN.
//  Monde inventé, aucun réseau. ROUGE sans la migration : ⓪ ② ③.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { CHAT_ABTEILUNGEN } from "../../modules/chat/logic.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const NEU = "20261117110000_c15_e19_01_chat_abteilung_schreiben.sql";
const PRIVAT = ["lohn", "verwaltung", "chefin"];
const ALLE_SEHER = new Set(["master", "chefin"]);   // sonder.chat_alle_abteilungen (administrator, geschaeftsfuehrung)
const uid = (i) => `00000000-0000-4000-8000-0000e19b${String(i).padStart(4, "0")}`;
const KONTEN = {};
ALLE_PROFILE.forEach((d, i) => { KONTEN[d] = uid(i + 1); });
KONTEN.ma = uid(90); KONTEN.zwei = uid(91);
const KEYS = ["chat:konv:a_lohn_anna-muster", "demo:chat:konv:a_lohn_anna-muster", "chat:konv:a_verwaltung_anna-muster",
  "chat:konv:a_chefin_anna-muster", "chat:konv:a_material_anna-muster", "chat:konv:a_einsatzleitung_anna-muster",
  "chat:konv:a_ln_anna-muster", "chat:konv:a_fuhrpark_anna-muster", "chat:konv:w44-baustelle", "state:projekte"];
const abtVon = (k) => { const m = k.match(/chat:konv:a_([a-z-]+?)_/); return m ? m[1] : null; };
const faden = (k) => ({ messages: [{ id: "m-" + k.length, vonId: "m-1", text: "Frage an " + k, ts: "2026-11-17T08:00:00Z" }] });
const darf = (wer, abt) => ALLE_SEHER.has(wer) || (wer === "zwei" ? ["fuhrpark", "lohn"].includes(abt)
  : (CHAT_ABTEILUNGEN.find((a) => a.id === abt) || { rollen: [] }).rollen.includes(wer));

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  let gespielt = false;
  for (const f of migrationsListe()) { if (!mitNeu && f === NEU) continue; await spielen(db, f); if (f === NEU) gespielt = true; }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [wer, id] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, wer + "@e19b.test"]);
    if (wer === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster')", [id, wer + "@e19b.test"]);
    else if (wer === "zwei") await q("insert into public.profiles (id, email, role, drole, droles) values ($1, $2, 'dispo', 'fuhrpark', array['fuhrpark','lohn'])", [id, wer + "@e19b.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, wer + "@e19b.test", wer]);
  }
  for (const k of KEYS) await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    [k, JSON.stringify(k.includes("chat:") ? faden(k) : { p: 1 })]);
  const als = async (sub, fn) => {
    if (sub) { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]); await db.exec("set role authenticated"); }
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e).slice(0, 90) }; } finally {
      if (sub) await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const liest = (sub, key) => als(sub, async () => {
    const z = await q("select value from public.app_state where key = $1", [key]);
    const n = await q("select count(*)::int n from public.chat_kv_nachrichten where quelle = $1", [key]);
    return { zeile: z.length ? z[0].value : null, spiegel: n[0].n };
  });
  const inTx = (sub, fn) => als(sub, async () => { await db.exec("begin"); try { return await fn(); } catch (e) { return { fehler: String(e.message || e).slice(0, 90) }; } finally { await db.exec("rollback"); } });
  const schreibt = (sub, key) => inTx(sub, async () => ({ zeilen: (await q("update public.app_state set value = value where key = $1 returning key", [key])).length }));
  const legtAn = (sub, key) => inTx(sub, async () => ({ zeilen: (await q("insert into public.app_state (key, value) values ($1, $2) returning key", [key, JSON.stringify(faden(key))])).length }));
  const messen = async () => {
    const r = {};
    for (const [wer, sub] of Object.entries(KONTEN)) {
      for (const k of KEYS) { r["L|" + wer + "|" + k] = await liest(sub, k); r["S|" + wer + "|" + k] = await schreibt(sub, k); }
      for (const a of ["material", "lohn"]) r["N|" + wer + "|" + a] = await legtAn(sub, `chat:konv:a_${a}_neu-${wer}`);
    }
    r["S|ohne-claims|chat:konv:a_lohn_anna-muster"] = await schreibt(null, "chat:konv:a_lohn_anna-muster");
    return r;
  };
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e19_01'", [an]);
  return { db, q, messen, schalte, gespielt };
}

let A, HEUTE, AUS, EIN, TUER, E19, ROLLEN_VOR, ROLLEN_NACH;
beforeAll(async () => {
  const O = await bauen(false);
  HEUTE = await O.messen();
  ROLLEN_VOR = await O.q("select abteilung, rolle from public.c15_e19_abteilung_rollen order by 1, 2");
  await O.db.close();
  A = await bauen(true);
  TUER = await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer in ('e19', 'e19_01') order by 1");
  ROLLEN_NACH = await A.q("select abteilung, rolle from public.c15_e19_abteilung_rollen order by 1, 2");
  E19 = (await A.q("select prosrc from pg_proc where proname = 'c15_e19_urteil'"))[0].prosrc;
  AUS = await A.messen();
  await A.schalte(true); EIN = await A.messen(); await A.schalte(false);
}, 1_800_000);
afterAll(async () => { if (A) await A.db.close(); });

const ok = (r) => r && !r.fehler && r.zeilen === 1;
const zu = (r) => r && ((r.fehler && /Keine Berechtigung|row-level security|42501/.test(r.fehler)) || r.zeilen === 0);

describe("e19b · ⓪ la porte", () => {
  it("e19_01 existe, AUS ; e19 reste AUS ; sa table et son jugement inchangés", () => {
    expect(A.gespielt, NEU).toBe(true);
    expect(TUER).toEqual([{ tuer: "e19", scharf: false }, { tuer: "e19_01", scharf: false }]);
    expect(ROLLEN_NACH).toEqual(ROLLEN_VOR);
    expect(fs.readFileSync("supabase/migrations/" + NEU, "utf8")).not.toMatch(/create or replace function public\.c15_e19_urteil|insert into public\.c15_e19_abteilung_rollen|update public\.c15_e19_abteilung_rollen|where tuer = 'e19'[^_]/);
    expect(E19).toContain("c15_e19_abteilung_rollen");
  });
});

describe("e19b · ① AUS = aujourd'hui, à l'octet", () => {
  it("toutes les mesures (15 profils + MA + deux profils, 10 clés, créations, sans claims) = avant la migration", () => {
    expect(Object.keys(AUS).length).toBe(Object.keys(HEUTE).length);
    expect(AUS).toEqual(HEUTE);
  });
  it("le constat d'aujourd'hui : fuhrpark écrit dans le fil de Materialwirtschaft et lit celui de Lohn", () => {
    expect(ok(HEUTE["S|fuhrpark|chat:konv:a_material_anna-muster"])).toBe(true);
    expect(HEUTE["L|fuhrpark|chat:konv:a_lohn_anna-muster"].zeile).not.toBe(null);
  });
});

describe("e19b · ② EIN, lecture", () => {
  it("les 3 boîtes privées : l'Abteilung ou sonder.chat_alle_abteilungen ; les autres profils ne lisent plus (ni ligne ni miroir)", () => {
    for (const wer of ALLE_PROFILE) for (const k of KEYS.filter((x) => PRIVAT.includes(abtVon(x)))) {
      const r = EIN["L|" + wer + "|" + k];
      if (darf(wer, abtVon(k))) expect(r, wer + " " + k).toEqual(HEUTE["L|" + wer + "|" + k]);
      else expect(r, wer + " " + k).toEqual({ zeile: null, spiegel: 0 });
    }
  });
  it("les 7 boîtes ouvertes, le chantier, state:projekte : comme AUS pour tous", () => {
    for (const wer of Object.keys(KONTEN)) for (const k of KEYS.filter((x) => !PRIVAT.includes(abtVon(x)))) {
      expect(EIN["L|" + wer + "|" + k], wer + " " + k).toEqual(HEUTE["L|" + wer + "|" + k]);
    }
  });
});

describe("e19b · ③ EIN, écriture", () => {
  it("mettre à jour un fil d'Abteilung : seulement l'Abteilung ou sonder.chat_alle_abteilungen", () => {
    for (const wer of ALLE_PROFILE) for (const k of KEYS.filter((x) => abtVon(x))) {
      const r = EIN["S|" + wer + "|" + k];
      if (darf(wer, abtVon(k))) expect(r, wer + " " + k).toEqual(HEUTE["S|" + wer + "|" + k]);
      else expect(zu(r), wer + " " + k + " " + JSON.stringify(r)).toBe(true);
    }
    expect(EIN["S|fuhrpark|chat:konv:a_material_anna-muster"].fehler).toMatch(/Keine Berechtigung — in diesem Abteilungs-Chat schreibt nur die Abteilung/);
  });
  it("créer un fil : seulement l'Abteilung ou sonder.chat_alle_abteilungen", () => {
    for (const wer of ALLE_PROFILE) for (const a of ["material", "lohn"]) {
      const r = EIN["N|" + wer + "|" + a];
      if (darf(wer, a)) expect(r, wer + " " + a).toEqual(HEUTE["N|" + wer + "|" + a]);
      else expect(zu(r), wer + " " + a + " " + JSON.stringify(r)).toBe(true);
    }
    expect(ok(EIN["N|material|material"])).toBe(true);
  });
  it("le chantier et state:projekte : comme AUS", () => {
    for (const wer of Object.keys(KONTEN)) for (const k of ["chat:konv:w44-baustelle", "state:projekte"]) expect(EIN["S|" + wer + "|" + k], wer + " " + k).toEqual(HEUTE["S|" + wer + "|" + k]);
  });
});

describe("e19b · ④ EIN : MA, sans claims, deux profils", () => {
  it("la session MA et l'écriture sans claims : comme AUS", () => {
    for (const k of KEYS) { expect(EIN["L|ma|" + k], k).toEqual(HEUTE["L|ma|" + k]); expect(EIN["S|ma|" + k], k).toEqual(HEUTE["S|ma|" + k]); }
    for (const a of ["material", "lohn"]) expect(EIN["N|ma|" + a]).toEqual(HEUTE["N|ma|" + a]);
    expect(EIN["S|ohne-claims|chat:konv:a_lohn_anna-muster"]).toEqual(HEUTE["S|ohne-claims|chat:konv:a_lohn_anna-muster"]);
    expect(ok(EIN["S|ohne-claims|chat:konv:a_lohn_anna-muster"])).toBe(true);
  });
  it("fuhrpark + lohn (C14 éteint) : garde Lohn et Fuhrpark, perd Materialwirtschaft en écriture", () => {
    expect(EIN["L|zwei|chat:konv:a_lohn_anna-muster"]).toEqual(HEUTE["L|zwei|chat:konv:a_lohn_anna-muster"]);
    expect(EIN["S|zwei|chat:konv:a_lohn_anna-muster"]).toEqual(HEUTE["S|zwei|chat:konv:a_lohn_anna-muster"]);
    expect(EIN["S|zwei|chat:konv:a_fuhrpark_anna-muster"]).toEqual(HEUTE["S|zwei|chat:konv:a_fuhrpark_anna-muster"]);
    expect(zu(EIN["S|zwei|chat:konv:a_material_anna-muster"])).toBe(true);
    expect(EIN["L|zwei|chat:konv:a_verwaltung_anna-muster"]).toEqual({ zeile: null, spiegel: 0 });
  });
});

describe("e19b · ⑤ seulement fermer", () => {
  it("rien de ce qui était refusé AUS n'est permis EIN", () => {
    for (const [k, v] of Object.entries(HEUTE)) {
      const vorZu = (v && v.fehler) || (v && v.zeilen === 0) || (v && "zeile" in v && v.zeile === null);
      if (!vorZu) continue;
      const e = EIN[k];
      expect((e && e.fehler) || (e && e.zeilen === 0) || (e && "zeile" in e && e.zeile === null), k).toBeTruthy();
    }
  });
});
