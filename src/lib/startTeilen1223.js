// ============================================================
//  C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : une même lecture du plan part une fois, pas sept.
//  Mesuré (banc scripts/c2-vitesse/start-telefon.mjs --wer, h97) : une ouverture = 101 demandes jusqu'aux chiffres de la Lage, dont 45
//  pour les mêmes trois à dix semaines : Lage, Wochenplan, chaîne des heures, Tafel, Nachweis lisent chacun l'index, les semaines
//  (plan_wochen_lesen) et leurs copies app_state (plan:week:*), à une seconde d'écart.
//  Ici, SOUS le client Supabase : la réponse du serveur se partage, semaine par semaine ; chaque lecteur garde ses règles (versions,
//  fusion, empreintes) et reçoit son propre texte. Ce qui manque seul part. La règle est celle de src/lib/frische.js (décision de A) :
//   ① en vol, partagée ; ② resservie 15 s au plus, comptées depuis le DÉPART de la demande, même jeton ;
//   ③ oubliée tout de suite par un événement temps réel, par toute écriture de ce client (au départ et au retour) et au retour au
//     premier plan après 15 s. HARMLOS : les portes qui ne touchent ni le plan ni les réglages lus ici.
//  Seule une réponse 2xx sert à un autre ; si elle échoue, chacun refait sa demande. AUS (défaut) : le fetch d'avant, tel quel.
// ============================================================
import { appTempoAn, istOffen, nachZahlen } from "./appTempo1223.js";
import { aufFrischEreignis, istLeseRpc } from "./frische.js";
import { LESE_FUNKTIONEN } from "./leseAufrufe.js";
import { NUR_LESEND, OHNE_KV } from "./stillLesen1225.js";

export const TEILEN_MS = 15_000;
/** Portes sans argument, demandées deux fois à l'ouverture. */
export const EINZELN = Object.freeze(["zwilling_fristen_wirksam", "zwilling_soll_lesen", "zwilling_fakten_lesen", "tagesbericht_vorrat_ruhe", "netz_signal_regler_waechter_tage"]);
/** STABLE au schéma, mais hors de la règle de nom (banc : start-teilen-1223, qui relit les migrations). */
export const HARMLOS_STABLE = Object.freeze(["v2_sichtbare_baustellen_1220", "zwilling_fristen_wirksam", "tagesbericht_vorrat_ruhe", "netz_signal_regler_waechter_tage", "audit_probe_lage", "smart_relais_lage", "zwilling_katalog_stand", "n3_traeger_ohne_recht", "zwilling_kette_woche_spanne", "zwilling_ersatz_offene", "zwilling_vorausblick_fakten", "client_fehler_uebersicht", "push_erreichbarkeit", "dokumente_koepfe_stand_seit", "n3_engpass_traeger", "zwilling_ablauf_kontrolle", "netz_schritt_ende_meine", "zwilling_meine_ablaeufe", "zwilling_glocke_ziele", "verlauf_seite_brut", "verlauf_nutzung", "tagesbericht_vertretungsplan", "zwilling_messung_ln_stufen", "zwilling_verteilung_stempel"]);
/** Écrivent leurs propres tables (Fakten, Vorwarnung, Messung…), jamais le plan ni une Frist ; les Fakten, elles, sont oubliées. */
export const HARMLOS_SCHREIBT = Object.freeze(["zwilling_vorwarnung_melden", "zwilling_fakten_melden", "zwilling_mein_zwilling_spiegeln", "zwilling_prognose_schreiben", "zwilling_messung_stunden_setzen", "verlauf_anhaengen"]);
/** Abgleich im Hintergrund (Merkliste und Verlauf des Assistenten, Menü-Reihenfolge) : après les chiffres de la Lage, jamais avant ; le
 *  premier geste de la personne ou neuf secondes les font partir sans attendre (appTempo1223.js). L'appareil a déjà sa copie. */
export const NACH_DEN_ZAHLEN = Object.freeze(["smart_konto_lesen", "josan_gedaechtnis_lesen", "verlauf_nutzung"]);
/* HOTFIX 25.12 (LOTS-VILLE) : gemessen, 24 Wochen zwölfmal in 40 Sekunden, weil jeder angelegte Auftrag des Zwilling das Geteilte leerte. Dieselben Listen wie lib/stillLesen1225.js :
   was in der Datenbank nur liest (STABLE), und was app_state und den Plan nicht schreibt. Die Fakten vergisst es weiter. */
const STABIL = new Set([...HARMLOS_STABLE, ...NUR_LESEND]), EIGENE = new Set([...HARMLOS_SCHREIBT, ...OHNE_KV]), EINE = new Set(EINZELN);
const FAKTEN = "e:zwilling_fakten_lesen";

const plaetze = new Map();   // « familie:clé|jeton » → lot { am, keys, p, wartend, abbruch, teile }
let horcht = false, versteckt = null;
const leeren = () => plaetze.clear();
// « nurEine » : une autre clé d'app_state que le plan a bougé ; semaines, copies et index restent justes, les portes « e: » repartent
const nurEine = () => { for (const k of [...plaetze.keys()]) if (k.startsWith("e:")) plaetze.delete(k); };
const fremd = (k) => typeof k === "string" && k !== "" && !k.includes("plan:");
function horchen() {
  if (horcht) return; horcht = true;
  aufFrischEreignis((was) => (was && fremd(was.key) ? nurEine() : leeren()));
  try {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") { versteckt = Date.now(); return; }
      if (versteckt != null && Date.now() - versteckt > TEILEN_MS) leeren();
      versteckt = null;
    });
  } catch { /* hors navigateur */ }
}

function kopfWert(h, name) {
  try {
    if (!h) return "";
    if (typeof h.get === "function") return h.get(name) || "";
    const k = Object.keys(h).find((x) => x.toLowerCase() === name);
    return k ? String(h[k]) : "";
  } catch { return ""; }
}

/** Ce que vaut une demande : { art:"woche"|"kv"|"index"|"eine", … }, { art:"schreibt", fakten } ou null (rien à voir). PUR. */
export function anfrageLesen(url, methode, body) {
  const m = String(methode || "GET").toUpperCase();
  const liest = m === "GET" || m === "HEAD" || m === "OPTIONS";
  const edge = /\/functions\/v1\/([\w-]+)/.exec(url);
  if (edge) {
    if (liest) return null;
    let a = ""; try { a = JSON.parse(body).action; } catch { /* corps d'une autre forme */ }
    return (LESE_FUNKTIONEN[edge[1]] || []).includes(a) ? null : { art: "schreibt" };
  }
  if (!url.includes("/rest/v1/")) return null;
  const rpc = /\/rest\/v1\/rpc\/(\w+)/.exec(url);
  if (rpc) {
    const n = rpc[1];
    if (m === "POST" && n === "plan_wochen_lesen") {
      try { const b = JSON.parse(body); if (Object.keys(b).length === 1 && Array.isArray(b.p_tags) && b.p_tags.length && b.p_tags.every((t) => typeof t === "string" && t)) return { art: "woche", keys: b.p_tags }; } catch { /* autre forme */ }
      return null;
    }
    if (m === "POST" && EINE.has(n) && (!body || body === "{}")) return { art: "eine", schluessel: n };
    if (liest || STABIL.has(n) || istLeseRpc(n)) return null;
    return { art: "schreibt", nurFakten: EIGENE.has(n) };
  }
  let u; try { u = new URL(url); } catch { return liest ? null : { art: "schreibt" }; }
  if (!liest) {   // une ligne d'app_state nommée (PATCH key=eq.… ou une ligne posée) qui n'est pas le plan
    if (!u.pathname.endsWith("/app_state")) return { art: "schreibt" };
    let k = (/^eq\.(.+)$/.exec(u.searchParams.get("key") || "") || [])[1];
    if (!k && m === "POST") { try { const b = JSON.parse(body), z = Array.isArray(b) ? b : [b]; k = z.length === 1 ? z[0].key : ""; } catch { k = ""; } }
    return { art: "schreibt", fremd: fremd(k) };
  }
  if (m !== "GET") return null;
  const q = [...u.searchParams];
  if (u.pathname.endsWith("/plan_wochen") && u.searchParams.get("select") === "tag,monday" && u.searchParams.get("kopf") === "not.is.null") return { art: "index", schluessel: u.search };
  if (!u.pathname.endsWith("/app_state")) return null;
  const key = u.searchParams.get("key") || "";
  if (key === "eq.plan:index") return { art: "index", schluessel: "kv" + u.search };
  const l = /^in\.\(([^"()]+)\)$/.exec(key);
  if (!l || q.length !== 2 || u.searchParams.get("select") !== "key,value,version,updated_at") return null;
  const keys = l[1].split(",");
  return keys.every((k) => k.startsWith("plan:week:")) ? { art: "kv", keys } : null;
}

function starten(anfrage, f, u, o) {
  const abbruch = typeof AbortController === "function" ? new AbortController() : null;
  const lot = { am: Date.now(), keys: anfrage.keys || null, art: anfrage.art, wartend: 0, abbruch, fertig: false, teile: null, p: null };
  lot.p = Promise.resolve().then(() => f(u, { ...o, ...(abbruch ? { signal: abbruch.signal } : {}) })).then(async (r) => {
    const text = await r.text(), headers = []; r.headers.forEach((v, k) => headers.push([k, v]));
    return { ok: r.ok, status: r.status, statusText: r.statusText, headers, text };
  }).finally(() => { lot.fertig = true; });
  lot.p.then((a) => { if (!a.ok) vergessen(lot); }, () => vergessen(lot));
  return lot;
}
function vergessen(lot) { for (const [k, l] of plaetze) if (l === lot) plaetze.delete(k); }
/** Le lot découpé, une fois, et seulement si quelqu'un demande d'autres semaines que lui : clé → texte JSON. */
function teileVon(lot, a) {
  if (lot.teile) return lot.teile;
  const roh = JSON.parse(a.text), t = new Map();
  if (lot.art === "woche") { if (roh && typeof roh === "object") for (const k of Object.keys(roh)) t.set(k, JSON.stringify(k) + ":" + JSON.stringify(roh[k])); }
  else for (const z of roh) t.set(z.key, JSON.stringify(z));
  return (lot.teile = t);
}
const antwort = (a, text = a.text) => new Response(a.status === 204 ? null : text, { status: a.status, statusText: a.statusText, headers: a.headers });
const gleich = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Le fetch partagé. `f` : la suite de la chaîne. */
export function teilenFetch(f) {
  return (u, o) => {
    if (!appTempoAn()) return f(u, o);
    if (typeof u !== "string" && !(u instanceof URL)) { leeren(); return f(u, o); }   // une Request toute faite : on ne la lit pas, on ne garde rien
    const url = String(u), body = o && o.body;
    const q = anfrageLesen(url, o && o.method, typeof body === "string" ? body : "");
    if (!q) {
      const n = istOffen() ? null : (/\/rest\/v1\/rpc\/(\w+)/.exec(url) || [])[1];
      return n && NACH_DEN_ZAHLEN.includes(n) ? new Promise((ja) => nachZahlen(() => ja(null))).then(() => f(u, o)) : f(u, o);
    }
    if (q.art === "schreibt") {
      const weg = q.nurFakten ? () => { for (const k of [...plaetze.keys()]) if (k.startsWith(FAKTEN)) plaetze.delete(k); } : q.fremd ? nurEine : leeren;
      weg(); const p = f(u, o); Promise.resolve(p).then(weg, weg); return p;
    }
    horchen();
    const signal = o && o.signal, jeton = "|" + kopfWert(o && o.headers, "authorization");
    const platz = (k) => ((q.art === "eine" ? "e" : q.art) + ":" + k) + jeton;
    const keys = q.keys || [q.schluessel], jetzt = Date.now();
    const da = new Map(), fehlt = [];
    for (const k of new Set(keys)) { const l = plaetze.get(platz(k)); if (l && jetzt - l.am <= TEILEN_MS && jetzt >= l.am) da.set(k, l); else fehlt.push(k); }
    if (fehlt.length) {
      const alles = fehlt.length === new Set(keys).size;
      let uu = u, oo = o;
      if (!alles && q.art === "woche") oo = { ...o, body: JSON.stringify({ p_tags: fehlt }) };
      if (!alles && q.art === "kv") { uu = new URL(url); uu.searchParams.set("key", `in.(${fehlt.join(",")})`); uu = uu.toString(); }
      const lot = starten(q.keys ? { ...q, keys: alles ? keys : fehlt } : q, f, uu, oo);
      for (const k of fehlt) { plaetze.set(platz(k), lot); da.set(k, lot); }
    }
    const lots = [...new Set(da.values())];
    for (const l of lots) l.wartend += 1;
    const fertig = () => { for (const l of lots) l.wartend -= 1; };
    const holen = Promise.all(lots.map((l) => l.p)).then((as) => {
      fertig();
      if (lots.length === 1 && (!q.keys || !as[0].ok || gleich(lots[0].keys, keys))) return as[0].ok || fehlt.length ? antwort(as[0]) : f(u, o);
      if (as.some((a) => !a.ok)) return f(u, o);
      const teile = keys.map((k) => { const i = lots.indexOf(da.get(k)); return teileVon(lots[i], as[i]).get(k); }).filter((x) => x !== undefined);
      return antwort(as[0], q.art === "woche" ? `{${teile.join(",")}}` : `[${teile.join(",")}]`);
    }, (e) => { fertig(); if (signal && signal.aborted) throw e; if (fehlt.length && lots.length === 1) throw e; return f(u, o); });   // la demande d'un autre est tombée : la sienne, comme avant
    if (!signal) return holen;
    // l'appelant abandonne (son délai) : lui seul, tout de suite ; la demande que plus personne n'attend s'arrête, et la suivante repart au serveur
    return new Promise((ja, nein) => {
      const ab = () => {
        for (const l of lots) if (!l.fertig) { vergessen(l); if (l.wartend <= 1 && l.abbruch) l.abbruch.abort(); }
        nein(signal.reason || Object.assign(new Error("aborted"), { name: "AbortError" }));
      };
      if (signal.aborted) { ab(); holen.catch(() => {}); return; }
      signal.addEventListener("abort", ab, { once: true });
      holen.then((r) => { signal.removeEventListener("abort", ab); ja(r); }, (e) => { signal.removeEventListener("abort", ab); nein(e); });
    });
  };
}
/** Banc seulement. */
export function _teilenVergessen() { leeren(); }
