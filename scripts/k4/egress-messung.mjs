#!/usr/bin/env node
// ============================================================
//  K4-EGRESS · 29.10.2026 — WIE VIELE BYTES HOLT EIN BROWSER BEIM START UND
//  IM LEERLAUF AUS SUPABASE ? (Koordinator #43 6497767435 : Org bei 343 GB
//  von 250 GB Egress, Grace bis 26.11.)
//
//  NUR LESEN, NUR ZAHLEN. Ausführen wird es der Deploy-Agent, je EINE Rolle
//  je Lauf ; die Bank src/__tests__/k4/k4-egress-skript.test.js prüft die
//  Wachen, die Bank k4-egress-rechnung.test.js die Rechnung aus dem Code.
//
//    EGRESS_EMAIL=… EGRESS_PASSWORT=… node scripts/k4/egress-messung.mjs \
//        --url <App-Adresse> --ref <Supabase-Ref> [--rolle master|lohn|mitarbeiter|…]
//        [--leerlauf-min 5] [--fokus] [--json <datei>] [--nur-lesen-prod] [--streng]
//
//    node scripts/k4/egress-messung.mjs --lokal [--dist <dir>] [--rolle …] [--leerlauf-min 5]
//        [--fokus] [--signal state:dokumente] [--json <datei>]
//      Probelauf OHNE Netz : die gebaute App (vite build, Schein-Adresse
//      https://bank.supabase.co) gegen das PostgREST-Double der Boot-Bank
//      (scripts/r33/boot-bank, PGlite mit allen Migrationen, DATEN ERFUNDEN).
//      Jede Adresse außer localhost wird abgebrochen.
//
//  ZUGANG, VOR JEDEM NETZAUFRUF geprüft (`zugangPruefen`) :
//    Exit 2 : --ref fehlt oder ist weder Staging (sbiwnyrmfroabvnbjslj) noch
//             Produktion (uvtruhrykxkvjutbzkup) ; ODER Produktion (Ref
//             PRODUKTION, oder die App-Adresse ist nach src/lib/umgebung.js
//             eine Produktions-Adresse — jedes unbekannte Host zählt dazu)
//             OHNE --nur-lesen-prod ; ODER --url fehlt / ist keine http(s)-Adresse.
//    Exit 1 : EGRESS_EMAIL oder EGRESS_PASSWORT fehlt.
//    Exit 2 IM LAUF : die App spricht eine ANDERE Supabase-Ref an als --ref —
//             die Anfrage wird abgebrochen, bevor sie den Browser verlässt.
//    Exit 3 : Lauf gescheitert (kein Login, Seite tot) — dann KEIN Urteil.
//    Exit 0 : gemessen ; Summen in den Zeilen SUMME / JE_MINUTE.
//
//  WAS NICHT DURCHGEHT (`schreibUrteil`, 403 ohne Netz) — das Skript schreibt nichts :
//   · /rest/v1/<tabelle> : alles außer GET/HEAD ;
//   · /rest/v1/rpc/<fn>  : jede RPC, die nicht nachweislich nur liest. Erlaubt
//     sind genau die Lese-RPCs aus src/lib/leseAufrufe.js#istLeseRpc : die
//     Hausregel (*_lesen, *_lesbar, meine_*) und LESE_RPCS — beide prüft der
//     Banc r34-lese-aufrufe-pglite.test.js gegen das Schema (STABLE oder
//     IMMUTABLE, also ohne Schreibrecht in Postgres) ; dazu VOLATILE_LESER
//     (kv_tabellen_lesen*, dokument_lesen, dokument_kette_lesen), die nur ihre
//     abgeleiteten Lese-Tabellen führen, keine Daten der App — wie im lesenden
//     Prod-Rundgang (bank.mjs --waechter). `--streng` sperrt auch diese ;
//   · /auth/v1 : nur POST token (Anmeldung, Jeton-Erneuerung) und GET ; logout,
//     signup, recover, user-PUT … gesperrt ;
//   · /storage/v1 : GET/HEAD ; POST nur `object/sign/…` (signierte URL — der
//     Server signiert, ändert kein Objekt) und `object/list/…` (Auflistung) ;
//     Upload/Update/Delete gesperrt ;
//   · /functions/v1 : nur die Lese-Aktionen aus leseAufrufe.js#istLeseFunktion ;
//   · jede andere Adresse : GET/HEAD/OPTIONS ja, alles andere abgebrochen.
//  Gesperrte Aufrufe werden gezählt (Zeile BLOCKIERT) ; die App sieht einen
//  Refus (403, 42501) wie im lesenden Prod-Rundgang.
//
//  WAS GEZÄHLT WIRD : jede Antwort aus Supabase, je Phase (boot = Anmelden bis
//  3 s Ruhe nach dem Menü ; leerlauf = --leerlauf-min ohne Geste, Tab sichtbar ;
//  fokus = ein `visibilitychange` (sichtbar) und 20 s ; signal = nur --lokal :
//  ein fremder Schreiber ändert EINE Fiche, dann die Echtzeit-Meldung, 20 s)
//  und je Endpunkt : rest/v1/<tabelle>, rpc/<fn>, storage/v1/<art>,
//  auth/v1/<pfad>, functions/v1/<name>, realtime (WebSocket-Rahmen). Für
//  app_state zusätzlich je Schlüssel (key=eq./in.). Bytes « dekodiert » = der
//  Körper, wie ihn die App erhält ; « kodiert » = Content-Length des Servers,
//  wo gesendet (gzip/br). AUSGABE : Endpunkte, Schlüssel, Zähler — keine Werte,
//  keine Jetons.
//  EINZELLISTE (--json, Feld `anfragen`, Koordinator #43 6501709840) : je
//  gezählte Antwort ein Eintrag (`eintragVon`) { t (ms seit Start des
//  Summierers, bei Beginn der Anfrage), phase, rolle, viewport, methode, pfad,
//  key, select, version_neq, dekodiert, content_length }. Aus der Adresse NUR
//  der Pfad (Storage bis zum Bucket) und, für /rest/v1/<tabelle>, die Werte
//  von `key` und `select` ; `version_neq` sagt nur, OB ein Filter version=neq.
//  dabei war (Puffer-Lesung, die leer zurückkommen darf), nie seinen Wert.
//  Keine Header, keine Jetons, keine Cookies, keine anderen Query-Werte, kein
//  Körper — die Bank k4-egress-einzelliste.test.js prüft das an einem
//  nachgestellten Netz.
//  ZUGANGSDATEN NUR AUS DER UMGEBUNG : EGRESS_EMAIL, EGRESS_PASSWORT (nie ausgegeben).
// ============================================================
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import os from "node:os";
import { umgebungVonHost } from "../../src/lib/umgebung.js";
import { istLeseRpc, istLeseFunktion, VOLATILE_LESER } from "../../src/lib/leseAufrufe.js";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBT = [STAGING, PRODUKTION];
export const LOKAL_SUPABASE = "https://bank.supabase.co";

const txt = (v) => String(v == null ? "" : v).trim();
const arg = (argv, n, d) => { const i = argv.indexOf("--" + n); return i < 0 ? d : argv[i + 1]; };
const flag = (argv, n) => argv.includes("--" + n);

/** Ref, Adresse und Zugang — VOR jedem Netzaufruf. Rend { exit, grund } oder die Laufangaben. */
export function zugangPruefen(argv, env = {}) {
  const rolle = txt(arg(argv, "rolle", "master")) || "master";
  const leerlaufMin = Math.max(0, Math.min(60, Number(arg(argv, "leerlauf-min", 5)) || 0));
  const gemeinsam = { rolle, leerlaufMin, fokus: flag(argv, "fokus"), json: arg(argv, "json", null), streng: flag(argv, "streng") };
  if (flag(argv, "lokal")) {
    if (arg(argv, "url", null) || arg(argv, "ref", null)) return { exit: 2, grund: "--lokal misst ohne Netz : --url/--ref sind dort nicht erlaubt — nichts gemessen." };
    return { ...gemeinsam, modus: "lokal", dist: arg(argv, "dist", null), signal: arg(argv, "signal", null) };
  }
  const ref = txt(arg(argv, "ref", env.SUPABASE_PROJECT_REF)).toLowerCase();
  if (!ERLAUBT.includes(ref)) return { exit: 2, grund: "Ref fehlt oder nicht erlaubt (nur Staging sbiwnyrmfroabvnbjslj oder Produktion uvtruhrykxkvjutbzkup) — nichts gemessen." };
  let url;
  try { url = new URL(txt(arg(argv, "url", ""))); } catch { url = null; }
  if (!url || !/^https?:$/.test(url.protocol)) return { exit: 2, grund: "--url fehlt oder ist keine http(s)-Adresse — nichts gemessen." };
  const prodHost = umgebungVonHost(url.hostname) === "produktion";
  const prod = ref === PRODUKTION || prodHost;
  if (prod && !flag(argv, "nur-lesen-prod")) {
    return { exit: 2, grund: `Produktion (${ref === PRODUKTION ? "Ref" : "App-Adresse " + url.hostname}) ohne --nur-lesen-prod — nichts gemessen.` };
  }
  if (prodHost && ref !== PRODUKTION) return { exit: 2, grund: "App-Adresse ist Produktion, --ref aber nicht — widersprüchlich, nichts gemessen." };
  if (flag(argv, "signal")) return { exit: 2, grund: "--signal schreibt (fremde Fiche) und gibt es nur mit --lokal — nichts gemessen." };
  const email = txt(env.EGRESS_EMAIL), passwort = String(env.EGRESS_PASSWORT || "");
  if (!email || !passwort) return { exit: 1, grund: "EGRESS_EMAIL und EGRESS_PASSWORT müssen gesetzt sein — nichts gemessen." };
  return { ...gemeinsam, modus: "netz", ref, prod, app: url.origin + url.pathname.replace(/\/*$/, "/"), email, passwort };
}

/** Der Endpunkt einer Supabase-Adresse ; `schluessel` = app_state-Schlüssel (key=eq./in.), sonst null. */
export function endpunktVon(adresse) {
  let u; try { u = new URL(adresse); } catch { return { endpunkt: "unlesbar", schluessel: null }; }
  const p = u.pathname;
  if (/^wss?:$/.test(u.protocol) || p.startsWith("/realtime/v1")) return { endpunkt: "realtime", schluessel: null };
  let m;
  if ((m = /^\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(p))) return { endpunkt: "rpc/" + m[1], schluessel: null };
  if ((m = /^\/rest\/v1\/([A-Za-z0-9_]+)/.exec(p))) {
    let schluessel = null;
    if (m[1] === "app_state") {
      const k = u.searchParams.get("key");
      if (k && /^eq\./.test(k)) schluessel = k.slice(3);
      else if (k && /^in\./.test(k)) schluessel = "in(" + k.slice(3).replace(/^\(|\)$/g, "").split(",").length + ")";
      else if (k) schluessel = k.replace(/^(\w+)\..*$/, "$1:…");
    }
    return { endpunkt: "rest/v1/" + m[1], schluessel };
  }
  if ((m = /^\/storage\/v1\/(object\/(?:sign|list|public|authenticated|info)?|render\/image|bucket)\/?([^/?]*)/.exec(p))) return { endpunkt: "storage/v1/" + m[1].replace(/\/$/, "") + (m[2] ? "/" + m[2] : ""), schluessel: null };
  if ((m = /^\/storage\/v1\/object\/([^/?]+)/.exec(p))) return { endpunkt: "storage/v1/object/" + m[1], schluessel: null };
  if ((m = /^\/auth\/v1\/([A-Za-z0-9_]+)/.exec(p))) return { endpunkt: "auth/v1/" + m[1], schluessel: null };
  if ((m = /^\/functions\/v1\/([A-Za-z0-9_-]+)/.exec(p))) return { endpunkt: "functions/v1/" + m[1], schluessel: null };
  return { endpunkt: "sonst" + p.slice(0, 40), schluessel: null };
}

/** Darf dieser Aufruf an Supabase durch ? { erlaubt, grund }. Rein, ohne Netz. */
export function schreibUrteil({ method, url, body = null }, { streng = false } = {}) {
  const m = String(method || "GET").toUpperCase();
  let u; try { u = new URL(url); } catch { return { erlaubt: false, grund: "Adresse unlesbar" }; }
  const p = u.pathname;
  const lesend = m === "GET" || m === "HEAD" || m === "OPTIONS";
  if (p.startsWith("/rest/v1/rpc/")) {
    const fn = p.slice(13).replace(/\/.*$/, "");
    if (m === "GET" || m === "HEAD") return istLeseRpc(fn) ? { erlaubt: true, grund: "Lese-RPC (GET)" } : { erlaubt: false, grund: "RPC nicht als lesend benannt" };
    if (m !== "POST") return { erlaubt: false, grund: m + " auf RPC" };
    if (!istLeseRpc(fn)) return { erlaubt: false, grund: "RPC nicht als lesend benannt (leseAufrufe.js)" };
    if (streng && Object.prototype.hasOwnProperty.call(VOLATILE_LESER, fn)) return { erlaubt: false, grund: "--streng : volatiler Leser" };
    return { erlaubt: true, grund: "Lese-RPC" };
  }
  if (p.startsWith("/rest/v1/")) return lesend ? { erlaubt: true, grund: m } : { erlaubt: false, grund: m + " auf Tabelle" };
  if (p.startsWith("/auth/v1/")) {
    if (lesend) return { erlaubt: true, grund: m };
    if (m === "POST" && p === "/auth/v1/token") return { erlaubt: true, grund: "Anmeldung/Jeton" };
    return { erlaubt: false, grund: m + " " + p };
  }
  if (p.startsWith("/storage/v1/")) {
    if (lesend) return { erlaubt: true, grund: m };
    if (m === "POST" && /^\/storage\/v1\/object\/(sign|list)\//.test(p)) return { erlaubt: true, grund: "signieren/auflisten (ändert kein Objekt)" };
    return { erlaubt: false, grund: m + " auf Storage" };
  }
  if (p.startsWith("/functions/v1/")) {
    if (m === "OPTIONS") return { erlaubt: true, grund: m };
    return istLeseFunktion(p.slice(14).replace(/\/.*$/, ""), body) ? { erlaubt: true, grund: "Lese-Aktion" } : { erlaubt: false, grund: "Funktion nicht als lesend benannt" };
  }
  if (p.startsWith("/realtime/v1")) return { erlaubt: true, grund: "Echtzeit" };
  return lesend ? { erlaubt: true, grund: m } : { erlaubt: false, grund: m + " " + p.slice(0, 40) };
}

/** Der Pfad einer Supabase-Adresse für die Einzelliste : ohne Query, Storage nur bis zum Bucket (Objektnamen sind Daten). */
export function pfadVon(adresse) {
  let u; try { u = new URL(adresse); } catch { return "unlesbar"; }
  const { endpunkt } = endpunktVon(adresse);
  if (endpunkt === "realtime") return /^\/realtime\/v1\/[A-Za-z0-9_]+$/.test(u.pathname) ? u.pathname : "/realtime/v1";
  if (endpunkt.startsWith("rpc/")) return "/rest/v1/" + endpunkt;
  return "/" + endpunkt;
}

/** Ein Eintrag der Einzelliste — NUR diese Felder ; aus der Query nur key, select und ob version=neq. dabei ist. Rein. */
export function eintragVon({ phase, adresse, methode = null, t = null, dekodiert = 0, contentLength = null, rolle = null, viewport = null }) {
  let u = null; try { u = new URL(adresse); } catch { u = null; }
  const tabelle = !!u && /^\/rest\/v1\/(?!rpc\/)[A-Za-z0-9_]+/.test(u.pathname);
  const q = (n) => (tabelle && u.searchParams.has(n) ? u.searchParams.get(n) : null);
  const cl = contentLength == null || contentLength === "" ? null : Number(contentLength);
  return {
    t: t == null ? null : Math.round(t), phase, rolle, viewport,
    methode: methode ? String(methode).toUpperCase() : null,
    pfad: pfadVon(adresse),
    key: q("key"), select: q("select"),
    version_neq: tabelle && u.searchParams.getAll("version").some((v) => /^neq\./.test(v)),
    dekodiert: Math.max(0, Number(dekodiert) || 0),
    content_length: Number.isFinite(cl) ? cl : null,
  };
}

/** Summen je Phase × Endpunkt (und je app_state-Schlüssel) ; dazu die Einzelliste je Antwort. Rein (die Uhr kommt von außen). */
export function summierer({ rolle = null, viewport = null, uhr = Date.now } = {}) {
  const zeilen = new Map();   // phase|endpunkt → { n, dek, kod }
  const schl = new Map();     // phase|schluessel → { n, dek }
  const blockiert = [];
  const anfragen = [];
  const t0 = uhr();
  const add = (map, k, dek, kod) => { const z = map.get(k) || { n: 0, dek: 0, kod: 0 }; z.n += 1; z.dek += dek; z.kod += kod; map.set(k, z); };
  return {
    /** ms seit Start des Summierers. */
    jetzt: () => uhr() - t0,
    /** `meta` : { method, t (ms seit Start, sonst jetzt), contentLength (Header, roh) } — nur für die Einzelliste. */
    antwort(phase, adresse, dekodiert, kodiert = null, meta = {}) {
      const { endpunkt, schluessel } = endpunktVon(adresse);
      const dek = Math.max(0, Number(dekodiert) || 0);
      const kod = kodiert == null || !Number.isFinite(Number(kodiert)) ? dek : Number(kodiert);
      add(zeilen, phase + "|" + endpunkt, dek, kod);
      if (schluessel) add(schl, phase + "|" + schluessel, dek, kod);
      anfragen.push(eintragVon({ phase, adresse, methode: meta.method, t: meta.t == null ? uhr() - t0 : meta.t, dekodiert: dek, contentLength: meta.contentLength, rolle, viewport }));
    },
    gesperrt(phase, method, adresse, grund) { blockiert.push({ phase, method, endpunkt: endpunktVon(adresse).endpunkt, grund }); },
    bericht({ leerlaufMin = 0 } = {}) {
      const je = (map) => [...map].map(([k, z]) => { const [phase, ...r] = k.split("|"); return { phase, name: r.join("|"), ...z }; }).sort((a, b) => b.dek - a.dek);
      const endpunkte = je(zeilen), schluessel = je(schl);
      const summe = {};
      for (const e of endpunkte) { const s = summe[e.phase] || (summe[e.phase] = { n: 0, dek: 0, kod: 0 }); s.n += e.n; s.dek += e.dek; s.kod += e.kod; }
      const ll = summe.leerlauf;
      const jeMinute = ll && leerlaufMin > 0 ? { n: +(ll.n / leerlaufMin).toFixed(1), dek: Math.round(ll.dek / leerlaufMin), kod: Math.round(ll.kod / leerlaufMin) } : null;
      return { endpunkte, schluessel, summe, jeMinute, blockiert, anfragen: anfragen.slice() };
    },
  };
}

/** Der Inhalt der --json-Datei. */
export function berichtJson(z, b) {
  return JSON.stringify({ rolle: z.rolle, modus: z.modus, leerlaufMin: z.leerlaufMin, ...b }, null, 1);
}

/**
 * Der Routen-Behandler für jede http(s)-Anfrage des Browsers (Playwright `ctx.route`).
 * `st` = { phase, fatal, offen, letzte } (geteilt mit dem Lauf). App-Adresse durch ;
 * fremdes Supabase-Projekt → fatal + abgebrochen ; andere fremde Adressen nur lesend (lokal gar nicht) ;
 * Supabase nur nach `schreibUrteil`, sonst 403 ohne Netz. Gezählt wird jede durchgelassene Antwort.
 */
export function supabaseRoute({ sum, st, z, lokal = null, APP_ORIGIN, SB_HOST }) {
  return async (route) => {
    const r = route.request();
    const url = r.url();
    let u; try { u = new URL(url); } catch { return route.abort(); }
    if (u.origin === APP_ORIGIN) return route.continue();
    if (u.host !== SB_HOST) {
      const supa = /\.supabase\.(co|in)$/i.test(u.hostname);
      if (supa) { st.fatal = st.fatal || `Anfrage an ${u.hostname.slice(0, 4)}… (nicht die erklärte Ref)`; return route.abort(); }
      if (lokal || !["GET", "HEAD", "OPTIONS"].includes(r.method())) { sum.gesperrt(st.phase, r.method(), url, "fremde Adresse"); return route.abort(); }
      return route.continue();
    }
    const urteil = schreibUrteil({ method: r.method(), url, body: r.postData() }, { streng: z.streng });
    if (!urteil.erlaubt) {
      sum.gesperrt(st.phase, r.method(), url, urteil.grund);
      return route.fulfill({ status: 403, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ code: "42501", message: "k4-egress: nur lesen" }) });
    }
    st.offen += 1;
    const meta = { method: r.method(), t: sum.jetzt ? sum.jetzt() : null };   // t bei Beginn der Anfrage ; die Phase wie bisher bei der Antwort
    try {
      if (lokal) {
        const a = await lokal.rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() });
        const body = a.body || "";
        sum.antwort(st.phase, url, Buffer.byteLength(body), null, meta);
        return await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body });
      }
      const resp = await route.fetch();
      const body = await resp.body();
      const kopf = resp.headers();
      const cl = Number(kopf["content-length"]);
      sum.antwort(st.phase, url, body.length, Number.isFinite(cl) && kopf["content-encoding"] ? cl : null, { ...meta, contentLength: kopf["content-length"] });
      return await route.fulfill({ response: resp, body });
    } catch (e) {
      return route.abort().catch(() => { void e; });
    } finally { st.offen -= 1; st.letzte = Date.now(); }
  };
}

const kb = (b) => (b / 1024).toFixed(1) + " KB";
export function zeilenAus(b) {
  const out = [];
  for (const e of b.endpunkte) out.push(`ENDPUNKT ${e.phase} ${e.name} anfragen=${e.n} dekodiert=${e.dek} (${kb(e.dek)}) kodiert=${e.kod}`);
  for (const s of b.schluessel.slice(0, 40)) out.push(`SCHLUESSEL ${s.phase} ${s.name} anfragen=${s.n} dekodiert=${s.dek} (${kb(s.dek)})`);
  const bl = {};
  for (const x of b.blockiert) { const k = `${x.phase} ${x.method} ${x.endpunkt}`; bl[k] = (bl[k] || 0) + 1; }
  for (const [k, n] of Object.entries(bl)) out.push(`BLOCKIERT ${k} n=${n}`);
  for (const [p, s] of Object.entries(b.summe)) out.push(`SUMME ${p} anfragen=${s.n} dekodiert=${s.dek} (${kb(s.dek)}) kodiert=${s.kod}`);
  if (b.jeMinute) out.push(`JE_MINUTE leerlauf anfragen=${b.jeMinute.n} dekodiert=${b.jeMinute.dek} (${kb(b.jeMinute.dek)}) kodiert=${b.jeMinute.kod}`);
  return out;
}

// ------------------------------------------------------------
//  DER LAUF (nur über main ; die Banken rufen die reinen Teile oben)
// ------------------------------------------------------------
async function lokalWelt(z) {
  const DIST = path.resolve(z.dist || path.join(process.env.BANK_TMP || os.tmpdir(), "josan-k4-egress-dist"));
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    const { execSync } = await import("node:child_process");
    console.error("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: LOKAL_SUPABASE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
  const server = http.createServer((req, res) => {
    let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const { weltBauen, KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
  const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
  const konto = KONTEN.find((k) => k.drole === z.rolle);
  if (!konto) throw new Error("Rolle unbekannt : " + z.rolle);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  return { server, db, rest, konto, passwort: PASSWORT, KONTEN, app: `http://bank.staging.localhost:${server.address().port}/` };
}

/** Eine fremde Fiche ändern (nur --lokal, nur PGlite) : die Version von state:dokumente steigt wie bei dokument_setzen. */
async function fremdSchreiben(db, key) {
  const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
  if (!r) return false;
  const v = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
  if (Array.isArray(v) && v.length) v[0] = { ...v[0], geaendertAm: new Date().toISOString() };
  else if (v && typeof v === "object") v.__k4 = Date.now();
  await db.exec("set session_replication_role = replica");   // nur Bank-Welt : Wachen sind für Echtdaten
  try { await db.query("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(v), key]); }
  finally { await db.exec("set session_replication_role = origin"); }
  return true;
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  const { chromium } = await import("playwright");
  const st = { phase: "vorboot", fatal: null, offen: 0, letzte: Date.now() };
  let lokal = null;
  if (z.modus === "lokal") lokal = await lokalWelt(z);
  const APP = lokal ? lokal.app : z.app;
  const APP_ORIGIN = new URL(APP).origin;
  const SB_HOST = lokal ? new URL(LOKAL_SUPABASE).host : `${z.ref}.supabase.co`;
  console.log(`Umgebung: ${lokal ? "lokal (PGlite, ERFUNDEN)" : z.prod ? "Produktion" : "Staging"} · Rolle ${z.rolle} · nur lesend · Leerlauf ${z.leerlaufMin} min`);

  const startArgs = lokal ? { args: ["--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] } : {};
  const browser = await chromium.launch(startArgs).catch(() => chromium.launch({ ...startArgs, executablePath: "/opt/pw-browsers/chromium" }));   // Muster duplikat-zwei-geraete-staging.mjs
  const istMa = z.rolle === "mitarbeiter";
  const viewport = istMa ? { width: 400, height: 850 } : { width: 1600, height: 1000 };
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block" });
  const sum = summierer({ rolle: z.rolle, viewport: `${viewport.width}x${viewport.height}` });
  const ws = { topics: new Map(), send: null };
  await ctx.routeWebSocket(/.*/, (sock) => {
    const u = new URL(sock.url().replace(/^ws/, "http"));
    if (!lokal) {
      if (u.host !== SB_HOST) { st.fatal = st.fatal || `WebSocket an ${u.host} (nicht ${SB_HOST})`; sock.close(); return; }
      const server = sock.connectToServer();
      sock.onMessage((m) => server.send(m));
      server.onMessage((m) => { sum.antwort(st.phase, sock.url(), Buffer.byteLength(typeof m === "string" ? m : Buffer.from(m)), null, { method: "WS" }); st.letzte = Date.now(); sock.send(m); });
      return;
    }
    // lokal : Phoenix bestätigt den Beitritt, sonst Stille (wie die Boot-Bank) ; --signal schiebt Meldungen.
    ws.send = (o) => { const s = JSON.stringify(o); sum.antwort(st.phase, sock.url(), Buffer.byteLength(s), null, { method: "WS" }); sock.send(s); };
    sock.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } });
      if (event === "phx_join") {
        const pc = ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 }));
        ws.topics.set(topic, { jr, pc, arr });
        antwort({ postgres_changes: pc });
      } else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", supabaseRoute({ sum, st, z, lokal, APP_ORIGIN, SB_HOST }));
  const page = await ctx.newPage();
  const ruhe = async (stillMs = 3000, maxMs = 120000) => {
    const bis = Date.now() + maxMs;
    while (Date.now() < bis && !st.fatal) { if (!st.offen && Date.now() - st.letzte > stillMs) return true; await page.waitForTimeout(200); }
    return false;
  };
  const ende = async (code) => { await browser.close().catch(() => {}); if (lokal) { lokal.server.close(); await lokal.db.close().catch(() => {}); } process.exit(code); };
  try {
    if (lokal) {
      // Vorlauf (ungezählt, Schreibungen NUR in PGlite) : die frische Welt trägt Einmal-Nachzüge, die auf
      // Staging/Prod längst gelaufen sind — gemessen wird der Dauerzustand (wie die Boot-Bank).
      const vctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block" });
      await vctx.routeWebSocket(/.*/, () => {});
      await vctx.route("**/*", async (route) => {
        const r = route.request(); const u = new URL(r.url());
        if (u.origin === APP_ORIGIN) return route.continue();
        if (u.host !== SB_HOST) return route.abort();
        const a = await lokal.rest.behandeln({ method: r.method(), url: r.url(), headers: r.headers(), body: r.postData() });
        return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body || "" });
      });
      const vp = await vctx.newPage();
      const master = lokal.KONTEN.find((k) => k.drole === "master");
      await vp.goto(APP, { waitUntil: "domcontentloaded" });
      await vp.waitForSelector("input[type=email]", { timeout: 60000 });
      await vp.getByText("Disposition", { exact: true }).first().click().catch(() => {});
      await vp.fill("input[type=email]", master.email); await vp.fill("input[type=password]", lokal.passwort);
      await vp.evaluate(() => document.querySelector("form button[type=submit]").click());
      await vp.waitForSelector("nav.side-nav, .ma-nav, nav", { timeout: 90000 }).catch(() => {});
      await vp.waitForTimeout(8000);
      await vctx.close();
    }
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 90000 });
    if (!istMa) await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", lokal ? lokal.konto.email : z.email);
    await page.fill("input[type=password]", lokal ? lokal.passwort : z.passwort);
    st.phase = "boot";
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar", { timeout: 120000 });
    await ruhe();
    if (st.fatal) { console.error(st.fatal + " — abgebrochen (Exit 2)."); return ende(2); }
    if (z.leerlaufMin > 0) { st.phase = "leerlauf"; await page.waitForTimeout(z.leerlaufMin * 60000); }
    if (z.fokus) {
      st.phase = "fokus";
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await page.waitForTimeout(20000);
    }
    if (lokal && z.signal) {
      st.phase = "signal";
      await fremdSchreiben(lokal.db, z.signal);
      for (const [topic, t] of ws.topics) {
        const b = t.pc.find((c) => c.table === "app_state_signal");
        if (!b || !ws.send) continue;
        const payload = { ids: [b.id], data: { schema: "public", table: "app_state_signal", type: "UPDATE", commit_timestamp: new Date().toISOString(),
          columns: [{ name: "key", type: "text" }], record: { key: z.signal }, old_record: { key: z.signal }, errors: null } };
        ws.send(t.arr ? [t.jr, null, topic, "postgres_changes", payload] : { join_ref: t.jr, ref: null, topic, event: "postgres_changes", payload });
      }
      await page.waitForTimeout(20000);
    }
  } catch (e) {
    console.error("Lauf gescheitert, KEIN Urteil :", String((e && e.message) || e).slice(0, 200));
    return ende(st.fatal ? 2 : 3);
  }
  if (st.fatal) { console.error(st.fatal + " — abgebrochen (Exit 2)."); return ende(2); }
  const b = sum.bericht({ leerlaufMin: z.leerlaufMin });
  for (const l of zeilenAus(b)) console.log(l);
  if (z.json) fs.writeFileSync(z.json, berichtJson(z, b));
  return ende(0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
