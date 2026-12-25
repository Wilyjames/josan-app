// ============================================================
//  24.12.2026 (MA-2) — AUDIT DU SERVEUR, S2 ET F3 : LES DOUZE FONCTIONS EDGE. Le code livré (index.ts) est joué tel quel : fausse base, faux réseau.
//  ① un seul bloc f3:grenzen, le même partout ; chaque client de base passe par le délai ; ② une lecture perdue est redemandée UNE fois, une écriture
//  jamais ; ③ un corps trop grand est refusé sans être chargé ; ④ compte bloqué : refusé par toutes les fonctions du navigateur ; ⑤ essais répétés :
//  429 ; ⑥ lexoffice-tankbeleg : les origines de l'app seulement ; ⑦ aucune erreur interne rendue ; ⑧ le dehors : une reprise, jamais pour un mail.
//  DATEN ERFUNDEN. Rien vers Lexoffice, aucun mail.
// ============================================================
import { describe, it, expect } from "vitest";
import { transformWithOxc } from "vite";
import { quelle, neuerClient, ENV, stilleKonsole, zaehle } from "../m2-s-edge/_welt.js";
import * as LEX from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";
import * as LN from "../../../supabase/functions/ln-mail/kern.js";
import * as REGELN from "../../../supabase/functions/kartenlink/regeln.js";
import { mitZeit, graphSendMail } from "../../../supabase/functions/_shared/graph.js";

const ALLE = ["admin-accounts", "assistent-ki", "backfill", "dateien-auslagern", "kartenlink", "konfig", "ks-schaetz-waechter", "lexoffice-tankbeleg", "ln-mail",
  "netz-vorschlaege", "notify", "push-dispatch", "tagesbericht-anhang-loeschen", "wily-hoeren", "zwilling-ersatz", "zwilling-nacht"];
const schnitt = (s, n) => s.slice(s.indexOf(`// ---- ${n}`), s.indexOf(`// ---- /${n}`));
const js = async (ts) => (await transformWithOxc(ts, "x.ts", { lang: "ts" })).code.replace(/^import [^\n]*$/gm, "").replace(/export (const|function|async function|let|type) /g, "$1 ");
const APP = "https://josan-cockpit.de", FREMD = "https://fremd.example";
const UID = "00000000-0000-4000-8000-000000000001";

/** Le gestionnaire livré d'une fonction ; `dazu` = ce qu'elle importe. */
async function tuer(name, welt, dazu = {}) {
  let h = null; const n = Object.keys(dazu);
  new Function("createClient", "webpush", "Deno", "console", "fetch", ...n, await js(quelle(name)))(
    (url, key, o) => { (welt.clients = welt.clients || []).push(o); return neuerClient(welt, key, o); }, { setVapidDetails() {} },
    { env: { get: (k) => ({ ...ENV, ...welt.env })[k] }, serve: (f) => { h = f; } }, stilleKonsole(welt), welt.fetch || (async () => { throw new Error("banc : réseau interdit"); }), ...n.map((k) => dazu[k]));
  return h;
}
const DAZU = { "ln-mail": { K: LN, lnMailBetreff: () => "", lnNummerParse: () => null }, "lexoffice-tankbeleg": LEX, kartenlink: REGELN };
const profil = (aktiv) => ({ profiles: () => ({ data: [{ id: UID, role: "disposition", drole: "master", droles: ["master"], aktiv }], error: null }), app_config: () => ({ data: [{ value: {} }], error: null }) });
const neu = ({ aktiv = true, frei = true, recht = true, env = {}, fetch } = {}) => ({ env: { ...ENV, ...env }, fetch, jwts: { gut: UID }, tabellen: profil(aktiv),
  // comme rollen_von : un compte bloqué n'a aucun rôle, donc aucun droit
  rpc: { hat_recht_fuer: () => ({ data: aktiv && recht }), rollen_von: () => ({ data: aktiv ? ["administrator"] : [] }), c15_tuer_zu: () => ({ data: false }),
    edge_drossel_zaehlen: (a) => { return { data: typeof frei === "function" ? frei(a) : frei }; } } });
const KI = { CLOUDFLARE_AI_TOKEN: "banc", CLOUDFLARE_ACCOUNT_ID: "0".repeat(32) };
const post = (body, { jwt = "gut", origin = APP } = {}) => new Request("https://x.supabase.co/functions/v1/f", { method: "POST",
  headers: { "content-type": "application/json", ...(jwt ? { Authorization: "Bearer " + jwt } : {}), ...(origin ? { origin } : {}) }, body: typeof body === "string" ? body : JSON.stringify(body) });
const RIESIG = JSON.stringify({ aktion: "lage", x: "a".repeat(1_100_000) });

describe("① un bloc, partout", () => {
  it("wortgleich in den dreizehn Funktionen ; kein Client der Base ohne Frist, kein ungebremstes req.json()", () => {
    const erste = schnitt(quelle("notify"), "f3:grenzen"); expect(erste.length).toBeGreaterThan(500);
    for (const n of ALLE) {
      const s = quelle(n); expect(schnitt(s, "f3:grenzen"), n).toBe(erste);
      expect(s, n).not.toMatch(/req\.(json|text)\(\)/);
      const clients = s.split("createClient(").length - 1, mitFrist = s.split("global: { fetch: fetchMitFrist").length - 1;
      expect(mitFrist, n).toBe(clients);
    }
    expect(schnitt(quelle("lexoffice-tankbeleg"), "s2:cors")).toBe(schnitt(quelle("notify"), "s2:cors"));
  });
});

const teil = async (fetchFn, frist = 30_000) => new Function("fetch", (await js(schnitt(quelle("notify"), "f3:grenzen"))).replace(/FRIST_MS = 3e4|FRIST_MS = 30_000|FRIST_MS = 30000/, `FRIST_MS = ${frist}`)
  + "\nreturn { fetchMitFrist, koerperLesen };")(fetchFn);
const ok = (s = 200) => new Response("{}", { status: s });

describe("② Frist und Wiederholung", () => {
  const lauf = async (antworten, init) => { let n = 0; const g = await teil(async () => { const a = antworten[n++]; if (a instanceof Error) throw a; return ok(a); });
    let r; try { r = (await g.fetchMitFrist("https://b.example", init)).status; } catch (e) { r = e.message; } return [r, n]; };
  it("Lesen : einmal wiederholt, nie zweimal ; Schreiben : nie", async () => {
    expect(await lauf([new Error("netz"), 200])).toEqual([200, 2]);
    expect(await lauf([503, 200], { method: "HEAD" })).toEqual([200, 2]);
    expect(await lauf([503, 502, 200])).toEqual([502, 2]);
    expect(await lauf([new Error("a"), new Error("b"), 200])).toEqual(["b", 2]);
    for (const s of [200, 401, 404, 500]) expect(await lauf([s, 200])).toEqual([s, 1]);
    for (const method of ["POST", "PATCH", "PUT", "DELETE"]) { expect(await lauf([new Error("netz"), 200], { method })).toEqual(["netz", 1]); expect(await lauf([503, 200], { method })).toEqual([503, 1]); }
  });
  it("eine Gegenstelle, die nie antwortet, hält niemanden : die Uhr bricht ab", async () => {
    let n = 0; const g = await teil((_u, i) => { n += 1; return new Promise((_, nein) => i.signal.addEventListener("abort", () => nein(i.signal.reason))); }, 40);
    // l'horloge d'AbortSignal ne tient pas le processus éveillé : cet intervalle le fait
    const wach = setInterval(() => {}, 5); const t = Date.now();
    await expect(g.fetchMitFrist("https://b.example")).rejects.toThrow(); expect(n).toBe(2);
    await expect(g.fetchMitFrist("https://b.example", { method: "POST" })).rejects.toThrow(); expect(n).toBe(3);
    clearInterval(wach); expect(Date.now() - t).toBeLessThan(3000);
  });
});

describe("③ der Körper der Anfrage", () => {
  it("zu gross : nach der Grenze wird nicht weiter gelesen ; ohne angesagte Länge auch", async () => {
    const g = await teil(async () => ok()); let gegeben = 0;
    const strom = new ReadableStream({ pull(c) { gegeben += 1; c.enqueue(new Uint8Array(1024)); } });
    const r = await g.koerperLesen(new Request("https://x.example", { method: "POST", body: strom, duplex: "half" }), 4096);
    expect(r.zuGross).toBe(true); expect(gegeben).toBeLessThan(10);
  });
  it("gültig, leer, unlesbar", async () => {
    const g = await teil(async () => ok()); const l = (body) => g.koerperLesen(new Request("https://x.example", { method: "POST", body }), 100);
    expect(await l('{"a":"ü"}')).toEqual({ zuGross: false, wert: { a: "ü" } }); expect((await l("null")).wert).toBe(null);
    for (const b of ["", "{", "nein"]) expect(await l(b)).toEqual({ zuGross: false, wert: undefined });
  });
  const F = { "admin-accounts": {}, "assistent-ki": KI, backfill: {}, kartenlink: {}, konfig: {}, "ln-mail": {}, notify: {} };
  for (const [n, env] of Object.entries(F)) it(`${n} : 413, sauber, nichts geschrieben`, async () => {
    const w = neu({ env }); const r = await (await tuer(n, w, DAZU[n]))(post(RIESIG));
    expect(r.status).toBe(413); expect(await r.json()).toMatchObject({ grund: "zu_gross" }); expect(r.headers.get("access-control-allow-origin")).toBe(APP);
    expect(zaehle(w, (x) => x.art === "from" && x.op !== "select")).toBe(0);
  });
});

describe("④ gesperrtes Konto, falscher Schlüssel", () => {
  const RUF = { "admin-accounts": { action: "list" }, "assistent-ki": { frage: "Wer ist morgen frei?" }, backfill: { phase: 2 }, kartenlink: { url: "https://maps.app.goo.gl/abc" },
    konfig: { action: "pruefen" }, "ln-mail": { aktion: "lage" }, notify: { an: "dispo", titel: "x" } };
  for (const [n, body] of Object.entries(RUF)) it(`${n} : gesperrt 403, ohne oder mit falschem Jeton 401`, async () => {
    const w = neu({ aktiv: false, env: KI }); const h = await tuer(n, w, DAZU[n]);
    expect((await h(post(body))).status).toBe(403); expect((await h(post(body, { jwt: null }))).status).toBe(401); expect((await h(post(body, { jwt: "falsch" }))).status).toBe(401);
  });
  const DIENST = ["ks-schaetz-waechter", "netz-vorschlaege", "tagesbericht-anhang-loeschen", "lexoffice-tankbeleg"];
  for (const n of DIENST) it(`${n} : nur der Schlüssel der Plattform ; ohne ihn weder 500 noch ein Wort mehr`, async () => {
    for (const env of [{}, { SUPABASE_URL: "", SUPABASE_SERVICE_ROLE_KEY: "" }]) {
      const w = neu({ env }); const h = await tuer(n, w, DAZU[n]);
      for (const jwt of ["gut", null, "BANC-DIENSX", "BANC-DIENSTT"]) { const r = await h(post({}, { jwt, origin: null })); expect([r.status, await r.text()], String(jwt)).toEqual([401, "Unauthorized"]); }
    }
  });
});

describe("⑤ wiederholte Versuche", () => {
  for (const [n, body, bereich, max] of [["ln-mail", { aktion: "lage" }, "ln_mail", 200], ["backfill", { phase: 2 }, "backfill", 60]])
    it(`${n} : über der Grenze 429, gezählt vor dem Recht ; antwortet die Base nicht, zählt die Instanz`, async () => {
      const rufe = []; const w = neu({ recht: false, frei: (a) => { rufe.push([a.p_bereich, a.p_max, a.p_fenster_s]); return false; } });
      expect((await (await tuer(n, w, DAZU[n]))(post(body))).status).toBe(429); expect(rufe).toEqual([[bereich, max, 600]]);
      const w2 = neu({ recht: false }); w2.rpc.edge_drossel_zaehlen = () => ({ error: { code: "22023" } }); const h = await tuer(n, w2, DAZU[n]);
      let letzte; for (let i = 0; i <= max; i++) letzte = (await h(post(body))).status; expect(letzte).toBe(429);
    });
  it("ln-mail : der Dienst (faellig) wird nie gebremst", async () => {
    const w = neu({ frei: false }); expect(await (await (await tuer("ln-mail", w, DAZU["ln-mail"]))(post({ aktion: "faellig" }, { jwt: ENV.SUPABASE_SERVICE_ROLE_KEY }))).json()).toMatchObject({ grund: "aus" });
  });
});

const AN = { "kraftstoff:lexoffice_schon_da_1208": "an", "kraftstoff:lexoffice_streng_1208": "an" };
const AUFTRAG = { id: 7, status: "wartet_freigabe", voucher_nummer: "TB-aaaaaaaaaa", hat_voucher: false, betrag: "48.30", beleg_datum: "2026-12-04", kontakt_name: "Max Muster" };
function lexWelt({ recht = true, frei = true, antworten = [] } = {}) {
  const w = neu({ frei, env: { LEXOFFICE_API_KEY: "banc-kein-schluessel" } }); w.aussen = [];
  w.tabellen.app_config = () => ({ data: [{ value: AN }], error: null });
  w.rpc.kraftstoff_lexoffice_streng_auftrag = () => (recht ? { data: AUFTRAG } : { error: { code: "42501", message: "interner Text" } });
  w.rpc.kraftstoff_lexoffice_schon_da_melden = () => ({ data: "wartet_freigabe" });
  w.fetch = async (u, i) => { w.aussen.push(i.method); const s = antworten.shift() ?? 200; if (s === 0) throw new Error("netz"); return new Response(JSON.stringify({ content: [], last: true }), { status: s }); };
  return w;
}
const lex = (w) => tuer("lexoffice-tankbeleg", w, LEX), PRUEFEN = { aktion: "pruefen", beleg_id: "kfb-1" };

describe("⑥ lexoffice-tankbeleg « pruefen »", () => {
  it("die Ursprünge der App ; ein fremder : kein Kopf, Vorab-Anfrage 403", async () => {
    const h = await lex(lexWelt()); const a = await h(post(PRUEFEN)), b = await h(post(PRUEFEN, { origin: FREMD }));
    expect([a.status, a.headers.get("access-control-allow-origin"), await a.json()]).toEqual([200, APP, { schon_da: false, geprueft: true }]); expect(b.headers.get("access-control-allow-origin")).toBe(null);
    const vorab = async (origin) => { const r = await h(new Request("https://x.example", { method: "OPTIONS", headers: { origin } })); return [r.status, r.headers.get("access-control-allow-origin")]; };
    expect(await vorab(APP)).toEqual([204, APP]); expect(await vorab("capacitor://localhost")).toEqual([204, "capacitor://localhost"]); expect(await vorab(FREMD)).toEqual([403, null]);
  });
  it("zu viele Suchen 429 vor Lexware ; wer kein Recht hat und nicht aufhört auch ; ein riesiger Körper 401", async () => {
    let w = lexWelt({ frei: false }); let r = await (await lex(w))(post(PRUEFEN)); expect([r.status, await r.json(), w.aussen.length]).toEqual([429, { fehler: "zu_viele_anfragen" }, 0]);
    w = lexWelt({ recht: false }); r = await (await lex(w))(post(PRUEFEN)); expect([r.status, await r.json()]).toEqual([403, { fehler: "recht" }]);
    w = lexWelt({ recht: false, frei: false }); expect((await (await lex(w))(post(PRUEFEN))).status).toBe(429);
    w = lexWelt(); expect((await (await lex(w))(post({ ...PRUEFEN, x: "a".repeat(20_000) }))).status).toBe(401); expect(zaehle(w, (x) => x.art === "auth")).toBe(0);
  });
  it("Lexware einmal weg : noch einmal gefragt, dann 502 ; nie ein POST", async () => {
    let w = lexWelt({ antworten: [0, 200] }); expect((await (await lex(w))(post(PRUEFEN))).status).toBe(200); expect(w.aussen).toEqual(["GET", "GET"]);
    w = lexWelt({ antworten: [503, 0, 200] }); expect((await (await lex(w))(post(PRUEFEN))).status).toBe(502); expect(w.aussen).toEqual(["GET", "GET"]);
  }, 20_000);
});

describe("⑦ kein innerer Fehler nach außen", () => {
  it("ks-schaetz-waechter : der Text der Base bleibt im Protokoll", async () => {
    const w = neu(); const h = await tuer("ks-schaetz-waechter", w, { FUNKTION_VERSION: "v", berlinTag: () => "2026-12-24", serverQuellen: () => ({}), schaetzLauf: null, schalterLeserSetzen: null,
      FAHRZEUG_SPALTEN: "", FAHRZEUG_AUSSER_DIENST: "", waechterLauf: async () => { throw new Error('fahrzeuge: relation "geheim" does not exist'); } });
    const r = await h(post({}, { jwt: ENV.SUPABASE_SERVICE_ROLE_KEY })); expect([r.status, await r.json()]).toEqual([500, { version: "v", fehler: "Abbruch" }]);
    expect(w.journal.flat().join(" ")).toContain("geheim");
  });
});

describe("⑧ nach draußen", () => {
  const zaehler = (stati) => { const f = async () => { f.n += 1; const s = stati.shift(); if (!s) throw new Error("netz"); return new Response("{}", { status: s }); }; f.n = 0; return f; };
  it("Microsoft : eine Lesung einmal wiederholt ; ein Mail NIE", async () => {
    let f = zaehler([0, 200]); expect((await mitZeit(f, "https://g.example", { method: "GET" })).ok).toBe(true); expect(f.n).toBe(2);
    for (const s of [0, 503, 504]) { f = zaehler([s, 202]); expect((await graphSendMail({ token: "t", absender: "a@example.com", betreff: "b", text: "t", empfaenger: { an: ["b@example.com"] }, fetchFn: f })).ok).toBe(false); expect(f.n).toBe(1); }
  });
  it("Karten-Link : einmal wiederholt", async () => {
    let n = 0; const r = await REGELN.kurzLinkAufloesen("https://maps.app.goo.gl/abc", { fetchFn: async () => { n += 1; if (n === 1) throw new Error("netz");
      return new Response(null, { status: 302, headers: { location: "https://www.google.com/maps/@49.5,8.4,15z" } }); } });
    expect([r, n]).toEqual([{ punkt: { lat: 49.5, lon: 8.4 } }, 2]);
  });
  it("KI : 503 dann 200 → die Antwort ; zweimal 503 → 502", async () => {
    const lauf = async (stati) => { let n = 0; const w = neu({ env: KI, fetch: async () => { n += 1; const s = stati.shift(); return new Response(s === 200 ? JSON.stringify({ choices: [{ message: { content: '{"art":"unklar"}' } }] }) : "", { status: s }); } });
      return [(await (await tuer("assistent-ki", w))(post({ frage: "Wer ist morgen frei?" }))).status, n]; };
    expect(await lauf([503, 200])).toEqual([200, 2]); expect(await lauf([503, 503, 200])).toEqual([502, 2]); expect(await lauf([200])).toEqual([200, 1]);
  });
});
