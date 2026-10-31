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
const ohneW = (w) => { if (w && typeof w === "object" && !Array.isArray(w)) { const r = { ...w }; delete r.waechter; return r; } return w; };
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

  //  Entfernen über das Nachsenden. Gemessen am Kopf : die Entfernung kommt in der
  //  KV-Kopie an (0 Verlust) und die Wächter-Zeilen beider berührten Bereiche stehen.
  //  Was NICHT mitkommt, ist die ANKÜNDIGUNG (`ent`) : `nachsenden` gibt `null` weiter
  //  (u8Domaenen.js, und ebenso der KERN in schreibZeile.js#zeilenDomaeneAnmelden) —
  //  die Folge trägt die enge Klausel (n2b) darunter, als Stolperdraht.
  it("(n2) Offline-Geste MIT Entfernen : über die Tür, Wächter-Zeile beider Bereiche, 0 Blob, 0 Verlust", async () => {
    expect(await neu(D, U_ZWEI)).toEqual(U_ZWEI);
    G.protokoll.length = 0;

    //  Die Geste entfernt Haus 2 UND belegt Haus 1 — angekündigt wie die Kaskade (Listen-Wache 3.5.4).
    const e = await offlineGeste(KEY, U_OFFLINE, { entfernen: [HAUS2.id], grund: "U8-Bank N1 Kaskade" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(ganz(KEY), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, KEY), "die Geste liegt in der Schlange").toBe(1);
    expect(await wertVon(KEY), "offline : der Server hat nichts").toEqual(U_ZWEI);

    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(ganz(KEY), "Nachsenden : 0 Blob").toEqual([]);
    expect(rpcs().length, "Nachsenden : über die Tür").toBeGreaterThan(0);
    expect(rpcs().every((x) => x.status === 200), JSON.stringify(rpcs())).toBe(true);
    expect(wartet(S, KEY), "die Schlange ist leer").toBe(0);
    expect(await wertVon(KEY), "die Entfernung ist mitgekommen, 0 Verlust").toEqual(U_OFFLINE);
    expect(await waechterVon(KEY), "die Bereiche beider Häuser sind bewacht").toEqual(
      ["haus:haus nord|weg 1", "haus:haus sued|weg 2", "ma:ma-7"]);
    expect((await zeilen(KEY)).filter((z) => z.teil === "waechter").map((z) => z.eintrag_id),
      "je Bereich eine Wächter-ZEILE").toEqual(["haus:haus nord|weg 1", "haus:haus sued|weg 2", "ma:ma-7"]);
    expect((await zeilen(KEY)).some((z) => z.teil === "" && z.eintrag_id === HAUS.id), "Haus 1 hat seine Zeile").toBe(true);
  });

  //  STOLPERDRAHT (Form wie u8-write-skew-pglite.test.js:228). HEUTE ROT, gemessen :
  //  die Zeile des entfernten Eintrags bleibt in `kv_zeilen` stehen, weil `nachsenden`
  //  die Ankündigung nicht weitergibt (`ent = null`). Die KV-Kopie ist richtig — nur
  //  `kv_zeilen` und die KV-Kopie gehen auseinander (`kv_zeilen_paritaet`).
  //  Wird die Lücke geschlossen, wird DIESE Klausel rot und meldet es.
  it.fails("(n2b) die nachgesendete Entfernung räumt auch die ZEILE (kv_zeilen) — heute nicht (`ent = null`)", async () => {
    await neu(D, U_ZWEI);
    const e = await offlineGeste(KEY, U_OFFLINE, { entfernen: [HAUS2.id], grund: "U8-Bank N1 Stolperdraht" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    await S.ausstandSenden();
    expect(await wertVon(KEY), "die KV-Kopie ist richtig").toEqual(U_OFFLINE);
    //  Hier und nur hier wird sie rot :
    expect((await zeilen(KEY)).filter((z) => z.teil === "" && z.eintrag_id === HAUS2.id),
      "die Zeile des entfernten Eintrags ist weg").toEqual([]);
    const zp = await zeilenParitaet(D.domaene);
    expect(zp.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(zp.p)).toBe(true);
  });
});

describe("U8 · N1 · eine von der Listen-Wache bewachte D8-Liste (state:dokumentregister_zeiger)", () => {
  const DZ = u8Domaene("state:dokumentregister_zeiger");
  const ersterId = () => { const w = musterWert(DZ), h = hauptTeil(DZ); return (h.pfad === null ? w : w[h.pfad])[0].id; };

  //  Gemessen am Kopf : das Nachsenden wird BENANNT verweigert (RPC 400
  //  `schrumpfen_verboten`, Listen-Wache 28.10.2026), die Geste bleibt in der Schlange,
  //  Wert und Zeilen unverändert, 0 Blob. Diese Klausel fragt die Eigenschaft, die
  //  zählt, und bleibt grün, wenn die Lücke geschlossen wird : nie still verloren.
  it("(n3) die nachgesendete Entfernung kommt durch ODER wird benannt zurückgehalten — nie still verloren, 0 Blob", async () => {
    const ziel = musterWert(DZ, { weg: [1], 2: { notiz: "kaskade" } });
    const weg = ersterId();
    await neu(DZ, musterWert(DZ));
    const vorher = await zeilen(DZ.key);
    G.protokoll.length = 0;
    const e = await offlineGeste(DZ.key, ziel, { entfernen: [weg], grund: "U8-Bank N1 Listen-Wache" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(ganz(DZ.key), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, DZ.key), "die Geste liegt in der Schlange").toBe(1);

    G.protokoll.length = 0;
    await S.ausstandSenden().then((r) => r, (x) => x);
    expect(ganz(DZ.key), "Nachsenden : 0 Blob").toEqual([]);
    const jetzt = await wertVon(DZ.key), reihen = await zeilen(DZ.key);
    const durch = JSON.stringify(jetzt) === JSON.stringify(ziel) && !reihen.some((z) => z.eintrag_id === weg);
    const gehalten = wartet(S, DZ.key) === 1 && JSON.stringify(jetzt) === JSON.stringify(musterWert(DZ))
      && JSON.stringify(reihen) === JSON.stringify(vorher);
    expect(durch || gehalten, "durch oder benannt gehalten, nichts still verloren : "
      + JSON.stringify({ wartet: wartet(S, DZ.key), rpcs: rpcs().map((x) => x.status + " " + (x.fehler || "ok")) })).toBe(true);
  });

  //  STOLPERDRAHT. HEUTE ROT, gemessen : die angekündigte Entfernung geht beim
  //  Nachsenden NICHT mit (`ent = null`), die Listen-Wache verweigert
  //  (`schrumpfen_verboten`) und die Geste kommt von selbst nicht durch.
  it.fails("(n3b) die angekündigte Entfernung kommt beim Nachsenden durch — heute nicht (Listen-Wache verweigert)", async () => {
    const ziel = musterWert(DZ, { weg: [1], 2: { notiz: "kaskade" } });
    const weg = ersterId();
    await neu(DZ, musterWert(DZ));
    const e = await offlineGeste(DZ.key, ziel, { entfernen: [weg], grund: "U8-Bank N1 Stolperdraht" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    await S.ausstandSenden().then((r) => r, (x) => x);
    //  Hier und nur hier wird sie rot :
    expect(await wertVon(DZ.key), "die Entfernung ist angekommen").toEqual(ziel);
    expect(wartet(S, DZ.key), "die Schlange ist leer").toBe(0);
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
      expect(wartet(S, d.key), "die Schlange ist leer").toBe(0);
      expect(await wertVon(d.key), "0 Verlust").toEqual(ziel);
      const zp = await zeilenParitaet(d.domaene);
      expect(zp.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(zp.p)).toBe(true);
    });
  }
});
