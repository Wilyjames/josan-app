// ============================================================
//  MA-3 · 24.12.2026 — UNE LECTURE EN PANNE SE REDEMANDE UNE FOIS PAR SOURCE, AVEC UNE ATTENTE QUI GRANDIT (2, 4, 8, 10 s).
//  Clé `netz:lese_bremse_1224` (AUS). Fiche : docs/schalter/netz-lese-bremse-1224.md.
//
//  Mesuré au banc (scripts/ma-sachen-1223/panne-bremse.js, Mitarbeiter, 360, app rouverte, plan en panne) : environ 400 demandes en 45 s,
//  par rafales de 100 à 190. Chaque semaine tombée essaie trois portes, chaque écran relit pour lui, et tout repart ensemble.
//
//  ICI, SOUS LE CLIENT SUPABASE, une seule règle pour toutes les lectures :
//   · une SOURCE = la porte + la famille de clés (« app_state · plan », « kv_tabellen_lesen · chat », « meine_lohnabrechnungen ») ;
//   · deux demandes différentes tombées de suite ferment la source ; une demande seule ne ferme qu'elle-même, les autres clés passent ;
//   · fermée : UNE demande d'essai part à la fin de l'attente. Pendant les 2 premières secondes les lecteurs attendent son résultat
//     (la panne d'une seconde ne se voit pas) ; ensuite ils reçoivent tout de suite la réponse tombée, sans réseau ;
//   · une famille déjà tombée par une porte n'est pas essayée en masse par la porte de secours : la première demande part seule ;
//   · une personne qui touche l'écran (« Erneut laden », un onglet) n'attend pas la fin de l'attente : un essai part, un seul par 2 s ;
//   · l'essai a réussi : la source s'ouvre pour tous, les autres portes de la famille essaient aussitôt, et `aufLeseWiederDa` le dit (lib/leseWiederDa.js relit ce qui manquait).
//  LE RÉSEAU REVIENT (tunnel, ascenseur) : une vingtaine d'écrans et de listes écoutent « online » et relisaient tout à la même seconde,
//  pendant que la saisie gardée essayait de partir. Pendant RUECK_MS, les écritures passent tout de suite ; les lectures font la queue,
//  dans l'ordre, SCHUB par TAKT_MS, une seule tant qu'une écriture est en route, après un court repos au hasard (tous les téléphones
//  du même train ne demandent pas ensemble). Ce que la personne ouvre du doigt passe devant.
//  Une source tombée qui répond de nouveau : la même queue, SCHUB_QUELLE par TAKT_MS.
//  Jamais freinés : une écriture, une porte inconnue, un refus (401, 403, 404 : le serveur a répondu), le téléphone sans réseau.
//  Ce fichier n'importe rien (cycle : backendFlag.js le lit). L'interrupteur est POSÉ par data/backendFlag.js, la règle de nom des
//  portes de lecture (lib/frische.js#istLeseRpc) par src/supabase.js.
//  Banc : __tests__/lese-bremse-1224.test.js
// ============================================================

export const LESE_BREMSE_SCHALTER = "netz:lese_bremse_1224";
export const STUFEN_MS = Object.freeze([2000, 4000, 8000, 10000]), STREUUNG = 0.2;   // jusqu'à un cinquième plus tôt, au hasard : tous les téléphones ne redemandent pas à la même seconde
export const GESTE_MS = 1500, GESTE_PAUSE_MS = 2000;

export const RUECK_MS = 15000, SCHUB = 2, SCHUB_QUELLE = 8, TAKT_MS = 200, RUECK_RUHE_MS = Object.freeze([300, 700]);   // repos : 300 ms, plus 0 à 700 au hasard

let schalterLesen = () => false;
export function leseBremseSchalterSetzen(f) { schalterLesen = typeof f === "function" ? f : () => false; }
export const leseBremseAn = () => { try { return schalterLesen(LESE_BREMSE_SCHALTER) === true; } catch { return false; } };

let istLeseRpc = (n) => /_lesen$|_lesbar$|^meine_/.test(n);
export function leseBremseNamenSetzen(f) { if (typeof f === "function") istLeseRpc = f; }

const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;
const versteckt = () => typeof document !== "undefined" && document.visibilityState === "hidden";

/** La famille d'une clé : tout le plan ensemble, tous les chats ensemble, chaque `state:` pour lui. PUR. */
export function familie(key) {
  const k = String(key || "").replace(/^demo:/, "");
  return /^(state|app):/.test(k) ? k : k.split(":")[0];
}
function schluesselAus(body) {
  let b; try { b = JSON.parse(body); } catch { return []; }
  const raus = [];
  for (const [n, v] of Object.entries(b && typeof b === "object" ? b : {})) if (/key|schluessel|praefix/i.test(n)) for (const x of Array.isArray(v) ? v : [v]) if (typeof x === "string") raus.push(x);
  return raus;
}
/** → { name, fam, id } pour une lecture, null pour tout le reste. PUR. */
export function quelleVon(url, methode, body) {
  const m = String(methode || "GET").toUpperCase(), text = String(url || ""), i = text.indexOf("/rest/v1/");
  if (i < 0) return null;
  const pfad = text.slice(i + 9), tor = pfad.split("?")[0], rpc = /^rpc\/(\w+)/.exec(tor);
  if (rpc ? !((m === "POST" || m === "GET") && istLeseRpc(rpc[1])) : m !== "GET") return null;
  let keys = [];
  if (rpc) keys = schluesselAus(body);
  else if (tor === "app_state") {
    let k = ""; try { k = new URLSearchParams(pfad.slice(tor.length + 1)).get("key") || ""; } catch { /* sans clé */ }
    const eq = /^eq\.(.+)$/.exec(k), viele = /^in\.\((.*)\)$/.exec(k);
    keys = eq ? [eq[1]] : viele ? viele[1].split(",").map((x) => x.replace(/^"|"$/g, "")) : [];
  }
  const fams = [...new Set(keys.map(familie))], fam = fams.length === 1 ? fams[0] : !fams.length && /^(rpc\/)?plan_/.test(tor) ? "plan" : "";   // plan_wochen_lesen, plan_woche_lesen, plan_wochen : le plan, sans clé app_state (vu par K7)
  return { name: tor + "|" + (fam || (fams.length ? "gemischt" : "")), fam, id: pfad + " " + (typeof body === "string" ? body : "") };
}

// ── L'état ───────────────────────────────────────────────────
const TORE = new Map();     // « q:<source> » ou « id:<demande> » → { n, seit, bis, tot, warte, fertig, uhr, laeuft, fragen, q }
const FALSCH = new Map();   // source → demandes différentes tombées depuis la dernière réponse
const HOERER = new Set();
let geste = 0, horcht = false, zeit = 0;
/** Prévient quand une source fermée répond de nouveau ; rend le geste qui retire l'abonné. */
export function aufLeseWiederDa(f) { HOERER.add(f); return () => HOERER.delete(f); }

function horchen() {
  if (horcht || typeof window === "undefined" || typeof window.addEventListener !== "function") return; horcht = true;
  window.addEventListener("click", () => { geste = Date.now(); }, { capture: true, passive: true });
  // réseau revenu, ou app revenue au premier plan : un essai tout de suite (dans la demi-seconde, au hasard), sans attendre la fin de l'attente
  const weiter = () => { if (!offline() && !versteckt()) for (const t of [...TORE.values()]) if (!t.laeuft && (t.ruht || Date.now() - t.seit >= GESTE_PAUSE_MS)) { t.ruht = false; planen(t, Math.floor(Math.random() * 500)); } };
  window.addEventListener("online", () => { rueckkehr(); weiter(); });
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", weiter);
}
const RUECK = { schub: SCHUB, bis: 0, reihe: [], uhr: null, schreibt: 0 };
function rueckkehr() { if (!leseBremseAn()) return; RUECK.schub = SCHUB; RUECK.bis = Date.now() + RUECK_MS; if (!RUECK.uhr) takten(RUECK_RUHE_MS[0] + Math.floor(Math.random() * RUECK_RUHE_MS[1])); }
/** Une source en panne répond de nouveau : tout ce qui manquait se relit, la semaine à l'écran d'abord, par groupes plus larges (le réseau, lui, était là). */
function quelleZurueck() { if (RUECK.uhr) return; RUECK.schub = SCHUB_QUELLE; RUECK.bis = Date.now() + RUECK_MS; takten(0); }
function takten(ms) { RUECK.uhr = setTimeout(() => { RUECK.uhr = null; const n = RUECK.schreibt > 0 ? 1 : RUECK.schub; for (const los of RUECK.reihe.splice(0, n)) los(); if (RUECK.reihe.length || Date.now() < RUECK.bis) takten(TAKT_MS); }, ms); }
/** Une lecture pendant le retour du réseau : elle prend place dans la queue. Un lecteur qui abandonne libère la sienne. */
const anstellen = (signal) => new Promise((ja, nein) => {
  const los = () => { if (signal) signal.removeEventListener("abort", ab); ja(); };
  const ab = () => { RUECK.reihe = RUECK.reihe.filter((x) => x !== los); nein(signal.reason || Object.assign(new Error("aborted"), { name: "AbortError" })); };
  if (signal) { if (signal.aborted) { ab(); return; } signal.addEventListener("abort", ab, { once: true }); }
  RUECK.reihe.push(los);
});
const neu = (q, fragen) => { let fertig; const warte = new Promise((r) => { fertig = r; }); return { n: 0, seit: 0, bis: 0, tot: null, warte, fertig, uhr: null, laeuft: false, ruht: false, fragen, q, wartend: 0 }; };
const ende = (t, ok) => { const f = t.fertig; t.warte = new Promise((r) => { t.fertig = r; }); f(ok); };
function planen(t, ms = Math.max(0, t.bis - Date.now())) { clearTimeout(t.uhr); t.uhr = setTimeout(() => { t.uhr = null; probe(t); }, ms); if (t.uhr && typeof t.uhr.unref === "function") t.uhr.unref(); }

/** L'unique demande d'essai : la prochaine des demandes tombées, refaite telle quelle (sans le délai de son lecteur). */
function probe(t) {
  if (t.laeuft) return;
  if (offline() || (versteckt() && !t.wartend)) { t.ruht = true; if (offline()) ende(t, false); return; }
  clearTimeout(t.uhr); t.uhr = null; t.laeuft = true;
  const liste = [...t.fragen.values()], x = liste[t.n % liste.length], ab = Date.now(), runde = zeit;
  const { signal, ...o } = x.o || {}; void signal;
  Promise.resolve().then(() => x.f(x.u, o)).then(ansehen, (e) => ({ kaputt: { fehler: e } })).then((a) => {
    if (runde !== zeit) return;
    t.laeuft = false;
    if (!a.kaputt) offenMachen(t, x.q); else fallen(t, a.kaputt, ab);
  });
}
/** Réponse du serveur → { r } ; panne (408, 429, 5xx) → { kaputt, r } avec un corps gardé. */
async function ansehen(r) {
  if (!r || !(r.status >= 500 || r.status === 408 || r.status === 429)) return { r };
  const kaputt = { text: await r.text().catch(() => ""), status: r.status, statusText: r.statusText, headers: [...(r.headers || [])] };
  return { kaputt, r: antwort(kaputt) };
}
const antwort = (g) => { const headers = new Headers(g.headers); headers.set("Retry-After", "0"); headers.delete("content-length"); headers.delete("content-encoding"); return new Response(g.text, { status: g.status, statusText: g.statusText, headers }); };
/** La réponse tombée, resservie sans réseau. Le code ABORT_ERR dit à postgrest-js de ne pas rejouer (comme leseReprise.js). */
function abgelehnt(t) {
  const g = t.tot || {}; if (!g.fehler) return Promise.resolve(antwort(g.status ? g : { status: 503, text: "", headers: [] }));
  const e = new TypeError(String(g.fehler.message || g.fehler)); e.code = "ABORT_ERR"; return Promise.reject(e);
}
function fallen(t, kaputt, ab, essai = true) {
  t.tot = kaputt;
  if (ab >= t.seit) { t.n += 1; t.seit = Date.now(); t.bis = t.seit + Math.round(STUFEN_MS[Math.min(t.n, STUFEN_MS.length) - 1] * (1 - STREUUNG * Math.random())); planen(t); }   // partie avant la dernière chute : la même panne, pas une de plus
  if (essai) ende(t, false);   // une demande d'avant la fermeture qui tombe ne renvoie pas ceux qui attendent l'essai
}
function weg(k) { const t = TORE.get(k); if (!t) return; clearTimeout(t.uhr); TORE.delete(k); ende(t, true); }
function offenMachen(t, q) {
  const zu = TORE.has("q:" + q.name); if (zu) quelleZurueck(); FALSCH.delete(q.name);
  if (zu) { for (const [k, x] of [...TORE]) if (x.q.name === q.name) weg(k); } else for (const [k, x] of [...TORE]) if (x === t) weg(k);
  if (q.fam) for (const x of TORE.values()) if (x.q.fam === q.fam && !x.laeuft) { x.n = 1; planen(x, 0); }   // une porte de la famille répond : les autres essaient tout de suite, et leurs lecteurs attendent ce résultat
  for (const f of [...HOERER]) { try { f(q); } catch { /* un abonné ne casse pas la lecture */ } }
}

/** Une demande qui part vraiment. */
function gehen(f, u, o, q, solo) {
  const ab = Date.now(), runde = zeit, idk = "id:" + q.name + " " + q.id, qk = "q:" + q.name;
  return Promise.resolve().then(() => f(u, o)).then(ansehen, (e) => {
    if ((e && (e.name === "AbortError" || e.code === "ABORT_ERR")) || (o && o.signal && o.signal.aborted) || offline()) { if (solo) { TORE.delete(qk); ende(solo, true); } throw e; }   // abandon voulu, ou pas de réseau : ce n'est pas la source
    return { kaputt: { fehler: e }, wurf: e };
  }).then((a) => {
    if (runde === zeit) {
      if (!a.kaputt) {
        FALSCH.delete(q.name); const t = TORE.get(qk) ? TORE.get(qk) : TORE.get(idk);
        if (solo) { TORE.delete(qk); ende(solo, true); } else if (t && ab >= t.seit) offenMachen(t, q);
      } else {
        const frage = { f, u, o: ohneZaehler(o), q }, fs = FALSCH.get(q.name) || new Map(); fs.set(q.id, frage); FALSCH.set(q.name, fs);
        if (solo || fs.size > 1 || TORE.has(qk)) {
          for (const [k, x] of [...TORE]) if (k.startsWith("id:") && x.q.name === q.name) { clearTimeout(x.uhr); TORE.delete(k); ende(x, "source"); }   // ceux qui attendaient cette demande attendent maintenant la source
          let t = TORE.get(qk); if (!t) { t = neu(q, fs); TORE.set(qk, t); } t.fragen = fs; if (solo) t.laeuft = false; fallen(t, a.kaputt, ab, !!solo);
        } else { let t = TORE.get(idk); if (!t) { t = neu(q, new Map([[q.id, frage]])); TORE.set(idk, t); } fallen(t, a.kaputt, ab, false); }
      }
    }
    if (a.wurf) throw a.wurf;
    return a.r;
  });
}
/** Le compteur de reprise de la bibliothèque ne voyage pas avec l'essai. */
function ohneZaehler(o) {
  if (!o || !o.headers) return o;
  try { const h = new Headers(o.headers); h.delete("X-Retry-Count"); return { ...o, headers: h }; } catch { return o; }
}
const warten = (t, signal) => new Promise((ja, nein) => {
  t.wartend += 1; const fertig = (ok) => { t.wartend -= 1; if (signal) signal.removeEventListener("abort", ab); ja(ok); };
  const ab = () => { t.wartend -= 1; nein(signal.reason || Object.assign(new Error("aborted"), { name: "AbortError" })); };
  if (signal) { if (signal.aborted) { ab(); return; } signal.addEventListener("abort", ab, { once: true }); }
  t.warte.then(fertig);
});

/** Enveloppe le `fetch` du client PostgREST (src/supabase.js), tout en dehors des reprises. */
export function leseBremse(f) {
  horchen();
  const lesen = (u, o) => {
    if (!leseBremseAn() || offline()) return f(u, o);
    const url = u && typeof u === "object" && "url" in u ? u.url : String(u), q = quelleVon(url, o && o.method, o && o.body);
    if (!q) {
      if (!RUECK.uhr || !url.includes("/rest/v1/") || /^(GET|HEAD|OPTIONS)$/i.test((o && o.method) || "GET")) return f(u, o);
      RUECK.schreibt += 1; const p = f(u, o), ab = () => { RUECK.schreibt -= 1; }; Promise.resolve(p).then(ab, ab); return p;
    }
    if (RUECK.uhr && Date.now() - geste >= GESTE_MS) return anstellen(o && o.signal).then(() => lesenJetzt(u, o, q));
    return lesenJetzt(u, o, q);
  };
  const lesenJetzt = (u, o, q) => {
    const t = TORE.get("q:" + q.name) || TORE.get("id:" + q.name + " " + q.id);
    if (!t) {
      if (!q.fam || ![...TORE.values()].some((x) => x.q.fam === q.fam)) return gehen(f, u, o, q, null);
      const solo = neu(q, new Map()); solo.laeuft = true; solo.n = [...TORE.values()].some((x) => x.q.fam === q.fam && x.n > 1) ? 1 : 0; TORE.set("q:" + q.name, solo);   // la famille est déjà tombée par une autre porte : une seule demande d'abord ; tombée aussi, elle ne refait pas les 2 s que la famille a déjà attendues
      return gehen(f, u, o, q, solo);
    }
    const jetzt = Date.now(), finger = jetzt - geste < GESTE_MS && jetzt - t.seit >= GESTE_PAUSE_MS;
    if (finger && !t.laeuft) probe(t);
    if (!t.laeuft && t.n > 1) return abgelehnt(t);
    if (!t.laeuft && t.ruht) planen(t, 0);
    return warten(t, o && o.signal).then((ok) => (ok === "source" ? lesen(u, o) : ok ? (RUECK.uhr && Date.now() - geste >= GESTE_MS ? anstellen(o && o.signal).then(() => f(u, o)) : f(u, o)) : abgelehnt(t)));   // ceux qui attendaient l'essai prennent la queue comme les autres
  };
  return lesen;
}
/** Changement de compte : rien d'une session ne ferme la suivante. */
export function leseBremseVergessen() { zeit += 1; for (const t of TORE.values()) { clearTimeout(t.uhr); t.fertig(true); } TORE.clear(); FALSCH.clear(); RUECK.bis = 0; for (const los of RUECK.reihe.splice(0)) los(); clearTimeout(RUECK.uhr); RUECK.uhr = null; }
/** Bancs. */
export const _leseBremseStand = () => [...TORE].map(([k, t]) => ({ k, n: t.n, bis: t.bis }));
export const _leseBremseOnline = () => rueckkehr();
export function _leseBremseGeste(am = Date.now()) { geste = am; }
