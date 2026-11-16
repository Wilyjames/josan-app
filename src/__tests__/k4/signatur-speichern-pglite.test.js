// ============================================================
//  K4-SIGNATUR · 30.10.2026 (HOTFIX r363.1, Koordinator #43 6520666634,
//  Nachtrag 6520671591) — SIGNATUREN VON BAUÜBERWACHER UND SAKRA WERDEN NICHT
//  GESPEICHERT, DER LN-MANAGER KOMMT NICHT DURCH.
//
//  AUFBAU. PGlite mit ALLEN Migrationen, supabase.js + storage.js + ablage.js
//  + kundenmodus.js ECHT (die PostgREST-Tür in PGlite, w4/_pglite-rest.js).
//  Je Konto ein eigener Modulgraph (eigenes localStorage, eigener Adapter).
//  Ein Leistungsnachweis (InfraGO : Zone « sakra » + Zone « auftraggeber »),
//  « gesendet », liegt in state:dokumente.
//
//  URSACHE (rot auf ad11ace5f). Die Wache des Mitarbeiterkontos (trg_15,
//  `app_state_ma_dokumente`, 20261029160420) behält von einer neuen
//  Unterschrift nur die mit maId = eigene Fiche. Die Unterschrift des
//  Bauüberwachers (Kundenmodus, maId leer) wird STILL entfernt, mit ihr
//  « unterschrieben » und die Rückmeldung ; dokument_setzen sagt ok, das
//  Gerät « gespeichert », die Glocke geht an den LN-Manager.
//
//  ① sakra          : eigene Zone, dann der Bauüberwacher auf IHREM Gerät →
//                     am Server « unterschrieben » mit Rückmeldung.
//  ② bauueberwacher : seine Zone liegt am Server (modus kundenmodus, von = Sakra),
//                     Gerät « gespeichert » (ausstehend false), keine Warteschlange.
//  ③ lnb            : der LN-Manager liest den zurückgekommenen LN und nimmt ihn
//                     an — die Beweise nennen BEIDE Unterschriften.
//  ④ sakra, Kennung weicht ab : der Server führt die Fiche unter einer anderen
//                     Kennung → die Unterschrift wird nicht übernommen, und das
//                     Gerät SAGT es (deutscher Satz), statt « gespeichert ».
//                     Nichts hängt in der Warteschlange.
//  ⑤ Konfliktpfad (Deploy #43 6521349954) : eine fremde Schreibung erhöht die
//                     Version ZWISCHEN dem Lesen und dem dokument_setzen der
//                     Signatur (Sakra, dann Bauüberwacher). Der Client liest neu,
//                     setzt die Fiche neu auf und landet ; nichts bleibt in der
//                     Warteschlange. (Grün auch auf ad11ace5f für die Sakra-Zone :
//                     der Konflikt ist NICHT die Ursache ; die Kundenzone landet
//                     erst mit der Migration.)
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

// EIN Exemplar der Tür für alle Geräte (vi.resetModules lädt sonst eine leere nach)
vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4SigRest || (globalThis.__k4SigRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k4SigRest || (globalThis.__k4SigRest = await import("../w4/_pglite-rest.js"));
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
const dokuQueue = (S) => S.ausstehendeSchreibungen().filter((x) => x && String(x.key).endsWith(KEY));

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
  // AUD-D08-402 (04.11.2026) : akzeptieren verweigert einen LN ohne Zuordnung (Baustelle + Leistungszeitraum).
  // Ein in der App erzeugter LN trägt sie immer (lnw.js : lnwVorbereiten → lnwEntwurf mit baustelleKey) ; der Banc
  // gab bisher nur den Kopftext « Musterstadt » mit, nicht den Schlüssel → dok.baustelle war null.
  const r = LNW.lnwEntwurf({ kunde: KU.normKunde({ name: "DB InfraGO AG", lnwTyp: KU.LNW_INFRAGO }), baustelleKey: "bs-musterstadt",
    periode: LNW.lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstadt", anr: "A-SIG-1" } });
  gabarit = r.gabarit;
  dok = (id) => ({ ...O.neuesDokument({ id, ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" }), zustand: "gesendet" });
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7)", [KEY, JSON.stringify([dok("lnw-sig"), dok("lnw-dora"), dok("lnw-kol")])]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await admin("select public.kv_spiegel_angleichen('dokumente', true)");
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("K4-SIGNATUR · Unterschriften von Sakra und Bauüberwacher kommen am Server an, der LN-Manager kommt durch", () => {
  let B;
  it("① sakra : eigene Zone, dann der Bauüberwacher auf ihrem Gerät → am Server « unterschrieben » mit Rückmeldung", async () => {
    B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await B.S.sGet(KEY, []);
    const sa = await B.A.dokumentAblage.unterschreiben("lnw-sig", gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze: EINS() });
    expect(sa.refus, JSON.stringify(sa.refus)).toBeUndefined();
    expect((await serverDok("lnw-sig")).unterschriften.map((u) => u.zone)).toEqual(["sakra"]);
    const zone = B.K.kundenZonen(gabarit)[0];
    const sitzung = B.K.kundenModusSitzung({ dokument: (await B.S.sGet(KEY, [])).find((d) => d.id === "lnw-sig"), zone, person: BERTA, am: new Date().toISOString() });
    const r = await B.K.kundenModusSchreiben({ ablage: B.A.dokumentAblage, dokumentId: "lnw-sig", gabarit, sitzung, person: BERTA, einsaetze: EINS(),
      bild: STRICH, kundenName: "HERR BEISPIEL", angaben: { organisation: "DB InfraGO" }, ereignisId: "ev-bau-1", zeit: new Date().toISOString(),
      warteschlange: B.S.ausstehendeSchreibungen, dokumenteKey: KEY });
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    const s = await serverDok("lnw-sig");
    expect({ zustand: s.zustand, zonen: s.unterschriften.map((u) => u.zone), rueckmeldung: !!(s.rueckmeldung && s.rueckmeldung.dateiId) },
      "am Server : unterschrieben, beide Zonen, Rückmeldung an den LN-Manager")
      .toEqual({ zustand: "unterschrieben", zonen: ["sakra", "auftraggeber"], rueckmeldung: true });
  }, 120000);

  it("② bauueberwacher : seine Unterschrift liegt am Server (Kundenmodus, auf dem Gerät der Sakra), das Gerät sagt « gespeichert », nichts wartet", async () => {
    const s = await serverDok("lnw-sig");
    const k = s.unterschriften.find((u) => u.zone === "auftraggeber");
    expect(k, "die Zone des Bauüberwachers fehlt am Server").toBeTruthy();
    expect({ name: k.name, maId: k.maId, von: k.von, modus: k.modus, ereignisId: k.ereignisId })
      .toEqual({ name: "HERR BEISPIEL", maId: null, von: "Berta Muster", modus: "kundenmodus", ereignisId: "ev-bau-1" });
    expect(dokuQueue(B.S)).toEqual([]);
    // und das Gerät liest ihn frisch so, wie der Server ihn trägt
    const frisch = (await B.S.sGet(KEY, [])).find((d) => d.id === "lnw-sig");
    expect(frisch.unterschriften.map((u) => u.zone)).toEqual(["sakra", "auftraggeber"]);
  }, 60000);

  it("③ lnb : der LN-Manager liest den zurückgekommenen LN und nimmt ihn an — beide Unterschriften als Beweis, Server 200", async () => {
    const L = await geraet(LNB_U, { name: "Lena LN", drole: "lnb" });
    const d = (await L.S.sGet(KEY, [])).find((x) => x.id === "lnw-sig");
    expect(d.zustand, "der LN kommt beim LN-Manager « unterschrieben » an").toBe("unterschrieben");
    G.protokoll.length = 0;
    const a = await L.A.dokumentAblage.akzeptieren("lnw-sig", { von: "Lena LN", grund: "geprüft" });
    expect(a.refus, JSON.stringify(a.refus)).toBeUndefined();
    expect(G.protokoll.filter((p) => p.status >= 400), JSON.stringify(G.protokoll.filter((p) => p.status >= 400))).toEqual([]);
    const s = await serverDok("lnw-sig");
    const ang = s.entscheidungen.filter((x) => x.art === "angenommen").pop();
    expect(ang && ang.beweise).toEqual(["unterschrift:sakra", "unterschrift:auftraggeber"]);
    expect(dokuQueue(L.S)).toEqual([]);
  }, 120000);

  it("④ sakra mit abweichender Kennung : die Unterschrift wird nicht übernommen — das Gerät SAGT es, nichts wartet still", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    await D.S.sGet(KEY, []);
    const r = await D.A.dokumentAblage.unterschreiben("lnw-dora", gabarit, { zone: "sakra", bild: STRICH, person: DORA, einsaetze: EINS() });
    const amServer = (await serverDok("lnw-dora")).unterschriften.length > 0;
    // entweder gespeichert, oder sichtbar abgelehnt — nie « ok » ohne Unterschrift am Server
    expect({ stillVerloren: !r.refus && !amServer }).toEqual({ stillVerloren: false });
    if (!amServer) {
      expect(r.refus.code).toBe("unterschrift_nicht_uebernommen");
      expect(r.refus.text).toMatch(/nicht übernommen/);
    }
    expect(dokuQueue(D.S)).toEqual([]);
  }, 120000);

  it("⑤ Konflikt : fremde Schreibung zwischen Lesen und dokument_setzen — neu gelesen, Fiche neu aufgesetzt, gelandet, nichts wartet", async () => {
    const K5 = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await K5.S.sGet(KEY, []);
    const echt = K5.SB.supabase.rpc;
    let fremd = 0;
    K5.SB.supabase.rpc = function (name, args) {
      if (name === "dokument_setzen" && fremd < 2) {
        fremd += 1;
        const p = (async () => {
          const v = JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
          await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([...v, { id: "fremd-" + fremd, zustand: "Entwurf" }]), KEY]);
          return echt.call(K5.SB.supabase, name, args);
        })();
        return { abortSignal() { return this; }, then: (a, b) => p.then(a, b) };
      }
      return echt.call(K5.SB.supabase, name, args);
    };
    try {
      const sa = await K5.A.dokumentAblage.unterschreiben("lnw-kol", gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze: EINS() });
      expect(sa.refus, JSON.stringify(sa.refus)).toBeUndefined();
      const zone = K5.K.kundenZonen(gabarit)[0];
      const sitzung = K5.K.kundenModusSitzung({ dokument: (await K5.S.sGet(KEY, [])).find((d) => d.id === "lnw-kol"), zone, person: BERTA, am: new Date().toISOString() });
      const r = await K5.K.kundenModusSchreiben({ ablage: K5.A.dokumentAblage, dokumentId: "lnw-kol", gabarit, sitzung, person: BERTA, einsaetze: EINS(),
        bild: STRICH, kundenName: "FRAU BEISPIEL", angaben: { organisation: "DB InfraGO" }, ereignisId: "ev-bau-5", zeit: new Date().toISOString(),
        warteschlange: K5.S.ausstehendeSchreibungen, dokumenteKey: KEY });
      expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    } finally { K5.SB.supabase.rpc = echt; }
    expect(fremd, "zwei fremde Schreibungen haben das Rennen gewonnen").toBe(2);
    const s = await serverDok("lnw-kol");
    expect({ zustand: s.zustand, zonen: s.unterschriften.map((u) => u.zone) }).toEqual({ zustand: "unterschrieben", zonen: ["sakra", "auftraggeber"] });
    const alle = JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value).map((d) => d.id);
    expect(alle, "die fremden Fiches bleiben").toEqual(expect.arrayContaining(["fremd-1", "fremd-2"]));
    expect(dokuQueue(K5.S)).toEqual([]);
  }, 120000);
});
