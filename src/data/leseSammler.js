// ============================================================
//  LOTS-VILLE · 25.12.2026 (HOTFIX) — WAS IM SELBEN AUGENBLICK GELESEN WIRD, GEHT IN EINER ANFRAGE HINAUS. Schlüssel netz:lese_sammler_1225, AN ; « aus » hält an.
//
//  Gemessen in der Produktion (25.12., ein Telefon, schwaches WLAN) : 370 bis 670 Anfragen je Minute, zwei von fünf nur Vorfragen des Browsers (OPTIONS,
//  eine je neuer Adresse). An der Bank nachgestellt (scripts/weniger-anfragen-1225/zaehlen.mjs, drei von zehn Antworten verloren) : 613 je Öffnung, mit
//  gutem Netz 294. Der Grund : Fällt eine gemeinsame Lesung, fragt jeder Leser seine Schlüssel und Wochen einzeln noch einmal, und die Bibliothek
//  wiederholt jede bis zu dreimal. Genau wenn die Leitung schwach ist, kommen die meisten Anfragen.
//
//  HIER, GANZ UNTEN, UNTER ALLEN ANDEREN SCHICHTEN : Lesungen derselben Tür, die im selben kurzen Fenster kommen, reisen zusammen ; jede bekommt genau die
//  Antwort, die sie allein bekommen hätte. Keine Lesung fällt weg, nichts wird aufgehoben, nichts kommt aus einem Speicher : Die Frage geht immer an den Server.
//   · app_state nach Schlüssel (eq, in ; auch « nur, wenn die Version anders ist ») → eine Anfrage ; ebenso die Köpfe (version, updated_at) ;
//   · kv_tabellen_lesen, kv_tabellen_lesen_versioniert, kv_zeilen_neu_lesen, app_state_eigen_viele_lesen → eine Schlüsselliste ; app_state_eigen_lesen dazu ;
//   · plan_woche_lesen, plan_wochen_lesen → eine Wochenliste.
//   · bei schwacher Leitung auch die kleinen Lesungen, die der Server zusammen kennt (planspiel_buendel_lesen_1223, dieselbe geschlossene Liste) : KLEIN_MAX je Anfrage.
//   · jede andere Tabellenlesung (GET) : dieselbe Frage, Wort für Wort im selben Fenster gestellt, geht einmal hinaus (sechs Karten lasen dieselben Marken in derselben Millisekunde) ;
//     die erste wartet nicht. Bei schwacher Leitung teilt auch, wer dazukommt, solange sie unterwegs ist und seither nichts geschrieben wurde.
//  Fenster : FENSTER_MS. Ist die Leitung schwach (eine Anfrage fiel oder brauchte lange), FENSTER_SCHWACH_MS, und je Tür ist nur eine unterwegs :
//  Was inzwischen kommt, fährt mit der nächsten.
//  Fällt die gemeinsame Anfrage am Netz, fallen alle (wie allein auch) ; antwortet der Server mit einem Fehler, der nur einen betreffen kann, fragt jeder allein.
//  Nie gesammelt : Schreiben, unbekannte Formen, andere Konten zusammen. Eine allein : unverändert, Buchstabe für Buchstabe.
//  Banc : src/data/__tests__/lese-sammler-1225.test.js
// ============================================================
import { BUENDEL as KLEINE, BUENDEL_RUF } from "../modules/planspielFassung/direkt/arbeiter/buendel.js";

export const SAMMLER_SCHALTER = "netz:lese_sammler_1225";
export const FENSTER_MS = 25, FENSTER_SCHWACH_MS = 400, WARTE_MS = 4000, LANGSAM_MS = 1500, SCHWACH_MS = 45000, MAX = 60, MAX_ADRESSE = 6000, KLEIN_MAX = 12;

const SPALTEN = new Set(["key", "value", "version", "updated_at"]);
const LISTEN = { kv_tabellen_lesen: ["p_keys"], kv_tabellen_lesen_versioniert: ["p_keys", "p_versionen"], kv_zeilen_neu_lesen: ["p_keys", "p_staende"], app_state_eigen_viele_lesen: ["p_keys"] };
const ALLE = new Set([401, 403, 408, 429, 502, 503, 504, 520, 521, 522, 523, 524]);   // sagt der Server zu jedem dasselbe
const gleich = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const texte = (l) => Array.isArray(l) && l.length > 0 && l.length <= MAX && l.every((x) => typeof x === "string" && x);

/** Eine Anfrage → { tuer, keys, … } oder null (reist allein). `klein` : auch die kleinen Lesungen. PUR. */
export function sammelForm(url, methode, body, klein = false) {
  const i = url.indexOf("/rest/v1/"); if (i < 0) return null;
  const basis = url.slice(0, i + 9), pfad = url.slice(i + 9), m = String(methode || "GET").toUpperCase();
  if (m === "POST" && pfad.startsWith("rpc/")) {
    const f = pfad.slice(4); let b; if (typeof body !== "string") return null; const kl = klein && KLEINE.has(f) && f !== "app_state_eigen_lesen"; try { b = JSON.parse(body); } catch { return null; }
    if (!b || typeof b !== "object" || Array.isArray(b)) return null; const felder = Object.keys(b);
    if (f === "plan_woche_lesen") return gleich(felder, ["p_tag"]) && texte([b.p_tag]) ? { tuer: "wochen", basis, keys: [b.p_tag], eine: true } : null;
    if (f === "plan_wochen_lesen") return gleich(felder, ["p_tags"]) && texte(b.p_tags) ? { tuer: "wochen", basis, keys: b.p_tags } : null;
    if (f === "app_state_eigen_lesen") return gleich(felder, ["p_key"]) && texte([b.p_key]) ? { tuer: "app_state_eigen_viele_lesen", basis, keys: [b.p_key], eine: true } : null;
    if (kl) return { tuer: "klein", basis, keys: [f + JSON.stringify(b)], ruf: { f, a: b } };
    const F = Object.prototype.hasOwnProperty.call(LISTEN, f) ? LISTEN[f] : null; if (!F || !gleich([...felder].sort(), [...F].sort()) || !texte(b.p_keys) || new Set(b.p_keys).size !== b.p_keys.length) return null;
    if (F[1] && !(Array.isArray(b[F[1]]) && b[F[1]].length === b.p_keys.length)) return null;
    return { tuer: f, basis, keys: b.p_keys, dazu: F[1] ? b[F[1]] : null };
  }
  if (m !== "GET" || !pfad.startsWith("app_state?")) return null;
  let q; try { q = new URLSearchParams(pfad.slice(10)); } catch { return null; }
  const namen = [...q.keys()]; if (new Set(namen).size !== namen.length || namen.some((n) => !["select", "key", "version", "or", "value"].includes(n))) return null;
  const spalten = (q.get("select") || "").split(","); if (!spalten.every((x) => SPALTEN.has(x))) return null;
  const k = q.get("key") || "", eq = /^eq\.(.+)$/.exec(k), viele = /^in\.\((.+)\)$/.exec(k); if (!eq && !viele) return null;
  const keys = eq ? [eq[1]] : viele[1].split(",").map((x) => x.replace(/^"|"$/g, "")); if (!texte(keys) || keys.some((x) => /["\\(),]/.test(x))) return null;
  const nurDa = q.has("value"), v = q.get("version"), oder = q.get("or"); if (nurDa && (q.get("value") !== "not.is.null" || spalten.includes("value"))) return null; if (v != null && !(eq && /^neq\.\d+$/.test(v))) return null; if (oder != null && (v != null || !/^\(.+\)$/.test(oder))) return null;
  return { tuer: nurDa || !spalten.includes("value") ? "kopf" + (nurDa ? "" : "0") : "zeilen", basis, keys, spalten, nicht: v == null ? null : v.slice(4), oder };
}

/** Die gemeinsame Anfrage für eine Gruppe derselben Tür. PUR. */
export function sammelAnfrage(gruppe) {
  const t = gruppe[0].form.tuer, basis = gruppe[0].form.basis;
  if (t === "zeilen" || t.startsWith("kopf")) {
    const keys = [...new Set(gruppe.flatMap((g) => g.form.keys))], w = (k) => JSON.stringify(k), mit = gruppe.some((g) => g.form.nicht != null || g.form.oder != null), q = new URLSearchParams();
    q.set("select", t === "zeilen" ? "key,value,version,updated_at" : "key,version,updated_at"); q.set("key", `in.(${keys.map(w).join(",")})`); if (t === "kopf") q.set("value", "not.is.null");
    if (mit) { const frei = [...new Set(gruppe.filter((g) => g.form.nicht == null && g.form.oder == null).flatMap((g) => g.form.keys))];
      q.set("or", `(${[...(frei.length ? [`key.in.(${frei.map(w).join(",")})`] : []), ...gruppe.filter((g) => g.form.nicht != null).map((g) => `and(key.eq.${w(g.form.keys[0])},version.neq.${g.form.nicht})`), ...gruppe.filter((g) => g.form.oder != null).map((g) => `and(key.in.(${g.form.keys.map(w).join(",")}),or${g.form.oder})`)].join(",")})`); }
    return { url: basis + "app_state?" + q, methode: "GET", body: undefined };
  }
  if (t === "klein") return { url: basis + "rpc/" + BUENDEL_RUF, methode: "POST", body: JSON.stringify({ p_rufe: [...new Map(gruppe.map((g) => [g.form.keys[0], g.form.ruf])).values()] }) };
  if (t === "wochen") return { url: basis + "rpc/plan_wochen_lesen", methode: "POST", body: JSON.stringify({ p_tags: [...new Set(gruppe.flatMap((g) => g.form.keys))] }) };
  const keys = [], dazu = [], F = LISTEN[t]; for (const g of gruppe) g.form.keys.forEach((k, i) => { if (!keys.includes(k)) { keys.push(k); dazu.push(g.form.dazu ? g.form.dazu[i] : null); } });
  return { url: basis + "rpc/" + t, methode: "POST", body: JSON.stringify({ p_keys: keys, ...(F[1] ? { [F[1]]: dazu } : {}) }) };
}

/** Der Teil der Antwort, der dieser Lesung gehört, als Wert ; undefined : die Antwort hat eine andere Form, oder der Server gibt sie nicht zusammen. PUR. */
export function sammelTeil(form, d, gruppe = null) {
  if (form.tuer === "klein") { const e = Array.isArray(d) && gruppe ? d[[...new Set(gruppe.map((g) => g.form.keys[0]))].indexOf(form.keys[0])] : null; return e && e.ok === true ? (e.d === undefined ? null : e.d) : undefined; }
  const s = new Set(form.keys);
  if (form.tuer === "wochen" || form.tuer === "app_state_eigen_viele_lesen") {
    if (!d || typeof d !== "object" || Array.isArray(d) || !form.keys.every((k) => Object.prototype.hasOwnProperty.call(d, k))) return undefined;
    return form.eine ? d[form.keys[0]] : Object.fromEntries(form.keys.map((k) => [k, d[k]]));
  }
  if (!Array.isArray(d)) return undefined; const l = d.filter((z) => z && s.has(z.key));
  if (!form.spalten) return l;
  return l.filter((z) => form.nicht == null || String(z.version) !== form.nicht).map((z) => Object.fromEntries(form.spalten.map((x) => [x, z[x] === undefined ? null : z[x]])));
}
/** Dürfen zwei Lesungen zusammen reisen ? Dieselbe Frage zweimal ja ; derselbe Schlüssel mit zwei verschiedenen Bedingungen nein. PUR. */
export function vertraeglich(a, b) {
  if (a.oder == null && b.oder == null && !a.dazu && !b.dazu) return true; const s = new Set(a.keys);
  if (!b.keys.some((k) => s.has(k))) return true; if (a.oder != null || b.oder != null) return a.oder === b.oder && gleich(a.keys, b.keys);
  return b.keys.every((k, i) => !s.has(k) || (a.dazu || [])[a.keys.indexOf(k)] === (b.dazu || [])[i]);
}

let schwachBis = 0;   // für die ganze Seite : eine Leitung, ein Zustand
const zweiG = () => typeof navigator !== "undefined" && !!navigator.connection && /^(slow-)?2g$/.test(navigator.connection.effectiveType || "");
/** Fiel eben eine Lesung am Netz oder brauchte sie lange ? Was niemand auf dem Schirm hat, wartet dann (planspielFassung/vorbereiten/anstoss.js). */
export const leitungSchwach = (jetzt = Date.now()) => jetzt < schwachBis || zweiG();
/** Wartet, bis die Leitung wieder trägt. */
export async function leitungAbwarten({ alle = 5000, schwach = leitungSchwach, warte = (ms) => new Promise((ok) => setTimeout(ok, ms)) } = {}) { while (schwach()) await warte(alle); }
/** A1 26.12.2026 — JEMAND WARTET AUF SEIN « JA ». Eine Karte liest nach dem « Ja » fünf- bis siebenmal nacheinander ; bei schwacher Leitung wartete jede Lesung 400 ms,
 *  zusammen zwei bis drei Sekunden, obwohl der Server in 10 ms antwortete. Solange so ein Auftrag läuft, gilt das kurze Fenster. Gibt die Funktion zurück, die es beendet ;
 *  nach EILIG_MS endet es von selbst. */
let eiligZahl = 0; export const EILIG_MS = 30000;
export function eilig() { eiligZahl += 1; let da = true; const zu = () => { if (!da) return; da = false; eiligZahl -= 1; clearTimeout(u); }, u = setTimeout(zu, EILIG_MS); if (u && typeof u.unref === "function") u.unref(); return zu; }
export const _leitungFuerBank = (bis = 0) => { schwachBis = bis; };

const kopf = (h) => { try { return new Headers(h || {}); } catch { return null; } };
const abbruch = (s) => (s && s.reason) || Object.assign(new Error("aborted"), { name: "AbortError" });
const warteFrei = (f, ms) => { const u = setTimeout(f, ms); return u; };

/** Um das unterste `fetch` gelegt. `an()` : der Schalter ; die übrigen Angaben nur für den Banc. */
export function sammelFetch(f, { an = () => true, uhr = () => Date.now(), setT = warteFrei, schreib = null } = {}) {
  const offen = new Map(), unterwegs = new Map();   // Tür + Konto → { l, uhr } ; Tür + Konto → Zahl der gemeinsamen Anfragen
  const schwach = () => leitungSchwach(uhr());
  const gemessen = (ab) => { if (uhr() - ab > LANGSAM_MS) schwachBis = uhr() + SCHWACH_MS; };
  const gerufen = (u, o) => { const ab = uhr(); return Promise.resolve().then(() => f(u, o)).then((r) => { gemessen(ab); return r; }, (e) => { if (!(o && o.signal && o.signal.aborted)) schwachBis = uhr() + SCHWACH_MS; throw e; }); };
  const allein = (g) => { gerufen(g.u, g.o).then(g.ja, g.nein); };
  const gleiche = new Map();   // Frage + Köpfe → { seit, p, n, ctrl }
  function dieselbe(u, o) {
    const h = kopf(o && o.headers), sig = o && o.signal; if (!h) return gerufen(u, o); if (sig && sig.aborted) return Promise.reject(abbruch(sig)); h.delete("x-retry-count"); const name = u + JSON.stringify([...h]); let e = gleiche.get(name);
    if (!e || (uhr() - e.seit > FENSTER_MS && !schwach())) { const ctrl = new AbortController(); e = { seit: uhr(), n: 0, ctrl, p: null }; const x = e; e.p = gerufen(u, { ...o, signal: ctrl.signal }).then(async (r) => ({ t: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] })); gleiche.set(name, e); const weg = () => { if (gleiche.get(name) === x) gleiche.delete(name); }; e.p.then(weg, weg); }
    e.n += 1; return new Promise((ja, nein) => { const ab = () => { e.n -= 1; if (!e.n) { if (gleiche.get(name) === e) gleiche.delete(name); e.ctrl.abort(abbruch(sig)); } nein(abbruch(sig)); }, zu = () => { if (sig) sig.removeEventListener("abort", ab); }; if (sig) sig.addEventListener("abort", ab, { once: true });
      e.p.then((a) => { zu(); ja(new Response([204, 304].includes(a.status) ? null : a.t, { status: a.status, statusText: a.statusText, headers: a.headers })); }, (x) => { zu(); nein(x); }); });
  }
  function los(name) {
    const w = offen.get(name); if (!w) return;
    if (!eiligZahl && schwach() && unterwegs.get(name) && uhr() - w.seit < WARTE_MS) { w.uhr = setT(() => los(name), FENSTER_SCHWACH_MS); return; }   // eine je Tür ; das Ende der vorigen ruft früher
    offen.delete(name); const rest = w.l.filter((g) => !g.weg), gruppen = [];
    for (const g of rest) { const zu = gruppen.find((x) => x.keys.size + g.form.keys.filter((k) => !x.keys.has(k)).length <= (g.form.tuer === "klein" ? KLEIN_MAX : MAX) && x.laenge + g.laenge <= MAX_ADRESSE && x.l.every((y) => vertraeglich(y.form, g.form))); if (zu) { zu.l.push(g); g.form.keys.forEach((k) => zu.keys.add(k)); zu.laenge += g.laenge; } else gruppen.push({ l: [g], keys: new Set(g.form.keys), laenge: g.laenge }); }
    for (const x of gruppen) { unterwegs.set(name, (unterwegs.get(name) || 0) + 1); fahrt(x.l).finally(() => { const n = unterwegs.get(name) - 1; if (n > 0) unterwegs.set(name, n); else unterwegs.delete(name); if (offen.has(name) && offen.get(name).wartet) los(name); }); }
  }
  async function fahrt(l) {
    if (l.length === 1) { const g = l[0]; g.unterwegs = true; try { g.ja(await gerufen(g.u, g.o)); } catch (e) { g.nein(e); } return; }
    const a = sammelAnfrage(l), h = kopf(l[0].o && l[0].o.headers), ctrl = new AbortController(); for (const n of ["x-retry-count", "prefer", "range", "range-unit"]) h.delete(n); h.set("accept", "application/json"); if (a.body) h.set("content-type", "application/json");
    for (const g of l) { g.unterwegs = true; g.ab = () => { if (l.every((x) => x.weg)) ctrl.abort(abbruch(g.o && g.o.signal)); }; }
    let r, t; try { r = await gerufen(a.url, { method: a.methode, headers: h, body: a.body, signal: ctrl.signal }); t = await r.text(); } catch (e) { for (const g of l) if (!g.weg) g.nein(e); return; }
    if (!r.ok) { if (ALLE.has(r.status)) { for (const g of l) if (!g.weg) g.ja(new Response(t, { status: r.status, statusText: r.statusText, headers: r.headers })); } else for (const g of l) if (!g.weg) allein(g); return; }
    let d; try { d = JSON.parse(t); } catch { d = undefined; } const k = { "content-type": "application/json; charset=utf-8" }, datum = r.headers.get("date"); if (datum) k.date = datum;
    for (const g of l) { if (g.weg) continue; let x; try { x = d === undefined ? undefined : sammelTeil(g.form, d, l); } catch { x = undefined; } if (x === undefined) allein(g); else g.ja(new Response(JSON.stringify(x), { status: 200, headers: k })); }
  }
  return (u, o) => {
    const url = String((u && u.url) || u), m = String((o && o.method) || (u && u.method) || "GET").toUpperCase(); let form = null, h = null;
    try { if (an() === true && (typeof u === "string" || u instanceof URL)) form = sammelForm(url, m, o && o.body, schwach()); if (form) { h = kopf(o && o.headers); if (!h || !h.get("authorization") || /pgrst\.object|csv|plan/.test(h.get("accept") || "") || /count=/.test(h.get("prefer") || "") || h.get("range")) form = null; } } catch { form = null; }
    if (!form) { if (!url.includes("/rest/v1/")) return f(u, o); if (m === "GET" && typeof u === "string" && an() === true) return dieselbe(u, o); if (m !== "GET" && !/\/rpc\/[a-z0-9_]*_lesen(_\d+)?$/.test(url)) gleiche.clear(); return gerufen(u, o); }
    const sig = o && o.signal; if (sig && sig.aborted) return Promise.reject(abbruch(sig));
    return new Promise((ja, nein) => {
      const name = [form.tuer, h.get("authorization"), h.get("accept-profile") || h.get("content-profile") || ""].join("|"), g = { u, o, form, laenge: form.keys.reduce((n, k) => n + 2 * k.length + 12, 0) + (form.oder || "").length, ja: null, nein: null, weg: false, unterwegs: false, ab: null };
      const ab = () => { g.weg = true; if (g.ab) g.ab(); nein(abbruch(sig)); }, zu = () => { if (sig) sig.removeEventListener("abort", ab); }; if (sig) sig.addEventListener("abort", ab, { once: true }); g.ja = (r) => { zu(); ja(r); }; g.nein = (e) => { zu(); nein(e); };
      let w = offen.get(name); if (!w) { const s = schwach(); w = { l: [], seit: uhr(), uhr: null, wartet: s }; offen.set(name, w); w.uhr = setT(() => los(name), s && !eiligZahl ? FENSTER_SCHWACH_MS : FENSTER_MS); w.kurz = !s || !!eiligZahl; } else if (eiligZahl && !w.kurz) { w.kurz = true; const x = w; setT(() => { if (offen.get(name) === x) los(name); }, FENSTER_MS); } w.l.push(g); if (schreib) schreib(name, w.l.length);
    });
  };
}
