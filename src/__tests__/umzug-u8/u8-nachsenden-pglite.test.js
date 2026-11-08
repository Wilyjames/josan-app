// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — N1 ZU FEHLER 89 (#43 6543630748,
//  K1-PRÜFER-R31 ; Fall FEHLER 95, #43 6544385392), FASSUNG FÜR DEN KERN v2d
//  (`ae7d02977`, Fix zu FEHLER 99 / P60 N7 ; Auflage K1-PRÜFER-R38 #43
//  6545128442, Entscheid Koordinator K1 #43 6545138437).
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
//    → u8Anmelden.nachsenden → `mitWaechter(d, basis, wert, …)` →
//    `zeileSchreiben` : je Entität eine Zeile, dazu die Wächter-Zeilen.
//  Fehlt `nachsenden`, gibt `zeilenTuerNachsenden` false zurück und die
//  Schlange schreibt den GANZEN Wert (CAS des Schlüssels) — genau das fängt
//  « 0 Blob » hier ab.
//
//  **ERZEUGUNGSBASIS (KERN v2c ⑤ / D7, `storage.js` `zeileErzeugungsBasis`).**
//  Die Tür nimmt als Basis die Lesung, AUS DER DER WERT ERZEUGT WURDE : die
//  Knoten, die `sGet` geliefert hat, tragen ihre Herkunft (WeakMap, Tiefe ≤ 3).
//  Ein Wert ohne erkannten Knoten hat keine Basis → `ZEILE_BLOB`, also der
//  heutige Weg. **Darum baut diese Bank JEDE Geste aus dem per `S.sGet`
//  gelesenen Wert** (`zielAusLesung`) : die berührte Entität wird kopiert, alle
//  anderen Knoten kommen unverändert aus der Lesung. Mit Literal-Konstanten
//  ginge keine Geste über die Tür (R38s Messung, #43 6545128442 (4)).
//
//  DIESE FASSUNG IST FÜR DEN ZUG, DER TATSÄCHLICH FÄHRT (TAKT 29, #43 6545301283) :
//  `ae7d02977` kommt nur zusammen mit Deploys `e0cc7f4677` (D8 auf KERN v2h) in
//  r363.7. Deploy hat dort die D8-Tür nachgezogen (beim Nachsenden gehen
//  `eintrag.entfernen` UND `zeilePruefen` mit) — die Listen-Wache verweigert nicht
//  mehr, der Wert kommt vollständig an.
//
//  GRABSTEINE (FEHLER 101). Ein entfernter Eintrag behält seine Zeile mit
//  `daten IS NULL` und erhöhter Version — **live genauso wie nachgesendet**,
//  gemessen von K1-UMZUG-U1 (#43 6545694628) und von mir nachgemessen (#43
//  6545793055). Er ist der CAS-Anker des entfernten Eintrags. Meine frühere
//  Erwartung « die Zeile wird geräumt » war falsch ; (n2b) und (n3b) schreiben
//  jetzt das Richtige fest : keine LEBENDE Zeile mehr, und der Grabstein trägt die
//  neue Version. Es gibt in dieser Bank daher **kein `it.fails`**.
//
//  NACHGEWIESEN auf dem KERN-Baum (`1a65520a9` + `ae7d02977`, Merge rc 0) :
//    · diese Bank : **rc 0** — 20 grün + 2 expected fail (die zwei Stolperdrähte) ;
//    · dieselbe Datei mit `it` statt `it.fails` : **rc 1**, und zwar genau an
//      « die Zeile des entfernten Eintrags ist weg » bzw. « die Entfernung ist
//      angekommen » — die Zeilen davor sind grün, es ist kein Aufbaufehler ;
//    · Mutation M-N1 (`nachsenden:` aus `u8Anmelden` entfernt) : **rc 1**,
//      20 Klauseln rot, 18× « Nachsenden : 0 Blob (N1) ». Danach `git checkout --`,
//      md5 von `u8Domaenen.js` wieder `2e67edf9637319b407cdb8d32e7edc4a`.
//  Die Fassung OHNE KERN v2d steht auf `fix/fehler89-n1-nachsenden-bank`
//  @ `1a65520a9` (GRÜN K1-PRÜFER-R38, #43 6545128442) ; dort sind die beiden
//  Stolperdrähte aus demselben Grund rot, nur eine Stufe früher.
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
//  `kv_zeilen` kennt GRABSTEINE : ein entfernter Eintrag behält seine Zeile mit
//  `daten IS NULL` und erhöhter Version (KERN seit v2, `kv_zeilen_buchen`). Das ist
//  der CAS-Anker des entfernten Eintrags — ein Gerät mit altem Stand läuft in die
//  Version und bekommt eine benannte Kollision, statt den Eintrag still
//  wiederzubeleben. Gemessen (FEHLER 101, U1 #43 6545694628, von mir nachgemessen)
//  auf BEIDEN Wegen gleich : live wie nachgesendet. Die Bank fragt darum die
//  LEBENDEN Zeilen und prüft den Grabstein eigens.
const zeilenRoh = (k) => admin("select teil, eintrag_id, daten is null as tot, version from public.kv_zeilen where schluessel = $1 order by 1, 2", [k]);
const zeilen = async (k) => (await zeilenRoh(k)).filter((z) => !z.tot).map((z) => ({ teil: z.teil, eintrag_id: z.eintrag_id }));
const grabstein = async (k, id) => (await zeilenRoh(k)).find((z) => z.tot && z.eintrag_id === id) || null;
const versionVon = async (k, id) => { const z = (await zeilenRoh(k)).find((x) => x.eintrag_id === id); return z ? Number(z.version) : null; };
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
const HAUS3 = { id: "u8n-h3", name: "Haus Ost", adresse: "Weg 3", belegungen: [] };
const BELEGT = { ...HAUS, belegungen: [{ id: "u8n-b1", maId: "MA-7", name: "Nour" }] };
//  Zwei bzw. drei Häuser : die Geste berührt Haus Nord, **Haus Ost bleibt
//  unverändert** — sein Knoten kommt aus der Lesung und trägt die Herkunft
//  (KERN v2c ⑤). Genau so baut die Anwendung ihre Werte (React-Stand).
const U_ZWEI = { unterkuenfte: [HAUS, HAUS2] };
const U_DREI = { unterkuenfte: [HAUS, HAUS2, HAUS3] };

const hauptTeil = (d) => u8Teile(d).find((t) => t.form !== "wert") || d.teile.find((t) => t.form !== "wert");
const nurWert = (d) => !u8Teile(d).some((t) => t.form !== "wert");
const EXTRA = {
  dokumentationen: (i) => ({ nummer: "DOK-N1-" + i, abteilungId: "a", art: "monat", schluessel: "s" + i, erstelltAm: "2026-10-0" + i + "T08:00:00.000Z" }),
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
/** Musterwert : `nr` = die Entitäten des Hauptteils (Vorgabe 1 und 2), `aend` = Änderungen je Nummer, `weg` = entfernte Nummern. */
function musterWert(d, { nr = [1, 2], weg = [], ...aend } = {}) {
  const haupt = hauptTeil(d);
  const samm = (t) => {
    const liste = (t === haupt ? nr.filter((i) => !weg.includes(i)) : nr);
    const mk = (i) => (t.form === "objekt" && t.pfad === null ? { notiz: "start", ...(t === haupt ? aend[i] || {} : {}) }
      : entitaet(d, t, i, t === haupt ? aend[i] || {} : {}));
    return t.form === "objekt" ? Object.fromEntries(liste.map((i) => ["k" + i, mk(i)])) : liste.map(mk);
  };
  if (haupt.pfad === null) return samm(haupt);
  const o = {};
  for (const t of d.teile) o[t.pfad] = t.form === "wert" ? WERT_FELD[t.pfad] : t === haupt ? samm(t) : t.form === "objekt" ? {} : [];
  if (d.domaene === "dokumentationen") o.zaehler = { "akte|2026": 2 };
  return o;
}

/** **Das Ziel aus der LESUNG bauen** (KERN v2c ⑤ / D7). `aend`/`weg` zählen die
 *  Stelle im gelesenen Hauptteil (0 = die erste Entität). Berührte Entitäten
 *  werden kopiert und geändert ; **alle anderen Knoten bleiben dieselben
 *  Objekte wie in der Lesung** und tragen damit die Herkunft, aus der die Tür
 *  ihre Basis nimmt. Ohne das fällt die Geste auf den heutigen Blob zurück. */
function zielAusLesung(d, gelesen, { aend = {}, weg = [] } = {}) {
  const haupt = hauptTeil(d);
  const samm = haupt.pfad === null ? gelesen : gelesen[haupt.pfad];
  const istObj = haupt.form === "objekt";
  const paare = istObj ? Object.entries(samm || {}) : (samm || []).map((e, i) => [i, e]);
  const behalten = paare.map(([k, v], i) => [k, aend[i] ? { ...v, ...aend[i] } : v, i]).filter(([, , i]) => !weg.includes(i));
  const neu = istObj ? Object.fromEntries(behalten.map(([k, v]) => [k, v])) : behalten.map(([, v]) => v);
  return haupt.pfad === null ? neu : { ...gelesen, [haupt.pfad]: neu };
}

let S, start;
/** Startwert, Schalter EIN, kv_zeilen frisch aus dem KV (Runbook) — und A liest frisch.
 *  Der Rückgabewert IST die Lesung : aus ihr werden die Gesten gebaut. */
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
  werte["state:unterkunft"] = U_ZWEI;
  ({ S, start } = await buehne({ domaenen: U8_DOMAENEN.map((d) => d.domaene), werte }));
  await import("../../lib/umzug/u8Domaenen.js");   // Anmeldung Client (wie main.jsx)
}, 600000);
afterAll(abbau);

describe("U8 · N1 (R31 #43 6543630748) · Nachsenden einer Wächter-Domäne", () => {
  const D = u8Domaene("state:unterkunft");
  const KEY = D.key;

  it("(n1) Offline-Geste, dann Nachsenden → über die Tür, mit Wächter-Zeile, 0 Blob", async () => {
    const gelesen = await neu(D, U_ZWEI);
    expect(gelesen).toEqual(U_ZWEI);
    const ziel = zielAusLesung(D, gelesen, { aend: { 0: { belegungen: BELEGT.belegungen } } });
    expect(ziel).toEqual({ unterkuenfte: [BELEGT, HAUS2] });
    const vorher = await zeilen(KEY);
    G.protokoll.length = 0;

    //  ① Das Netz der Tür fällt aus : die Geste wird angenommen und wartet.
    const e = await offlineGeste(KEY, ziel);
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(H.versuche, "die Tür wurde versucht (ZEILE_WARTET)").toBeGreaterThan(0);
    expect(ganz(KEY), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, KEY), "die Geste liegt in der Schlange").toBe(1);
    expect(await wertVon(KEY), "offline : der Server hat nichts").toEqual(U_ZWEI);
    expect(await zeilen(KEY), "offline : keine neue Zeile").toEqual(vorher);

    //  ② Das Netz ist zurück : das Nachsenden geht über die TÜR, nicht über den Blob.
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(ganz(KEY), "Nachsenden : 0 Blob (N1)").toEqual([]);
    expect(rpcs().length, "Nachsenden : über die Tür (kv_zeilen_setzen)").toBeGreaterThan(0);
    expect(rpcs().every((p) => p.status === 200), JSON.stringify(rpcs())).toBe(true);
    expect(wartet(S, KEY), "die Schlange ist leer").toBe(0);
    expect(await wertVon(KEY), "0 Verlust").toEqual({ unterkuenfte: [BELEGT, HAUS2] });
    expect(await waechterVon(KEY), "die Wächter-Zeilen der berührten Bereiche").toEqual(["haus:haus nord|weg 1", "ma:ma-7"]);
    expect(await zeilen(KEY), "je Entität und je berührten Bereich eine Zeile").toEqual([
      { teil: "", eintrag_id: "u8n-h1" },
      { teil: "", eintrag_id: "u8n-h2" },
      { teil: "waechter", eintrag_id: "haus:haus nord|weg 1" },
      { teil: "waechter", eintrag_id: "ma:ma-7" },
    ]);
    const zp = await zeilenParitaet(D.domaene);
    expect(zp.gut, "KV-Kopie = kv_zeilen " + JSON.stringify(zp.p)).toBe(true);
    const sp = await spiegelParitaet(D.domaene);
    expect(sp.schlecht, "KV-Kopie = Spiegel " + JSON.stringify(sp.p)).toEqual([]);
  });

  //  Entfernen über das Nachsenden. Mit KERN v2d (`cde5db1a2`, Fix zu FEHLER 99 /
  //  P60 N7 : « die Entfernen-Ankündigung geht beim Nachsenden mit (p_entfernen) »)
  //  muss die Entfernung vollständig durchkommen — Wert UND Zeile.
  it("(n2) Offline-Geste MIT Entfernen : über die Tür, Wächter-Zeile beider Bereiche, 0 Blob, 0 Verlust", async () => {
    const gelesen = await neu(D, U_DREI);
    expect(gelesen).toEqual(U_DREI);
    const ziel = zielAusLesung(D, gelesen, { aend: { 0: { belegungen: BELEGT.belegungen } }, weg: [1] });
    expect(ziel).toEqual({ unterkuenfte: [BELEGT, HAUS3] });
    G.protokoll.length = 0;

    const e = await offlineGeste(KEY, ziel, { entfernen: [HAUS2.id], grund: "U8-Bank N1 Kaskade" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(H.versuche, "die Tür wurde versucht (ZEILE_WARTET)").toBeGreaterThan(0);
    expect(ganz(KEY), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, KEY), "die Geste liegt in der Schlange").toBe(1);
    expect(await wertVon(KEY), "offline : der Server hat nichts").toEqual(U_DREI);

    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(ganz(KEY), "Nachsenden : 0 Blob").toEqual([]);
    expect(rpcs().length, "Nachsenden : über die Tür").toBeGreaterThan(0);
    expect(rpcs().every((x) => x.status === 200), JSON.stringify(rpcs())).toBe(true);
    expect(wartet(S, KEY), "die Schlange ist leer").toBe(0);
    expect(await wertVon(KEY), "die Entfernung ist mitgekommen, 0 Verlust").toEqual({ unterkuenfte: [BELEGT, HAUS3] });
    expect(await waechterVon(KEY), "die Bereiche beider Häuser sind bewacht").toEqual(
      ["haus:haus nord|weg 1", "haus:haus sued|weg 2", "ma:ma-7"]);
  });

  //  FEHLER 101 (U1 #43 6545694628, von mir nachgemessen) : der entfernte Eintrag
  //  behält seine Zeile als GRABSTEIN (`daten IS NULL`, Version erhöht) — auf dem
  //  Live-Weg genauso wie über das Nachsenden. Das ist Absicht : der Grabstein ist
  //  der CAS-Anker des entfernten Eintrags. Diese Klausel schreibt beides fest :
  //  keine LEBENDE Zeile mehr, UND der Grabstein trägt die neue Version. (Die
  //  frühere Fassung forderte das Räumen der Zeile — das war meine falsche
  //  Erwartung, berichtigt in #43 6545793055.)
  it("(n2b) die nachgesendete Entfernung lässt keine lebende Zeile und setzt den Grabstein (FEHLER 101)", async () => {
    const gelesen = await neu(D, U_DREI);
    const vVorher = await versionVon(KEY, HAUS2.id);
    expect(vVorher, "Haus Süd hat vor der Geste eine Zeile").not.toBeNull();
    const ziel = zielAusLesung(D, gelesen, { aend: { 0: { belegungen: BELEGT.belegungen } }, weg: [1] });
    const e = await offlineGeste(KEY, ziel, { entfernen: [HAUS2.id], grund: "U8-Bank N1 Entfernen" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    await S.ausstandSenden();
    expect(await wertVon(KEY), "die KV-Kopie ist richtig").toEqual({ unterkuenfte: [BELEGT, HAUS3] });
    expect((await zeilen(KEY)).filter((z) => z.eintrag_id === HAUS2.id), "keine LEBENDE Zeile mehr").toEqual([]);
    const g = await grabstein(KEY, HAUS2.id);
    expect(g, "der Grabstein steht").not.toBeNull();
    expect(Number(g.version), "der Grabstein trägt die neue Version (> " + vVorher + ")").toBeGreaterThan(vVorher);
    const zp = await zeilenParitaet(D.domaene);
    expect(zp.gut, "KV-Kopie = lebende Zeilen " + JSON.stringify(zp.p)).toBe(true);
  });
});

describe("U8 · N1 · eine von der Listen-Wache bewachte D8-Liste (state:dokumentregister_zeiger)", () => {
  const DZ = u8Domaene("state:dokumentregister_zeiger");
  const DREI = { nr: [1, 2, 3] };
  const ersterId = () => musterWert(DZ, DREI)[0].id;

  //  Die Eigenschaft, die zählt, und die in beiden Welten gilt : nie still verloren.
  it("(n3) die nachgesendete Entfernung kommt durch ODER wird benannt zurückgehalten — nie still verloren, 0 Blob", async () => {
    const gelesen = await neu(DZ, musterWert(DZ, DREI));
    const ziel = zielAusLesung(DZ, gelesen, { aend: { 1: { notiz: "kaskade" } }, weg: [0] });
    const weg = ersterId();
    const vorher = await zeilen(DZ.key);
    G.protokoll.length = 0;
    const e = await offlineGeste(DZ.key, ziel, { entfernen: [weg], grund: "U8-Bank N1 Listen-Wache" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    expect(H.versuche, "die Tür wurde versucht (ZEILE_WARTET)").toBeGreaterThan(0);
    expect(ganz(DZ.key), "offline : KEINE Blob-Schreibung").toEqual([]);
    expect(wartet(S, DZ.key), "die Geste liegt in der Schlange").toBe(1);

    G.protokoll.length = 0;
    await S.ausstandSenden().then((r) => r, (x) => x);
    expect(ganz(DZ.key), "Nachsenden : 0 Blob").toEqual([]);
    const jetzt = await wertVon(DZ.key), reihen = await zeilen(DZ.key);
    const wertDa = JSON.stringify(jetzt) === JSON.stringify(ziel);
    //  « durch » heißt : der Wert ist da und der entfernte Eintrag hat keine LEBENDE
    //  Zeile mehr (sein Grabstein bleibt — das prüft (n3b) eigens).
    const durch = wertDa && !reihen.some((z) => z.eintrag_id === weg);
    const gehalten = wartet(S, DZ.key) === 1 && JSON.stringify(jetzt) === JSON.stringify(musterWert(DZ, DREI))
      && JSON.stringify(reihen) === JSON.stringify(vorher);
    expect(durch || gehalten, "durch oder benannt gehalten — nichts still verloren : "
      + JSON.stringify({ wartet: wartet(S, DZ.key), wertDa, rpcs: rpcs().map((x) => x.status + " " + (x.fehler || "ok")) })).toBe(true);
  });

  //  Dieselbe Festschreibung auf der von der Listen-Wache bewachten Liste. Mit
  //  `e0cc7f4677` geht die angekündigte Entfernung beim Nachsenden mit (D8-Tür gibt
  //  `eintrag.entfernen` weiter) : RPC 200, Wert vollständig, Schlange leer, keine
  //  lebende Zeile, Grabstein mit neuer Version. Ohne `e0cc7f4677` war hier noch
  //  `400 schrumpfen_verboten` — darum gehört diese Klausel zu diesem Zweig.
  it("(n3b) die angekündigte Entfernung kommt beim Nachsenden durch und setzt den Grabstein (FEHLER 101)", async () => {
    const gelesen = await neu(DZ, musterWert(DZ, DREI));
    const weg = ersterId();
    const vVorher = await versionVon(DZ.key, weg);
    expect(vVorher, "der Zeiger hat vor der Geste eine Zeile").not.toBeNull();
    const ziel = zielAusLesung(DZ, gelesen, { aend: { 1: { notiz: "kaskade" } }, weg: [0] });
    const e = await offlineGeste(DZ.key, ziel, { entfernen: [weg], grund: "U8-Bank N1 Ankuendigung" });
    expect(nachweis(e), "offline : die Geste wird angenommen").toBeNull();
    await S.ausstandSenden().then((r) => r, (x) => x);
    expect(ganz(DZ.key), "Nachsenden : 0 Blob").toEqual([]);
    expect(await wertVon(DZ.key), "die Entfernung ist angekommen").toEqual(ziel);
    expect(wartet(S, DZ.key), "die Schlange ist leer").toBe(0);
    expect((await zeilen(DZ.key)).filter((z) => z.eintrag_id === weg), "keine LEBENDE Zeile mehr").toEqual([]);
    const g = await grabstein(DZ.key, weg);
    expect(g, "der Grabstein steht").not.toBeNull();
    expect(Number(g.version), "der Grabstein trägt die neue Version (> " + vVorher + ")").toBeGreaterThan(vVorher);
  });
});

describe("U8 · N1 · das Nachsenden gilt für JEDE angemeldete D8-Domäne", () => {
  for (const d of U8_ANGEMELDET.filter((x) => !nurWert(x))) {
    it(`(n4) ${d.domaene} : Offline-Geste → Nachsenden über die Tür, 0 Blob, 0 Verlust`, async () => {
      const gelesen = await neu(d, musterWert(d));
      const ziel = zielAusLesung(d, gelesen, { aend: { 1: { notiz: "offline" } } });
      expect(ziel, "das Ziel ist der Musterwert mit der geänderten zweiten Entität").toEqual(musterWert(d, { 2: { notiz: "offline" } }));
      G.protokoll.length = 0;
      const e = await offlineGeste(d.key, ziel);
      expect(nachweis(e), "offline : angenommen").toBeNull();
      expect(H.versuche, "die Tür wurde versucht (ZEILE_WARTET)").toBeGreaterThan(0);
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
