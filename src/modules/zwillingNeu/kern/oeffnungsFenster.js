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
import { schalterAn } from "../../../lib/schalterKarte.js";
import { BUENDEL, BUENDEL_SCHALTER, buendelRufe, vorabNehmen } from "../../../lib/oeffnungVorab.js";

export const OEFFNEN_MS = 20000;
/** Namen, die nicht nach Lesen klingen und doch nur lesen (der Test liest es im SQL nach). */
export const NUR_LESEN = Object.freeze(["tagesbericht_vorrat_ruhe", "audit_probe_lage", "verlauf_nutzung", "verlauf_seite_brut", "planspiel_fassung_fakten_meine_1223", "zwilling_glocke_ziele", "planbar_medizinisch", "n3_traeger_ohne_recht"]);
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
// SRV2 (23.12.2026) — EINE ANFRAGE FÜR DIE ÖFFNUNG (oeffnung_buendel_lesen, 20261223632000 ; Schlüssel josan:oeffnung_buendel_1223, aus). Was die App beim Öffnen
//  nacheinander liest, kommt auf einmal ; jeder Aufrufer nimmt seinen Teil hier. Dieselben Rechte, dieselbe Antwort (der Server ruft dieselben Lesungen). Fehlt die
//  Funktion, fehlt ein Teil, dauert sie länger als BUENDEL_MS oder kommt eine Schreibung dazwischen : jeder liest wie bisher.
export const BUENDEL_MS = 4000;
const WOCHEN_LISTE = "~wochenliste", WOCHEN = "~wochen", KV_WOCHE = "plan:week:";
const istWochenListe = (url) => /\/rest\/v1\/plan_wochen\?/.test(url) && (() => { try { return [...new URL(url, "http://x").searchParams].map((x) => x.join("=")).sort().join("&") === "deleted_at=is.null&kopf=not.is.null&order=monday.asc&select=tag,monday"; } catch { return false; } })();
const zeilenKarte = (keys, d) => { const w = new Map(keys.map((x) => [x, null])); for (const z of Array.isArray(d) ? d : []) if (z) w.set(z.key, z); return w; };

const sitzungVon = (h) => { try { const k = new Headers(h || {}); return `${k.get("authorization") || ""}|${k.get("prefer") || ""}`; } catch { return null; } };
/** Der Wortlaut einer Lesung ohne eigene Tür, oder null : keine Lesung. */
const wortSchluessel = (u, o, wer) => { const url = String((u && u.url) || u || ""), k = leseSchluessel(u, o), rpc = (/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(url) || [])[1]; return k == null && NUR_LESEN.includes(rpc) && typeof o.body === "string" && wer != null ? `POST ${url} ${o.body} ${wer}` : k; };
const antwortAus = (a) => new Response([204, 205, 304].includes(a.status) ? null : a.text, { status: a.status, statusText: a.statusText, headers: a.headers });

/** Legt sich auf den Client der App. → { zu(), stand() } */
export function schluesselFensterAuf(sb, { jetzt = Date.now } = {}) {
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
  /** Die eine Anfrage : ihre Teile liegen sofort als « unterwegs » bereit, wer einen braucht, wartet mit. */
  async function buendel(u, o, wer) {
    // das Tor hat sie vielleicht schon losgeschickt, während der Code der App noch kam
    const vor = vorabNehmen(jetzt()); let rufe = vor && vor.rufe; if (!vor) { try { rufe = JSON.parse(o.body).p_rufe; } catch { return echt(u, o); } }
    const seit = vor ? vor.seit : jetzt(), basis = String(u).slice(0, -BUENDEL.length), roh = vor ? vor.p : Promise.resolve(echt(u, o)).then(async (r) => ({ text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }));
    z.netz++; let uhr; const zuLang = new Promise((r) => { uhr = setTimeout(r, BUENDEL_MS, null); });
    const teile = Promise.race([roh.then((a) => { const j = a.daten !== undefined ? a.daten : a.status === 200 ? JSON.parse(a.text) : null; return Array.isArray(j) && j.length === rufe.length ? j : null; }, () => null), zuLang]).catch(() => null).finally(() => clearTimeout(uhr));
    rufe.forEach((r, i) => {
      const teil = teile.then((l) => (l && l[i] && l[i].ok === true ? l[i] : null)), namen = [], e = { seit, p: null }, leg = (n, x = e) => { if (!merk.has(n)) { merk.set(n, x); namen.push(n); } };
      if (r.k) { const art = r.f === "kv_tabellen_lesen" ? "kv" : r.f; e.p = teil.then((x) => (!x ? null : r.f === "app_state_eigen_viele_lesen" ? wieObjekt.lies(x.d, r.k) : zeilenKarte(r.k, x.d))); for (const k of r.k) leg(`${wer} ${art} ${k}`); }
      else if (r.f === "wochen") {
        e.p = teil.then((x) => { if (!x || merk.get(`${wer} ${WOCHEN}`) !== e) return null; const { tags, plan, kv } = x.d, w = { seit, p: Promise.resolve(wieObjekt.lies(plan, tags)) }, ks = tags.map((t) => KV_WOCHE + t), v = { seit, p: Promise.resolve(zeilenKarte(ks, kv)) };
          for (const t of tags) if (!merk.has(`${wer} plan_wochen_lesen ${t}`)) merk.set(`${wer} plan_wochen_lesen ${t}`, w); for (const k of ks) if (!merk.has(`${wer} app_state ${k}`)) merk.set(`${wer} app_state ${k}`, v); return true; });
        leg(`${wer} ${WOCHEN}`);
      } else {
        e.p = teil.then((x) => (x ? { text: JSON.stringify(x.d ?? null), status: 200, statusText: "OK", headers: [["content-type", "application/json; charset=utf-8"]] } : null));
        leg(r.f === "plan_wochen" ? `${WOCHEN_LISTE} ${wer}` : `= ${wortSchluessel(basis + r.f, { ...o, body: "{}" }, wer)}`);
      }
      // ein Teil, der fehlt, darf nicht liegen bleiben : der Nächste liest selbst
      e.p.then((x) => { if (!x) for (const n of namen) if (merk.get(n) === e) merk.delete(n); });
    });
    if (vor) return antwortAus({ text: "[]", status: 200, headers: [["content-type", "application/json"]] });   // den Rufer kümmert die Antwort nicht : jeder nimmt seinen Teil
    return antwortAus(await roh);
  }
  async function antworten(u, o, t, wer) {
    const w = merk.get(`${wer} ${WOCHEN}`), eine = t.art === "plan_wochen_lesen" || (t.art === "app_state" && t.keys.some((k) => k.startsWith(KV_WOCHE)));
    if (w && eine) await w.p;   // welche Wochen dabei sind, sagt erst die Antwort
    const da = t.keys.map((k) => merk.get(`${wer} ${t.art} ${k}`));
    if (da.every((e) => e && jetzt() - e.seit <= FENSTER_MS)) {
      const w = new Map(); let gut = true;
      for (let i = 0; i < da.length && gut; i++) { const m = await da[i].p, k = t.keys[i], x = m ? m.get(k) : undefined; gut = !!m && t.gut(k, x); w.set(k, x); }
      // zwischen Frage und Antwort vergessen (Schreibung, Ereignis) : neu lesen
      if (gut && !zu && da.every((e, i) => merk.get(`${wer} ${t.art} ${t.keys[i]}`) === e)) { z.geteilt++; return new Response(JSON.stringify(t.baue(t.keys, w)), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }); }
    }
    return hinaus(u, o, t, wer);
  }
  /** Genau dieselbe Frage : dieselbe Antwort, mit Status und Kopfzeilen. */
  async function wortgleich(u, o, k) {
    let e = merk.get(k); if (e && jetzt() - e.seit > FENSTER_MS) e = null;
    if (e) { const a = await e.p.catch(() => null); if (a && !zu && merk.get(k) === e) { z.geteilt++; return antwortAus(a); } if (!a && merk.get(k)?.p !== e.p && merk.has(k)) return wortgleich(u, o, k); }
    const n = { seit: jetzt(), p: null }, weg = () => { if (merk.get(k) === n) merk.delete(k); }; merk.set(k, n); z.netz++;
    n.p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => { const a = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }; if (!r.ok) weg(); return a; }, (x) => { weg(); throw x; });
    return antwortAus(await n.p);
  }
  const mitSignal = (p, s) => (!s ? p : new Promise((ja, nein) => { const ab = () => nein(s.reason || new DOMException("Aborted", "AbortError")); if (s.aborted) { p.catch(() => {}); ab(); return; } s.addEventListener("abort", ab, { once: true }); p.then(ja, nein).finally(() => s.removeEventListener("abort", ab)); }));
  const lesen = (u, o = {}) => {
    if (zu) return echt(u, o);
    const url = String((u && u.url) || u || ""), rpc = (/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(url) || [])[1], wer = sitzungVon(o.headers);
    if (rpc === BUENDEL && wer != null) return buendel(url, o, wer);
    if (wer != null && merk.has(`${WOCHEN_LISTE} ${wer}`) && /^GET$/i.test(String(o.method || "GET")) && istWochenListe(url)) return mitSignal(wortgleich(u, o, `${WOCHEN_LISTE} ${wer}`), o.signal);
    const k = wortSchluessel(u, o, wer);
    if (k == null) {
      if (/^(GET|HEAD|OPTIONS)$/i.test(String((u && u.method) || o.method || "GET"))) return echt(u, o);
      const weg = SCHREIBT_ANDERSWO.includes(rpc) ? () => { for (const n of [...merk.keys()]) if (n.startsWith("= ") && !bleibt.test(n)) merk.delete(n); } : vergessen;
      weg(); const p = echt(u, o); if (p && typeof p.then === "function") p.then(weg, weg); return p;
    }
    const t = zerlegen(u, o); if (t && wer != null) return mitSignal(antworten(u, o, t, wer), o.signal);
    // app_state ohne Wert oder mit Filter : die Frage nach der Version, immer an den Server
    return /\/rest\/v1\/app_state(\?|$)/.test(url) ? echt(u, o) : mitSignal(wortgleich(u, o, `= ${k}`), o.signal);
  };
  const stumm = aufFrischEreignis(vergessen); rest.fetch = lesen;
  return { stand: () => ({ ...z }), zu() { if (zu) return; zu = true; stumm(); merk.clear(); if (rest.fetch === lesen) rest.fetch = echt; } };
}

/** Beim Öffnen ; nach 20 Sekunden ist alles wieder wie vorher. Zweimal rufen verlängert nichts. */
let OFFEN = null;
export function oeffnungsFenster(sb, { ms = OEFFNEN_MS } = {}) {
  if (OFFEN) return OFFEN;
  const a = schluesselFensterAuf(sb); let uhr = null;
  OFFEN = { stand: a.stand, zu() { clearTimeout(uhr); a.zu(); OFFEN = null; } };
  uhr = setTimeout(OFFEN.zu, ms); return OFFEN;
}

/** Die eine Anfrage losschicken : nur bei offenem Fenster und nur einmal je Öffnung. Rückgabe : unterwegs oder nicht. */
export function buendelHolen(sb, an = () => schalterAn(BUENDEL_SCHALTER)) {
  let ja; try { ja = an() === true; } catch { ja = false; }
  if (!ja || !OFFEN || OFFEN.gebuendelt || !sb || typeof sb.rpc !== "function") return false;
  OFFEN.gebuendelt = true; Promise.resolve(sb.rpc(BUENDEL, { p_rufe: buendelRufe() })).catch(() => {}); return true;
}

/** Was der erste Lauf der Rechnung Stück für Stück nachliest, in zwei Anfragen auf einmal. Dieselben Schlüssel, dieselben Rechte (der Server prüft jeden einzeln). */
export const VORHER = Object.freeze([
  Object.freeze(["state:verf", "state:antraege", "state:sonstige_antraege", "state:qualis", "state:msgs", "state:ln", "state:wa", "state:hinweise", "state:notifstatus", "state:rechnungzuordnung"]),
  Object.freeze(["state:unterkunft", "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_probleme", "state:fahrgemeinschaft", "state:fahrgemeinschaft_vorschlaege", "state:durchfuehrung", "state:datencenter", "state:dateien_status", "state:baustellenfotos", "state:wa_ohne", "state:anwesen", "plan:index"]),
]);
/** Nur solange das Fenster offen ist ; sonst bliebe die Antwort liegen, und jeder läse doch selbst. Fällt es aus, liest jeder wie bisher. */
export function vorherHolen(speicher) {
  if (!OFFEN || !speicher || typeof speicher.getViele !== "function") return false;
  for (const l of VORHER) Promise.resolve().then(() => speicher.getViele([...l])).catch(() => {});
  return true;
}
