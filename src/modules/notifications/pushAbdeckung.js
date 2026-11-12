// ============================================================
//  LAUF 4 · rappels-push · P3/P4 (06.11.2026, le propriétaire : « ok fait p3 et p4 »)
//  WER HAT PUSH — die Lesart des Clients.
//   · pushAbdeckungLesen() : RPC push_abdeckung (20261106150350). Rendet
//     { eigen: { geraete, handy }, alle: null | { konten, mit_abo, handy,
//     aktiv_30t, aktiv_30t_mit_abo, je_rolle } } ; null bei Panne, Demo oder
//     fehlender Migration — dann zeigt der Client NICHTS (nie eine falsche Zahl).
//   · P3 « Aufs Handy holen » : nur am PC, nur wenn das Konto KEIN Handy mit
//     Push hat, « Später » ruht 7 Tage auf diesem Gerät.
// ============================================================
import { DEMO } from "../../lib/storage.js";

export const HANDY_RUHE_KEY = "josan.push.handy.spaeter";
export const HANDY_RUHE_TAGE = 7;

export async function pushAbdeckungLesen() {
  if (DEMO) return null;
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("push_abdeckung");
    if (error || !data || typeof data !== "object" || !data.eigen) return null;
    return data;
  } catch { return null; }
}

/** Ein Handy oder Tablet (dort gehört der Push hin) ? iPadOS meldet sich als Mac mit Touch. */
export function istMobil(nav = typeof navigator !== "undefined" ? navigator : null) {
  if (!nav) return false;
  if (nav.userAgentData && typeof nav.userAgentData.mobile === "boolean" && nav.userAgentData.mobile) return true;
  const ua = String(nav.userAgent || "");
  if (/android|iphone|ipad|ipod|mobile/i.test(ua)) return true;
  return /macintosh/i.test(ua) && Number(nav.maxTouchPoints || 0) > 1;
}

/** true, wenn « Später » auf diesem Gerät noch gilt. Nie ein Fehler (privates Fenster). */
export function handyRuht(jetzt = Date.now()) {
  try {
    const t = Number(window.localStorage.getItem(HANDY_RUHE_KEY) || 0);
    return t > 0 && jetzt - t < HANDY_RUHE_TAGE * 864e5;
  } catch { return false; }
}
export function handyRuheMerken(jetzt = Date.now()) {
  try { window.localStorage.setItem(HANDY_RUHE_KEY, String(jetzt)); } catch { /* privates Fenster : nur für jetzt */ }
}

/** Die Karte erscheint NUR am PC, ohne « Später », wenn der Server sagt : kein Handy. */
export const handyKarteZeigen = ({ mobil, ruht, abdeckung }) =>
  !mobil && !ruht && !!abdeckung && !!abdeckung.eigen && abdeckung.eigen.handy === false;

/** Die Adresse im QR : die App selbst (Startseite), ohne Sitzung, ohne Kennung. */
export function handyAdresse(loc = typeof window !== "undefined" ? window.location : null) {
  const o = loc && loc.origin ? String(loc.origin) : "";
  return /^https?:\/\//.test(o) ? o + "/" : "";
}

/** Die Zeile der Verwaltung : « 7 von 111 Konten mit Push (davon 5 aufs Handy) ». null ohne Zahlen. */
export function abdeckungSatz(alle) {
  if (!alle || typeof alle.konten !== "number" || typeof alle.mit_abo !== "number") return null;
  const handy = typeof alle.handy === "number" ? ` (davon ${alle.handy} aufs Handy)` : "";
  return `${alle.mit_abo} von ${alle.konten} Konten mit Push${handy}`;
}
