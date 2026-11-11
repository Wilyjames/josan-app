// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Auflagen K4-PRÜFER-W #43 6521578784) —
//  DAS KÖPFE-DELTA ZEIGT, WAS DER SERVER TRÄGT, AUCH WENN trg_15 UMNÄHT.
//
//  AUFBAU wie src/__tests__/k4/signatur-speichern-pglite.test.js (PGlite mit
//  ALLEN Migrationen, darunter 20261031099500 und 20261031099600 ;
//  supabase.js + storage.js + ablage.js + kundenmodus.js + kopfStand.js ECHT).
//   ① Dora (MA, Kennung weicht ab) : trg_15 näht die eigene Unterschrift
//     still weg, dokument_setzen sagt ok. Die Köpfe des Geräts = der Stand des
//     Servers (ohne die Unterschrift), OHNE den Stand neu zu laden (das Delta
//     kommt von dokumente_kopf_stand_fiche). ROT mit dem Client-Kopf
//     (b30092163) : die Köpfe zeigten « unterschrieben ».
//   ② Berta (Sakra) + Bauüberwacher im Kundenmodus : landet (Hotfix) ; die
//     Köpfe = Server, ohne Neuladen des Stands.
//   ③ Tür (SQL, LN-Manager) : je Fiche Kopf/Zahl/Version/Stempel gleich
//     dokumente_koepfe_stand_lesen ; fremde Id → pos null ; Stand nicht frisch
//     → frisch:false ; anon darf nicht.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

// EIN Exemplar der Tür für alle Geräte (vi.resetModules lädt sonst eine leere nach)
vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4WelleRest || (globalThis.__k4WelleRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k4WelleRest || (globalThis.__k4WelleRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
await import("jspdf");

const BERTA_U = "00000000-0000-4000-8000-0000516e0001";
const LNB_U = "00000000-0000-4000-8000-0000516e0002";
const DORA_U = "00000000-0000-4000-8000-0000516e0003";
const KEY = "state:dokumente";
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const DORA = { name: "Dora Muster", maId: "ma-dora", drole: "mitarbeiter" };
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-05", name: "Dora Muster", funktion: "150 SA" })];
const serverDok = async (id) => JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value).find((d) => d.id === id);

const lsMaps = new Map();
/** Ein Gerät = ein Konto, ein Modulgraph, ein localStorage. */
async function geraet(sub, akteur) {
  vi.resetModules();
  G.sub = sub;
  if (!lsMaps.has(sub)) lsMaps.set(sub, new Map());
  const ls = lsMaps.get(sub);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();   // die Sitzung meldet sich (onAuthStateChange)
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(akteur);
  const A = await import("../../lib/dokument/ablage.js");
  const K = await import("../../lib/dokument/kundenmodus.js");
  const U = await import("../../lib/dokument/unterschrift.js");
  const GB = await import("../../lib/dokument/gabarite.js");
  const SB = await import("../../supabase.js");
  return { S, A, K, U, GB, SB };
}

let gabarit, dok;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@sig.test'), ($2, 'lnb@sig.test'), ($3, 'dora@sig.test')", [BERTA_U, LNB_U, DORA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@sig.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  // ④ : die Fiche liegt am Server unter einer ANDEREN Kennung als auf dem Gerät (Staging : 5 MA-Konten so)
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'dora@sig.test', 'mitarbeiter', 'mitarbeiter', 'alt-dora')", [DORA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'lnb@sig.test', 'disposition', 'lnb')", [LNB_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@sig.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }] })]);
  const O = await import("../../lib/dokument/objekt.js");
  const KU = await import("../../lib/kunden.js");
  const LNW = await import("../../lib/lnw.js");
  const r = LNW.lnwEntwurf({ kunde: KU.normKunde({ name: "DB InfraGO AG", lnwTyp: KU.LNW_INFRAGO }),
    periode: LNW.lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstadt", anr: "A-SIG-1" } });
  gabarit = r.gabarit;
  dok = (id) => ({ ...O.neuesDokument({ id, ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" }), zustand: "gesendet" });
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7)", [KEY, JSON.stringify([dok("lnw-sig"), dok("lnw-dora"), dok("lnw-kol")])]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await admin("select public.kv_spiegel_angleichen('dokumente', true)");
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });


const standLesen = async (sub) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query("select public.dokumente_koepfe_stand_lesen() as s")).rows[0].s; }
  finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
};
const ficheTuer = async (sub, id) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query("select public.dokumente_kopf_stand_fiche($1) as f", [id])).rows[0].f; }
  finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
};
const standRufe = () => G.protokoll.filter((p) => p.rpc === "dokumente_koepfe_stand_lesen").length;
const ficheRufe = () => G.protokoll.filter((p) => p.rpc === "dokumente_kopf_stand_fiche").length;

describe("K4-WELLE · Köpfe-Delta = Server, auch unter trg_15", () => {
  it("① Dora (MA, Kennung weicht ab) : trg_15 näht weg — Köpfe = Server, ohne den Stand neu zu laden", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    const KS = await import("../../lib/dokument/kopfStand.js");
    await D.S.sGet(KEY, []);
    const vor = await KS.kopfStandLesen();
    expect(vor && Array.isArray(vor.liste), "der Stand ist für dieses Konto lesbar").toBe(true);
    G.protokoll.length = 0;
    await D.A.dokumentAblage.unterschreiben("lnw-dora", gabarit, { zone: "sakra", bild: STRICH, person: DORA, einsaetze: EINS() });
    const amServer = (await serverDok("lnw-dora")).unterschriften.length;
    const wahr = await standLesen(DORA_U);
    const nach = await KS.kopfStandLesen({ version: wahr.version });   // ein Leser, der die Version der Zeile kennt (wie das Badge)
    expect(amServer, "der Fall : trg_15 hat die Unterschrift weggenäht").toBe(0);
    expect(nach.liste, "die Köpfe des Geräts = der Stand des Servers").toEqual(wahr.liste);
    expect(nach.n).toBe(wahr.n);
    expect(nach.version).toBe(wahr.version);
    expect((nach.liste.find((d) => d.id === "lnw-dora").unterschriften || []).length, "keine Unterschrift in den Köpfen").toBe(0);
    expect({ stand: standRufe(), fiche: ficheRufe() }, "das Delta kam von der Fiche-Tür").toEqual({ stand: 0, fiche: 1 });
  }, 120000);

  it("② Berta + Bauüberwacher (Kundenmodus) : landet, Köpfe = Server, ohne den Stand neu zu laden", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    const KS = await import("../../lib/dokument/kopfStand.js");
    await B.S.sGet(KEY, []);
    await KS.kopfStandLesen();
    G.protokoll.length = 0;
    const sa = await B.A.dokumentAblage.unterschreiben("lnw-sig", gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze: EINS() });
    expect(sa.refus, JSON.stringify(sa.refus)).toBeUndefined();
    const zone = B.K.kundenZonen(gabarit)[0];
    const sitzung = B.K.kundenModusSitzung({ dokument: (await B.S.sGet(KEY, [])).find((d) => d.id === "lnw-sig"), zone, person: BERTA, am: new Date().toISOString() });
    const r = await B.K.kundenModusSchreiben({ ablage: B.A.dokumentAblage, dokumentId: "lnw-sig", gabarit, sitzung, person: BERTA, einsaetze: EINS(),
      bild: STRICH, kundenName: "HERR BEISPIEL", angaben: { organisation: "DB InfraGO" }, ereignisId: "ev-welle-1", zeit: new Date().toISOString(),
      warteschlange: B.S.ausstehendeSchreibungen, dokumenteKey: KEY });
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    const wahr = await standLesen(BERTA_U);
    const nach = await KS.kopfStandLesen({ version: wahr.version });
    expect(nach.liste).toEqual(wahr.liste);
    expect(nach.n).toBe(wahr.n);
    expect(nach.liste.find((d) => d.id === "lnw-sig").unterschriften.map((u) => u.zone)).toEqual(["sakra", "auftraggeber"]);
    expect(standRufe(), "kein Neuladen des ganzen Stands").toBe(0);
  }, 120000);

  it("③ Tür (SQL) : je Fiche gleich dem Stand ; fremde Id → pos null ; nicht frisch → frisch:false ; anon darf nicht", async () => {
    const s = await standLesen(LNB_U);
    for (const [i, d] of s.liste.entries()) {
      const f = await ficheTuer(LNB_U, d.id);
      expect({ frisch: f.frisch, pos: f.pos, kopf: f.kopf, n: f.n, version: f.version, am: f.am, laenge: f.laenge })
        .toEqual({ frisch: true, pos: i, kopf: d, n: s.n, version: s.version, am: s.am, laenge: s.liste.length });
    }
    expect((await ficheTuer(LNB_U, "gibt-es-nicht")).pos).toBeNull();
    expect(await ficheTuer(LNB_U, "")).toBeNull();
    await admin("update public.dokumente_kopf_stand set laenge = laenge + 1 where key = $1", [KEY]);
    expect((await ficheTuer(LNB_U, s.liste[0].id)).frisch).toBe(false);
    await admin("update public.dokumente_kopf_stand set laenge = laenge - 1 where key = $1", [KEY]);
    const anon = await admin("select has_function_privilege('anon', 'public.dokumente_kopf_stand_fiche(text)', 'execute') as a");
    expect(anon[0].a).toBe(false);
  }, 120000);
});
