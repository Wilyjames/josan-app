// ============================================================
//  K1-BAU-ZEILE-B (01.11.2026) — LESEN AUS DEN ZEILEN statt aus dem Blob.
//
//  Inhaber 01.11. ~01:55 Paris (Auftrag K1-BAU-ZEILE-B, wörtlich) :
//  « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block »
//
//  Schalter je KERN-Domäne : read_from["lies_zeile.<d>"] = "ein" — wirkt nur,
//  wenn auch read_from["schreib_zeile.<d>"] = "ein" (ohne Schreiben je Zeile
//  folgen die Zeilen dem KV nicht). Standard AUS : nichts hiervon läuft, die
//  Lesung ist byte-gleich die heutige.
//
//  EIN : `window.storage.get/getViele` fragt zuerst die Lese-Tür
//  `kv_zeilen_lesen` (Migration 20261101570000). Sie setzt den Wert aus
//  kv_zeilen + kv_zeilen_form zusammen — dieselbe Form wie der Blob, mit der
//  Version und der Uhr des KV : der CAS der Schreibung (KERN v2h `basis_v`),
//  die Kopf-Prüfung (EGRESS) und `frischGelesen` laufen wie heute, weil die
//  Antwort durch `sGet` geht wie jede andere Lesung (Lehre 01.11.,
//  fix/r3638-dokumente-frisch : ein Lese-Weg an `sGet` vorbei ließ die
//  Frische-Marke falsch).
//  Antwortet die Tür « blob » (aus, nicht angemeldet, verweigert = Part des
//  Mitarbeiters, Form fehlt, Schlüssel fehlt), fehlt sie, oder fällt das Netz :
//  der heutige Weg, unverändert (offline : der Spiegel wie heute).
//
//  NICHT die alte Weiche `read_from[chat|kraftstoff|ln] = "tables"` : sie liest
//  die alten relationalen Tabellen, in Prod leer (Befund Deploy) — siehe
//  `tablesWeicheVeraltet` (data/backendFlag.js).
//
//  chat : die Zeilen-Domäne `chat` meldet K1-BAU-ZEILE-A an (Write-Skew,
//  Wächter-Zeile). Bis dahin antwortet die Tür « nicht_angemeldet » und chat
//  liest den Blob — der Schalter ist gefahrlos schon setzbar.
// ============================================================
import { liesZeile } from "../data/backendFlag.js"; import { blobAus } from "../data/blobAus.js";   // E3 : « blob aus » vient d'un module-feuille, PAS d'un export neuf de backendFlag.js — 141 bancs doublent backendFlag (ANTI-RECIDIVE piege 1)
import { ZEILEN_DOMAENEN } from "./schreibZeile.js";

/** Lese-Domänen ohne Eintrag in ZEILEN_DOMAENEN : chat (Schlüssel chat:konv:<id>) ;
 *  KOLLISION 03.11.2026 (Migration 20261103120800) : dokumente (eigene Tür
 *  dokumente_zeilen_setzen, lib/dokument/zeilenTuer.js) und bestaetigungen (state:conf2,
 *  Tür von lib/umzug/d6Anmelden.js) — beide melden nur ihre Schreib-Tür an. */
export const LIES_ZEILE_ZUSATZ = Object.freeze([
  { domaene: "chat", re: /^chat:konv:.+$/ },
  { domaene: "dokumente", re: /^state:dokumente$/ },
  { domaene: "bestaetigungen", re: /^state:conf2$/ },
]);

/** Die KERN-Domäne eines Schlüssels (ohne demo:), oder null. */
export function liesZeileDomaene(key) {
  const k = String(key || "");
  if (!k || /^demo:/.test(k)) return null;
  for (const d of ZEILEN_DOMAENEN.values()) {
    try { if (d && d.re && d.re.test(k)) return d.domaene; } catch { /* Muster unlesbar : weiter */ }
  }
  for (const d of LIES_ZEILE_ZUSATZ) if (!ZEILEN_DOMAENEN.has(d.domaene) && d.re.test(k)) return d.domaene;
  return null;
}

/** Die Domäne, wenn DIESER Browser den Schlüssel aus den Zeilen lesen soll ; sonst null. */
export function liesZeileFuer(key) {
  const d = liesZeileDomaene(key);
  try { return d && (liesZeile(d) || blobAus(d)) ? d : null; } catch { return null; }
}

/** K1-BAU-ZEILE-C : Blob aus für die Domäne des Schlüssels (Hinweis der Karte) — dann NIE der Blob. */
export function blobAusFuer(key) {
  const d = liesZeileDomaene(key);
  try { return !!d && blobAus(d); } catch { return false; }
}
/** Der sichtbare Lesefehler bei Blob aus (storage.js sGet meldet ihn, lib/leseFehler.js). */
export function zeileFehlt(key, grund) {
  return Object.assign(new Error("Zeilen von " + key + " unvollständig (Blob aus" + (grund ? ", " + grund : "") + ") — der eingefrorene Blob wird nicht gelesen"), { code: "ZEILE_FEHLT", grund: grund || null });
}

// 04.11.2026 · AUD-D20-G5-002 (Business-Audit) — « nicht_angemeldet » et « aus » sont des réponses de DOMAINE (migration
// 20261101570000 l.217-218 : elles ne dépendent pas de la clef). Relevé staging : la porte était redemandée pour CHAQUE clef
// `chat:konv:…` (26 allers au premier ouvert du Chat), chacun suivi du blob. Le domaine refusé se repose LIES_ZEILE_RUHE_MS :
// ses clefs lisent le blob directement (le chemin d'aujourd'hui), puis la porte est redemandée. Les réponses de CLEF (fehlt,
// form, verweigert, abweichung, demo) ne font rien reposer.
export const LIES_ZEILE_RUHE_MS = 5 * 60 * 1000;
const DOMAENE_GRUENDE = new Set(["nicht_angemeldet", "aus"]);
const TUER_FEHLT = (e) => { const c = String((e && e.code) || ""); return c === "PGRST202" || c === "42883"; };
const abgebrochen = (sig) => !!(sig && sig.aborted);

/** Umhüllt `get` und `getViele` eines Speichers (supabase.js : SUPABASE_SPEICHER).
 *  `rpc(name, args)` = supabase.rpc ; `eigen(key)` = der Schlüssel wird « en part »
 *  gelesen (Mitarbeiter) → nie die Zeilen ; `nachLesen(key, r)` = was der Speicher
 *  nach einer vollen Lesung merkt (Basis des CAS je Eintrag). Rend { messung }. */
export function zeilenLesenUmhuellen(speicher, { rpc, eigen = () => false, nachLesen = null } = {}) {
  const get0 = speicher.get, viele0 = speicher.getViele;
  const messung = { tuer: 0, zeilen: 0, blob: 0, fehler: 0, gruende: {} };
  let tuerFehlt = false;
  const ruht = new Map();   // AUD-D20-G5-002 : domaine → instant du refus de domaine
  const ruhtNoch = (d) => { const ab = ruht.get(d); if (ab == null) return false; if (Date.now() - ab <= LIES_ZEILE_RUHE_MS) return true; ruht.delete(d); return false; };
  const kandidat = (k) => { if (tuerFehlt || typeof k !== "string" || eigen(k)) return false; const d = liesZeileFuer(k); return !!d && !ruhtNoch(d); };
  async function lesen(keys, sig) {
    messung.tuer += 1;
    let q = rpc("kv_zeilen_lesen", { p_keys: keys });
    if (sig && q && typeof q.abortSignal === "function") q = q.abortSignal(sig);
    let antwort;
    try { antwort = await q; } catch (e) { if (abgebrochen(sig)) throw e; messung.fehler += 1; if (TUER_FEHLT(e)) tuerFehlt = true; return null; }
    const { data, error } = antwort || {};
    if (error) { if (abgebrochen(sig)) throw error; messung.fehler += 1; if (TUER_FEHLT(error)) tuerFehlt = true; return null; }
    const aus = new Map();
    for (const z of Array.isArray(data) ? data : []) {
      if (!z || typeof z.key !== "string") continue;
      if (z.quelle === "zeilen" && z.da && typeof z.value === "string") {
        let text;
        try { text = JSON.stringify(JSON.parse(z.value)); } catch { continue; }   // die Schreibweise des Browsers (wie JSON.stringify den Blob schreibt)
        aus.set(z.key, { value: text, version: z.version == null ? null : Number(z.version), am: z.am || null, da: true, quelle: "zeilen" });
        messung.zeilen += 1;
      } else if (z.quelle === "fehler") {   // ZEILE-C : Blob aus und eine Lücke — sichtbar, nie der Blob
        aus.set(z.key, { fehler: zeileFehlt(z.key, z.grund) });
        messung.fehler += 1;
      } else {
        messung.blob += 1;
        const g = String(z.grund || "blob");
        if (DOMAENE_GRUENDE.has(g)) { const d = liesZeileDomaene(z.key); if (d) ruht.set(d, Date.now()); }
        messung.gruende[g] = (messung.gruende[g] || 0) + 1;
      }
    }
    return aus;
  }
  const merken = (k, r) => { if (typeof nachLesen === "function") { try { nachLesen(k, r); } catch { /* nur ein Gedächtnis */ } } };
  speicher.get = async function get(key, frisch, opts) {
    const sig = opts && opts.signal;
    if (kandidat(key)) {
      const m = await lesen([key], sig);
      const r = m && m.get(key);
      if (r && r.fehler) throw r.fehler;
      if (r) { merken(key, r); return r; }
      if (!m && blobAusFuer(key)) throw zeileFehlt(key, "tuer");   // ZEILE-C : die Tür antwortet nicht — nie der eingefrorene Blob
    }
    return get0.call(this, key, frisch, opts);
  };
  if (typeof viele0 === "function") {
    speicher.getViele = async function getViele(keys, opts) {
      const sig = opts && opts.signal;
      const liste = Array.isArray(keys) ? keys : [];
      const zk = liste.filter(kandidat).slice(0, 60);
      const m = zk.length ? await lesen(zk, sig) : null;
      if (!m && zk.some(blobAusFuer)) throw zeileFehlt(zk.find(blobAusFuer), "tuer");
      if (m) for (const r of m.values()) if (r && r.fehler) throw r.fehler;
      if (!m || !m.size) return viele0.call(this, keys, opts);
      const rest = liste.filter((k) => !m.has(k));
      const aus = rest.length ? { ...((await viele0.call(this, rest, opts)) || {}) } : {};
      for (const [k, r] of m) { merken(k, r); aus[k] = r; }
      return aus;
    };
  }
  speicher._liesZeileFuerBank = () => { tuerFehlt = false; return messung; };
  return { messung };
}
