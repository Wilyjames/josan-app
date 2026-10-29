// ============================================================
//  K4-EGRESS-EINZELLISTE · 29.10.2026 — JE ANFRAGE EIN EINTRAG IM JSON
//  scripts/k4/egress-messung.mjs (Koordinator #43 6501709840) : Deploy misst
//  auf Staging 4 GET app_state key=state:dokumente beim Boot, die Boot-Bank
//  lokal nur 1 volle Lesung — die Einzelliste klärt das.
//
//  Ein NACHGESTELLTES NETZ (falsche Playwright-Routen, kein Browser, kein
//  Supabase) schickt 3 erlaubte Anfragen und 1 gesperrte durch den Routen-
//  Behandler des Skripts :
//   ① 3 Anfragen → 3 Einträge, je Methode, Pfad, key, select, version_neq,
//      dekodierte Bytes, Content-Length (wo gesendet), t, Phase, Rolle, Viewport ;
//      die Summen bleiben dieselben ; die gesperrte zählt nur unter BLOCKIERT.
//   ② kein Header, kein Jeton, kein Cookie, kein anderer Query-Wert, kein
//      Körper (Anfrage wie Antwort) landet im JSON — auch nicht der apikey
//      aus der Echtzeit-Adresse.
//  DATEN ERFUNDEN. Das Skript wird gegen kein Projekt gestartet.
// ============================================================
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import { summierer, supabaseRoute, berichtJson, STAGING } from "../../../scripts/k4/egress-messung.mjs";

const SB_HOST = `${STAGING}.supabase.co`;
const SB = `https://${SB_HOST}`;
const APP_ORIGIN = "https://josan-app-staging.x.workers.dev";
const GEHEIM = {
  jeton: "eyJGEHEIM-JETON-a1b2c3",
  apikey: "sb_publishable_GEHEIM-APIKEY-d4e5",
  cookie: "sb-sid=GEHEIM-COOKIE-f6",
  query: "GEHEIM-QUERYWERT-g7",
  version: "neq.4711",
  koerperAnfrage: "GEHEIM-KOERPER-ANFRAGE-h8",
  koerperAntwort: "GEHEIM-KOERPER-ANTWORT-i9",
  passwort: "GEHEIM-PASSWORT-j0",
  setCookie: "GEHEIM-SET-COOKIE-k1",
};
const KOPF = { authorization: "Bearer " + GEHEIM.jeton, apikey: GEHEIM.apikey, cookie: GEHEIM.cookie, "x-client-info": "supabase-js/2" };

/** Eine falsche Playwright-Route : request(), fetch(), fulfill(), abort(), continue(). */
function route({ method, url, body = null, antwort }) {
  const log = { fulfill: null, abort: false, weiter: false };
  return {
    log,
    request: () => ({ url: () => url, method: () => method, headers: () => ({ ...KOPF }), postData: () => body }),
    fetch: async () => ({ status: () => 200, headers: () => ({ ...antwort.headers }), body: async () => Buffer.from(antwort.body, "utf8") }),
    fulfill: async (o) => { log.fulfill = o; },
    abort: async () => { log.abort = true; },
    continue: async () => { log.weiter = true; },
  };
}

async function nachgestelltesNetz() {
  let jetzt = 1_000_000;
  const sum = summierer({ rolle: "master", viewport: "1600x1000", uhr: () => jetzt });
  const st = { phase: "boot", fatal: null, offen: 0, letzte: 0 };
  const behandeln = supabaseRoute({ sum, st, z: { streng: false }, lokal: null, APP_ORIGIN, SB_HOST });
  const dokuKoerper = JSON.stringify({ value: "ü".repeat(1500) + GEHEIM.koerperAntwort, version: 4712 });   // ü = 2 Bytes
  const r1 = route({ method: "GET",
    url: `${SB}/rest/v1/app_state?select=value%2Cversion&key=eq.state%3Adokumente&version=${GEHEIM.version}&geheim=${GEHEIM.query}&apikey=${GEHEIM.apikey}`,
    antwort: { headers: { "content-type": "application/json", "content-length": "812", "content-encoding": "gzip", "set-cookie": GEHEIM.setCookie }, body: dokuKoerper } });
  jetzt += 250; await behandeln(r1);
  const r2 = route({ method: "POST", url: `${SB}/rest/v1/rpc/dokumente_koepfe_stand_lesen?token=${GEHEIM.query}`,
    body: JSON.stringify({ p_geheim: GEHEIM.koerperAnfrage }),
    antwort: { headers: { "content-type": "application/json" }, body: "[" + '{"id":"d1","v":1},'.repeat(20) + '{"id":"d2","v":2}]' } });
  jetzt += 50; await behandeln(r2);
  st.phase = "leerlauf";
  const r3 = route({ method: "POST", url: `${SB}/auth/v1/token?grant_type=password`,
    body: JSON.stringify({ email: "p@josan-test.invalid", password: GEHEIM.passwort }),
    antwort: { headers: { "content-type": "application/json", "content-length": "77" }, body: JSON.stringify({ access_token: GEHEIM.jeton, refresh_token: GEHEIM.koerperAntwort }) } });
  jetzt += 60_000; await behandeln(r3);
  const r4 = route({ method: "POST", url: `${SB}/rest/v1/rpc/dokument_setzen?x=${GEHEIM.query}`, body: JSON.stringify({ p: GEHEIM.koerperAnfrage }), antwort: { headers: {}, body: "" } });
  jetzt += 10; await behandeln(r4);
  return { sum, st, routen: [r1, r2, r3, r4], bytes: [Buffer.byteLength(dokuKoerper), Buffer.byteLength(r2Body()), null] };
  function r2Body() { return "[" + '{"id":"d1","v":1},'.repeat(20) + '{"id":"d2","v":2}]'; }
}

describe("K4-EGRESS-EINZELLISTE ① je Anfrage ein Eintrag", () => {
  it("3 Anfragen → 3 Einträge mit richtigen Bytes, Phase, t, Rolle, Viewport ; die gesperrte nur unter BLOCKIERT", async () => {
    const { sum, routen, bytes } = await nachgestelltesNetz();
    for (const r of routen.slice(0, 3)) expect(r.log.fulfill && r.log.fulfill.body).toBeTruthy();   // die App erhält die Antwort
    expect(routen[3].log.fulfill.status).toBe(403);
    const b = sum.bericht({ leerlaufMin: 5 });
    expect(b.anfragen).toHaveLength(3);
    const [a, c, d] = b.anfragen;
    expect(a).toEqual({ t: 250, phase: "boot", rolle: "master", viewport: "1600x1000", methode: "GET", pfad: "/rest/v1/app_state",
      key: "eq.state:dokumente", select: "value,version", version_neq: true, dekodiert: bytes[0], content_length: 812 });
    expect(bytes[0]).toBeGreaterThan(3000);
    expect(c).toEqual({ t: 300, phase: "boot", rolle: "master", viewport: "1600x1000", methode: "POST", pfad: "/rest/v1/rpc/dokumente_koepfe_stand_lesen",
      key: null, select: null, version_neq: false, dekodiert: bytes[1], content_length: null });
    expect(d).toMatchObject({ t: 60_300, phase: "leerlauf", methode: "POST", pfad: "/auth/v1/token", key: null, select: null, version_neq: false, content_length: 77 });
    expect(d.dekodiert).toBeGreaterThan(0);
    // die Summen bleiben dieselben (kodiert = Content-Length nur mit content-encoding, wie bisher)
    expect(b.summe.boot).toEqual({ n: 2, dek: bytes[0] + bytes[1], kod: 812 + bytes[1] });
    expect(b.summe.leerlauf).toEqual({ n: 1, dek: d.dekodiert, kod: d.dekodiert });
    expect(b.schluessel.find((x) => x.name === "state:dokumente")).toMatchObject({ phase: "boot", n: 1, dek: bytes[0] });
    expect(b.blockiert).toEqual([{ phase: "leerlauf", method: "POST", endpunkt: "rpc/dokument_setzen", grund: expect.any(String) }]);
  });
  it("Viewport aus der Rolle, wie das Skript ihn setzt ; ohne version-Parameter version_neq=false", () => {
    const s = summierer({ rolle: "mitarbeiter", viewport: "400x850", uhr: () => 0 });
    s.antwort("boot", `${SB}/rest/v1/app_state?select=value,version&key=eq.state:dokumente`, 100, null, { method: "GET", t: 0 });
    expect(s.bericht().anfragen[0]).toMatchObject({ rolle: "mitarbeiter", viewport: "400x850", key: "eq.state:dokumente", version_neq: false, dekodiert: 100 });
  });
});

describe("K4-EGRESS-EINZELLISTE ② kein Header, kein Jeton im JSON", () => {
  it("das JSON enthält keine der geheimen Zeichenketten, keine Header-Namen, keinen Körper", async () => {
    const { sum } = await nachgestelltesNetz();
    sum.antwort("leerlauf", `wss://${SB_HOST}/realtime/v1/websocket?apikey=${GEHEIM.apikey}&vsn=1.0.0`, 120, null, { method: "WS" });
    const json = berichtJson({ rolle: "master", modus: "netz", leerlaufMin: 5 }, sum.bericht({ leerlaufMin: 5 }));
    const o = JSON.parse(json);
    expect(o.anfragen).toHaveLength(4);
    expect(o.anfragen[3]).toMatchObject({ methode: "WS", pfad: "/realtime/v1/websocket", key: null, select: null, dekodiert: 120 });
    for (const [name, wert] of Object.entries(GEHEIM)) expect(json, name).not.toContain(wert);
    for (const w of ["Bearer", "eyJ", "sb_publishable", "GEHEIM", "4711", "authorization", "apikey", "cookie", "password", "grant_type", "p@josan"]) expect(json.toLowerCase(), w).not.toContain(w.toLowerCase());
    expect(Object.keys(o)).toEqual(expect.arrayContaining(["rolle", "modus", "leerlaufMin", "endpunkte", "schluessel", "summe", "jeMinute", "blockiert", "anfragen"]));
  });
});
