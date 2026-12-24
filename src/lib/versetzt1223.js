// ============================================================
//  K11 · 23.12.2026 — VIELE GERÄTE, NICHT DIESELBE SEKUNDE. Clé perf:geraete_versetzt_1223 (AUS par défaut).
//
//  Mesuré au banc (40 traces réelles d'un téléphone de Mitarbeiter, posées sur le même instant) : à l'ouverture, 848 appels par
//  seconde ; au retour du réseau, 347. Les appareils partent ensemble, au moment où le serveur en a le moins besoin.
//
//  AN, deux décalages, tirés au sort par appareil :
//   ① à l'ouverture, SEULEMENT ce que « Heute » n'attend pas (HINTERGRUND : bilans de chat, équipe, photo, « nicht stören ») part
//     entre 0 et START_MS après. Le plan, les heures, les demandes, les droits partent tout de suite, comme avant ;
//   ② quand le réseau revient, les lectures partent entre 0 et NETZ_MS après.
//  Un doigt ou une touche libère tout sur-le-champ : qui agit n'attend jamais. Aucune écriture, aucune connexion n'est retenue.
//  Une demande abandonnée pendant l'attente repart aussitôt (et tombe, comme avant). Le réseau reperdu libère aussi.
//  Fiche : docs/schalter/perf-geraete-versetzt-1223.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const VERSETZT_SCHALTER = "perf:geraete_versetzt_1223";
export const START_MS = 4000, NETZ_MS = 3000, FENSTER_MS = 12000;
const LESE_RUFE = new Set(["kv_tabellen_lesen", "kv_zeilen_neu_lesen", "kv_zeilen_lesen", "app_state_eigen_viele_lesen", "app_state_eigen_lesen", "plan_wochen_lesen", "team_buendel_lesen", "chat_faden_bilanz",
  "netz_signal_regler_waechter_tage", "dokumente_wahlkoepfe_seit", "dokumente_wahlkoepfe_lesen", "nicht_stoeren_lesen"]);
const HINTERGRUND = new Set(["chat_faden_bilanz", "team_buendel_lesen", "nicht_stoeren_lesen"]);
const CHAT = /^chat:konv:/, FOTO = /^in\.\("?foto:[^,]*\)$/;

/** « hintergrund » (① et ②), « lesen » (② seulement) ou null (jamais retenu : écriture, connexion, fichier, RPC inconnue). */
export function rufArt(url, opt = {}) {
  let u; try { u = new URL(String((url && url.url) || url)); } catch { return null; }
  const m = String((opt && opt.method) || (url && url.method) || "GET").toUpperCase(), rpc = (u.pathname.match(/\/rest\/v1\/rpc\/([a-z0-9_]+)$/) || [])[1];
  if (rpc) {
    if (!LESE_RUFE.has(rpc)) return null; if (HINTERGRUND.has(rpc)) return "hintergrund";
    if (rpc.startsWith("kv_")) { try { const k = JSON.parse(opt.body).p_keys; if (k.length && k.every((x) => CHAT.test(x))) return "hintergrund"; } catch { /* autre forme : une lecture ordinaire */ } }
    return "lesen";
  }
  if (!/\/rest\/v1\/[a-z0-9_]+$/.test(u.pathname) || (m !== "GET" && m !== "HEAD")) return null;
  return /\/app_state$/.test(u.pathname) && FOTO.test(u.searchParams.get("key") || "") ? "hintergrund" : "lesen";
}

export function versetzer({ an = () => schalterAn(VERSETZT_SCHALTER) === true, fenster = typeof window === "undefined" ? null : window, zufall = Math.random,
  jetzt = () => Date.now(), setT = (f, ms) => setTimeout(f, ms), clearT = (u) => clearTimeout(u) } = {}) {
  const geladen = jetzt(), wartend = new Set();
  let start = null, startZu = !fenster, netz = 0;   // instants de départ ; startZu : l'ouverture est passée
  const erlaubt = () => { try { return !!an(); } catch { return false; } };
  const alleLos = () => { for (const f of [...wartend]) f(); };
  const hand = () => { startZu = true; netz = 0; alleLos(); };
  if (fenster && typeof fenster.addEventListener === "function") {
    for (const e of ["pointerdown", "keydown"]) fenster.addEventListener(e, hand, { capture: true, passive: true });
    fenster.addEventListener("online", () => { netz = erlaubt() ? jetzt() + Math.floor(zufall() * NETZ_MS) : 0; }, true);
    fenster.addEventListener("offline", () => { netz = 0; alleLos(); }, true);
  }
  const bis = (art) => {
    const t = jetzt(); let b = netz > t ? netz : 0;
    if (art === "hintergrund" && !startZu) {
      if (start === null) { if (t - geladen > FENSTER_MS) startZu = true; else start = t + Math.floor(zufall() * START_MS); }
      if (start !== null) { if (start > t) b = Math.max(b, start); else startZu = true; }
    }
    return b;
  };
  /** Attend son tour ; rien à attendre : `null` (l'appel part dans le même tour, comme avant). */
  const warten = (url, opt) => {
    if ((!netz && startZu) || !erlaubt()) return null;
    const art = rufArt(url, opt); if (!art) return null; const b = bis(art); if (!b) return null; const sig = opt && opt.signal; if (sig && sig.aborted) return null;
    return new Promise((fertig) => { const los = () => { clearT(uhr); wartend.delete(los); if (sig) sig.removeEventListener("abort", los); fertig(); }; const uhr = setT(los, b - jetzt()); wartend.add(los); if (sig) sig.addEventListener("abort", los, { once: true }); });
  };
  return { warten, offen: () => wartend.size };
}

/** Autour du fetch de Supabase, posée par frischeFetch (lib/frische.js) : une réponse gardée en mémoire n'attend pas. */
export function versetztFetch(weiter, v = versetzer()) { return (url, opt) => { const w = v.warten(url, opt); return w ? w.then(() => weiter(url, opt)) : weiter(url, opt); }; }
