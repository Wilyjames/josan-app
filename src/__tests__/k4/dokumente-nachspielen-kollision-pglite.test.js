// ============================================================
//  K4-NACHSPIELEN · 30.10.2026 (HOTFIX r363.1, Deploy #43 6521686695,
//  Koordinator 6521707570) — DER REJEU DER WARTESCHLANGE FÜR state:dokumente
//  WARF « KOLLISION », SOBALD SICH DIE LISTE BEWEGT HATTE.
//
//  AUFBAU wie signatur-speichern-pglite : PGlite mit ALLEN Migrationen,
//  supabase.js + storage.js + ablage.js + kundenmodus.js ECHT. Prod-Stand :
//  `ext28_dokumente_cas_modus()` = « schluessel » (read_from["dokumente:cas"]
//  NICHT gesetzt). Ein Gerät (Sakra, Mitarbeiterin) unterschreibt OHNE Netz :
//  die Schreibung steht in der Warteschlange, mit der Version der GANZEN
//  Liste. Danach schreiben andere auf state:dokumente, dann kommt das Netz
//  wieder und die Warteschlange wird nachgesendet (`ausstandSenden`).
//
//  URSACHE (rot auf cdf40d531). `dokumenteNachspielen` (storage.js) warf
//  « Kollision », sobald die Version der Liste nicht mehr die beim Einreihen
//  war — VOR jedem Serveraufruf. Bei ~1 Version je Minute landete eine
//  eingereihte Unterschrift praktisch nie ; « 1 Änderung wartet » blieb.
//
//  ① fremde Fiche   : eine fremde Schreibung auf einer ANDEREN Fiche hebt die
//                     Version zwischen Einreihen und Rejeu → der Rejeu landet,
//                     die fremde Änderung bleibt, die Warteschlange ist leer.
//  ② dieselbe Fiche : eine fremde Änderung an GENAU dieser Fiche → Kollision
//                     bleibt : die fremde Änderung wird nicht überschrieben,
//                     die Unterschrift geht nicht still verloren (sie steht
//                     weiter in der Warteschlange oder im Überschrieben-Protokoll).
//  ②b dieselbe Kette: eine neue Version derselben Kette ist am Server geboren
//                     → Kollision bleibt wie ②.
//  ③ mehrere        : drei fremde Schreibungen hintereinander → landet.
//  ④ Kundenmodus    : die Unterschrift des Bauüberwachers (Kundenmodus auf dem
//                     Gerät der Sakra) wird eingereiht, eine fremde Schreibung
//                     folgt → sie landet nach dem Rejeu (braucht Migration 99500).
//  ⑥ (Koordinator)  : Sakra-Unterschrift eingereiht, ZWEI fremde Versionen auf
//                     anderen Fichen, der Rejeu landet, die Warteschlange ist leer.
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

/** Die Fälle, je CAS-Modus des Servers : « fiche » (Prod seit 30.10. 11:45Z) und « schluessel » (Rollback). */
function faelle(modus) {
  const id = (n) => `lnw-${modus}-${n}`;
  describe(`Modus ${modus}`, () => {
    beforeAll(async () => {
      await modusSetzen(modus);
      expect((await admin("select public.ext28_dokumente_cas_modus() as m"))[0].m).toBe(modus);
    });

    it("① fremde Schreibung auf einer ANDEREN Fiche zwischen Einreihen und Rejeu → der Rejeu landet", async () => {
      leeren();
      const D = await geraet();
      await eingereiht(D, id(1));
      const v0 = await version();
      await fremdeFiche(modus + 1);
      expect(await version()).toBe(v0 + 1);
      const r = await D.S.ausstandSenden();
      expect((await serverDok(id(1))).unterschriften.map((u) => u.zone), JSON.stringify(r)).toEqual(["sakra"]);
      expect((await serverDok("fremd-" + modus + 1)).notiz, "die fremde Fiche bleibt").toBe("andere Fiche " + modus + 1);
      expect(dokuQueue(D.S)).toEqual([]);
    }, 120000);

    it("② fremde Änderung an DERSELBEN Fiche → Kollision bleibt, nichts überschrieben, sichtbar statt still verloren", async () => {
      leeren();
      const D = await geraet();
      await eingereiht(D, id(2));
      await fremd((v) => v.map((d) => (d.id === id(2) ? { ...d, bemerkung: "fremd geändert" } : d)));
      const r = await D.S.ausstandSenden();
      const s = await serverDok(id(2));
      expect(s.bemerkung, "die fremde Änderung bleibt").toBe("fremd geändert");
      expect(s.unterschriften || [], "die alte Fiche wird nicht darübergeschrieben").toEqual([]);
      expect({ zurueckgehalten: r.zurueckgehalten, abbruch: r.abbruchGrund, sichtbar: D.S.teilAbgelehnteSchreibungen().map((x) => x.key) },
        "die Unterschrift wartet SICHTBAR (Leiste : « Eingabe konnte nicht gesendet werden »), begrenzt (Pause 5 min)")
        .toEqual({ zurueckgehalten: 1, abbruch: "kollision", sichtbar: [KEY] });
      const r2 = await D.S.ausstandSenden();
      expect(r2.gesendet, "keine Endlosschleife : in der Pause wird nichts erneut gesendet").toBe(0);
    }, 120000);

    it("②b eine neue Version DERSELBEN Kette ist am Server geboren → Kollision bleibt", async () => {
      leeren();
      const D = await geraet();
      await eingereiht(D, id("2b"));
      await fremd((v) => [...v, { ...v.find((d) => d.id === id("2b")), id: id("2b") + "-v2", wurzel: id("2b"), vorgaenger: id("2b"), version: 2, zustand: "Entwurf" }]);
      const r = await D.S.ausstandSenden();
      expect((await serverDok(id("2b"))).unterschriften || []).toEqual([]);
      expect({ abbruch: r.abbruchGrund, sichtbar: D.S.teilAbgelehnteSchreibungen().length }).toEqual({ abbruch: "kollision", sichtbar: 1 });
    }, 120000);

    it("③ drei fremde Schreibungen hintereinander → der Rejeu landet trotzdem", async () => {
      leeren();
      const D = await geraet();
      await eingereiht(D, id(3));
      for (const n of [1, 2, 3]) await fremdeFiche(modus + "3" + n);
      await D.S.ausstandSenden();
      expect((await serverDok(id(3))).unterschriften.map((u) => u.zone)).toEqual(["sakra"]);
      expect((await serverListe()).map((d) => d.id)).toEqual(expect.arrayContaining([1, 2, 3].map((n) => "fremd-" + modus + "3" + n)));
      expect(dokuQueue(D.S)).toEqual([]);
    }, 120000);

    it("④ Kundenmodus : die Unterschrift des Bauüberwachers wird eingereiht und landet nach einer fremden Schreibung", async () => {
      leeren();
      const D = await geraet();
      await D.S.sGet(KEY, []);
      const sa = await D.A.dokumentAblage.unterschreiben(id(4), gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze: EINS() });
      expect(sa.refus, JSON.stringify(sa.refus)).toBeUndefined();
      const zone = D.K.kundenZonen(gabarit)[0];
      const sitzung = D.K.kundenModusSitzung({ dokument: (await D.S.sGet(KEY, [])).find((d) => d.id === id(4)), zone, person: BERTA, am: new Date().toISOString() });
      const zurueck = funkloch(D.SB, 1);
      try {
        await D.K.kundenModusSchreiben({ ablage: D.A.dokumentAblage, dokumentId: id(4), gabarit, sitzung, person: BERTA, einsaetze: EINS(),
          bild: STRICH, kundenName: "HERR BEISPIEL", angaben: { organisation: "DB InfraGO" }, ereignisId: "ev-nach-" + modus, zeit: new Date().toISOString(),
          warteschlange: D.S.ausstehendeSchreibungen, dokumenteKey: KEY });
      } finally { zurueck(); }
      expect(dokuQueue(D.S).length, "die Kundenunterschrift steht in der Warteschlange").toBe(1);
      await fremdeFiche(modus + 4);
      await D.S.ausstandSenden();
      const s = await serverDok(id(4));
      expect({ zustand: s.zustand, zonen: s.unterschriften.map((u) => u.zone) }).toEqual({ zustand: "unterschrieben", zonen: ["sakra", "auftraggeber"] });
      expect(dokuQueue(D.S)).toEqual([]);
    }, 120000);

    it("⑥ Sakra-Unterschrift eingereiht, ZWEI fremde Versionen auf anderen Fichen → der Rejeu landet, die Warteschlange ist leer", async () => {
      leeren();
      const D = await geraet();
      await eingereiht(D, id(6));
      await fremdeFiche(modus + 61);
      await fremdeFiche(modus + 62);
      await D.S.ausstandSenden();
      expect((await serverDok(id(6))).unterschriften.map((u) => u.zone)).toEqual(["sakra"]);
      expect((await serverListe()).map((d) => d.id)).toEqual(expect.arrayContaining(["fremd-" + modus + 61, "fremd-" + modus + 62]));
      expect(dokuQueue(D.S)).toEqual([]);
    }, 120000);
  });
}

describe("K4-NACHSPIELEN · der Rejeu von state:dokumente wirft nicht mehr bei einer bloßen Versionsänderung", () => {
  faelle("fiche");
  faelle("schluessel");
});
