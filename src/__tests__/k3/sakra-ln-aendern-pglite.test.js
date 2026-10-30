// ============================================================
//  K3-SAKRA-LN-AENDERN · 30.10.2026 (Koordinator #20 6523654296, Punkt 22)
//  « Der Sakra muss den LN (digitalisiert) selbst ändern können, wenn sich an
//  der Baustelle etwas ändert. »
//
//  AUFBAU. PGlite mit ALLEN Migrationen, supabase.js + storage.js ECHT (die
//  PostgREST-Tür in PGlite, w4/_pglite-rest.js), das Tor sakraAendern.js.
//  Wochenplan KW41, Kasten 0 : Berta Muster (150 SA, Sakra), Dora Muster
//  (100 SI). Drei Leistungsnachweise (InfraGO) « gesendet » im Kasten KW41|0.
//
//  ① Berta (Sakra) ändert die Zeit von Dora (bis 15:30 → 17:00) → am Server
//    eine NEUE Fassung v2 (Vorgänger v1, Herkunft « sakra », Verlauf), v1
//    unverändert. ROT ohne 20261031120300 (42501 « nicht angelegt »).
//  ② Neuladen (frisches Gerät) : die Änderung ist da, die Kette hat zwei Fassungen.
//  ③ Nach der Kundenunterschrift : gesperrt — das Tor sagt es, der Server 42501.
//  ④ Dora (MA, nicht Sakra) : das Tor sagt nein, der Server 42501.
//  ⑤ Vom LN-Manager angenommen : gesperrt (Tor und Server).
//  ⑥ Recht im Rechte-Schirm entzogen (role_permissions) : der Server 42501 ;
//    wieder erteilt : es geht.
//  ⑧ ein Dispo-Recht für die Rolle mitarbeiter angehakt : die MA-Wache bleibt scharf.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k3SakraRest || (globalThis.__k3SakraRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k3SakraRest || (globalThis.__k3SakraRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { globalThis.__k3Glocken = [...(globalThis.__k3Glocken || []), ...l]; return l; }, async sende(n) { return n; } },
}));

const OHNE = globalThis.process.env.K3_SAKRA_OHNE === "1";   // « vorher » : alle Migrationen ausser 20261031120300
const MIGRATION = "20261031120300_k3_sakra_ln_aendern.sql";
const BERTA_U = "00000000-0000-4000-8000-0000053a0001";
const DORA_U = "00000000-0000-4000-8000-0000053a0002";
const KEY = "state:dokumente";
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const DORA = { name: "Dora Muster", maId: "ma-dora", drole: "mitarbeiter" };
// Der Wochenplan, wie der Server ihn liest (kompakt) und wie der Client ihn liest.
const WOCHE_SERVER = { tag: "KW41", monday: "2026-10-05T00:00:00.000Z", blocks: [
  { a: "Musterstadt", rn: "R1", t: ["Musterstadt", "", "", "", "", "", ""], d: [["07:00-15:30", "DB InfraGO AG"], null, null, null, null, null, null],
    p: [[["150 SA", "Berta Muster", "", "", "ma-berta", ""]], [["100 SI", "Dora Muster", "", "", "ma-dora", ""]]], m: [] }] };
const WEEKS = [{ tag: "KW41", monday: "2026-10-05T00:00:00.000Z", blocks: [{
  titles: ["Musterstadt", "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-15:30" }],
  pers: [{ perDay: [{ gemeldet: "Berta Muster", maId: "ma-berta", funktion: "150 SA" }] },
         { perDay: [{ gemeldet: "Dora Muster", maId: "ma-dora", funktion: "100 SI" }] }] }] }];
const ZEIT = [{ art: "zelle", tabelle: "blatt1", zeile: 1, feld: "bis", wert: "17:00" }];

const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
/** Ein Schreiben am Tor vorbei (dokument_setzen über PostgREST, als dieses Konto) : was sagt der SERVER ? */
const direkt = async (sub, dok) => {
  const [{ version }] = await admin("select version from public.app_state where key = $1", [KEY]);
  G.sub = sub;
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("dokument_setzen", { p_key: KEY, p_dok: JSON.stringify(dok), p_version: version });
  return error ? { ok: false, code: error.code, message: error.message } : { ok: !!(data && data.ok), r: data };
};
const serverListe = async () => JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
const serverDok = async (id) => (await serverListe()).find((d) => d.id === id);
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-05", name: "Dora Muster" })];

const lsMaps = new Map();
async function geraet(sub, akteur, frisch = false) {
  vi.resetModules();
  G.sub = sub;
  if (frisch || !lsMaps.has(sub)) lsMaps.set(sub, new Map());
  const ls = lsMaps.get(sub);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(akteur);
  const SA = await import("../../lib/dokument/sakraAendern.js");
  const O = await import("../../lib/dokument/objekt.js");
  return { S, SA, O };
}

let gabarit, O;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) if (!OHNE || f !== MIGRATION) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@k3.test'), ($2, 'dora@k3.test')", [BERTA_U, DORA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@k3.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta'), ($2, 'dora@k3.test', 'mitarbeiter', 'mitarbeiter', 'ma-dora')", [BERTA_U, DORA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@k3.test", funktionen: ["150"] }, { id: "ma-dora", name: "Dora Muster", email: "dora@k3.test", funktionen: ["100"] }] })]);
  await admin("insert into public.app_state (key, value, version) values ('plan:week:KW41', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(WOCHE_SERVER)]);
  O = await import("../../lib/dokument/objekt.js");
  const KU = await import("../../lib/kunden.js");
  const LNW = await import("../../lib/lnw.js");
  const r = LNW.lnwEntwurf({ kunde: KU.normKunde({ name: "DB InfraGO AG", lnwTyp: KU.LNW_INFRAGO }),
    periode: LNW.lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstadt", anr: "A-K3-1" } });
  gabarit = r.gabarit;
  const dok = (id, extra = {}) => ({ ...O.neuesDokument({ id, ...r.entwurf, baustelle: "KW41|0", jetzt: "2026-10-05T06:00:00.000Z" }), zustand: "gesendet", ...extra });
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7)", [KEY, JSON.stringify([
    dok("lnw-a"), dok("lnw-b"),
    dok("lnw-n", { entscheidungen: [{ art: "angenommen", am: "2026-10-06T08:00:00.000Z", von: "Lena LN", version: 1, grund: "geprüft" }] }),
  ])]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("K3-SAKRA-LN-AENDERN · der Sakra ändert den LN seiner Baustelle als neue Fassung", () => {
  let v2;
  it("① Berta (Sakra) ändert die Zeit von Dora → am Server eine neue Fassung, die alte bleibt", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await B.S.sGet(KEY, []);
    const r = await B.SA.sakraLnAendern("lnw-a", gabarit, { aenderungen: ZEIT, person: BERTA, weeks: WEEKS });
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    v2 = r.dokument;
    await ruhe();
    expect(B.S.ausstehendeSchreibungen().filter((x) => x && String(x.key).endsWith(KEY)), "nichts hängt in der Warteschlange").toEqual([]);
    const s = await serverDok(v2.id);
    expect(s, "die neue Fassung liegt am Server").toBeTruthy();
    expect(s).toMatchObject({ vorgaenger: "lnw-a", version: 2 });
    expect(s.tabellen.blatt1[1].bis).toBe("17:00");
    expect(JSON.stringify(s.quellen || s.tabellen)).toContain("sakra");
    expect(s.verlauf.some((v) => v.herkunft === "sakra")).toBe(true);
    expect((await serverDok("lnw-a")).tabellen.blatt1[1].bis, "die alte Fassung bleibt").toBe("15:30");
    expect((globalThis.__k3Glocken || []).some((g) => g.typ === "ln_sakra_geaendert" && g.an === "dispo:lnb"), "der LN-Manager sieht es").toBe(true);
  });

  it("② nach dem Neuladen (frisches Gerät) ist die Änderung noch da", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" }, true);
    const liste = await B.S.sGet(KEY, []);
    const neu = liste.find((d) => d.id === v2.id);
    expect(neu && neu.tabellen.blatt1[1].bis).toBe("17:00");
    expect(B.O.versionsKette(liste.map(B.O.normDokument), "lnw-a").map((d) => d.version)).toEqual([1, 2]);
  });

  it("③ nach der Kundenunterschrift ist die Änderung gesperrt (Tor und Server)", async () => {
    const liste = await serverListe();
    const i = liste.findIndex((d) => d.id === v2.id);
    liste[i] = { ...liste[i], unterschriften: [{ zone: "auftraggeber", name: "HERR BEISPIEL", maId: null, zeit: "2026-10-05T16:00:00.000Z",
      bild: "data:image/png;base64,AAAA", von: "Berta Muster", modus: "kundenmodus" }] };
    await admin("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(liste)]);
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" }, true);
    await B.S.sGet(KEY, []);
    const r = await B.SA.sakraLnAendern(v2.id, gabarit, { aenderungen: [{ ...ZEIT[0], wert: "18:00" }], person: BERTA, weeks: WEEKS });
    expect(r.refus && r.refus.code).toBe("sakra_kunde");
    const v3 = O.neueVersion(liste[i], { id: "dok-k3-v3", jetzt: "2026-10-05T17:00:00.000Z", von: "Berta Muster", grund: "x" }).dokument;
    const s = await direkt(BERTA_U, v3);
    expect(s.ok).toBe(false);
    expect(s.code, s.message).toBe("42501");
  });

  it("④ Dora (MA, nicht Sakra dieser Baustelle) : Tor nein, Server 42501", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    await D.S.sGet(KEY, []);
    const r = await D.SA.sakraLnAendern("lnw-b", gabarit, { aenderungen: ZEIT, person: DORA, weeks: WEEKS });
    expect(r.refus && r.refus.code).toBe("sakra_kein_sakra");
    const v = O.neueVersion(await serverDok("lnw-b"), { id: "dok-k3-dora", jetzt: "2026-10-05T17:00:00.000Z", von: "Dora Muster", grund: "x" }).dokument;
    const s = await direkt(DORA_U, v);
    expect(s.code, s.message).toBe("42501");
  });

  it("⑤ vom LN-Manager angenommen : gesperrt (Tor und Server)", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await B.S.sGet(KEY, []);
    const r = await B.SA.sakraLnAendern("lnw-n", gabarit, { aenderungen: ZEIT, person: BERTA, weeks: WEEKS });
    expect(r.refus && r.refus.code).toBe("sakra_angenommen");
    const v = O.neueVersion(await serverDok("lnw-n"), { id: "dok-k3-ang", jetzt: "2026-10-05T17:00:00.000Z", von: "Berta Muster", grund: "x" }).dokument;
    expect((await direkt(BERTA_U, v)).code).toBe("42501");
  });

  it("⑥ das Recht im Rechte-Schirm entzogen : der Server lehnt ab ; wieder erteilt : es geht", async () => {
    const v = O.neueVersion(await serverDok("lnw-b"), { id: "dok-k3-recht", jetzt: "2026-10-05T17:00:00.000Z", von: "Berta Muster", grund: "x" }).dokument;
    await admin("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'ln.sakra_aendern'");
    expect((await direkt(BERTA_U, v)).code).toBe("42501");
    await admin("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ln.sakra_aendern')");
    const s = await direkt(BERTA_U, v);
    expect(s.ok, s.message).toBe(true);
    expect((await serverDok("dok-k3-recht")).vorgaenger).toBe("lnw-b");
  });

  it("⑧ ein Haken für mitarbeiter im Rechte-Schirm (ein Dispo-Recht) schaltet die MA-Wache NICHT ab", async () => {
    // K3-PRÜFER-C #36 6527183266 : vorher genügte eine Zeile ('mitarbeiter', …), und trg_15 war für alle MA aus.
    await admin("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'schreiben.dateien') on conflict do nothing");
    try {
      const v = O.neueVersion(await serverDok("lnw-n"), { id: "dok-k3-haken", jetzt: "2026-10-05T17:00:00.000Z", von: "Dora Muster", grund: "x" }).dokument;
      const s = await direkt(DORA_U, v);
      expect(s.code, s.message).toBe("42501");
      const fremd = { ...(await serverDok("lnw-b")), tabellen: { blatt1: [] } };
      await direkt(DORA_U, fremd);
      expect((await serverDok("lnw-b")).tabellen.blatt1.length, "der Inhalt eines LN bleibt beim MA unverändert").toBeGreaterThan(0);
    } finally {
      await admin("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'schreiben.dateien'");
    }
  });

  it("⑦ der Katalog trägt das Recht mit deutschem Label, Standard mitarbeiter", async () => {
    const [k] = await admin("select label, standard from public.rechte_katalog where recht = 'ln.sakra_aendern'");
    expect(k.label).toMatch(/^Sakra: Leistungsnachweis/);
    expect(k.standard).toEqual(["mitarbeiter"]);
  });
});
