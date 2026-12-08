// ============================================================
//  M3 · 08.12.2026 — CORRECTIFS DE L'AUDIT MITARBEITER (ma-audit-fix-1208).
//
//  Deux familles :
//   · les vrais défauts (B1, B2, G1-G5, G7, G9, G10) passent SANS clé ;
//   · ce qui change un comportement visible sans être une pure réparation
//     (G6, G13, CONFORT 1-10) passe sous read_from["ma:audit_fix_1208"] = "an",
//     absent ou toute autre valeur → l'écran d'hier (le retour arrière) ; LIVRÉE ALLUMÉE (règle de la propriétaire, 08.12).
//  Fiche : docs/schalter/ma-audit-fix-1208.md
//  Rien ici n'écrit ; ce sont des règles pures et des mots.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinDatum } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";

export const AUDIT_FIX_1208 = "ma:audit_fix_1208";
export function auditFix1208An() { try { return schalterAn(AUDIT_FIX_1208) === true; } catch { return false; } }

// ---------- B1 / G1 : le verdict de la porte d'Antrag (`submit`, App.jsx) ----------
/** La porte a-t-elle accepté ? Seul un oui EXPLICITE ferme une feuille : `true` ou `{ ok: true }`. */
export function meldungAngenommen(r) { return r === true || !!(r && r.ok === true); }
/** Le motif d'un refus, pour la feuille (CONFORT 1) ; "" s'il n'y en a pas. */
export function meldungFehler(r, ersatz = "Nicht gespeichert") {
  if (meldungAngenommen(r)) return "";
  return String((r && typeof r === "object" && r.fehler) || ersatz);
}

// ---------- G2 : la pièce jointe facultative ----------
/** Les types où la pièce jointe peut partir sans réseau (la demande part sans elle, et le dit). */
export const ANHANG_OHNE_NETZ_TYPEN = Object.freeze(["krank", "sonstige", "vorschuss"]);
export const ANHANG_OHNE_NETZ_TEXT = "Antrag gespeichert — das Dokument konnte ohne Netz nicht hochgeladen werden. Bitte das Dokument mit Netz nachreichen.";
export const ANHANG_OHNE_NETZ_GLOCKE = " · Dokument noch nicht hochgeladen (kein Netz)";
export const OHNE_ANHANG_SENDEN = "Ohne Anhang senden";

// ---------- CONFORT 2 : un jour lisible dans les cloches du bureau ----------
/** « 2026-12-08 » → « 08.12.2026 » sous la clé ; AUS : le texte tel quel (l'ISO d'hier). */
export function glockenTag(iso, an = auditFix1208An()) {
  const t = String(iso || "").slice(0, 10);
  if (!an || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return iso == null ? "" : String(iso);
  return berlinDatum(t);
}

// ---------- G13 : le QR d'un véhicule, côté Mitarbeiter ----------
export const FZ_QR_LESEFEHLER = "Fahrzeuge konnten nicht gelesen werden — bitte später erneut scannen.";
export const FZ_QR_LEER = "Fahrzeug nicht gefunden";
/** Que faire d'un lien profond vers un véhicule (fzDeepId) ? Pure.
 *  → { tun: "warten" | "oeffnen" | "fehlt" | "lesefehler" | "nichts", fahrzeug?, text? }
 *  `an` : la clé ; AUS = la règle d'hier (liste vide ou illisible : rien, le lien reste en attente). */
export function fzQrUrteil({ fzDeepId, fp, nurLesen = false, an = auditFix1208An() }) {
  if (!fzDeepId || !fp || fp.laedt || nurLesen) return { tun: "nichts" };
  const liste = Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : [];
  const f = liste.find((x) => x && x.id === fzDeepId);
  if (f) return { tun: "oeffnen", fahrzeug: f };
  if (liste.length) return { tun: "fehlt", text: FZ_QR_LEER };
  if (!an) return { tun: "warten" };
  if (fp.fehler || fp.lesefehler) return { tun: "lesefehler", text: FZ_QR_LESEFEHLER };
  if (fp.geladen === false) return { tun: "warten" };   // pas encore de réponse : le lien attend
  return { tun: "fehlt", text: FZ_QR_LEER };
}

// ---------- CONFORT 8 : « Meine Meldungen » par la fiche ----------
/** L'identifiant de la fiche de la session Mitarbeiter, si elle porte ce nom ; null sinon (ou clé AUS). */
export function sitzungsMaIdFuer(name, an = auditFix1208An()) {
  if (!an) return null;
  try { const a = verlaufAkteur(); return a && String(a.drole || "") === "mitarbeiter" && clean(a.maId || "") && gleicherName(a.name, name) ? clean(a.maId) : null; } catch { return null; }
}

// ---------- CONFORT 5 : la Vorlage Urlaub ----------
export const VORLAGE_LESEFEHLER = "Vorlage konnte nicht geladen werden — bitte später erneut versuchen.";
