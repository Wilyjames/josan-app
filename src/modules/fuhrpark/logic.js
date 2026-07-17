// ============================================================
//  Logic Fuhrpark — fonctions PURES (testées) du module P3
//  « fahrzeuge embryonnaire » (PLAN-V2 §2.3 / §7-P3, cahier §6).
//  Le cockpit complet (Ereignisse, Kosten, Fahrten je Fahrzeug)
//  arrive en P5 — ici : liste, Zuordnung historisée, TÜV-Ampel,
//  Verbrauch programmable (fiche > Einstellung > Standard).
// ============================================================
import { clean } from "../../lib/format.js";

// ---------- Statuts (miroir de l'enum fahrzeug_status P3) ----------
export const FAHRZEUG_STATUS = ["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"];

/** Chip de statut : couleur (classes .kf-chip.*) + libellé DE (clé tt). */
export function statusInfo(status) {
  switch (status) {
    case "unterwegs":   return { farbe: "blau",   label: "unterwegs" };
    case "werkstatt":   return { farbe: "orange", label: "Werkstatt" };
    case "stillgelegt": return { farbe: "grau",   label: "stillgelegt" };
    case "verfuegbar":
    default:            return { farbe: "gruen",  label: "verfügbar" };
  }
}

// ---------- TÜV-Ampel (badge couleur selon échéance) ----------
//  Même logique d'alerte que les documents (J-30 / J-7, PLAN-V2 §4.3) :
//  vert > 30 jours · orange ≤ 30 · rouge ≤ 7 ou dépassé. null sans date.
export function tuevInfo(tuevBis, now = new Date()) {
  if (!tuevBis) return null;
  const d = new Date(tuevBis);
  if (isNaN(d)) return null;
  const d0 = new Date(d); d0.setHours(0, 0, 0, 0);
  const n0 = new Date(now); n0.setHours(0, 0, 0, 0);
  const tage = Math.round((d0 - n0) / 86400000);
  if (tage < 0)   return { stufe: "abgelaufen", farbe: "rot",    tage };
  if (tage <= 7)  return { stufe: "dringend",   farbe: "rot",    tage };
  if (tage <= 30) return { stufe: "bald",       farbe: "orange", tage };
  return { stufe: "ok", farbe: "gruen", tage };
}

// ---------- Verbrauch (cahier §1 / §2.3 : Auto ET Bus einstellbar) ----------
//  Priorité IDENTIQUE au serveur (fahrzeuge.verbrauch_l_100km sinon
//  app_config kraftstoff_verbrauch_<typ>_l100) : fiche véhicule >
//  Einstellung du panneau > Standard serveur (Auto 8 / Bus 12).
export const VERBRAUCH_STANDARD = { auto: 8, bus: 12 };

export function effektiverVerbrauch(fahrzeug, einstellungen = {}) {
  const typ = (fahrzeug && fahrzeug.typ) === "bus" ? "bus" : "auto";
  const eigen = fahrzeug && +fahrzeug.verbrauch;
  if (eigen > 0) return { wert: eigen, quelle: "fahrzeug", typ };
  const cfg = +(typ === "bus" ? einstellungen.verbrauchBus : einstellungen.verbrauchAuto);
  if (cfg > 0) return { wert: cfg, quelle: "einstellung", typ };
  return { wert: VERBRAUCH_STANDARD[typ], quelle: "standard", typ };
}

/** Valeurs du panneau Einstellungen : null (= Standard) ou nombre > 0. */
export function einstellungenFehler({ verbrauchAuto, verbrauchBus } = {}) {
  for (const v of [verbrauchAuto, verbrauchBus])
    if (v != null && !(+v > 0)) return "Verbrauch muss größer 0 sein";
  return null;
}

// ---------- Validation du formulaire véhicule ----------
export const kennzeichenNorm = (s) => clean(s).toUpperCase();

/** null = valide, sinon clé du message d'erreur (tt).
 *  `vorhandene` sert au contrôle d'unicité du Kennzeichen (hors soi-même). */
export function fahrzeugFehler(f, vorhandene = []) {
  const x = f || {};
  const kz = kennzeichenNorm(x.kennzeichen);
  if (!kz) return "Kennzeichen ist Pflicht";
  if (x.typ !== "auto" && x.typ !== "bus") return "Fahrzeugtyp wählen";
  if (x.verbrauch != null && String(x.verbrauch) !== "" && !(+x.verbrauch > 0))
    return "Verbrauch muss größer 0 sein";
  if (x.status != null && !FAHRZEUG_STATUS.includes(x.status)) return "Unbekannter Status";
  if (vorhandene.some((v) => v && v.id !== x.id && kennzeichenNorm(v.kennzeichen) === kz))
    return "Kennzeichen bereits vergeben";
  return null;
}

// ---------- Zuordnung véhicule ↔ MA, HISTORISÉE ----------
//  Miroir exact du trigger serveur fahrzeug_zuordnung_sync : tout
//  changement clôt la période ouverte (bis=jetzt) et en ouvre une
//  nouvelle si un MA est nommé. Pure : retourne le nouveau tableau.
export function zuordnungenAktualisiert(zuordnungen, neu, jetztIso) {
  const { id, fahrzeugId, mitarbeiterId, mitarbeiterName } = neu || {};
  const zu = (zuordnungen || []).map((z) =>
    z.fahrzeugId === fahrzeugId && !z.bis ? { ...z, bis: jetztIso } : z);
  if (mitarbeiterId)
    zu.push({ id, fahrzeugId, mitarbeiterId, mitarbeiterName: mitarbeiterName || null,
      von: jetztIso, bis: null });
  return zu;
}

/** Historique d'un véhicule — période ouverte d'abord, puis plus récentes. */
export function historieVon(zuordnungen, fahrzeugId) {
  return (zuordnungen || [])
    .filter((z) => z.fahrzeugId === fahrzeugId)
    .sort((a, b) => (!a.bis === !b.bis ? String(b.von || "").localeCompare(String(a.von || "")) : a.bis ? 1 : -1));
}

// ---------- Tri & liste pour l'Anfrage (Stepper ④ / Leitstand) ----------
/** stillgelegt en queue, sinon Kennzeichen en ordre naturel (numeric :
 *  « GG-JS 88 » avant « GG-JS 214 », comme l'attend un humain). */
export function fahrzeugeSortiert(fahrzeuge) {
  return [...(fahrzeuge || [])].sort((a, b) => {
    const sa = a.status === "stillgelegt", sb = b.status === "stillgelegt";
    if (sa !== sb) return sa ? 1 : -1;
    return kennzeichenNorm(a.kennzeichen)
      .localeCompare(kennzeichenNorm(b.kennzeichen), "de", { numeric: true });
  });
}

/** Ce que consomment le Stepper MA (④) et le Leitstand : véhicules non
 *  stillgelegt, Verbrauch DÉJÀ résolu (fiche > Einstellung > Standard) —
 *  le Bus programmable arrive ainsi tel quel dans le calcul du Vorschlag. */
export function listeFuerAnfrage(fahrzeuge, einstellungen = {}) {
  return fahrzeugeSortiert((fahrzeuge || []).filter((f) => f && f.status !== "stillgelegt"))
    .map((f) => {
      const v = effektiverVerbrauch(f, einstellungen);
      return {
        id: f.id, kennzeichen: f.kennzeichen, name: f.name || null,
        typ: f.typ || "auto", status: f.status || "verfuegbar",
        mitarbeiterId: f.mitarbeiterId || null,
        verbrauch: v.wert, verbrauchQuelle: v.quelle,
      };
    });
}
