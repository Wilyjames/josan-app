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
    [KEY, JSON.stringify([...["fiche", "schluessel"].flatMap((m) => [1, 2, "2b", 3, 4, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 31, 32, 33, 34, 35, 38, 40, 41, 42, 43, 44, 45, 46].map((n) => dok(`lnw-${m}-${n}`))), BALLAST])]);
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

/** Der Server ist weg : jeder Aufruf dieser Türen fällt aus. `ankommen` : er schreibt, nur die Antwort geht verloren. */
function panne(SB, { ankommen = false } = {}) {
  const echt = SB.supabase.rpc;
  SB.supabase.rpc = function (name, args) {
    if (name !== "dokument_setzen" && name !== "dokumente_entfernen") return echt.call(SB.supabase, name, args);
    const p = (async () => { if (ankommen) await echt.call(SB.supabase, name, args); return { data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }; })();
    return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) };
  };
  return () => { SB.supabase.rpc = echt; };
}
const BUERO_U = "00000000-0000-4000-8000-00004e5c0002";
const alsBuero = async () => {
  await admin("insert into auth.users (id, email) values ($1, 'buero@nach.test') on conflict do nothing", [BUERO_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'buero@nach.test', 'disposition', 'chefin') on conflict (id) do nothing", [BUERO_U]);
  const D = await geraet(); G.sub = BUERO_U; await ruhe(); return D;
};
const zeichnen = (D, x) => D.A.dokumentAblage.unterschreiben(x, gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze: EINS() });
const anzahl = async (x) => (await serverListe()).filter((d) => d.id === x).length;
/** Sendet und zählt, was dabei wirklich zum Server geht. */
async function senden(D, wie = () => D.S.ausstandSenden()) { const st = dazwischen(D.SB, 0); try { await wie(); } finally { st.weg(); } return st.gerufen; }

for (const modus of ["schluessel", "fiche"]) describe(`nichts verloren, nichts zweimal (${modus})`, () => {
  const x = (n) => `lnw-${modus}-${n}`;
  beforeAll(() => modusSetzen(modus));

  it("⑤ ein neues Dokument, in der Panne angelegt und danach noch einmal geändert : einmal am Server, mit dem letzten Stand", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []); const neu = "neu-" + modus;
    const auf = panne(D.SB);
    try {
      await D.A.dokumentAblage.speichern({ id: neu, zustand: "Entwurf", kunde: "Kunde Eins" }, { von: BERTA });
      await D.A.dokumentAblage.speichern({ id: neu, zustand: "Entwurf", kunde: "Kunde Zwei" }, { von: BERTA });
    } finally { auf(); }
    expect(await anzahl(neu)).toBe(0); await fremdeFiche("e" + modus);
    expect(await senden(D)).toBe(1);
    expect([await anzahl(neu), (await serverDok(neu)).kunde, dokuQueue(D.S).length]).toEqual([1, "Kunde Zwei", 0]);
    expect(await senden(D), "der nächste Umlauf schickt nichts mehr").toBe(0);
  }, 120000);

  it("⑥ in der Panne löschen : der Fehler wird gesagt, die wartende Entscheidung kommt an ; ein doch gelöschtes Dokument kommt nicht zurück", async () => {
    leeren(); await fremdeFiche("w1" + modus); await fremdeFiche("w2" + modus); const D = await alsBuero(); await D.S.sGet(KEY, []);
    let auf = panne(D.SB);
    try { await zeichnen(D, x(11)); await expect(D.S.sEntfernen(KEY, ["fremd-w1" + modus])).rejects.toThrow(); } finally { auf(); }
    auf = panne(D.SB, { ankommen: true });   // der Server löscht, die Antwort geht verloren
    try { await D.S.sEntfernen(KEY, ["fremd-w2" + modus]).catch(() => {}); } finally { auf(); }
    expect(await anzahl("fremd-w2" + modus)).toBe(0);
    expect(await senden(D)).toBe(1);
    expect(await unterschrieben(x(11))).toEqual(["sakra"]);
    expect([await anzahl("fremd-w1" + modus), await anzahl("fremd-w2" + modus), dokuQueue(D.S).length], "nicht gelöscht bleibt, gelöscht bleibt weg").toEqual([1, 0, 0]);
    await D.S.sEntfernen(KEY, ["fremd-w1" + modus]); await senden(D);
    expect(await anzahl("fremd-w1" + modus)).toBe(0);
  }, 120000);

  it("⑦ zwei Pannen hintereinander, dazwischen kommt nur ein Teil durch : beide Entscheidungen einmal", async () => {
    leeren(); const D = await geraet(); await D.S.sGet(KEY, []);
    let auf = panne(D.SB); try { await zeichnen(D, x(12)); await zeichnen(D, x(13)); await D.S.ausstandSenden(); } finally { auf(); }
    expect(dokuQueue(D.S).map((e) => e.grund)).toEqual(["netz"]);
    // der Server kommt für EIN Dokument zurück und fällt wieder aus
    const echt = D.SB.supabase.rpc; let n = 0;
    D.SB.supabase.rpc = function (name, args) {
      if (name === "dokument_setzen" && (n += 1) > 1) { const p = Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }); return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) }; }
      return echt.call(D.SB.supabase, name, args);
    };
    try { await D.S.ausstandSenden(); } finally { D.SB.supabase.rpc = echt; }
    auf = panne(D.SB); try { await zeichnen(D, x(14)); } finally { auf(); }
    await fremdeFiche("z" + modus);
    expect(await senden(D), "das schon Angekommene geht nicht noch einmal").toBe(2);
    expect([await unterschrieben(x(12)), await unterschrieben(x(13)), await unterschrieben(x(14)), dokuQueue(D.S).length]).toEqual([["sakra"], ["sakra"], ["sakra"], 0]);
  }, 120000);

  it("⑧ die App wird geschlossen und wieder geöffnet, bevor der Server zurück ist : beim Start geht alles einmal hinaus", async () => {
    leeren(); let D = await geraet(); await D.S.sGet(KEY, []);
    const auf = panne(D.SB); try { await zeichnen(D, x(15)); await zeichnen(D, x(16)); } finally { auf(); }
    D = await geraet(); await fremdeFiche("s" + modus);
    expect(dokuQueue(D.S).length, "nach dem Neustart noch da").toBe(1);
    expect(await senden(D, () => D.S.ausstandBeimStart())).toBe(2);
    expect([await unterschrieben(x(15)), await unterschrieben(x(16)), dokuQueue(D.S).length]).toEqual([["sakra"], ["sakra"], 0]);
  }, 120000);

  it("⑧b der Server hatte schon geschrieben, nur die Antwort ging verloren, dann Neustart : nichts zweimal", async () => {
    leeren(); let D = await geraet(); await D.S.sGet(KEY, []);
    const auf = panne(D.SB, { ankommen: true }); try { await zeichnen(D, x(17)); } finally { auf(); }
    const stand = JSON.stringify(await serverDok(x(17))); expect(await unterschrieben(x(17))).toEqual(["sakra"]);
    D = await geraet();
    expect(await senden(D, () => D.S.ausstandBeimStart())).toBe(0);
    expect([JSON.stringify(await serverDok(x(17))), dokuQueue(D.S).length]).toEqual([stand, 0]);
  }, 120000);

  it("⑨ dieselbe Panne : eine Entscheidung, ein anderer ändert etwas, dann eine zweite Entscheidung : beide kommen an", async () => {
    leeren(); const D = await geraet(); await D.S.sGet(KEY, []);
    const auf = panne(D.SB); try { await zeichnen(D, x(18)); await fremdeFiche("n" + modus); await zeichnen(D, x(19)); } finally { auf(); }
    const schirm = await D.S.sGet(KEY, []);
    expect([18, 19].map((n) => (schirm.find((d) => d.id === x(n)).unterschriften || []).length), "der Schirm zeigt beide").toEqual([1, 1]);
    expect(schirm.some((d) => d.id === "fremd-n" + modus), "und das Neue der anderen").toBe(true);
    expect(await senden(D)).toBe(2);
    expect([await unterschrieben(x(18)), await unterschrieben(x(19)), dokuQueue(D.S).length]).toEqual([["sakra"], ["sakra"], 0]);
  }, 120000);

  it("⑩ der Server ist zurück, die Schlange noch nicht gelaufen, die Person entscheidet schon weiter : nichts geht verloren", async () => {
    leeren(); const D = await geraet(); await D.S.sGet(KEY, []);
    const auf = panne(D.SB); try { await zeichnen(D, x(20)); } finally { auf(); }
    const st = dazwischen(D.SB, modus === "fiche" ? 1 : 0, () => fremdeFiche("v" + modus));   // auch wenn genau dann ein anderer schreibt
    try { await zeichnen(D, x(21)); } finally { st.weg(); }
    await senden(D);
    expect([await unterschrieben(x(20)), await unterschrieben(x(21)), dokuQueue(D.S).length]).toEqual([["sakra"], ["sakra"], 0]);
    expect(await senden(D)).toBe(0);
  }, 120000);

  it("⑪ jemand ändert GENAU das erste Dokument, dann entscheidet die Person das zweite : das zweite kommt an, das erste bleibt sichtbar liegen", async () => {
    leeren(); const D = await geraet(); await D.S.sGet(KEY, []);
    const auf = panne(D.SB); try { await zeichnen(D, x(22)); await fremd((v) => v.map((d) => (d.id === x(22) ? { ...d, bemerkung: "fremd geändert" } : d))); await zeichnen(D, x(23)); } finally { auf(); }
    await senden(D);
    expect([(await serverDok(x(22))).bemerkung, await unterschrieben(x(22)), await unterschrieben(x(23))]).toEqual(["fremd geändert", [], ["sakra"]]);
    const q = JSON.parse(ls.get("ausstand:schreiben")), k = Object.keys(q).find((y) => y.endsWith(KEY));
    expect(k && JSON.parse(q[k].json).find((d) => d.id === x(22)).unterschriften.length, "die Entscheidung ist noch da").toBe(1);
    expect(D.S.teilAbgelehnteSchreibungen().map((e) => e.key)).toEqual([KEY]);
  }, 120000);

  it("⑫ der Server antwortet erst nach einer Weile mit einem Fehler, die Person entscheidet inzwischen weiter : alle drei kommen an", async () => {
    leeren(); const D = await geraet(); await D.S.sGet(KEY, []); const echt = D.SB.supabase.rpc;
    D.SB.supabase.rpc = function (name, args) {
      if (name !== "dokument_setzen") return echt.call(D.SB.supabase, name, args);
      const p = new Promise((f) => setTimeout(() => f({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }), 400));
      return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) };
    };
    try { const g = []; for (const n of [24, 25, 26]) { g.push(zeichnen(D, x(n))); await new Promise((f) => setTimeout(f, 150)); } await Promise.all(g); } finally { D.SB.supabase.rpc = echt; }
    await fremdeFiche("l" + modus); await senden(D);
    expect([await unterschrieben(x(24)), await unterschrieben(x(25)), await unterschrieben(x(26)), dokuQueue(D.S).length]).toEqual([["sakra"], ["sakra"], ["sakra"], 0]);
  }, 120000);

  // ---- ABNAHME-3, 24.12.2026 ----
  const aendern = (D, d, kunde) => D.A.dokumentAblage.speichern({ ...d, kunde }, { von: BERTA });
  const jetzt = async (D, n) => (await D.S.sGet(KEY, [])).find((d) => d.id === x(n));
  const kunde = async (n) => (await serverDok(x(n))).kunde;
  /** `dokument_setzen` verweigert diese Dokumente (42501), wie eine fehlende Berechtigung. */
  function verweigert(SB, ids) {
    const echt = SB.supabase.rpc;
    SB.supabase.rpc = function (name, args) {
      if (name !== "dokument_setzen" || !ids.some((n) => JSON.stringify(args).includes(x(n)))) return echt.call(SB.supabase, name, args);
      const p = Promise.resolve({ data: null, error: { code: "42501", message: "permission denied" }, status: 403 }); return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) };
    };
    return () => { SB.supabase.rpc = echt; };
  }
  const wartend = () => { const q = JSON.parse(ls.get("ausstand:schreiben") || "{}"), k = Object.keys(q).find((y) => y.endsWith(KEY)); return k ? { ...q[k], liste: JSON.parse(q[k].json) } : null; };

  const korb = (D) => { const l = D.S.papierkorbListen(), k = Object.keys(l).find((y) => y.endsWith(KEY)), e = k && l[k].at(-1); return e ? { ...e, liste: JSON.parse(e.json) } : { fb: {}, liste: [{}] }; };

  it("⑬ der Server schreibt, die Antwort geht verloren, dieselbe Person ändert DASSELBE Dokument noch zweimal : das Letzte kommt an, allein", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []);
    let auf = panne(D.SB, { ankommen: true }); try { await aendern(D, await jetzt(D, 31), "eins").catch(() => {}); } finally { auf(); }
    expect(await kunde(31)).toBe("eins");
    auf = panne(D.SB); try { await aendern(D, await jetzt(D, 31), "zwei").catch(() => {}); await aendern(D, await jetzt(D, 31), "drei").catch(() => {}); } finally { auf(); }
    await fremdeFiche("a" + modus); expect(await senden(D)).toBe(1);
    expect([await kunde(31), dokuQueue(D.S).length, D.S.teilAbgelehnteSchreibungen().length]).toEqual(["drei", 0, 0]);
  }, 120000);

  it("⑬b dasselbe, die zweite Eingabe fällt schon auf den wiedergekehrten Server", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []);
    const auf = panne(D.SB, { ankommen: true }); try { await aendern(D, await jetzt(D, 32), "eins").catch(() => {}); } finally { auf(); }
    await aendern(D, await jetzt(D, 32), "zwei").catch(() => {}); await senden(D);
    expect([await kunde(32), dokuQueue(D.S).length]).toEqual(["zwei", 0]);
  }, 120000);

  it("⑬c hat danach ein ANDERER dieses Dokument geändert, bleibt seine Änderung stehen und die unsere sichtbar liegen", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []);
    let auf = panne(D.SB, { ankommen: true }); try { await aendern(D, await jetzt(D, 35), "eins").catch(() => {}); } finally { auf(); }
    auf = panne(D.SB); try { await aendern(D, await jetzt(D, 35), "zwei").catch(() => {}); } finally { auf(); }
    await fremd((v) => v.map((d) => (d.id === x(35) ? { ...d, kunde: "von jemand anderem" } : d))); await senden(D);
    expect([await kunde(35), D.S.teilAbgelehnteSchreibungen().map((e) => e.key), wartend().liste.find((d) => d.id === x(35)).kunde]).toEqual(["von jemand anderem", [KEY], "zwei"]);
  }, 120000);

  it("⑭ vom Server verweigert, dann eine Entscheidung über ein anderes Dokument : die zweite kommt an, die verweigerte bleibt sichtbar", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []); const alt = await kunde(33);
    const auf = verweigert(D.SB, [33]);
    try {
      let f = null; await aendern(D, await jetzt(D, 33), "verweigert").catch((e) => { f = e; }); expect(f, "das Nein wird gesagt").toBeTruthy();
      await aendern(D, await jetzt(D, 34), "zweite"); expect(await kunde(34)).toBe("zweite");
      const da = () => [dokuQueue(D.S).map((e) => e.grund), wartend().fb.e, wartend().liste.find((d) => d.id === x(33)).kunde];
      expect(da()).toEqual([["verweigert"], [x(33)], "verweigert"]);
      // Der Umlauf fragt den Server nicht noch einmal : die abgelehnte Entscheidung geht in den Papierkorb (Regel des Chefs vom 22.10.) und wird gesagt.
      await senden(D); await senden(D); await aendern(D, await jetzt(D, 42), "dritte"); await senden(D);
      const k = korb(D); expect([await kunde(42), dokuQueue(D.S).length, k.fb.e, k.gesehen, k.liste.find((d) => d.id === x(33)).kunde]).toEqual(["dritte", 0, [x(33)], false, "verweigert"]);
    } finally { auf(); }
    expect(await kunde(33)).toBe(alt);
  }, 120000);

  it("⑭b vom Server verweigert, dann eine Entscheidung IN DER PANNE : die zweite kommt beim Umlauf an, die verweigerte liegt sichtbar im Papierkorb und hält sie nicht auf", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []); const alt = await kunde(40);
    let auf = verweigert(D.SB, [40]); try { await aendern(D, await jetzt(D, 40), "verweigert").catch(() => {}); } finally { auf(); }
    auf = panne(D.SB); try { await aendern(D, await jetzt(D, 41), "in der Panne").catch(() => {}); } finally { auf(); }
    auf = verweigert(D.SB, [40]); try { await senden(D); } finally { auf(); }
    const k = korb(D);
    expect([await kunde(40), await kunde(41), dokuQueue(D.S).length, k.fb.e, k.gesehen, k.liste.find((d) => d.id === x(40)).kunde]).toEqual([alt, "in der Panne", 0, [x(40)], false, "verweigert"]);
  }, 120000);

  it("⑭c zwei hintereinander verweigert, dann eine erlaubte : beide bleiben liegen", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []); const auf = verweigert(D.SB, [43, 44]);
    try { for (const n of [43, 44]) await aendern(D, await jetzt(D, n), "nein " + n).catch(() => {}); await aendern(D, await jetzt(D, 45), "ja"); } finally { auf(); }
    expect([await kunde(45), wartend().fb.e.sort(), [43, 44].map((n) => wartend().liste.find((d) => d.id === x(n)).kunde)]).toEqual(["ja", [x(43), x(44)], ["nein 43", "nein 44"]]);
  }, 120000);

  it("⑮ ein Dokument kommt an, während ein anderes wartet, und wird danach noch einmal geändert : kein falscher Streit", async () => {
    leeren(); const D = await alsBuero(); await D.S.sGet(KEY, []);
    let auf = panne(D.SB); try { await aendern(D, await jetzt(D, 46), "wartet").catch(() => {}); } finally { auf(); }
    await aendern(D, await jetzt(D, 38), "eins");   // kommt an ; 46 bleibt in der Schlange
    auf = panne(D.SB); try { await aendern(D, await jetzt(D, 38), "zwei").catch(() => {}); } finally { auf(); }
    await fremdeFiche("f" + modus); await senden(D);
    expect([await kunde(38), await kunde(46), dokuQueue(D.S).length]).toEqual(["zwei", "wartet", 0]);
  }, 120000);
});
