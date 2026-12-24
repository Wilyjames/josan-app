// ============================================================
//  M9 (02.12) lexoffice-schluessel-app — la clé API Lexoffice saisie DANS L'APP par la propriétaire (hier : seulement
//  dans le Dashboard Supabase, secret LEXOFFICE_API_KEY de l'Edge).
//  Clé CLIENT lexoffice:schluessel_app_1202 (la même que la garde serveur, 20261202000700) ; AUS = rien n'est lu,
//  rien n'est rendu : l'écran d'hier à l'octet.
//  ÉCRITURE SEULE : le serveur garde la valeur au Vault et ne rend que { gesetzt, endet_auf (4 caractères),
//  geaendert_am }. Ici, la valeur ne passe que de l'argument à la RPC : jamais en état React, jamais en localStorage,
//  jamais dans un journal, jamais dans un message d'erreur.
//  Qui : Geschäftsführung, Administrator (istAdmin ; le serveur rejuge sonder.vollzugriff, 42501).
//  Fiche : docs/schalter/lexoffice-schluessel-app-1202.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LEXOFFICE_SCHLUESSEL_SCHALTER = "lexoffice:schluessel_app_1202";
export function lexofficeSchluesselAn() { try { return schalterAn(LEXOFFICE_SCHLUESSEL_SCHALTER) === true; } catch { return false; } }

/** Même règle que le serveur (22023) : rognée, 16 à 256 caractères ASCII imprimables, sans espace. */
export function schluesselFehler(text) {
  const t = String(text == null ? "" : text).replace(/^\s+|\s+$/g, "");
  return /^[!-~]{16,256}$/.test(t) ? null : "Ungültiger Schlüssel — 16 bis 256 Zeichen, ohne Leerzeichen";
}

/** Date et heure de Berlin, « 02.12.2026, 14:05 » (indépendant du fuseau de l'appareil). */
export function berlinZeit(iso) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit" }).format(d);
}

//  24.12 : la clé peut être sur le serveur (l'Edge la prend d'abord), et ce statut ne lit que celle saisie ICI. « Kein Schlüssel – Testbetrieb » était donc faux.
export const KEIN_APP_SCHLUESSEL = "Hier ist kein Schlüssel eingetragen. Ein Schlüssel, der auf dem Server liegt, gilt weiter: Er wird zuerst benutzt.";

/** La ligne d'état (allemand) ; null tant que rien n'a été lu. */
export function schluesselStatusText(z) {
  if (!z || typeof z !== "object") return null;
  if (!z.gesetzt) return KEIN_APP_SCHLUESSEL;
  const am = berlinZeit(z.geaendert_am);
  return "Schlüssel gesetzt (…" + String(z.endet_auf || "") + ")" + (am ? ", geändert am " + am : "");
}

/** Ne garde de la réponse que les trois champs prévus (rien d'autre n'est conservé). */
function nurStatus(d) {
  return d && typeof d === "object"
    ? { gesetzt: d.gesetzt === true, endet_auf: typeof d.endet_auf === "string" ? d.endet_auf.slice(-4) : null, geaendert_am: d.geaendert_am || null }
    : null;
}

async function rufen(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = args ? await supabase.rpc(name, args) : await supabase.rpc(name);
  if (error) throw new Error(error.code === "22023" ? schluesselFehler("") : error.code === "42501" ? "Keine Berechtigung" : "Nicht möglich");
  return nurStatus(data);
}

export function lexofficeSchluesselStatus() { return rufen("lexoffice_schluessel_status"); }
export function lexofficeSchluesselSetzen(schluessel) { return rufen("lexoffice_schluessel_setzen", { p_schluessel: String(schluessel == null ? "" : schluessel) }); }
export function lexofficeSchluesselLoeschen() { return rufen("lexoffice_schluessel_loeschen"); }
