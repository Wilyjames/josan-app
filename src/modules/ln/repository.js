// ============================================================
//  Repository Leistungsnachweis — point de passage des dépôts du
//  Sakra (PLAN-V2 §2.4 / §7 P4, cahier §12).
//
//  Interface : list() / einreichen({...}) / entfernen({...})
//
//  Backends :
//    'kv'     → extension RÉTROCOMPATIBLE de state:ln : mêmes clés
//               `${tag}|${bi}|${d}`, même rec v1 (st:'hochgeladen', fileId…).
//               Le LNView v1 et la vue MA v1 relisent ces recs à l'identique.
//    'tables' → RPC P4 ln_einreichen appelée EN PLUS (best-effort tant que le
//               mapping clé KV ↔ ln_id n'est pas câblé — même approche que la
//               Bestätigung P2/P3) ; le KV reste le modèle de lecture.
//  Mode DÉMO : backend 'kv' sur la mémoire (sGet/sSet gèrent MEM) — le banc de
//  recette exerce EXACTEMENT le code de prod, seedé par seedeDemoLn().
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { isSakraFn } from "../../lib/lohn.js";
import { slug } from "../../lib/format.js";
import { sakraSchichten } from "./logic.js";

export const LN_KEY = "state:ln"; // clé v1 — lue/écrite à l'identique

export function lnBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("v2:read_from") === "tables")
      return "tables";
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

// ============================================================
//  Backend KV (state:ln — format v1 strict)
// ============================================================
const kv = {
  async list() { return sGet(LN_KEY, {}); },

  /** Dépôt (ou correction après rejet) : écrit le rec v1 'hochgeladen'. Écrase
   *  un éventuel rec 'abgelehnt' → « Korrigieren & neu hochladen » (Wortlaut).
   *  `quelle` marque la source (a='sakra' par défaut, b='mitarbeiter'). */
  async einreichen({ key, fileId, fname, wer, quelle }) {
    const ln = await sGet(LN_KEY, {});
    const rec = {
      st: "hochgeladen",
      quelle: quelle || "sakra",
      fileId: fileId || null,
      fname: fname || "",
      wer: wer || "",
      ts: new Date().toISOString(),
    };
    const neu = { ...ln, [key]: rec };
    await sSet(LN_KEY, neu);
    return { rec, ln: neu };
  },

  /** Retrait d'un dépôt encore modifiable (Wortlaut : « pouvoir les löschen »).
   *  Ne touche pas un LN déjà akzeptiert/abgelehnt côté LN-Management. */
  async entfernen({ key }) {
    const ln = await sGet(LN_KEY, {});
    if (!(key in ln)) return { ln };
    const rec = ln[key];
    if (rec && ["geprueft", "whatsapp", "excel", "abgelehnt"].includes(rec.st))
      return { ln, verweigert: true };
    const neu = { ...ln };
    delete neu[key];
    await sSet(LN_KEY, neu);
    return { ln: neu };
  },
};

// ============================================================
//  Backend TABLES — RPC P4 (best-effort tant que le mapping arrive)
// ============================================================
async function rpcEinreichen({ lnId, dateiId }) {
  if (!lnId) {
    console.warn("[ln] RPC übersprungen — ln_id fehlt (Mapping kommt später)");
    return null;
  }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("ln_einreichen", {
    p_ln_id: lnId, p_datei_id: dateiId || null, p_request_id: rid(),
  });
  if (error) throw new Error("ln_einreichen: " + error.message);
  return data;
}

// ============================================================
//  Façade
// ============================================================
export const lnRepository = {
  /** Map state:ln (format v1) de toutes les semaines. */
  async list() { return kv.list(); },

  /** Dépôt/correction. 'tables' : RPC en plus (best-effort), le sidecar KV
   *  reste le modèle de lecture jusqu'au câblage des ids. */
  async einreichen(args) {
    if (dualSchreiben())
      await rpcEinreichen({ lnId: args.lnId, dateiId: args.fileId }).catch((e) => console.error("[ln] RPC", e));
    return kv.einreichen(args);
  },

  async entfernen(args) { return kv.entfernen(args); },
};

// ============================================================
//  Seed DÉMO — un Sakra (le plus chargé du plan) avec ses Schichten :
//    · 1 LN angefordert (aucun rec — état par défaut)
//    · 1 LN eingereicht (rec 'hochgeladen', attend la Prüfung)
//    · 1 LN abgelehnt avec motif « unleserlich » (à corriger & renvoyer)
//  Merge NON destructif dans state:ln (les recs v1 existants sont préservés) ;
//  retourne la map fusionnée pour resynchroniser l'état React legacy.
// ============================================================
export function seedeDemoLn(weeks, basis = {}) {
  const merged = { ...(basis || {}) };
  if (!weeks || !weeks.length) return merged;
  const data = { weeks };

  // Sakra le plus chargé (le plus de Schichten Sakra non stornierte).
  const namen = new Set();
  for (const w of weeks) for (const e of weekEinsaetze(w)) if (isSakraFn(e.funktion)) namen.add(e.name);
  let ziel = null, best = [];
  for (const n of namen) {
    const sch = sakraSchichten(data, n);
    if (sch.length > best.length) { best = sch; ziel = n; }
  }
  if (!ziel || best.length < 2) return merged;

  const now = new Date().toISOString();
  // Schichten « propres » (pas de rec existant, pas de haken plan) : celles où
  // l'on peut poser un état de démo sans contredire un LN déjà là.
  const frei = best.filter((s) => !merged[s.key] && !s.planX);
  const planXFrei = best.filter((s) => !merged[s.key] && s.planX);

  // eingereicht = 1re Schicht propre ; angefordert = 2e Schicht propre (aucun
  // rec = état par défaut, on ne l'écrit pas) ; abgelehnt = Schicht à haken
  // sans rec (sinon repli sur une 3e propre).
  if (frei[0]) {
    merged[frei[0].key] = {
      st: "hochgeladen", quelle: "sakra", wer: ziel, fileId: null,
      fname: `LN_${slug(frei[0].baustelle) || "baustelle"}.jpg`, ts: now,
    };
  }
  const abl = planXFrei[0] || frei[2] || null;
  if (abl) {
    merged[abl.key] = {
      st: "abgelehnt", quelle: "sakra", wer: ziel, motiv: "unleserlich",
      note: "Bitte den Nachweis besser lesbar (scharf, gerade) neu hochladen.",
      pruefer: "LN-Management", pruefTs: now, ts: now,
    };
  }
  // frei[1] reste sans rec → 'angefordert' (état par défaut).

  sSet(LN_KEY, merged);
  try { queryClient.invalidateQueries({ queryKey: ["ln"] }); } catch { /* hors React */ }
  return merged;
}
