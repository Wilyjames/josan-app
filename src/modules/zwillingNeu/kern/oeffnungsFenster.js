// ============================================================
//  ZWILLING NEU — BEIM ÖFFNEN WIRD DASSELBE NUR EINMAL GELESEN (S5-LAGE, 23.12.2026).
//  Gemessen in der montierten App (17:30, erfundene Welt) : 99 Lesungen für den Teamleiter, davon rund 30 für etwas, das keine drei Sekunden vorher schon
//  gelesen war — nur in anderer Zusammenstellung (« unterkunft », dann « unterkunft + fahrgemeinschaft »). leseFenster.js (C2) teilt nur Anfragen mit
//  genau gleichem Wortlaut. Hier zählt jeder SCHLÜSSEL : ist für alle verlangten einer da, geht nichts mehr an den Server.
//  Fünf Türen nach Schlüssel : app_state (mit Wert), kv_tabellen_lesen (auch versioniert), kv_zeilen_lesen (auch « nur, was neu ist »), app_state_eigen_viele_lesen, plan_wochen_lesen ;
//  jede andere Lesung nach genau gleichem Wortlaut, wie dort.
//  Wie bei leseFenster.js wird vergessen : bei jeder Schreibung (vorher und nachher), bei jedem Echtzeit-Ereignis, nach 15 Sekunden ; ein Fehler wird nie
//  aufgehoben ; ein anderes Konto vergisst alles (das Zugangswort kommt erst unter diesem Fenster dazu, es steht also nicht im Schlüssel). Nur in den ersten 20 Sekunden nach dem Öffnen. Nichts wird später gelesen als bisher.
//  Der Worker der Liste (rechner.js) hat einen eigenen Client und eigene Speicher : er las alles noch einmal (125 bis 148 statt 68 bis 79). Die Seite leiht ihm
//  deshalb, was sie eben gelesen hat (`leihgabe`), mit seiner Uhrzeit ; bei ihm gelten dieselben Regeln.
// ============================================================
import { FENSTER_MS, SCHREIBT_NUR_AUFTRAG, leseSchluessel } from "../../planspielFassung/direkt/leseFenster.js";
import { aufFrischEreignis } from "../../../lib/frische.js";
import { schalterAn } from "../../../lib/schalterKarte.js"; import { seitLesen, seitNeu } from "../../../lib/nurNeues1224.js";
import { kontoAktuell } from "../../../lib/storage.js"; import { geraetTeile } from "../../../lib/geraetTeile1224.js";
import { AUS_SCHALTER, buendelNeu } from "../../planspielFassung/direkt/arbeiter/buendel.js";
import { FENSTER as VORAB_FENSTER, BUENDEL, BUENDEL_SCHALTER, buendelRufe, buendelWege, vorabNehmen } from "../../../lib/oeffnungVorab.js";

export const OEFFNEN_MS = 20000;
/** So lange wartet beim Öffnen eine kleine Lesung auf die nächsten (die Seite ruft sie im Abstand von 10 bis 20 ms). */
export const SAMMEL_MS = 25;
/** Namen, die nicht nach Lesen klingen und doch nur lesen (der Test liest es im SQL nach). */
export const NUR_LESEN = Object.freeze(["tagesbericht_vorrat_ruhe", "audit_probe_lage", "verlauf_nutzung", "verlauf_seite_brut", "planspiel_fassung_fakten_meine_1223", "zwilling_glocke_ziele", "planbar_medizinisch", "n3_traeger_ohne_recht", "planspiel_fassung_fakten"]);
/** Schreiben, aber nie in den Speicher der App oder in den Plan : die vier Türen bleiben richtig, alles andere wird vergessen. */
export const SCHREIBT_ANDERSWO = Object.freeze([...SCHREIBT_NUR_AUFTRAG, "zwilling_fakten_melden", "zwilling_neu_berechnet_ablegen", "zwilling_messung_stunden_setzen"]);
/** Hängen von keiner Tabelle ab, die SCHREIBT_ANDERSWO ändert (auch das liest der Test im SQL nach). */
export const BLEIBT = Object.freeze(["plan_wochen", "rechte_katalog", "role_permissions", "tagesbericht_vorrat_ruhe", "planbar_medizinisch", "verbandbuch_lesen", "zwilling_katalog_stand", "zwilling_katalog_lesen", "zwilling_fristen_wirksam", "zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen", "netz_signal_regler_waechter_tage", "dokumente_koepfe_stand_seit", "autopilot_stufen_lesen"]);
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
    const q = new URL(url, "http://x").searchParams, namen = [...q.keys()], lot = namen.length === 3 && q.has("or") ? seitLesen(q.get("or")) : null; if ((namen.length !== 2 && !lot) || !q.has("select") || !q.has("key")) return null;
    const spalten = q.get("select").split(","), k = q.get("key"), m = /^in\.\((.+)\)$/s.exec(k), keys = m ? inListe(m[1]) : k.startsWith("eq.") ? [k.slice(3)] : null;
    let nimmt; try { nimmt = new Headers(o.headers || {}).get("accept") || ""; } catch { return null; }
    // ohne den Wert ist es die Frage nach der Version vor einer Schreibung : die geht immer an den Server
    if (!keys || !spalten.includes("value") || spalten.some((s) => !SPALTEN.includes(s)) || nimmt.includes("vnd.pgrst")) return null;
    // Z1 24.12 : « nur, was sich geändert hat » (supabase.js#getViele) : ist die Zeile da, wird hier verglichen ; sonst fragt es selbst, und nichts davon wird gemerkt
    if (lot) return keys.some((k) => !lot.has(k)) ? null : { art: "app_state", keys, nurDa: true, gut: (_, z) => z === null || SPALTEN.every((s) => s === "key" || s in z),
      baue: (ks, w) => ks.filter((x) => { const z = w.get(x); return z && seitNeu(z, lot.get(x)); }).map((x) => ({ key: x, value: w.get(x).value, version: w.get(x).version, updated_at: w.get(x).updated_at })) };
    return { art: "app_state", keys, lies: (d) => { const w = new Map(keys.map((x) => [x, null])); for (const z of Array.isArray(d) ? d : []) w.set(keys.length === 1 && !("key" in z) ? keys[0] : z.key, z); return w; },
      gut: (_, z) => z === null || spalten.every((s) => s === "key" || s in z),
      baue: (ks, w) => ks.filter((x) => w.get(x)).map((x) => Object.fromEntries(spalten.map((s) => [s, s === "key" ? x : w.get(x)[s]]))) };
  }
  if (art !== "POST" || !url.includes("/rpc/")) return null;
  let b = null; try { b = JSON.parse(o.body); } catch { return null; }
  if (tuer[1] === "app_state_eigen_viele_lesen") return nur(b, ["p_keys"]) ? { art: tuer[1], keys: b.p_keys, ...wieObjekt } : null;
  // einzeln gefragt, dieselbe Form je Schlüssel wie in der Tür für viele (lib/kvEigen.js)
  if (tuer[1] === "app_state_eigen_lesen") return b && typeof b.p_key === "string" && Object.keys(b).length === 1 ? { art: "app_state_eigen_viele_lesen", keys: [b.p_key], lies: (d) => new Map([[b.p_key, d === undefined ? null : d]]), baue: (ks, w) => w.get(ks[0]) ?? null, gut: () => true } : null;
  if (tuer[1] === "plan_wochen_lesen") return nur(b, ["p_tags"]) ? { art: tuer[1], keys: b.p_tags, ...wieObjekt } : null;
  // Z1 24.12 : die Zeilen (lib/liesZeile.js), in Produktion der Weg fast jedes Schlüssels. « unveraendert » hat keinen Wert : nur für den, der denselben Stand schon hat
  if (tuer[1] === "kv_zeilen_neu_lesen" || tuer[1] === "kv_zeilen_lesen") {
    const neu = tuer[1] === "kv_zeilen_neu_lesen"; if (!nur(b, neu ? ["p_keys", "p_staende"] : ["p_keys"]) || (neu && b.p_staende.length !== b.p_keys.length)) return null;
    const v = new Map(b.p_keys.map((k, i) => [k, neu ? b.p_staende[i] : null]));
    return { art: "zeilen", keys: b.p_keys, lies: (d, keys) => zeilenKarte(keys, d), gut: (k, z) => !!z && (z.quelle !== "unveraendert" || (v.get(k) != null && v.get(k) === z.stand)), baue: (ks, w) => ks.map((x) => w.get(x)).filter(Boolean),
      rest: (ks) => ({ p_keys: ks, ...(neu ? { p_staende: ks.map((k) => v.get(k) ?? null) } : null) }) };
  }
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
const name = (wer, art, k) => `${wer}\t${art}\t${k}`, schluesselAus = (n) => n.slice(n.lastIndexOf("\t") + 1);
// SRV2 (23.12.2026) — EINE ANFRAGE FÜR DIE ÖFFNUNG (oeffnung_buendel_lesen, 20261223632000 ; Schlüssel josan:oeffnung_buendel_1223, aus). Was die App beim Öffnen
//  nacheinander liest, kommt auf einmal ; jeder Aufrufer nimmt seinen Teil hier. Dieselben Rechte, dieselbe Antwort (der Server ruft dieselben Lesungen). Fehlt die
//  Funktion, fehlt ein Teil, dauert sie länger als BUENDEL_MS oder kommt eine Schreibung dazwischen : jeder liest wie bisher.
export const BUENDEL_MS = 4000;
const WOCHEN_LISTE = "~wochenliste", WOCHEN = "~wochen", KV_WOCHE = "plan:week:";
const istWochenListe = (url) => /\/rest\/v1\/plan_wochen\?/.test(url) && (() => { try { return [...new URL(url, "http://x").searchParams].map((x) => x.join("=")).sort().join("&") === "deleted_at=is.null&kopf=not.is.null&order=monday.asc&select=tag,monday"; } catch { return false; } })();
/** Z1 24.12 (20261224010900) : « gleich » : die alte Kopie dieser Woche sagt dasselbe wie der Plan und reist nicht mit ; hier entsteht ihre Zeile wieder aus ihm. Eine verschiedene kommt ganz (und ist am Server vermerkt). null : passt nicht zusammen, jeder liest selbst. */
export const kopienVoll = (plan, kv) => { const l = []; for (const z of Array.isArray(kv) ? kv : []) { if (!z || z.gleich !== true) { l.push(z); continue; } const w = plan && plan[z.key.slice(KV_WOCHE.length)]; if (!w || !w.woche) return null; l.push({ key: z.key, value: JSON.stringify(w.woche), version: z.version, updated_at: z.updated_at }); } return l; };
const zeilenKarte = (keys, d) => { const w = new Map(keys.map((x) => [x, null])); for (const z of Array.isArray(d) ? d : []) if (z) w.set(z.key, z); return w; };

/** Der Wortlaut einer Lesung ohne eigene Tür, oder null : keine Lesung. */
const wortSchluessel = (u, o, wer) => { const url = String((u && u.url) || u || ""), k = leseSchluessel(u, o), rpc = (/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(url) || [])[1]; return k == null && NUR_LESEN.includes(rpc) && typeof o.body === "string" && wer != null ? `POST ${url} ${o.body} ${wer}` : k; };
const antwortAus = (a) => new Response([204, 205, 304].includes(a.status) ? null : a.text, { status: a.status, statusText: a.statusText, headers: a.headers });

/** Legt sich auf den Client der App. → { zu(), stand() } */
export function schluesselFensterAuf(sb, { jetzt = Date.now, vorrat = null, schreibtNie = false } = {}) {
  const rest = sb && sb.rest; if (!rest || typeof rest.fetch !== "function") return { zu() {}, leihgabe: () => null, nehmen() {}, stand: () => ({ netz: 0, geteilt: 0 }) };
  // K7 (23.12.2026) : die kleinen Lesungen, die fast gleichzeitig hinausgehen, in einer Anfrage (20261222180710). Der Client des Workers tut das schon selbst.
  const vorher = rest.fetch, echt = schreibtNie ? vorher : buendelNeu({ hole: (u, o) => vorher.call(rest, u, o), an: () => !schalterAn(AUS_SCHALTER), sammelMs: SAMMEL_MS, geraet: geraetTeile(kontoAktuell) }).fetch, merk = new Map(), z = { netz: 0, geteilt: 0 }, vergessen = () => merk.clear(); let zu = false;
  // Geliehen : [Name, gelesen um, Wert]. Was schon da und jünger ist, bleibt.
  const nehmen = (l) => { for (const [n, seit, w] of l || []) { const e = merk.get(n); if (!zu && (!e || e.seit < seit)) merk.set(n, { seit, fertig: { w }, p: Promise.resolve(n.startsWith("= ") ? w : new Map([[schluesselAus(n), w]])) }); } };
  const leihgabe = () => { const l = []; for (const [n, e] of merk) { if (!e.fertig || jetzt() - e.seit > FENSTER_MS) continue; const w = "w" in e.fertig ? e.fertig.w : n.startsWith("= ") ? e.fertig.a : e.fertig.m.get(schluesselAus(n)); if (w !== undefined) l.push([n, e.seit, w]); } return l; };
  async function hinaus(u, o, t, wer) {
    const e = { seit: jetzt(), p: null }, frueher = new Map(t.keys.map((k) => { const v = merk.get(name(wer, t.art, k)), f = v && v.fertig; return [k, f ? ("w" in f ? f.w : f.m.get(k)) : null]; })), namen = t.keys.map((k) => name(wer, t.art, k)), weg = () => { for (const n of namen) if (merk.get(n) === e) merk.delete(n); };
    for (const n of namen) merk.set(n, e);
    // was ein Aufrufer abbricht, darf den anderen nicht fehlen : hinaus geht es ohne sein Signal
    const p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => ({ text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }));
    e.p = p.then((a) => { if (a.status !== 200) { weg(); return null; } try { const m = t.lies(JSON.parse(a.text), t.keys);
      // « unveraendert » : der Wert von eben gilt, wenn er dieselbe Version trägt
      if (t.art === "kv") for (const [k, z] of m) { const f = frueher.get(k); if (z && z.quelle === "unveraendert" && f && f.quelle !== "unveraendert" && f.value != null && String(f.version) === String(z.version)) m.set(k, f); }
      if (t.art === "zeilen") for (const [k, z] of m) { const f = frueher.get(k); if (z && z.quelle === "unveraendert" && f && f.value != null && f.stand && f.stand === z.stand) m.set(k, f); }
      e.fertig = { m }; return m; } catch { weg(); return null; } }, () => { weg(); return null; });
    z.netz++; return antwortAus(await p);
  }
  /** Die Öffnung, auf drei Wegen gleichzeitig : ihre Teile liegen sofort als « unterwegs » bereit, wer einen braucht, wartet mit. */
  async function buendel(u, o, wer) {
    // das Tor hat sie vielleicht schon losgeschickt, während der Code der App noch kam
    const vor = vorabNehmen(jetzt()), seit = vor && !vor.spaet ? vor.seit : jetzt(), basis = String(u).slice(0, -BUENDEL.length); let wege = vor && vor.wege;
    if (!vor) { let rufe; try { rufe = JSON.parse(o.body).p_rufe; } catch { return echt(u, o); } if (!Array.isArray(rufe)) return echt(u, o);
      wege = buendelWege(rufe).map((l) => ({ rufe: l, p: Promise.resolve(echt(u, { ...o, body: JSON.stringify({ p_rufe: l }) })).then(async (r) => ({ text: await r.text(), status: r.status })) })); }
    for (const w of wege) weg1(w, o, wer, seit, basis);
    return antwortAus({ text: "[]", status: 200, headers: [["content-type", "application/json"]] });   // den Rufer kümmert die Antwort nicht : jeder nimmt seinen Teil
  }
  /** Ein Weg der Öffnung : seine Teile liegen bereit, sobald ER da ist ; die anderen halten ihn nicht auf. */
  function weg1({ rufe, p: roh }, o, wer, seit, basis) {
    z.netz++; let uhr; const zuLang = new Promise((r) => { uhr = setTimeout(r, BUENDEL_MS, null); });
    const teile = Promise.race([roh.then((a) => { const j = a.daten !== undefined ? a.daten : a.status === 200 ? JSON.parse(a.text) : null; return Array.isArray(j) && j.length === rufe.length ? j : null; }, () => null), zuLang]).catch(() => null).finally(() => clearTimeout(uhr));
    rufe.forEach((r, i) => {
      const teil = teile.then((l) => (l && l[i] && l[i].ok === true ? l[i] : null)), namen = [], e = { seit, p: null }, leg = (n, x = e) => { if (!merk.has(n)) { merk.set(n, x); namen.push(n); } };
      if (r.k) { const art = r.f === "kv_tabellen_lesen" ? "kv" : r.f === "kv_zeilen_neu_lesen" ? "zeilen" : r.f; e.p = teil.then((x) => (x && Array.isArray(x.ohne) && x.ohne.forEach((k) => { const n = name(wer, art, k); if (merk.get(n) === e) merk.delete(n); }), !x ? null : r.f === "app_state_eigen_viele_lesen" ? wieObjekt.lies(x.d, r.k) : zeilenKarte(r.k, x.d))); for (const k of r.k) leg(name(wer, art, k)); }
      else if (r.f === "wochen") {
        e.p = teil.then((x) => { if (!x || merk.get(name(wer, WOCHEN, "")) !== e) return null; const { tags, plan } = x.d, kv = kopienVoll(plan, x.d.kv); if (!kv) return null; const fertig = (m) => ({ seit, p: Promise.resolve(m), fertig: { m } }), w = fertig(wieObjekt.lies(plan, tags)), ks = tags.map((t) => KV_WOCHE + t), v = fertig(zeilenKarte(ks, kv));
          const leg0 = (n, x0) => { if (!merk.has(n)) merk.set(n, x0); }; for (const t of tags) leg0(name(wer, "plan_wochen_lesen", t), w); for (const k of ks) leg0(name(wer, "app_state", k), v); return true; });
        leg(name(wer, WOCHEN, ""));
      } else {
        e.p = teil.then((x) => (x ? { text: JSON.stringify(x.d ?? null), status: 200, statusText: "OK", headers: [["content-type", "application/json; charset=utf-8"]] } : null));
        leg(r.f === "plan_wochen" ? `${WOCHEN_LISTE} ${wer}` : `= ${wortSchluessel(basis + r.f, { ...o, body: "{}" }, wer)}`);
      }
      // ein Teil, der fehlt, darf nicht liegen bleiben : der Nächste liest selbst
      e.p.then((x) => { if (x && r.k) e.fertig = { m: x }; else if (x && r.f !== "wochen" && r.f !== "plan_wochen") e.fertig = { a: x };   // fertig : darf dem Worker geliehen werden
        if (!x) for (const n of namen) if (merk.get(n) === e) merk.delete(n); });
    });
  }
  async function antworten(u, o, t, wer) {
    const w = merk.get(name(wer, WOCHEN, "")), eine = t.art === "plan_wochen_lesen" || (t.art === "app_state" && t.keys.some((k) => k.startsWith(KV_WOCHE)));
    if (w && eine) await w.p;   // welche Wochen dabei sind, sagt erst die Antwort
    const da = t.keys.map((k) => merk.get(name(wer, t.art, k)));
    if (da.every((e) => e && jetzt() - e.seit <= FENSTER_MS)) {
      const w = new Map(); let gut = true;
      for (let i = 0; i < da.length && gut; i++) { const m = await da[i].p, k = t.keys[i], x = m ? m.get(k) : undefined; gut = !!m && t.gut(k, x); w.set(k, x); }
      // zwischen Frage und Antwort vergessen (Schreibung, Ereignis) : neu lesen
      if (gut && !zu && da.every((e, i) => merk.get(name(wer, t.art, t.keys[i])) === e)) { z.geteilt++; return new Response(JSON.stringify(t.baue(t.keys, w)), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }); }
    }
    // Z1 24.12 : ist ein Teil der Zeilen schon da oder unterwegs, geht nur der Rest hinaus
    const ist = (e) => !!e && jetzt() - e.seit <= FENSTER_MS, hier = t.rest ? t.keys.filter((_, i) => ist(da[i])) : [], fehlt = t.keys.filter((k) => !hier.includes(k));
    if (hier.length && fehlt.length) {
      const es = hier.map((k) => merk.get(name(wer, t.art, k))), [r, ...ms] = await Promise.all([hinaus(u, { ...o, body: JSON.stringify(t.rest(fehlt)) }, { ...t, keys: fehlt }, wer), ...es.map((e) => e.p)]);
      if (r.status !== 200) return r;
      const w = zeilenKarte(fehlt, await r.json()); let gut = true; hier.forEach((k, i) => { const x = ms[i] ? ms[i].get(k) : undefined; gut = gut && t.gut(k, x) && merk.get(name(wer, t.art, k)) === es[i]; w.set(k, x); });
      if (gut && !zu) { z.geteilt++; return new Response(JSON.stringify(t.baue(t.keys, w)), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }); }
    }
    return t.nurDa ? echt(u, o) : hinaus(u, o, t, wer);
  }
  /** Die Nachfrage aus der Zeile beantworten, die schon da ist ; sonst hinaus, wie bisher. */
  async function ausDerZeile(u, o, n, wer, k) {
    const zeile = name(wer, "app_state", n.key), e = merk.get(zeile);
    if (e && jetzt() - e.seit <= FENSTER_MS) { const m = await e.p, z0 = m ? m.get(n.key) : undefined; if (m && z0 !== undefined && n.gut(z0) && !zu && merk.get(zeile) === e) { z.geteilt++; return new Response(JSON.stringify(n.baue(z0)), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }); } }
    return wortgleich(u, o, k);
  }
  /** Genau dieselbe Frage : dieselbe Antwort, mit Status und Kopfzeilen. */
  async function wortgleich(u, o, k) {
    let e = merk.get(k); if (e && jetzt() - e.seit > FENSTER_MS) e = null;
    if (e) { const a = await e.p.catch(() => null); if (a && !zu && merk.get(k) === e) { z.geteilt++; return antwortAus(a); } if (!a && merk.get(k)?.p !== e.p && merk.has(k)) return wortgleich(u, o, k); }
    const n = { seit: jetzt(), p: null }, weg = () => { if (merk.get(k) === n) merk.delete(k); }; merk.set(k, n); z.netz++;
    n.p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => { const a = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }; if (r.ok) n.fertig = { a }; else weg(); return a; }, (x) => { weg(); throw x; });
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
      if (schreibtNie) return echt(u, o);   // der Client des Workers kann nichts schreiben : was er nicht kennt, weist er selbst ab
      const weg = SCHREIBT_ANDERSWO.includes(rpc) ? () => { for (const n of [...merk.keys()]) if (n.startsWith("= ") && !bleibt.test(n)) merk.delete(n); } : vergessen;
      weg(); const p = echt(u, o); if (p && typeof p.then === "function") p.then(weg, weg); return p;
    }
    const t = zerlegen(u, o); if (t && wer != null) return mitSignal(antworten(u, o, t, wer), o.signal);
    // app_state ohne Wert oder mit Filter : die Frage nach der Version, immer an den Server
    // (`schreibtNie` : der Client des Workers schreibt nicht in den Speicher ; dort ist auch sie nur eine Lesung)
    const n = schreibtNie && wer != null ? nachfrage(u, o) : null; if (n) return mitSignal(ausDerZeile(u, o, n, wer, `= ${k}`), o.signal);
    return !schreibtNie && /\/rest\/v1\/app_state(\?|$)/.test(url) ? echt(u, o) : mitSignal(wortgleich(u, o, `= ${k}`), o.signal);
  };
  // die erste Meldung sagt nur, wer schon da ist : was seit dem Öffnen gelesen oder unterwegs ist, gehört ihm. Erst ein Wechsel danach wirft weg.
  let wer, abKonto = null;
  try { const { data } = sb.auth.onAuthStateChange((_e, s) => { const id = (s && s.user && s.user.id) || null; if (wer !== undefined && id !== wer) vergessen(); wer = id; }); abKonto = () => data.subscription.unsubscribe(); } catch { /* ein Client ohne Anmeldung (Bank) */ }
  const stumm = aufFrischEreignis(vergessen); rest.fetch = lesen; nehmen(vorrat);
  return { stand: () => ({ ...z }), leihgabe: () => (zu ? null : leihgabe()), nehmen, zu() { if (zu) return; zu = true; stumm(); if (abKonto) abKonto(); merk.clear(); if (rest.fetch === lesen) rest.fetch = vorher; } };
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
export function oeffnungsFenster(sb, { ms = OEFFNEN_MS, vorrat = null, schreibtNie = false } = {}) {
  if (OFFEN) { OFFEN.nehmen(vorrat); return OFFEN; }
  const a = schluesselFensterAuf(sb, { vorrat, schreibtNie }); let uhr = null;
  OFFEN = { stand: a.stand, leihgabe: a.leihgabe, nehmen: a.nehmen, zu() { clearTimeout(uhr); a.zu(); OFFEN = null; VORAB_FENSTER.holen = null; } };
  if (!schreibtNie) VORAB_FENSTER.holen = () => buendelHolen(sb, () => true);   // die Schlüssel hat das Tor schon gefragt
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
/** Für den Worker : was diese Seite in den letzten 15 Sekunden gelesen hat, oder null. */
export const leihgabe = () => (OFFEN ? OFFEN.leihgabe() : null);
