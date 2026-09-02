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
  "state:abschluss", "state:personalakte", "state:anschlaege", "state:anschlag_lesungen", "state:antraege",
  "state:anwesen", "state:baustelle_delete_audit", "state:baustellenfotos", "state:brett", "state:brettack",
  "state:conf", "state:conf2", "state:dateien_status", "state:dispomsgs", "state:dispoprofiles",
  "state:elkontrolle", "state:erinner", "state:eventlog", "state:eventlog_archiv", "state:finanzen", "state:fuelreq", "state:fuelwk",
  "state:fuhrpark", "state:hinweise", "state:ist", "state:koordination", "state:ln",
  "state:lohn", "state:lohnabschluss", "state:lohnkonfig", "state:material", "state:msgs",
  "state:notation", "state:notifstatus", "state:notifv2", "state:planungsfaelle", "state:psaq",
  "state:qualis", "state:rechnreg", "state:rechnungzuordnung", "state:sakrakanal",
  "state:showroom", "state:sonstige_antraege", "state:statistik",
  "state:tankbelegzuordnung", "state:verf", "state:verwaltung", "state:wa", "state:warueck",
  // Audit 23.07 : index incrémentaux (pas d'API de listage de clés) — ils
  // permettent au backup d'emporter chat:konv:* et file:*.
  "state:chatindex", "state:fileindex",
];

// ============================================================
//  AUDIT 06.08 (JOSAN-P1-009) — CE QUE LA SAUVEGARDE DOIT PORTER.
//
//  `STATE_KEYS` a deux emplois qui ne se recouvrent PAS :
//   · la PORTÉE DU RESET — ce que `dashboardsZuruecksetzen` vide ;
//   · la PORTÉE DE LA SAUVEGARDE — ce que `sammleBackup` emporte.
//
//  Les confondre a produit un mensonge : le Werksreset écrit
//  « La sauvegarde COMPLÈTE — l'acte est réversible » (demo/global.js),
//  puis vide `state:durchfuehrung`, `state:datencenter`, `state:lnklaerung`,
//  `state:buero`, `state:nachweis`, `state:fahrgemeinschaft` et les
//  occupations/paiements de `state:unterkunft` — SEPT magasins que la
//  sauvegarde ne contenait pas. L'acte n'était pas réversible.
//
//  Huit autres modules n'étaient pas sauvegardés non plus, sans être
//  détruits : Projekte, Nachträge, Kundenkataloge, Monatsabschluss,
//  Büro-Konfig/Abschluss, Lohn-Klärungen, LN-Anfragen. Un export puis une
//  restauration produisait un état MIXTE — les semaines d'hier, les projets
//  d'aujourd'hui — ce qui est pire qu'une perte franche : indétectable.
//
//  Ces clés rejoignent donc la SAUVEGARDE, et elle seule. Ce qu'un reset
//  détruit reste décidé par `STATE_KEYS` : le comportement ne change pas.
// ============================================================
export const ZUSATZ_BACKUP_KEYS = [
  "state:monatsabschluss", "state:datencenter", "state:durchfuehrung",
  "state:lnklaerung", "state:lnanfragen", "state:buero", "state:nachweis",
  "state:buerokonfig", "state:bueroabschluss", "state:lohnklaerung",
  "state:fahrgemeinschaft", "state:unterkunft", "state:distanzmatrix", "state:bareme", "state:steuerfaelle",
  // Konzept 07.08 : les quatre clés sœurs du module Unterkunft…
  "state:unterkunft_zuordnungen", "state:unterkunft_vertraege",
  "state:unterkunft_zahlungen", "state:unterkunft_regeln",
  // …et celles du module Fahrgemeinschaft.
  "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften",
  "state:fahrgemeinschaft_regeln", "state:fahrgemeinschaft_probleme",
  // Konzept Statistik 07.08 : décisions suivies (§K) et seuils réglables (§H).
  "state:statistik_entscheidungen", "state:statistik_wirtschaftregeln",
  "state:projekte", "state:nachtraege", "state:kundenkataloge",
  // n°370 (28.08) — LES TAUX HORAIRES ONT DÉMÉNAGÉ, LA SAUVEGARDE SUIT.
  //  `loehne`, `zuschlaege` et `funktionsZusaetze` ont quitté `app:stammdaten`
  //  pour `state:lohnsaetze`, du bon côté de la serrure de la paie. Sans cette
  //  ligne, une restauration rendrait une entreprise SANS AUCUN TAUX HORAIRE —
  //  précisément la panne que le 13.08 refusait de troquer contre la faille.
  //  Elle entre dans la SAUVEGARDE et pas dans `STATE_KEYS` : les taux se
  //  PARAMÈTRENT, un reset ne les efface pas — exactement comme quand ils
  //  vivaient dans `app:stammdaten`, que le reset ne touche pas non plus.
  "state:lohnsaetze",
  // V10 · le journal de la Sentinelle (concept 6.3) : des CONSTATS, pas
  // des réglages — la sauvegarde l'emporte (l'histoire fait partie de la
  // photo), le reset le garde hors de STATE_KEYS comme les autres
  // journaux : ce qu'un reset détruit ne change pas ici.
  "state:sentinelle",
];

/** Tout ce qu'une photo du KV doit emporter. */
export const BACKUP_KEYS = [...STATE_KEYS, ...ZUSATZ_BACKUP_KEYS];

export const BACKUP_VERSION = 2;
export const ADMIN_RESET_AUDIT_KEY = "state:admin_reset_audit";
export const AUTO_RESET_BACKUP_KEY = "backup:admin_reset:latest";

// Formes vides attendues par les lecteurs legacy et les repositories v2.
// Ne jamais enregistrer `null` lors d'un reset : plusieurs vues utilisent
// directement .filter/.map sur ces valeurs au demarrage.
const RESET_DEFAULTS = {
  "state:abschluss": {}, "state:anschlaege": { items: [] }, "state:anschlag_lesungen": {},
  "state:antraege": [], "state:anwesen": {},
  "state:baustelle_delete_audit": [], "state:conf2": {}, "state:notifv2": [],
  "state:baustellenfotos": {},
  "state:brett": [], "state:brettack": {}, "state:conf": {}, "state:dateien_status": {},
  "state:dispomsgs": [], "state:elkontrolle": {}, "state:erinner": {}, "state:eventlog": [], "state:eventlog_archiv": [], "state:finanzen": {},
  "state:fuelreq": { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [] },
  "state:fuelwk": {},
  "state:fuhrpark": { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [] },
  "state:hinweise": {}, "state:ist": {},
  "state:koordination": { todos: [], ziele: [], berichte: [] },
  "state:ln": {}, "state:lohn": [], "state:lohnabschluss": {}, "state:lohnkonfig": {},
  "state:msgs": [], "state:notation": { bewertungEreignisse: [], stellungnahmen: [] },
  "state:notifstatus": {}, "state:planungsfaelle": [], "state:psaq": {}, "state:qualis": [],
  "state:rechnreg": { stand: "", rows: [] }, "state:rechnungzuordnung": {},
  "state:sakrakanal": { messages: [] }, "state:showroom": [],
  "state:sonstige_antraege": { antraege: [], checkins: [] },
  "state:statistik": { zuordnungen: {}, eigeneKosten: [] },
  "state:tankbelegzuordnung": {}, "state:verf": {},
  "state:chatindex": [], "state:fileindex": [],
  "state:personalakte": { dokumente: {}, medizinischZugriffe: [] },   // n°403 : fichiers, notes, accès médicaux — à part
  "state:verwaltung": { dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [], urlaubKonto: {}, maFunktionen: {}, medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [] },
  "state:wa": {}, "state:warueck": [],
};

const resetDefault = (key) => JSON.parse(JSON.stringify(RESET_DEFAULTS[key] ?? {}));

/** Rassemble une photo complète du KV : Stammdaten + index/semaines + sidecars. */
export async function sammleBackup() {
  const keys = {};
  // Données de planification (per-week) + Stammdaten.
  const index = await sGet("plan:index", null);
  keys["plan:index"] = index;
  keys["app:stammdaten"] = await sGet("app:stammdaten", null);
  keys["app:ui"] = await sGet("app:ui", null);
  for (const tag of (index || [])) {
    keys["plan:week:" + tag] = await sGet("plan:week:" + tag, null);
  }
  // Tous les sidecars — BACKUP_KEYS, pas STATE_KEYS : la portée d'une
  // sauvegarde est plus large que celle d'un reset (voir ZUSATZ_BACKUP_KEYS).
  for (const k of BACKUP_KEYS) keys[k] = await sGet(k, null);

  // Audit 23.07 — un backup « complet » perdait chats, pièces jointes et
  // avatars : on les emporte via les index incrémentaux + les ids Stammdaten.
  for (const konvId of (keys["state:chatindex"] || [])) {
    const v = await sGet("chat:konv:" + konvId, null);
    if (v != null) keys["chat:konv:" + konvId] = v;
  }
  for (const fileId of (keys["state:fileindex"] || [])) {
    const v = await sGet("file:" + fileId, null);
    if (v != null) keys["file:" + fileId] = v;
  }
  for (const m of ((keys["app:stammdaten"] && keys["app:stammdaten"].mitarbeiter) || [])) {
    const v = await sGet("foto:" + m.id, null);
    if (v != null) keys["foto:" + m.id] = v;
  }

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

/** Remise à zéro de tous les tableaux opérationnels. Le planning, les semaines,
 * les Stammdaten, les profils Disposition et les réglages UI restent intacts.
 * Le matériel conserve son inventaire et ses réglages QR, mais son activité est
 * vidée. Chaque opération est écrite dans un audit séparé qui n'est jamais
 * effacé par cette fonction. */
export async function dashboardsZuruecksetzen({ wer, grund } = {}) {
  const g = String(grund || "").trim();
  if (!g) throw new Error("Grund ist Pflicht");
  // La photo automatique permet à l'admin de revenir exactement à l'état
  // précédent, même si aucun fichier n'a été téléchargé manuellement.
  const backup = await sammleBackup();
  await sSet(AUTO_RESET_BACKUP_KEY, backup);
  // Bloc 27b (audit P12) : l'HISTORIQUE des resets précédents doit survivre —
  // on le lit AVANT le vidage, sinon chaque reset effaçait la trace du
  // précédent et l'audit ne montrait jamais que le dernier acte.
  const auditVorher = await dashboardResetAudit();
  const behalten = new Set(["state:dispoprofiles", "state:lohnkonfig"]);
  let anzahl = 0;
  for (const k of STATE_KEYS) {
    if (behalten.has(k)) continue;
    if (k === "state:material") {
      const m = await sGet(k, {});
      await sSet(k, { inventar: (m && m.inventar) || [], qrEinzelKategorien: (m && m.qrEinzelKategorien) || {},
        bewegungen: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
    } else if (k === "state:fuhrpark") {
      const s = await sGet(k, {});
      await sSet(k, { fahrzeuge: s?.fahrzeuge || [], einstellungen: s?.einstellungen || {},
        versicherungen: s?.versicherungen || [], zuordnungen: [], ereignisse: [], kfzKosten: [] });
    } else if (k === "state:verwaltung") {
      const s = await sGet(k, {});
      await sSet(k, { dokumentTypen: s?.dokumentTypen || [], maFunktionen: s?.maFunktionen || {},
        psaArtikel: s?.psaArtikel || [], maDokumente: [], schulungen: [], kostenPositionen: [],
        urlaubKonto: {}, medizinischZugriffe: [], psaBestellungen: [] });
    } else if (k === "state:finanzen") {
      const s = await sGet(k, {});
      await sSet(k, { margeZiel: s?.margeZiel, matpreise: s?.matpreise || {},
        kostenmodell: s?.kostenmodell || {}, reglinks: s?.reglinks || {},
        rechnungen: [], ausgaben: [], regZeit: {} });
    } else await sSet(k, resetDefault(k));
    anzahl++;
  }
  const eintrag = { id: "admin-reset-" + Date.now(), aktion: "dashboards_zurueckgesetzt", wer: String(wer || "Administrator"),
    grund: g, ts: new Date().toISOString(), bereiche: anzahl, backupAm: backup.erstelltAm };
  // Les protocoles font partie des contenus opérationnels demandés à vider —
  // MAIS la trace de CETTE remise à zéro doit survivre : sinon l'écran d'audit
  // reste vide et plus personne ne peut dire qui a effacé quoi, ni pourquoi.
  // (AUDIT 24.07, scénario Administrator : l'entrée était construite puis
  // jetée par le vidage qui la suivait.)
  await sSet(ADMIN_RESET_AUDIT_KEY, [...auditVorher, eintrag]);
  return eintrag;
}

export async function dashboardResetAudit() {
  const a = await sGet(ADMIN_RESET_AUDIT_KEY, []);
  return Array.isArray(a) ? a : [];
}

export async function letztesResetBackup() {
  return await sGet(AUTO_RESET_BACKUP_KEY, null);
}

export async function letztesResetBackupWiederherstellen() {
  const backup = await letztesResetBackup();
  if (!backup) throw new Error("Kein automatisches Reset-Backup vorhanden");
  return backupWiederherstellen(backup);
}

/** Pouvoir admin explicite : efface les journaux/protocoles sans toucher aux
 * Stammdaten, réglages ou Einsatzplanung. Les Verlauf opérationnels sont vidés
 * par dashboardsZuruecksetzen, qui crée toujours un backup préalable. */
export async function adminProtokolleLoeschen() {
  await sSet("state:eventlog", []);
  await sSet("state:eventlog_archiv", []); // le backup préalable les garde (Bloc 2)
  await sSet(ADMIN_RESET_AUDIT_KEY, []);
  const m = await sGet("state:material", {});
  await sSet("state:material", { ...(m || {}), audit: [] });
  return { geloescht: true };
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
