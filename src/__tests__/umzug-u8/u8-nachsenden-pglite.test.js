// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — N1 ZU FEHLER 89 (#43 6543630748,
//  K1-PRÜFER-R31 ; Fall FEHLER 95, #43 6544385392) : DAS NACHSENDEN.
//
//  R31s Auflage N1, wörtlich : « Die Bank muss eine Klausel für `nachsenden`
//  bekommen: Offline-Geste einer Wächter-Domäne, dann Nachsenden → über die
//  Tür, mit Wächter-Zeile, 0 Blob, und die Mutation „`nachsenden` raus“ muss
//  rot werden. Heute fängt keine D8-Bank das ab. Fehlt `nachsenden`, fällt die
//  Schlange auf den heutigen Blob-Replay (CAS) zurück. Daten gehen dabei nicht
//  verloren, aber der v2-Fix (D5 e) ginge unbemerkt verloren. »
//
//  Der Weg, den diese Bank bewacht (KERN v2, D5 e) :
//    sSet → storage.js `zeilenTuerInDerSchlange` : die Tür antwortet
//    ZEILE_WARTET (Netz weg) → die Geste bleibt in der Schlange, MIT der Basis
//    der Zeile (`zeileBasis`) → `ausstandSenden` ruft `zeilenTuerNachsenden`
//    → u8Anmelden.nachsenden → `mitWaechter(d, basis, wert, null)` →
//    `zeileSchreiben` : je Entität eine Zeile, dazu die Wächter-Zeilen.
//  Fehlt `nachsenden`, gibt `zeilenTuerNachsenden` false zurück und die
//  Schlange schreibt den GANZEN Wert (CAS des Schlüssels) — genau das fängt
//  « 0 Blob » hier ab.
//
//  Bühne : _zwei-geraete.js (PGlite, ALLE Migrationen, supabase.js +
//  storage.js echt). Das Netz fällt NUR auf der Tür aus (die RPC antwortet
//  « Failed to fetch », ohne Code — `netzFehler()` in lib/schreibZeile.js) ;
//  der Browser weiß es nicht (navigator.onLine bleibt true), genau der Zweig,
//  den der KERN ZEILE_WARTET nennt.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile as zeileRoh, ganz, nachweis, roh, admin } from "./_zwei-geraete.js";
import { U8_DOMAENEN, U8_ANGEMELDET, u8Teile, u8Domaene } from "../../lib/umzug/u8Domaenen.js";

vi.setConfig({ testTimeout: 180000 });

//  Das Netz der TÜR : `H.netzAus` lässt jede RPC mit « Failed to fetch »
//  antworten (kein Code → netzFehler() → ZEILE_WARTET). Die Tische bleiben
//  erreichbar : eine Blob-Schreibung in diesem Fenster wäre sichtbar, nicht
//  stumm — die Bank soll sie sehen können.
const H = vi.hoisted(() => ({ netzAus: false, versuche: 0 }));
vi.mock("@supabase/supabase-js", async () => {
  const echt = (await import("../w4/_pglite-rest.js")).supabaseModul();
  const netz = () => { const p = { abortSignal() { return p; },
    then: (ok, nein) => Promise.resolve({ data: null, error: { message: "Failed to fetch", code: "" }, status: 0 }).then(ok, nein) }; return p; };
  return { createClient: (...a) => {
    const c = echt.createClient(...a);
    return { ...c, rpc: (n, args) => { if (!H.netzAus) return c.rpc(n, args); H.versuche++; return netz(); } };
  } };
});

/** Der KV-Wert ohne die Wächter-Zeilen (die prüft diese Bank eigens). */
const ohneW = (w) => { if (w && typeof w === "object" && !Array.isArray(w)) { const { waechter, ...r } = w; return r; } return w; };
const wertVon = async (k) => ohneW((await zeileRoh(k)).wert);
const waechterVon = async (k) => { const w = (await zeileRoh(k)).wert; return Object.keys((w && w.waechter) || {}).sort(); };
const zeilen = (k) => admin("select teil, eintrag_id from public.kv_zeilen where schluessel = $1 order by 1, 2", [k]);
const rpcs = () => G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen");
const wartet = (S, k) => S.ausstehendeSchreibungen().filter((e) => (e.key || e) === k).length;

async function zeilenParitaet(domaene) {
  const p = (await roh("select public.kv_zeilen_paritaet($1) as r", [domaene]))[0].r;
  return { p, gut: p.abweichend === 0 && p.fehlen_in_zeilen === 0 && p.zeilen === p.kv_eintraege };
}
async function spiegelParitaet(domaene) {
  const p = (await roh("select public.kv_spiegel_angleichen($1, false) as r", [domaene]))[0].r.paritaet;
  return { p, schlecht: ["fehlt", "ueberzaehlig", "abweichend", "unlesbar", "ohne_id"].filter((k) => Number(p[k] || 0) !== 0) };
}

// ---- Muster-Werte (erfunden) ----
const HAUS = { id: "u8n-h1", name: "Haus Nord", adresse: "Weg 1", belegungen: [] };
const HAUS2 = { id: "u8n-h2", name: "Haus Sued", adresse: "Weg 2", belegungen: [] };
const BEWOHNT = { ...HAUS, belegungen: [{ id: "u8n-b1", maId: "MA-7", name: "Nour" }] };
const U_START = { unterkuenfte: [HAUS] };
const U_OFFLINE = { unterkuenfte: [BEWOHNT] };
const U_ZWEI = { unterkuenfte: [HAUS, HAUS2] };

/** Startwert je Domäne der Reihe (a) : zwei Entitäten im Hauptteil. */
const hauptTeil = (d) => u8Teile(d).find((t) => t.form !== "wert") || d.teile.find((t) => t.form !== "wert");
const nurWert = (d) => !u8Teile(d).some((t) => t.form !== "wert");
const EXTRA = {
  dokumentationen: (i) => ({ nummer: "DOK-N1-" + i, abteilungId: "a", art: "x", schluessel: "s" + i, erstelltAm: "2026-10-0" + i + "T08:00:00.000Z" }),
  dokumentregister: (i) => ({ kategorie: "k", typ: "t", name: "Register " + i, versionen: [], erstelltAm: "2026-10-0" + i + "T08:00:00.000Z" }),
  dokumentregister_zeiger: (i) => ({ wurzel: "u8n-reg-" + i, ziel: { art: "person", id: "p" + i }, rolle: "betrifft", gesetztAm: "2026-10-0" + i + "T08:00:00.000Z" }),
  unterkunft_entscheidungen: (i) => ({ mitarbeiterRef: "ma" + i, baustelle: "BS-" + i, von: "2026-10-01", bis: "2026-10-05" }),
  unterkunft: (i) => ({ name: "Haus " + i, adresse: "Weg " + i, belegungen: [] }),
  unterkunft_vertraege: (i) => ({ unterkunftId: "u" + i }),
  unterkunft_zahlungen: (i) => ({ unterkunftId: "u" + i, monat: "2026-1" + i }),
  unterkunft_zuordnungen: (i) => ({ unterkunftId: "u" + i }),
  fahrgemeinschaft: (i) => ({ datum: "2026-10-0" + i, baustelle: "BS-" + i, fahrerId: "MA-" + i, mitfahrer: [] }),
  fahrgemeinschaften: (i) => ({ datum: "2026-10-0" + i, baustelle: "BS-" + i, fahrer: { maId: "MA-" + i }, mitfahrer: [] }),
  fahrgemeinschaft_probleme: (i) => ({ fgId: "fg" + i }),
  notation: (i) => ({ quelle: "q" + i, refId: "r" + i, mitarbeiterId: "MA-" + i }),
};
const WERT_FELD = { stand: "2026-10-01T00:00:00.000Z", v: 1, sortFeld: "name", sortRichtung: "auf", kategorien: null, regeln: null };
const ID_FELD = { abIso: (i) => "2026-10-0" + i, am: (i) => "2026-10-0" + i + "T08:00:00.000Z", art: () => "schreiben_beim_laden", wurzel: (i, d) => "u8n-" + d + "-" + i };

function entitaet(d, t, i, extra = {}) {
  const e = { ...(EXTRA[d.domaene] ? EXTRA[d.domaene](i) : {}), notiz: "start" };
  const ids = t.id == null ? ["id"] : Array.isArray(t.id) ? t.id : [t.id];
  for (const f of ids) if (e[f] == null) e[f] = ID_FELD[f] ? ID_FELD[f](i, d.domaene) : "u8n-" + d.domaene + "-" + t.teil + i;
  return { ...e, ...extra };
}
function musterWert(d, aend = {}) {
  const haupt = hauptTeil(d);
  const samm = (t) => {
    const nr = [1, 2].filter((i) => t !== haupt || !(aend.weg || []).includes(i));
    const mk = (i) => (t.form === "objekt" && t.pfad === null ? { notiz: "start", ...(t === haupt ? aend[i] || {} : {}) }
      : entitaet(d, t, i, t === haupt ? aend[i] || {} : {}));
    return t.form === "objekt" ? Object.fromEntries(nr.map((i) => ["k" + i, mk(i)])) : nr.map(mk);
  };
  if (haupt.pfad === null) return samm(haupt);
  const o = {};
  for (const t of d.teile) o[t.pfad] = t.form === "wert" ? WERT_FELD[t.pfad] : t === haupt ? samm(t) : t.form === "objekt" ? {} : [];
  if (d.domaene === "dokumentationen") o.zaehler = { "akte|2026": 2 };
  return o;
}

let S, start;
/** Startwert, Schalter EIN, kv_zeilen frisch aus dem KV (Runbook), A liest frisch. */
async function neu(d, w) {
  await admin("delete from public.kv_zeilen where schluessel = $1", [d.key]);
  const r = await start(d.key, d.domaene, true, w);
  await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d.domaene]);
  return r;
}
/** Eine Geste, während die Tür kein Netz hat : sie muss angenommen werden und warten. */
async function offlineGeste(key, ziel, optionen) {
  H.netzAus = true; H.versuche = 0;
  try { return await S.sSet(key, ziel, optionen).then(() => null, (x) => x); }
  finally { H.netzAus = false; }
}

beforeAll(async () => {
  const werte = Object.fromEntries(U8_DOMAENEN.map((d) => [d.key, musterWert(d)]));
  werte["state:unterkunft"] = U_START;
  ({ S, start } = await buehne({ domaenen: U8_DOMAENEN.map((d) => d.domaene), werte }));
  await import("../../lib/umzug/u8Domaenen.js");   // Anmeldung Client (wie main.jsx)
}, 600000);
afterAll(abbau);

describe("U8 · N1 (R31 #43 6543630748) · Nachsenden einer Wächter-Domäne", () => {
  const D = u8Domaene("state:unterkunft");
  const KEY = D.key;

  it("(n1) Offline-Geste, dann Nachsenden → über die Tür, mit Wächter-Zeile, 0 Blob", async () => {
    expect(await neu(D, U_START)).toEqual(U_START);
    const vorher = await zeilen(KEY);
    G.protokoll.length = 0;

    //  ① Das Netz der Tür fällt aus : die Geste wird angenommen und wartet.
    const e = await offlineGeste(KEY, U_OFFLINE);
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(H.versuche, "die Tür wurde versucht (ZEILE_WARTET)").toBeGreaterThan(0);
    expect(ganz(KEY), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, KEY), "die Geste liegt in der Schlange").toBe(1);
    expect(await wertVon(KEY), "offline : der Server hat nichts").toEqual(U_START);
    expect(await zeilen(KEY), "offline : keine neue Zeile").toEqual(vorher);

    //  ② Das Netz ist zurück : das Nachsenden geht über die TÜR, nicht über den Blob.
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(ganz(KEY), "Nachsenden : 0 Blob (N1)").toEqual([]);
    expect(rpcs().length, "Nachsenden : über die Tür (kv_zeilen_setzen)").toBeGreaterThan(0);
    expect(rpcs().every((p) => p.status === 200), JSON.stringify(rpcs())).toBe(true);
    expect(wartet(S, KEY), "die Schlange ist leer").toBe(0);
    expect(await wertVon(KEY), "0 Verlust").toEqual(U_OFFLINE);
    expect(await waechterVon(KEY), "die Wächter-Zeilen der berührten Bereiche").toEqual(["haus:haus nord|weg 1", "ma:ma-7"]);
    expect(await zeilen(KEY), "je Entität und je Bereich eine Zeile").toEqual([
      { teil: "", eintrag_id: "u8n-h1" },
      { teil: "waechter", eintrag_id: "haus:haus nord|weg 1" },
      { teil: "waechter", eintrag_id: "ma:ma-7" },
    ]);
    const zp = await zeilenParitaet(D.domaene);
    expect(zp.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(zp.p)).toBe(true);
    const sp = await spiegelParitaet(D.domaene);
    expect(sp.schlecht, "KV-Kopie = Spiegel " + JSON.stringify(sp.p)).toEqual([]);
  });

  it("(n2) Offline-Geste mit Entfernen (Kaskade) : das Nachsenden nimmt die Entfernung mit, mit Wächter-Zeile, 0 Blob", async () => {
    expect(await neu(D, U_ZWEI)).toEqual(U_ZWEI);
    G.protokoll.length = 0;

    //  Die Geste entfernt Haus 2 UND belegt Haus 1 — angekündigt wie die Kaskade (Listen-Wache 3.5.4).
    const e = await offlineGeste(KEY, U_OFFLINE, { entfernen: [HAUS2.id], grund: "U8-Bank N1 Kaskade" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(ganz(KEY), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, KEY), "die Geste liegt in der Schlange").toBe(1);
    expect((await zeilen(KEY)).some((z) => z.eintrag_id === HAUS2.id), "offline : Haus 2 steht noch").toBe(true);

    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(ganz(KEY), "Nachsenden : 0 Blob").toEqual([]);
    expect(rpcs().length, "Nachsenden : über die Tür").toBeGreaterThan(0);
    expect(await wertVon(KEY), "die Entfernung ist mitgekommen, 0 Verlust").toEqual(U_OFFLINE);
    expect(await zeilen(KEY), "die Zeile von Haus 2 ist weg, die Bereiche beider Häuser sind bewacht").toEqual([
      { teil: "", eintrag_id: "u8n-h1" },
      { teil: "waechter", eintrag_id: "haus:haus nord|weg 1" },
      { teil: "waechter", eintrag_id: "haus:haus sued|weg 2" },
      { teil: "waechter", eintrag_id: "ma:ma-7" },
    ]);
    const zp = await zeilenParitaet(D.domaene);
    expect(zp.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(zp.p)).toBe(true);
  });

  it("(n3) SONDE Listen-Wache", async () => {
    const dz = u8Domaene("state:dokumentregister_zeiger");
    const w = musterWert(dz), h = hauptTeil(dz);
    const samm = h.pfad === null ? w : w[h.pfad];
    await neu(dz, w);
    const ziel = musterWert(dz, { weg: [1], 2: { notiz: "kaskade" } });
    G.protokoll.length = 0;
    const e1 = await offlineGeste(dz.key, ziel, { entfernen: [samm[0].id], grund: "U8-Bank N1 Sonde" });
    const mess = { geste: nachweis(e1), wartet: wartet(S, dz.key), blobOffline: ganz(dz.key).length };
    G.protokoll.length = 0;
    const e2 = await S.ausstandSenden().then((r) => r, (x) => "WURF " + nachweis(x));
    mess.senden = typeof e2 === "string" ? e2 : JSON.stringify(e2);
    mess.blobNach = ganz(dz.key).length;
    mess.rpcs = rpcs().map((p) => p.status + " " + (p.fehler || "ok"));
    mess.wartetNach = wartet(S, dz.key);
    mess.wert = JSON.stringify(await wertVon(dz.key));
    mess.zeilen = (await zeilen(dz.key)).map((z) => z.teil + "/" + z.eintrag_id);
    expect(JSON.stringify(mess)).toBe("SONDE");
  });
});

describe("U8 · N1 · das Nachsenden gilt für JEDE angemeldete D8-Domäne", () => {
  for (const d of U8_ANGEMELDET.filter((x) => !nurWert(x))) {
    it(`(n4) ${d.domaene} : Offline-Geste → Nachsenden über die Tür, 0 Blob, 0 Verlust`, async () => {
      await neu(d, musterWert(d));
      const ziel = musterWert(d, { 2: { notiz: "offline" } });
      G.protokoll.length = 0;
      const e = await offlineGeste(d.key, ziel);
      expect(nachweis(e), "offline : angenommen").toBeNull();
      expect(ganz(d.key), "offline : KEINE Blob-Schreibung").toEqual([]);
      expect(wartet(S, d.key), "in der Schlange").toBe(1);
      G.protokoll.length = 0;
      await S.ausstandSenden();
      expect(ganz(d.key), "Nachsenden : 0 Blob (N1)").toEqual([]);
      expect(rpcs().length, "Nachsenden : über die Tür").toBeGreaterThan(0);
      expect(wartet(d.key ? S : S, d.key), "die Schlange ist leer").toBe(0);
      expect(await wertVon(d.key), "0 Verlust").toEqual(ziel);
      const zp = await zeilenParitaet(d.domaene);
      expect(zp.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(zp.p)).toBe(true);
    });
  }
});
