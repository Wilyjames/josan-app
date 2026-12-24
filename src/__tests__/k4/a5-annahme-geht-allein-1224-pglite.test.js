// ============================================================
//  A5 · 24.12.2026 · LN « Annehmen » pendant une panne : au retour du serveur,
//  d'autres documents s'écrivent sans arrêt. La version de la liste avance
//  entre notre lecture et notre envoi. La décision restait retenue (« jemand
//  anderes hat diesen Eintrag geändert ») et la personne devait toucher
//  « Erneut versuchen ». Elle repart maintenant seule.
//  Mode « schluessel » : c'est là que la liste entière garde la porte.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4NachRest || (globalThis.__k4NachRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k4NachRest || (globalThis.__k4NachRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
await import("jspdf");

const BERTA_U = "00000000-0000-4000-8000-00004e5c0001";
const KEY = "state:dokumente";
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" })];
const serverListe = async () => JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
const serverDok = async (id) => (await serverListe()).find((d) => d.id === id);
const version = async () => Number((await admin("select version from public.app_state where key = $1", [KEY]))[0].version);
const dokuQueue = (S) => S.ausstehendeSchreibungen().filter((x) => x && String(x.key).endsWith(KEY));
/** Eine fremde Schreibung (anderes Gerät) : ändert die Liste, Version + 1. */
const fremd = async (fn) => {
  const v = await serverListe();
  await admin("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(fn(v)), KEY]);
};
const fremdeFiche = (n) => fremd((v) => [...v.filter((d) => d.id !== "fremd-" + n), { id: "fremd-" + n, zustand: "Entwurf", notiz: "andere Fiche " + n }]);

// Prod : die Liste trägt 3,7 Mo. Über BASIS_GRENZE (1,5 Mo, storage.js) merkt sich die
// Warteschlange KEINEN Ausgangsstand der Liste — genau wie auf den Geräten in Prod.
const BALLAST = { id: "archiv-ballast", zustand: "archiviert", notiz: "x".repeat(1600000) };
const ls = new Map();
async function geraet() {
  vi.resetModules();
  G.sub = BERTA_U;
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur({ name: "Berta Muster", drole: "mitarbeiter" });
  const A = await import("../../lib/dokument/ablage.js");
  const K = await import("../../lib/dokument/kundenmodus.js");
  const SB = await import("../../supabase.js");
  return { S, A, K, SB };
}

/** dokument_setzen fällt `n`-mal wie ein Funkloch aus (kein Server erreicht). */
function funkloch(SB, n) {
  const echt = SB.supabase.rpc;
  let rest = n;
  SB.supabase.rpc = function (name, args) {
    if (name === "dokument_setzen" && rest > 0) {
      rest -= 1;
      const p = Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 });
      return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) };
    }
    return echt.call(SB.supabase, name, args);
  };
  return () => { SB.supabase.rpc = echt; };
}

/** Sakra unterschreibt ihre Zone ohne Netz → die Schreibung steht in der Warteschlange. */
async function eingereiht(D, id) {
  await D.S.sGet(KEY, []);
  const zurueck = funkloch(D.SB, 1);
  try {
    await D.A.dokumentAblage.unterschreiben(id, gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze: EINS() });
  } finally { zurueck(); }
  expect(dokuQueue(D.S).length, "die Unterschrift steht in der Warteschlange").toBe(1);
  expect((await serverDok(id)).unterschriften || [], "noch nicht am Server").toEqual([]);
}

let gabarit, dok;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@nach.test')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@nach.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@nach.test" }] })]);
  const O = await import("../../lib/dokument/objekt.js");
  const KU = await import("../../lib/kunden.js");
  const LNW = await import("../../lib/lnw.js");
  const r = LNW.lnwEntwurf({ kunde: KU.normKunde({ name: "DB InfraGO AG", lnwTyp: KU.LNW_INFRAGO }),
    periode: LNW.lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstadt", anr: "A-NACH-1" } });
  gabarit = r.gabarit;
  dok = (id) => ({ ...O.neuesDokument({ id, ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" }), zustand: "gesendet" });
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7)",
    [KEY, JSON.stringify([...["fiche", "schluessel"].flatMap((m) => [1, 2, "2b", 3, 4, 6].map((n) => dok(`lnw-${m}-${n}`))), BALLAST])]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await admin("select public.kv_spiegel_angleichen('dokumente', true)");
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const leeren = () => { for (const k of [...ls.keys()]) if (k.startsWith("ausstand")) ls.delete(k); };
const modusSetzen = (m) => admin("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
  [JSON.stringify({ "dokumente:cas": m })]);

/** `n` Mal schreibt ein anderer GENAU zwischen unserer Lesung und unserem Senden. */
function dazwischen(SB, n, was) {
  const echt = SB.supabase.rpc; let i = 0; const st = { gerufen: 0 };
  SB.supabase.rpc = function (name, args) {
    if (name !== "dokument_setzen") return echt.call(SB.supabase, name, args);
    st.gerufen += 1;
    if (i >= n) return echt.call(SB.supabase, name, args);
    i += 1; const nr = i;
    const p = (async () => { await was(nr); return echt.call(SB.supabase, name, args); })();
    return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) };
  };
  return Object.assign(st, { weg() { SB.supabase.rpc = echt; } });
}
const unterschrieben = async (id) => ((await serverDok(id)).unterschriften || []).map((u) => u.zone);
const id = (n) => `lnw-schluessel-${n}`;

describe("la décision attend, d'autres documents s'écrivent au retour du serveur", () => {
  beforeAll(() => modusSetzen("schluessel"));

  it("① un autre document s'écrit à chaque essai, six fois : la décision passe seule, dans le même envoi", async () => {
    leeren(); const D = await geraet(); await eingereiht(D, id(1)); await fremdeFiche("a0");
    const st = dazwischen(D.SB, 6, (n) => fremdeFiche("a" + n));
    let r; try { r = await D.S.ausstandSenden(); } finally { st.weg(); }
    expect(await unterschrieben(id(1)), JSON.stringify(r)).toEqual(["sakra"]);
    expect(dokuQueue(D.S)).toEqual([]);
    expect((await serverListe()).filter((d) => /^fremd-a/.test(d.id)).length, "les autres documents restent tous").toBe(7);
  }, 120000);

  it("①b la liste n'avait pas bougé à la lecture, un autre écrit juste avant l'envoi : elle passe aussi", async () => {
    leeren(); const D = await geraet(); await eingereiht(D, id(6));
    const st = dazwischen(D.SB, 1, () => fremdeFiche("b1"));
    try { await D.S.ausstandSenden(); } finally { st.weg(); }
    expect(await unterschrieben(id(6))).toEqual(["sakra"]);
    expect(dokuQueue(D.S)).toEqual([]);
  }, 120000);

  it("② la liste ne se calme pas : rien n'est retenu, l'entrée garde « netz » et le tour suivant l'envoie sans geste", async () => {
    leeren(); const D = await geraet(); await eingereiht(D, id(2)); await fremdeFiche("c0");
    const st = dazwischen(D.SB, 1000, (n) => fremdeFiche("c" + (n % 3)));
    let r; try { r = await D.S.ausstandSenden(); } finally { st.weg(); }
    expect(st.gerufen, "un nombre fini d'essais").toBeLessThan(12);
    expect({ sichtbar: D.S.teilAbgelehnteSchreibungen().length, grund: dokuQueue(D.S)[0].grund, zurueck: r.zurueckgehalten })
      .toEqual({ sichtbar: 0, grund: "netz", zurueck: 0 });
    await D.S.ausstandSenden();
    expect(await unterschrieben(id(2))).toEqual(["sakra"]);
    expect(dokuQueue(D.S)).toEqual([]);
  }, 120000);

  it("③ pendant la course, quelqu'un change CE document : là, il reste retenu et rien n'est écrasé", async () => {
    leeren(); const D = await geraet(); await eingereiht(D, id(3)); await fremdeFiche("d0");
    const st = dazwischen(D.SB, 3, (n) => (n < 3 ? fremdeFiche("d" + n)
      : fremd((v) => v.map((d) => (d.id === id(3) ? { ...d, bemerkung: "fremd geändert" } : d)))));
    try { await D.S.ausstandSenden(); } finally { st.weg(); }
    expect((await serverDok(id(3))).bemerkung).toBe("fremd geändert");
    expect(await unterschrieben(id(3))).toEqual([]);
    expect(D.S.teilAbgelehnteSchreibungen().map((x) => x.key)).toEqual([KEY]);
  }, 120000);

  it("④ seul le document touché part : les autres fiches de la liste, relues avec d'autres champs, ne sont pas renvoyées", async () => {
    leeren(); const D = await geraet(); await eingereiht(D, id(4));
    const q = JSON.parse(ls.get("ausstand:schreiben")), k = Object.keys(q).find((x) => x.endsWith(KEY));
    q[k].json = JSON.stringify(JSON.parse(q[k].json).map((d) => (d.id === id(4) ? d : { ...d, vomSchirm: null })));
    ls.set("ausstand:schreiben", JSON.stringify(q));
    const vorher = (await serverListe()).filter((d) => d.id !== id(4)); const st = dazwischen(D.SB, 0);
    try { await D.S.ausstandSenden(); } finally { st.weg(); }
    expect(st.gerufen).toBe(1);
    expect(await unterschrieben(id(4))).toEqual(["sakra"]);
    expect((await serverListe()).filter((d) => d.id !== id(4)), "keine andere Fiche wurde angefasst").toEqual(vorher);
  }, 120000);
});
