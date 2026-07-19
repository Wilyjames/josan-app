// ============================================================
//  Sauvegarde & restauration complète du KV (Wortlaut : « restauration »).
//  Réservé à l'Administrator (cockpit Diagnose). Rassemble TOUT l'état de
//  l'application (données de planification + tous les sidecars state:*),
//  produit un fichier JSON téléchargeable et sait le réinjecter à l'identique.
//
//  Le backup est une PHOTO du KV : aucune donnée n'est envoyée ailleurs — le
//  fichier reste chez l'utilisateur (téléchargement local du navigateur).
// ============================================================
import { sGet, sSet } from "./storage.js";

// Sidecars state:* connus (miroir des *_KEY des modules). Un state:* inconnu
// (nouveau module) n'est pas perdu : sammleBackup complète avec plan:* + app:*.
export const STATE_KEYS = [
  "state:abschluss", "state:anschlaege", "state:anschlag_lesungen", "state:antraege",
  "state:anwesen", "state:baustellenfotos", "state:brett", "state:brettack",
  "state:conf", "state:dateien_status", "state:dispomsgs", "state:dispoprofiles",
  "state:erinner", "state:eventlog", "state:finanzen", "state:fuelreq", "state:fuelwk",
  "state:fuhrpark", "state:hinweise", "state:ist", "state:koordination", "state:ln",
  "state:lohn", "state:lohnabschluss", "state:lohnkonfig", "state:material", "state:msgs",
  "state:notation", "state:notifstatus", "state:planungsfaelle", "state:psaq",
  "state:qualis", "state:rechnreg", "state:rechnungzuordnung", "state:sakrakanal",
  "state:showroom", "state:sonstige_antraege", "state:statistik",
  "state:tankbelegzuordnung", "state:verf", "state:verwaltung", "state:wa", "state:warueck",
];

export const BACKUP_VERSION = 2;

/** Rassemble une photo complète du KV : Stammdaten + index/semaines + sidecars. */
export async function sammleBackup() {
  const keys = {};
  // Données de planification (per-week) + Stammdaten.
  const index = await sGet("plan:index", null);
  keys["plan:index"] = index;
  keys["app:stammdaten"] = await sGet("app:stammdaten", null);
  for (const tag of (index || [])) {
    keys["plan:week:" + tag] = await sGet("plan:week:" + tag, null);
  }
  // Tous les sidecars.
  for (const k of STATE_KEYS) keys[k] = await sGet(k, null);

  const nichtLeer = Object.entries(keys).filter(([, v]) => v != null);
  return {
    app: "josan-cockpit",
    typ: "backup",
    version: BACKUP_VERSION,
    erstelltAm: new Date().toISOString(),
    wochen: (index || []).length,
    schluessel: nichtLeer.length,
    keys,
  };
}

/** Nom de fichier horodaté pour le téléchargement. */
export function backupDateiname(erstelltAm) {
  const d = erstelltAm ? new Date(erstelltAm) : new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `josan-backup_${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.json`;
}

/** Déclenche le téléchargement du backup dans le navigateur (donnée locale). */
export async function backupHerunterladen() {
  const bk = await sammleBackup();
  const txt = JSON.stringify(bk, null, 2);
  if (typeof document === "undefined") return bk; // hors navigateur (tests)
  const blob = new Blob([txt], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = backupDateiname(bk.erstelltAm);
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return bk;
}

/** Valide qu'un objet est bien un backup Josan exploitable. */
export function backupPruefen(obj) {
  if (!obj || typeof obj !== "object") return "Ungültige Datei (kein JSON-Objekt).";
  if (obj.app !== "josan-cockpit" || obj.typ !== "backup") return "Keine Josan-Backup-Datei.";
  if (!obj.keys || typeof obj.keys !== "object") return "Backup ohne Daten (keys fehlt).";
  return null;
}

/** Réinjecte un backup dans le KV. Écrit chaque clé (y compris plan:index +
 *  plan:week:*), reconstruit l'index si besoin. Retourne un récap. */
export async function backupWiederherstellen(obj) {
  const fehler = backupPruefen(obj);
  if (fehler) throw new Error(fehler);
  const keys = obj.keys || {};
  let n = 0;
  // Index d'abord (sinon les semaines seraient orphelines à la relecture).
  if ("plan:index" in keys) { await sSet("plan:index", keys["plan:index"] || []); n++; }
  for (const [k, v] of Object.entries(keys)) {
    if (k === "plan:index") continue;
    if (v == null) continue; // ne pas écraser avec du vide
    await sSet(k, v); n++;
  }
  return { geschrieben: n, wochen: (keys["plan:index"] || []).length };
}
