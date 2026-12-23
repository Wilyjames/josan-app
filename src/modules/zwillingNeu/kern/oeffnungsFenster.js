// ============================================================
//  ZWILLING NEU — BEIM ÖFFNEN WIRD DASSELBE NUR EINMAL GELESEN (S5-LAGE, 23.12.2026).
//  Gemessen in der montierten App (17:30, erfundene Welt) : 99 Lesungen für den Teamleiter, davon rund 30 für etwas, das keine drei Sekunden vorher schon
//  gelesen war — nur in anderer Zusammenstellung (« unterkunft », dann « unterkunft + fahrgemeinschaft »). leseFenster.js (C2) teilt nur Anfragen mit
//  genau gleichem Wortlaut. Hier zählt jeder SCHLÜSSEL : ist für alle verlangten einer da, geht nichts mehr an den Server.
//  Vier Türen nach Schlüssel : app_state (mit Wert), kv_tabellen_lesen (auch versioniert), app_state_eigen_viele_lesen, plan_wochen_lesen ;
//  jede andere Lesung nach genau gleichem Wortlaut, wie dort.
//  Wie bei leseFenster.js wird vergessen : bei jeder Schreibung (vorher und nachher), bei jedem Echtzeit-Ereignis, nach 15 Sekunden ; ein Fehler wird nie
//  aufgehoben ; die Sitzung ist Teil des Schlüssels. Nur in den ersten 20 Sekunden nach dem Öffnen. Nichts wird später gelesen als bisher.
// ============================================================
import { FENSTER_MS, SCHREIBT_NUR_AUFTRAG, leseSchluessel } from "../../planspielFassung/direkt/leseFenster.js";
import { aufFrischEreignis } from "../../../lib/frische.js";

export const OEFFNEN_MS = 20000;
/** Namen, die nicht nach Lesen klingen und doch nur lesen (der Test liest es im SQL nach). */
export const NUR_LESEN = Object.freeze(["tagesbericht_vorrat_ruhe", "audit_probe_lage", "verlauf_nutzung", "verlauf_seite_brut", "planspiel_fassung_fakten_meine_1223", "zwilling_glocke_ziele", "planbar_medizinisch", "planspiel_fassung_fakten"]);
/** Schreiben, aber nie in den Speicher der App oder in den Plan : die vier Türen bleiben richtig, alles andere wird vergessen. */
export const SCHREIBT_ANDERSWO = Object.freeze([...SCHREIBT_NUR_AUFTRAG, "zwilling_fakten_melden", "zwilling_neu_berechnet_ablegen", "zwilling_messung_stunden_setzen"]);
/** Hängen von keiner Tabelle ab, die SCHREIBT_ANDERSWO ändert (auch das liest der Test im SQL nach). */
export const BLEIBT = Object.freeze(["plan_wochen", "tagesbericht_vorrat_ruhe", "planbar_medizinisch", "verbandbuch_lesen", "zwilling_katalog_stand", "zwilling_katalog_lesen", "zwilling_fristen_wirksam"]);
const bleibt = new RegExp(`/rest/v1/(?:rpc/)?(?:${BLEIBT.join("|")})(?:[? ]|$)`);
const SPALTEN = ["key", "value", "version", "updated_at"];
const nur = (o, felder) => !!o && typeof o === "object" && Object.keys(o).length === felder.length && felder.every((f) => Array.isArray(o[f]) && o[f].length);
const wieObjekt = { lies: (d, keys) => new Map(keys.map((k) => [k, d && typeof d === "object" ? d[k] : undefined])), baue: (keys, w) => Object.fromEntries(keys.filter((k) => w.get(k) !== undefined).map((k) => [k, w.get(k)])), gut: () => true };
/** "a,b,\"c,d\"" → die Schlüssel */
const inListe = (t) => [...t.matchAll(/"((?:[^"\\]|\\.)*)"|([^,]+)/g)].map((m) => (m[1] != null ? m[1].replace(/\\(.)/g, "$1") : m[2]));

/** Welche Schlüssel eine Anfrage verlangt, oder null : dann geht sie unverändert hinaus. */
export function zerlegen(u, o = {}) {
  const url = String(u || ""), art = String(o.method || "GET").toUpperCase(), tuer = /\/rest\/v1\/(?:rpc\/)?([A-Za-z0-9_]+)(?:\?|$)/.exec(url); if (!tuer) return null;
  if (art === "GET" && tuer[1] === "app_state" && !url.includes("/rpc/")) {
    const q = new URL(url, "http://x").searchParams, namen = [...q.keys()]; if (namen.length !== 2 || !q.has("select") || !q.has("key")) return null;
    const spalten = q.get("select").split(","), k = q.get("key"), m = /^in\.\((.+)\)$/s.exec(k), keys = m ? inListe(m[1]) : k.startsWith("eq.") ? [k.slice(3)] : null;
    let nimmt; try { nimmt = new Headers(o.headers || {}).get("accept") || ""; } catch { return null; }
    // ohne den Wert ist es die Frage nach der Version vor einer Schreibung : die geht immer an den Server
    if (!keys || !spalten.includes("value") || spalten.some((s) => !SPALTEN.includes(s)) || nimmt.includes("vnd.pgrst")) return null;
    return { art: "app_state", keys, lies: (d) => { const w = new Map(keys.map((x) => [x, null])); for (const z of Array.isArray(d) ? d : []) w.set(keys.length === 1 && !("key" in z) ? keys[0] : z.key, z); return w; },
      gut: (_, z) => z === null || spalten.every((s) => s === "key" || s in z),
      baue: (ks, w) => ks.filter((x) => w.get(x)).map((x) => Object.fromEntries(spalten.map((s) => [s, s === "key" ? x : w.get(x)[s]]))) };
  }
  if (art !== "POST" || !url.includes("/rpc/")) return null;
  let b = null; try { b = JSON.parse(o.body); } catch { return null; }
  if (tuer[1] === "app_state_eigen_viele_lesen") return nur(b, ["p_keys"]) ? { art: tuer[1], keys: b.p_keys, ...wieObjekt } : null;
  if (tuer[1] === "plan_wochen_lesen") return nur(b, ["p_tags"]) ? { art: tuer[1], keys: b.p_tags, ...wieObjekt } : null;
  const mitV = tuer[1] === "kv_tabellen_lesen_versioniert"; if (!mitV && tuer[1] !== "kv_tabellen_lesen") return null;
  if (!nur(b, mitV ? ["p_keys", "p_versionen"] : ["p_keys"]) || (mitV && b.p_versionen.length !== b.p_keys.length)) return null;
  const v = new Map(b.p_keys.map((k, i) => [k, mitV ? b.p_versionen[i] : null]));
  return { art: "kv", keys: b.p_keys, lies: (d, keys) => { const w = new Map(keys.map((x) => [x, null])); for (const z of Array.isArray(d) ? d : []) if (z) w.set(z.key, z); return w; },
    // « unveraendert » hat keinen Wert : nur für den, der dieselbe Version schon hat
    gut: (k, z) => z === null || z.quelle !== "unveraendert" || (v.get(k) != null && String(v.get(k)) === String(z.version)), baue: (ks, w) => ks.map((x) => w.get(x)).filter(Boolean) };
}
/** Nur im Worker (`schreibtNie`) : « welche Version ? » und « neuer als die, die ich habe ? », für einen Schlüssel, der gerade gelesen wurde. → { key, baue(Zeile) } oder null. */
export function nachfrage(u, o = {}) {
  const url = String(u || ""); if (!/\/rest\/v1\/app_state\?/.test(url) || !/^GET$/i.test(o.method || "GET")) return null;
  const q = new URL(url, "http://x").searchParams, namen = [...q.keys()], spalten = (q.get("select") || "").split(","), k = q.get("key") || "", v = q.get("version"), w = q.get("value");
  let nimmt; try { nimmt = new Headers(o.headers || {}).get("accept") || ""; } catch { return null; }
  if (!k.startsWith("eq.") || nimmt.includes("vnd.pgrst") || spalten.some((s) => !SPALTEN.includes(s)) || namen.some((n) => !["select", "key", "version", "value"].includes(n)) || new Set(namen).size !== namen.length) return null;
  if ((v !== null && !/^neq\.\d+$/.test(v)) || (w !== null && w !== "not.is.null") || (v === null && w === null)) return null;
  const key = k.slice(3), passt = (z) => (v === null || (z.version != null && String(z.version) !== v.slice(4))) && (w === null || z.value != null);
  return { key, gut: (z) => z === null || (["value", "version"].every((s) => s in z) && spalten.every((s) => s === "key" || s in z)), baue: (z) => (z && passt(z) ? [Object.fromEntries(spalten.map((s) => [s, s === "key" ? key : z[s]]))] : []) };
}
const sitzungVon = (h) => { try { const k = new Headers(h || {}); return `${k.get("authorization") || ""}|${k.get("prefer") || ""}`; } catch { return null; } };
const antwortAus = (a) => new Response([204, 205, 304].includes(a.status) ? null : a.text, { status: a.status, statusText: a.statusText, headers: a.headers });

/** Legt sich auf den Client der App. → { zu(), stand() } */
export function schluesselFensterAuf(sb, { jetzt = Date.now, schreibtNie = false } = {}) {
  const rest = sb && sb.rest; if (!rest || typeof rest.fetch !== "function") return { zu() {}, stand: () => ({ netz: 0, geteilt: 0 }) };
  const echt = rest.fetch, merk = new Map(), z = { netz: 0, geteilt: 0 }, vergessen = () => merk.clear(); let zu = false;
  async function hinaus(u, o, t, wer) {
    const e = { seit: jetzt(), p: null }, namen = t.keys.map((k) => `${wer} ${t.art} ${k}`), weg = () => { for (const n of namen) if (merk.get(n) === e) merk.delete(n); };
    for (const n of namen) merk.set(n, e);
    // was ein Aufrufer abbricht, darf den anderen nicht fehlen : hinaus geht es ohne sein Signal
    const p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => ({ text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }));
    e.p = p.then((a) => { if (a.status !== 200) { weg(); return null; } try { return t.lies(JSON.parse(a.text), t.keys); } catch { weg(); return null; } }, () => { weg(); return null; });
    z.netz++; return antwortAus(await p);
  }
  async function antworten(u, o, t, wer) {
    const da = t.keys.map((k) => merk.get(`${wer} ${t.art} ${k}`));
    if (da.every((e) => e && jetzt() - e.seit <= FENSTER_MS)) {
      const w = new Map(); let gut = true;
      for (let i = 0; i < da.length && gut; i++) { const m = await da[i].p, k = t.keys[i], x = m ? m.get(k) : undefined; gut = !!m && t.gut(k, x); w.set(k, x); }
      // zwischen Frage und Antwort vergessen (Schreibung, Ereignis) : neu lesen
      if (gut && !zu && da.every((e, i) => merk.get(`${wer} ${t.art} ${t.keys[i]}`) === e)) { z.geteilt++; return new Response(JSON.stringify(t.baue(t.keys, w)), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }); }
    }
    return hinaus(u, o, t, wer);
  }
  /** Die Nachfrage aus der Zeile beantworten, die schon da ist ; sonst hinaus, wie bisher. */
  async function ausDerZeile(u, o, n, wer, k) {
    const name = `${wer} app_state ${n.key}`, e = merk.get(name);
    if (e && jetzt() - e.seit <= FENSTER_MS) { const m = await e.p, z0 = m ? m.get(n.key) : undefined; if (m && z0 !== undefined && n.gut(z0) && !zu && merk.get(name) === e) { z.geteilt++; return new Response(JSON.stringify(n.baue(z0)), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }); } }
    return wortgleich(u, o, k);
  }
  /** Genau dieselbe Frage : dieselbe Antwort, mit Status und Kopfzeilen. */
  async function wortgleich(u, o, k) {
    let e = merk.get(k); if (e && jetzt() - e.seit > FENSTER_MS) e = null;
    if (e) { const a = await e.p.catch(() => null); if (a && !zu && merk.get(k) === e) { z.geteilt++; return antwortAus(a); } }
    const n = { seit: jetzt(), p: null }, weg = () => { if (merk.get(k) === n) merk.delete(k); }; merk.set(k, n); z.netz++;
    n.p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => { const a = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }; if (!r.ok) weg(); return a; }, (x) => { weg(); throw x; });
    return antwortAus(await n.p);
  }
  const mitSignal = (p, s) => (!s ? p : new Promise((ja, nein) => { const ab = () => nein(s.reason || new DOMException("Aborted", "AbortError")); if (s.aborted) { p.catch(() => {}); ab(); return; } s.addEventListener("abort", ab, { once: true }); p.then(ja, nein).finally(() => s.removeEventListener("abort", ab)); }));
  const lesen = (u, o = {}) => {
    if (zu) return echt(u, o);
    const url = String((u && u.url) || u || ""), rpc = (/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(url) || [])[1], wer = sitzungVon(o.headers);
    let k = leseSchluessel(u, o); if (k == null && NUR_LESEN.includes(rpc) && typeof o.body === "string" && wer != null) k = `POST ${url} ${o.body} ${wer}`;
    if (k == null) {
      if (/^(GET|HEAD|OPTIONS)$/i.test(String((u && u.method) || o.method || "GET"))) return echt(u, o);
      const weg = SCHREIBT_ANDERSWO.includes(rpc) ? () => { for (const n of [...merk.keys()]) if (n.startsWith("= ") && !bleibt.test(n)) merk.delete(n); } : vergessen;
      weg(); const p = echt(u, o); if (p && typeof p.then === "function") p.then(weg, weg); return p;
    }
    const t = zerlegen(u, o); if (t && wer != null) return mitSignal(antworten(u, o, t, wer), o.signal);
    // app_state ohne Wert oder mit Filter : die Frage nach der Version, immer an den Server
    // (`schreibtNie` : der Client des Workers schreibt nicht in den Speicher ; dort ist auch sie nur eine Lesung)
    const n = schreibtNie && wer != null ? nachfrage(u, o) : null; if (n) return mitSignal(ausDerZeile(u, o, n, wer, `= ${k}`), o.signal);
    return !schreibtNie && /\/rest\/v1\/app_state(\?|$)/.test(url) ? echt(u, o) : mitSignal(wortgleich(u, o, `= ${k}`), o.signal);
  };
  const stumm = aufFrischEreignis(vergessen); rest.fetch = lesen;
  return { stand: () => ({ ...z }), zu() { if (zu) return; zu = true; stumm(); merk.clear(); if (rest.fetch === lesen) rest.fetch = echt; } };
}

/** Nur im Worker : die Liste der Konten (Edge-Funktion, geht nicht durch die Tür der Tabellen) fragen beim ersten Lauf vier Leser. Dieselbe Frage derselben Sitzung geht einmal
 *  hinaus ; ein Fehler wird nie aufgehoben, ein Echtzeit-Ereignis oder ein neuer Lauf vergisst. Jeder andere Auftrag an diese Funktion geht unverändert hinaus. → { zu() } */
export function kontenEinmal(sb, { jetzt = Date.now } = {}) {
  const echt = sb && sb.fetch; if (typeof echt !== "function") return { zu() {} };
  const merk = new Map(), stumm = aufFrischEreignis(() => merk.clear());
  // die Anmeldung kommt erst hinter dieser Tür dazu : wechselt die Sitzung, gilt nichts mehr
  let ab = null; try { ab = sb.auth.onAuthStateChange((ereignis) => { if (ereignis !== "TOKEN_REFRESHED" && ereignis !== "INITIAL_SESSION") merk.clear(); }).data.subscription; } catch { /* Bank ohne Anmeldung */ }
  const f = async (u, o = {}) => {
    const url = String((u && u.url) || u || ""), wer = sitzungVon(o.headers);
    if (!/\/functions\/v1\/admin-accounts$/.test(url) || String(o.method || "").toUpperCase() !== "POST" || o.body !== '{"action":"list"}' || wer == null) return echt(u, o);
    let e = merk.get(wer); if (!e || jetzt() - e.seit > FENSTER_MS) {
      const n = { seit: jetzt(), p: null }, weg = () => { if (merk.get(wer) === n) merk.delete(wer); }; merk.set(wer, n); e = n;
      n.p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => { const a = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }; if (!r.ok) weg(); return a; }, (x) => { weg(); throw x; });
    }
    return antwortAus(await e.p);
  };
  sb.fetch = f; return { zu() { stumm(); if (ab) ab.unsubscribe(); merk.clear(); if (sb.fetch === f) sb.fetch = echt; } };
}

/** Beim Öffnen ; nach 20 Sekunden ist alles wieder wie vorher. Zweimal rufen verlängert nichts. */
let OFFEN = null;
export function oeffnungsFenster(sb, { ms = OEFFNEN_MS, schreibtNie = false } = {}) {
  if (OFFEN) return OFFEN;
  const a = schluesselFensterAuf(sb, { schreibtNie }); let uhr = null;
  OFFEN = { stand: a.stand, zu() { clearTimeout(uhr); a.zu(); OFFEN = null; } };
  uhr = setTimeout(OFFEN.zu, ms); return OFFEN;
}

/** Was der erste Lauf der Rechnung Stück für Stück nachliest, in zwei Anfragen auf einmal. Dieselben Schlüssel, dieselben Rechte (der Server prüft jeden einzeln). */
export const VORHER = Object.freeze([
  Object.freeze(["state:verf", "state:antraege", "state:sonstige_antraege", "state:qualis", "state:msgs", "state:ln", "state:wa", "state:hinweise", "state:notifstatus", "state:rechnungzuordnung"]),
  Object.freeze(["state:unterkunft", "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_probleme", "state:fahrgemeinschaft", "state:fahrgemeinschaft_vorschlaege", "state:durchfuehrung", "state:datencenter", "state:dateien_status", "state:baustellenfotos", "state:wa_ohne", "state:anwesen", "plan:index"]),
]);
/** Im Worker fehlt auch, was die Seite beim Start schon gelesen hat. */
export const VORHER_WORKER = Object.freeze([
  Object.freeze([...VORHER[0], "state:koordination", "state:ketten", "state:conf2", "state:ist", "state:fuelreq"]),
  Object.freeze([...VORHER[1], "state:fuhrpark", "state:material", "state:conf", "state:notifv2", "state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme", "app:stammdaten", "state:verwaltung"]),
]);
/** Nur die Direktion rechnet auch mit diesen ; die anderen Profile fragen nie danach, also auch hier nicht. */
export const VORHER_LEITUNG = Object.freeze([
  Object.freeze([...VORHER_WORKER[0], "state:projekte", "state:rechnreg", "state:dokumentationen"]),
  Object.freeze([...VORHER_WORKER[1], "state:monatsabschluss", "state:nachtraege", "state:nichtkonformitaeten", "state:auditmappen"]),
]);
/** Nur solange das Fenster offen ist ; sonst bliebe die Antwort liegen, und jeder läse doch selbst. Fällt es aus, liest jeder wie bisher. */
export function vorherHolen(speicher, listen = VORHER) {
  if (!OFFEN || !speicher || typeof speicher.getViele !== "function") return false;
  for (const l of listen) Promise.resolve().then(() => speicher.getViele([...l])).catch(() => {});
  return true;
}
