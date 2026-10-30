#!/usr/bin/env node
// ============================================================
//  K3-GPT-S03 · 30.10.2026 (Koordinator #20 6517875601, Punkt 2) — DIE
//  SCHREIB-QUITTUNG AUF STAGING, VOR DER AKTIVIERUNG. Gegenstück zur
//  PGlite-Bank src/__tests__/s03/s03-schreib-quittung-16-rollen-pglite.test.js.
//  Runbook : docs/AUTOPILOT/AUDIT-CHATGPT-2026-10-26/S03-RUNBOOK-STAGING.md
//
//  WIRD VOM DEPLOY-AGENTEN GESTARTET, nie von der Bank. Legt KEINEN Schalter
//  um (app_config bleibt, wie der Deploy sie gesetzt hat) ; das Skript spricht
//  PostgREST so, wie der Client es mit Schalter AN tut (Kopf
//  `x-schreib-intent`), und mit Schalter AUS (ohne Kopf).
//
//  Schreibt NUR eigene Prüfschlüssel, je Lauf neu und eindeutig :
//    file:s03probe-<lauf>-<rolle>          (der Schreibweg jeder Rolle : eine
//                                          Datei-Zeile ohne Verweis — die einzige
//                                          frische Schlüsselart, die auch das
//                                          Mitarbeiterkonto anlegen darf, W4)
//  Nur INSERT (nie upsert) auf einen Schlüssel, den es vorher nicht gibt, und
//  UPDATE mit CAS nur auf diese eigenen Schlüssel : keine Staging-Daten
//  werden überschrieben. Die Rechte-Wache (W2) schreibt NIE : ein INSERT auf
//  einen Schlüssel, der auf Staging schon BESTEHT (S03_WACHE_KEY, Standard
//  state:lohnsaetze — vorher geprüft, sonst wird W2 übersprungen), scheitert
//  für jede Rolle : ohne Recht an der RLS (403), mit Recht an der Eindeutigkeit
//  (409). Das Skript löscht nichts : 16 Datei-Zeilen ohne Verweis bleiben je
//  Lauf stehen ; die Quittungen verfallen nach einem Tag von selbst.
//
//    S03_ZIEL_REF=sbiwnyrmfroabvnbjslj  SUPABASE_ANON_KEY=…   (Staging-anon)
//    S03_<ROLLE>_EMAIL=…  S03_<ROLLE>_PASSWORT=…   je Rolle (ROLLE gross, 16)
//    [S03_ORIGIN=https://josan-app-staging.josan-cockpit.workers.dev]
//    [S03_ROLLEN=master,chefin,…]   (Teilmenge ; Standard alle 16)
//    [S03_WACHE_KEY=state:lohnsaetze]   (muss auf Staging bestehen)
//      node scripts/s03/schreib-quittung-staging.mjs --schreiben
//
//  Ohne --schreiben (oder mit --trocken) : NUR der Plan, kein Netz, auch ohne
//  Konten (Regel „Schreiben nur mit Flag“, PRÜFER-D 6518571043).
//
//  AUSGANG :
//    0  alles grün : CORS, Quittung je Rolle, Wachen, Rückweg-Parität.
//    1  Angaben fehlen (vor jedem Netz ; ohne S03_ZIEL_REF greift zuerst 2).
//    2  Ziel-Ref ist nicht Staging (Prod oder jede andere) — vor jedem Netz.
//    3  CORS : der Preflight lässt `x-schreib-intent` nicht zu → NICHT
//       aktivieren (jede Schreibung mit Schalter AN fiele im Browser aus).
//    4  Quittung oder Wache falsch (mindestens eine Rolle).
//    5  Rückweg : ohne Kopf entsteht eine Quittung oder das Schreiben weicht ab.
//    6  Vorbedingung : Migration 20261030400100 fehlt auf Staging, Anmeldung
//       scheitert.
//  Passwörter und Tokens werden nie ausgegeben.
// ============================================================
import process from "node:process";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const STAGING_APP = "https://josan-app-staging.josan-cockpit.workers.dev";
export const KOPF = "x-schreib-intent";
export const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
/** Die Köpfe, die supabase-js bei einem PATCH/POST auf app_state mitschickt, plus der neue. */
export const PREFLIGHT_KOEPFE = ["accept-profile", "apikey", "authorization", "content-profile", "content-type", "prefer", "x-client-info", KOPF];

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => txt(v).toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);

export function refPruefen(ref) {
  const r = txt(ref);
  if (r === PRODUKTION) return { exit: 2, grund: "Ziel-Ref ist die PRODUKTION — abgebrochen, nichts gelesen, nichts geschrieben." };
  if (r !== STAGING) return { exit: 2, grund: `Ziel-Ref ist nicht Staging (${STAGING}) — abgebrochen, nichts gelesen, nichts geschrieben.` };
  return null;
}

/** Konten aus der Umgebung ; nie ausgegeben. */
export function kontenLesen(env, rollen = ROLLEN) {
  const konten = {}, fehlt = [];
  for (const r of rollen) {
    const e = txt(env[`S03_${r.toUpperCase()}_EMAIL`]), p = txt(env[`S03_${r.toUpperCase()}_PASSWORT`]);
    if (!e || !p) fehlt.push(r); else konten[r] = { email: e, passwort: p };
  }
  return { konten, fehlt };
}

export const probeKey = (lauf, rolle) => `file:s03probe-${lauf}-${rolle}`;
const probeWert = (n, rolle) => ({ name: `s03-probe-${rolle}.txt`, typ: "text/plain", data: Buffer.from(`s03 ${n}`).toString("base64") });
export const WACHE_KEY = "state:lohnsaetze";

/** Urteil über die Antwort auf den CORS-Preflight (OPTIONS) der Schreibung. */
export function corsUrteil(status, headers, origin) {
  const h = (n) => txt(typeof headers.get === "function" ? headers.get(n) : headers[n]).toLowerCase();
  const gruende = [];
  if (!(status >= 200 && status < 300)) gruende.push(`Preflight-Status ${status}`);
  const ao = h("access-control-allow-origin");
  if (ao !== "*" && ao !== origin.toLowerCase()) gruende.push(`allow-origin «${ao || "—"}» ≠ ${origin}`);
  const ah = h("access-control-allow-headers").split(",").map((s) => s.trim()).filter(Boolean);
  if (!ah.includes("*") && !ah.includes(KOPF)) gruende.push(`allow-headers ohne ${KOPF} («${ah.join(", ") || "—"}»)`);
  for (const k of PREFLIGHT_KOEPFE) if (k !== KOPF && !ah.includes("*") && !ah.includes(k)) gruende.push(`allow-headers ohne ${k}`);
  const am = h("access-control-allow-methods");
  if (am && am !== "*" && !/\bpatch\b/.test(am)) gruende.push(`allow-methods ohne PATCH («${am}»)`);
  if (am && am !== "*" && !/\bpost\b/.test(am)) gruende.push(`allow-methods ohne POST («${am}»)`);
  return { ok: gruende.length === 0, gruende };
}

/** Die Regel der Quittung, rollenunabhängig : sie existiert genau dann, wenn die Schreibung gilt. */
export function quittungUrteil({ geschrieben, key, version }, q) {
  if (!q || typeof q.angekommen !== "boolean") return { ok: false, grund: "keine lesbare Antwort von schreib_quittung" };
  if (q.angekommen !== geschrieben) return { ok: false, grund: geschrieben ? "Schreibung gilt, Quittung fehlt" : "Schreibung abgewiesen, Quittung trotzdem da" };
  if (geschrieben && q.key !== key) return { ok: false, grund: `Quittung nennt ${q.key}, nicht ${key}` };
  if (geschrieben && version != null && Number(q.version) !== Number(version)) return { ok: false, grund: `Quittung Version ${q.version}, Zeile ${version}` };
  return { ok: true };
}

/** Der Plan, wie das Runbook ihn nennt (ohne --schreiben nur dieser). */
export function plan(rollen = ROLLEN) {
  return [
    "V  Vorbedingungen : Ziel-Ref Staging, anon-Schlüssel, Konten ; rpc schreib_quittung antwortet (Migration 20261030400100)",
    "C  CORS : OPTIONS /rest/v1/app_state mit Origin der Staging-App und Access-Control-Request-Headers inkl. x-schreib-intent",
    ...rollen.map((r) => `R  ${r} : INSERT ${probeKey("<lauf>", r)} (Kopf) → Quittung v1 ; PATCH CAS v1→v2 (Kopf) → Quittung v2`),
    "W1 CAS-Wache je Rolle : PATCH mit veralteter Version (Kopf) → 0 Zeilen, KEINE Quittung",
    "W2 Rechte-Wache je Rolle : INSERT auf den BESTEHENDEN S03_WACHE_KEY (Kopf) → 403 (RLS) oder 409 (besteht), nie geschrieben, KEINE Quittung",
    "W3 Fremd-Wache : die nächste Rolle fragt nach der Intention der vorigen → angekommen=false ; anon : schreib_quittung verweigert",
    "W4 kaputter Kopf : PATCH mit x-schreib-intent=kaputt → Schreibung gilt, keine Quittung",
    "A  Rückweg (Schalter AUS = ohne Kopf) je Rolle : PATCH CAS → gilt wie vorher, Zahl der eigenen Quittungen unverändert",
  ];
}

// ---------- das Netz (fetch eingespritzt : die Bank prüft ohne Netz) ----------
export function klient({ ref, anon, fetch: f = globalThis.fetch }) {
  const basis = `https://${ref}.supabase.co`;
  const ruf = async (pfad, { method = "GET", token, body, kopf = {} } = {}) => {
    const r = await f(basis + pfad, {
      method,
      headers: { apikey: anon, Authorization: `Bearer ${token || anon}`, "Content-Type": "application/json", ...kopf },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const t = await r.text();
    let j = null; try { j = t ? JSON.parse(t) : null; } catch { j = null; }
    return { status: r.status, ok: r.ok, json: j, headers: r.headers };
  };
  return {
    basis,
    async anmelden({ email, passwort }) {
      const r = await ruf("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password: passwort } });
      return r.ok && r.json && r.json.access_token ? r.json.access_token : null;
    },
    preflight: (origin) => f(basis + "/rest/v1/app_state?key=eq.x", { method: "OPTIONS", headers: {
      Origin: origin, "Access-Control-Request-Method": "PATCH", "Access-Control-Request-Headers": PREFLIGHT_KOEPFE.join(",") } }),
    einfuegen: (token, key, value, version, intent) => ruf("/rest/v1/app_state?select=version", { method: "POST", token,
      body: { key, value, version }, kopf: { Prefer: "return=representation", ...(intent ? { [KOPF]: intent } : {}) } }),
    aendern: (token, key, value, alt, neu, intent) => ruf(`/rest/v1/app_state?key=eq.${encodeURIComponent(key)}&version=eq.${alt}&select=version`, {
      method: "PATCH", token, body: { value, version: neu }, kopf: { Prefer: "return=representation", ...(intent ? { [KOPF]: intent } : {}) } }),
    besteht: (token, key) => ruf(`/rest/v1/app_state?key=eq.${encodeURIComponent(key)}&select=key`, { token }),
    quittung: (token, intent) => ruf("/rest/v1/rpc/schreib_quittung", { method: "POST", token, body: { p_intent: intent } }),
    eigeneQuittungen: (token) => ruf("/rest/v1/schreib_quittungen?select=intent", { token }),
  };
}

const zeilen = (r) => (Array.isArray(r.json) ? r.json.length : 0);

/** Der ganze Lauf. Gibt { exit, bericht[] } zurück ; wirft nie. */
/** Ohne `schreiben: true` nur der Plan : kein einziger Aufruf. */
export async function lauf({ env, fetch: f, log = () => {}, lauf: laufId = randomUUID().slice(0, 8), schreiben = false }) {
  const bericht = [];
  const merk = (stufe, ok, text) => { bericht.push({ stufe, ok, text }); log(`${ok ? "OK " : "KO "} ${stufe.padEnd(4)} ${text}`); };
  const halt = refPruefen(env.S03_ZIEL_REF);
  if (halt) { merk("V", false, halt.grund); return { exit: halt.exit, bericht }; }
  if (!schreiben) {
    for (const z of plan(env.S03_ROLLEN ? liste(env.S03_ROLLEN).filter((r) => ROLLEN.includes(r)) : ROLLEN)) log(z);
    log("(nur der Plan — geschrieben wird nur mit --schreiben)");
    return { exit: 0, bericht };
  }
  const anon = txt(env.SUPABASE_ANON_KEY);
  const rollen = env.S03_ROLLEN ? liste(env.S03_ROLLEN).filter((r) => ROLLEN.includes(r)) : ROLLEN;
  const { konten, fehlt } = kontenLesen(env, rollen);
  if (!anon || fehlt.length || !rollen.length) {
    merk("V", false, `Angaben fehlen : ${!anon ? "SUPABASE_ANON_KEY " : ""}${fehlt.length ? "Konten " + fehlt.join(",") : ""}${!rollen.length ? "S03_ROLLEN leer" : ""}`);
    return { exit: 1, bericht };
  }
  const origin = txt(env.S03_ORIGIN) || STAGING_APP;
  const k = klient({ ref: STAGING, anon, fetch: f });
  const wacheKeyName = txt(env.S03_WACHE_KEY) || WACHE_KEY;

  try {
    // ---- V : Anmeldung und Migration ----
    const tok = {};
    for (const r of rollen) {
      tok[r] = await k.anmelden(konten[r]);
      if (!tok[r]) { merk("V", false, `${r} : Anmeldung gescheitert`); return { exit: 6, bericht }; }
    }
    const probe = await k.quittung(tok[rollen[0]], randomUUID());
    if (!probe.ok || !probe.json || probe.json.angekommen !== false) {
      merk("V", false, `rpc schreib_quittung antwortet nicht wie erwartet (Status ${probe.status}) — Migration 20261030400100 auf Staging?`);
      return { exit: 6, bericht };
    }
    merk("V", true, `${rollen.length} Konten angemeldet, rpc schreib_quittung antwortet`);

    // ---- C : CORS ----
    const pf = await k.preflight(origin);
    const cu = corsUrteil(pf.status, pf.headers, origin);
    merk("C", cu.ok, cu.ok ? `Preflight lässt ${KOPF} zu (Origin ${origin})` : cu.gruende.join(" ; "));
    if (!cu.ok) return { exit: 3, bericht };

    let wacheDa = false;
    for (const r of rollen) { const b = await k.besteht(tok[r], wacheKeyName); if (b.ok && Array.isArray(b.json) && b.json.length === 1) { wacheDa = true; break; } }
    merk("V", true, wacheDa ? `Wache-Schlüssel ${wacheKeyName} besteht : W2 läuft` : `Wache-Schlüssel ${wacheKeyName} für keine Rolle sichtbar : W2 übersprungen (nichts wird angelegt)`);

    let quittungFehler = 0, rueckwegFehler = 0;
    const letzteIntent = {};
    for (const [i, r] of rollen.entries()) {
      const t = tok[r], key = probeKey(laufId, r);
      // ---- R : der Schreibweg der Rolle, mit Kopf ----
      const i1 = randomUUID();
      const ein = await k.einfuegen(t, key, probeWert(1, r), 1, i1);
      const u1 = quittungUrteil({ geschrieben: ein.ok, key, version: 1 }, (await k.quittung(t, i1)).json);
      merk("R", ein.ok && u1.ok, `${r} : INSERT ${ein.status} · ${u1.ok ? "Quittung v1" : u1.grund}`);
      if (!(ein.ok && u1.ok)) { quittungFehler++; continue; }
      const i2 = randomUUID();
      const upd = await k.aendern(t, key, probeWert(2, r), 1, 2, i2);
      const u2 = quittungUrteil({ geschrieben: zeilen(upd) === 1, key, version: 2 }, (await k.quittung(t, i2)).json);
      merk("R", zeilen(upd) === 1 && u2.ok, `${r} : PATCH v1→v2 · ${u2.ok ? "Quittung v2" : u2.grund}`);
      if (!(zeilen(upd) === 1 && u2.ok)) quittungFehler++;
      letzteIntent[r] = i2;

      // ---- W1 : CAS-Wache ----
      const i3 = randomUUID();
      const alt = await k.aendern(t, key, probeWert("veraltet", r), 1, 3, i3);
      const w1 = quittungUrteil({ geschrieben: zeilen(alt) === 1 }, (await k.quittung(t, i3)).json);
      const w1ok = alt.ok && zeilen(alt) === 0 && w1.ok;
      merk("W1", w1ok, `${r} : veraltete Version → ${zeilen(alt)} Zeilen · ${w1.ok ? "keine Quittung" : w1.grund}`);
      if (!w1ok) quittungFehler++;

      // ---- W2 : Rechte-Wache (schreibt nie ; keine Rolle fest im Skript) ----
      if (wacheDa) {
        const i4 = randomUUID();
        const wein = await k.einfuegen(t, wacheKeyName, { s03: "wache" }, 1, i4);
        const w2 = quittungUrteil({ geschrieben: wein.ok, key: wacheKeyName }, (await k.quittung(t, i4)).json);
        const w2ok = !wein.ok && w2.ok;
        merk("W2", w2ok, `${r} : INSERT ${wacheKeyName} → ${wein.status}${wein.status === 403 ? " (Rechte-Wache)" : wein.status === 409 ? " (besteht)" : ""} · ${w2.ok ? "keine Quittung" : w2.grund}`);
        if (!w2ok) quittungFehler++;
      }

      // ---- W3 : Fremd-Wache (die vorige Rolle fragt nach DIESER Intention) ----
      if (i > 0) {
        const fremd = await k.quittung(tok[rollen[i - 1]], i2);
        const w3ok = fremd.ok && fremd.json && fremd.json.angekommen === false;
        merk("W3", w3ok, `${rollen[i - 1]} fragt nach der Intention von ${r} → ${w3ok ? "angekommen=false" : JSON.stringify(fremd.json)}`);
        if (!w3ok) quittungFehler++;
      }

      // ---- W4 : kaputter Kopf ----
      const vorQ = zeilen(await k.eigeneQuittungen(t));
      const kap = await fetchKaputt(k, t, key);
      const nachQ = zeilen(await k.eigeneQuittungen(t));
      const w4ok = zeilen(kap) === 1 && nachQ === vorQ;
      merk("W4", w4ok, `${r} : x-schreib-intent=kaputt → ${zeilen(kap)} Zeile, Quittungen ${vorQ}→${nachQ}`);
      if (!w4ok) quittungFehler++;

      // ---- A : Rückweg, Schalter AUS = ohne Kopf ----
      const vorA = zeilen(await k.eigeneQuittungen(t));
      const aus = await k.aendern(t, key, probeWert(4, r), 3, 4, null);
      const nachA = zeilen(await k.eigeneQuittungen(t));
      const aok = aus.ok && zeilen(aus) === 1 && Number(aus.json[0].version) === 4 && nachA === vorA;
      merk("A", aok, `${r} : ohne Kopf → ${zeilen(aus)} Zeile (v${aus.json && aus.json[0] ? aus.json[0].version : "—"}), Quittungen ${vorA}→${nachA}`);
      if (!aok) rueckwegFehler++;
    }
    // anon fragt nie
    const an = await k.quittung(null, letzteIntent[rollen[0]] || randomUUID());
    const anOk = !an.ok;
    merk("W3", anOk, `anon : schreib_quittung → Status ${an.status}${anOk ? " (verweigert)" : " — OFFEN"}`);
    if (!anOk) quittungFehler++;

    if (quittungFehler) return { exit: 4, bericht };
    if (rueckwegFehler) return { exit: 5, bericht };
    return { exit: 0, bericht };
  } catch (e) {
    merk("V", false, `Abbruch : ${String(e && e.message || e).slice(0, 200)}`);
    return { exit: 6, bericht };
  }
}

/** W4 : PATCH v2→v3 mit einem kaputten Kopf (keine UUID). */
function fetchKaputt(k, t, key) { return k.aendern(t, key, { name: "s03-probe.txt", typ: "text/plain", data: "czAzIDM=" }, 2, 3, "kaputt"); }

// ---------- Aufruf ----------
const istHaupt = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (istHaupt) {
  const env = process.env;
  const schreiben = process.argv.includes("--schreiben") && !process.argv.includes("--trocken");
  if (!schreiben) {
    const h = refPruefen(env.S03_ZIEL_REF || STAGING);
    if (h) { console.error(h.grund); process.exit(h.exit); }
    for (const z of plan(env.S03_ROLLEN ? liste(env.S03_ROLLEN) : ROLLEN)) console.log(z);
    console.log("(nur der Plan — geschrieben wird nur mit --schreiben)");
    process.exit(0);
  }
  const { exit, bericht } = await lauf({ env, fetch: globalThis.fetch, log: (z) => console.log(z), schreiben: true });
  const gruen = bericht.filter((b) => b.ok).length, rot = bericht.filter((b) => !b.ok).length;
  console.log(`\nS03-STAGING : ${gruen} grün, ${rot} rot · Ausgang ${exit}`);
  process.exit(exit);
}
