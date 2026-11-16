// ============================================================
//  r35 · Inhaber-Entscheid 28.10.2026 (Koordination) — EIN KONTO
//  role = mitarbeiter, drole = qm, droles = [] IST EIN EINFACHER MA.
//
//  Gemessen (Q4 c) auf genau dieser Konstellation, Prod-Konto : der Client
//  führt es nur in die MA-Welt, rollen_von gibt ['mitarbeiter'], Lesen und
//  eigen_schreiben gleich dem normalen MA. ABER der Server las die Marke roh :
//    · app_state_drole() gab 'qm' → app_state_matrix_urteil sprach (false statt
//      null), und fünf Schlüssel, die jeder MA direkt schreibt, wurden diesem
//      Konto verweigert (zu wenig) ;
//    · eigene_meldungs_kanaele / glocke_profile_des_kontos gaben ihm den Kanal
//      « dispo:qm », glocke_empfaenger('dispo:qm') nahm es in die Empfänger der
//      QM-Glocke auf (zu viel : Dispo-Avis an einen MA).
//  Der Fix (20261029180800) liest die Marke drole nicht bei role = mitarbeiter (droles bleibt,
//  Entscheid 22.10, sim5-abw-push-zustellung-01 ⑤) —
//  dieselbe Regel, die rollen_von und custom_access_token_hook schon kennen.
//  Daten werden nicht angefasst : die Marke am Konto entfernt der Deploy-Agent.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-0000035d0001";      // ein normaler MA
const HYBRID = "00000000-0000-4000-8000-0000035d0002";  // MA mit Marke drole = qm (Prod-Konstellation)
const QM = "00000000-0000-4000-8000-0000035d0003";      // ein echtes QM-Konto (Gegenprobe)
const FUENF = ["state:nichtkonformitaeten", "state:notifstatus", "state:notifv2", "state:qualis", "state:tankbelegzuordnung"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'ma@r35d.test'), ($2, 'hybrid@r35d.test'), ($3, 'qm@r35d.test')", [MA, HYBRID, QM]);
  await q(`insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values
    ($1, 'ma@r35d.test', 'mitarbeiter', 'm-1', 'Anna Muster', true)`, [MA]);
  await q(`insert into public.profiles (id, email, role, drole, droles, mitarbeiter_id, name, aktiv) values
    ($1, 'hybrid@r35d.test', 'mitarbeiter', 'qm', '{}', 'm-2', 'Bert Beispiel', true)`, [HYBRID]);
  await q(`insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'qm@r35d.test', 'disposition', 'qm', true)`, [QM]);
  for (const k of FUENF)
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1",
      [k, JSON.stringify(k === "state:notifv2" ? [] : {})]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("r35 · role=mitarbeiter, drole=qm ist ein einfacher MA", () => {
  it("① app_state_drole() : null für das Konto, wie für den MA ; 'qm' für das echte QM-Konto", async () => {
    expect((await als(MA, () => q("select public.app_state_drole() as d")))[0].d).toBeNull();
    expect((await als(HYBRID, () => q("select public.app_state_drole() as d")))[0].d, "die Marke spricht nicht").toBeNull();
    expect((await als(QM, () => q("select public.app_state_drole() as d")))[0].d, "Gegenprobe").toBe("qm");
  });

  it("② die Schreibmatrix urteilt für das Konto wie für den MA — auf jedem Schlüssel", async () => {
    const schluessel = (await q("select distinct grundschluessel as k from public.app_state_schreibmatrix order by 1")).map((r) => r.k);
    expect(schluessel.length).toBeGreaterThan(10);
    const urteil = (sub) => als(sub, async () => {
      const o = {};
      for (const k of [...schluessel, ...FUENF]) o[k] = (await q("select public.app_state_matrix_urteil($1) as u", [k]))[0].u;
      return o;
    });
    expect(await urteil(HYBRID)).toEqual(await urteil(MA));
  });

  it("③ die fünf Schlüssel, die jeder MA direkt schreibt, schreibt auch das Konto", async () => {
    for (const k of FUENF) {
      // die Form, die der MA-Wächter für einen Schlüssel ohne eigene Einträge annimmt (Wert wie zuvor) :
      // geprüft wird die TÜR (Matrix-Urteil, RLS), nicht der Inhalt.
      const neu = JSON.stringify(k === "state:notifv2" ? [] : {});
      // Hotfix 03.11.2026 (20261103160000) : state:tankbelegzuordnung liest und schreibt der MA nur
      // noch ÜBER SEINE PART (wie state:fuelreq) — die Tür ist app_state_eigen_schreiben, nicht das REST-Update.
      // DROITS-FUITES B1 (06.11.2026, 20261106120000) : state:qualis de même (part « ma »).
      // KV-DROITS A10 (07.11.2026, 20261108100300) : state:nichtkonformitaeten et state:notifstatus de même.
      const tuer = k === "state:tankbelegzuordnung" || k === "state:qualis" || k === "state:nichtkonformitaeten" || k === "state:notifstatus"
        ? (sub) => als(sub, () => q("select public.app_state_eigen_schreiben($1, $2, null) as r", [k, neu]).catch((e) => e))
        : (sub) => als(sub, () => q("update public.app_state set value = $2 where key = $1 returning key", [k, neu]).catch((e) => e));
      const m = await tuer(MA);
      const h = await tuer(HYBRID);
      const n = (r) => (Array.isArray(r) ? r.length : `Fehler: ${r && r.message}`);
      expect(n(m), `${k} : der normale MA schreibt (sonst wäre die Probe leer)`).toBe(1);
      expect(n(h), `${k} : das Konto mit Marke wie der MA`).toBe(1);
    }
  });

  it("④ keine QM-Glocke an das Konto : Kanäle und Empfänger ohne dispo:qm ; das echte QM-Konto schon", async () => {
    const kanaele = (sub) => als(sub, () => q("select public.eigene_meldungs_kanaele() as k")).then((r) => r[0].k);
    const kh = await kanaele(HYBRID);
    expect(kh.filter((k) => k.startsWith("dispo:")), "Kanäle des Kontos").toEqual([]);
    expect(kh, "der eigene Kanal bleibt").toContain("konto:hybrid@r35d.test");
    expect(await kanaele(QM), "Gegenprobe").toContain("dispo:qm");
    const emp = (await q("select public.glocke_empfaenger('dispo:qm') as id")).map((r) => r.id);
    expect(emp, "Empfänger der QM-Glocke").not.toContain(HYBRID);
    expect(emp, "Gegenprobe").toContain(QM);
    expect((await q("select public.glocke_profile_des_kontos($1) as p", [HYBRID]))[0].p.filter((p) => p.startsWith("dispo:"))).toEqual([]);
    expect((await q("select public.glocke_profile_des_kontos($1) as p", [QM]))[0].p).toContain("dispo:qm");
  });

  it("⑤ der Rest bleibt : rollen_von ['mitarbeiter'], der MA-Kanal kommt an", async () => {
    expect((await q("select public.rollen_von($1) as r", [HYBRID]))[0].r).toEqual(["mitarbeiter"]);
    expect((await q("select public.glocke_empfaenger('ma:m-2') as id")).map((r) => r.id)).toContain(HYBRID);
  });
});
