// ============================================================
//  Logic Kraftstoff — fonctions PURES (testées) du module P3.
//  PLAN-V2 §2.3 (+ amendement OCR 17.07.2026), cahier §1/§15.
//
//  Le calcul client n'est qu'un VORSCHLAG indicatif — le calcul
//  serveur (RPC kraftstoff_anfrage_einreichen) reste autoritaire :
//  les formules ici REPRODUISENT exactement la formule SQL
//  (km_einfach × (hin_rueck ? 2 : 1) + Σ umweg_km, betrag arrondi
//  au centime) pour que démo/KV et tables affichent pareil.
// ============================================================
import { clean } from "../../lib/format.js";

// ---------- Statuts (miroir de l'enum kraftstoff_status P3) ----------
export const KRAFTSTOFF_STATUS = [
  "eingereicht", "angenommen", "abgelehnt",
  "ausgezahlt", "beleg_erhalten", "abgeschlossen",
];

/** Chip de statut côté MA : couleur (classes .kf-chip.*) + libellé DE (clé tt). */
export function statusInfo(status) {
  switch (status) {
    case "eingereicht":    return { farbe: "orange", label: "eingereicht" };
    case "angenommen":     return { farbe: "gruen",  label: "angenommen" };
    case "ausgezahlt":     return { farbe: "gruen",  label: "ausgezahlt" };
    case "beleg_erhalten": return { farbe: "blau",   label: "Beleg erhalten" };
    case "abgeschlossen":  return { farbe: "grau",   label: "abgeschlossen" };
    case "abgelehnt":      return { farbe: "rot",    label: "abgelehnt" };
    default:               return { farbe: "grau",   label: String(status || "—") };
  }
}

/** Le Beleg de la transaction manque-t-il encore ? (badge rouge « Tankbeleg fehlt »).
 *  Rappels SANS blocage (§2.3) : le badge n'empêche aucune nouvelle Anfrage. */
export function belegFehlt(anfrage) {
  if (!anfrage || !anfrage.transaktion) return false;
  const b = anfrage.beleg;
  return !b || b.status === "fehlt";
}

// ---------- Kilomètres & montant (miroir de la formule serveur) ----------
export const rund1 = (x) => Math.round((+x || 0) * 10) / 10;
export const rund2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Σ km des Umwege (km inconnus = 0 — le serveur recalculera). */
export function umwegKmSumme(umwege) {
  return rund1((umwege || []).reduce((s, u) => s + (+u.km || 0), 0));
}

/** Km TOTAUX comme le serveur : trajet simple ×2 si aller-retour + Umwege. */
export function gesamtKm({ kmEinfach, hinRueck, umwege }) {
  if (kmEinfach == null) return null; // hors-ligne : « Berechnung folgt »
  return rund1((+kmEinfach || 0) * (hinRueck ? 2 : 1) + umwegKmSumme(umwege));
}

/** Consommation l/100 km : fiche véhicule > config (Bus programmable) > défauts serveur. */
export function verbrauchFuer(typ, fahrzeug, cfg = {}) {
  const vf = fahrzeug && +fahrzeug.verbrauch;
  if (vf > 0) return vf;
  if (typ === "bus") return +cfg.bus > 0 ? +cfg.bus : 12;
  return +cfg.auto > 0 ? +cfg.auto : 8;
}

/** Vorschlag € = km × verbrauch/100 × preis — arrondi AU CENTIME (comme round(…,2) SQL). */
export function betragVorschlag(km, verbrauchL100, preisEurL) {
  if (km == null || !(verbrauchL100 > 0) || !(preisEurL > 0)) return null;
  return rund2(km * verbrauchL100 / 100 * preisEurL);
}

/** Mehr-km d'un détour : (start→umweg) + (umweg→ziel) − trajet direct, jamais négatif. */
export function umwegMehrKm(kmStartUmweg, kmUmwegZiel, kmDirekt) {
  if (kmStartUmweg == null || kmUmwegZiel == null || kmDirekt == null) return null;
  return rund1(Math.max(0, kmStartUmweg + kmUmwegZiel - kmDirekt));
}

// ---------- Validation du Stepper (5 étapes, cahier §1) ----------
export const umwegGueltig = (u) => !!(u && clean(u.adresse) && clean(u.grund));

/** null = étape valide, sinon clé du message d'erreur (tt). */
export function schrittFehler(schritt, e) {
  const x = e || {};
  if (schritt === 1) {
    if (x.besonderheit) return clean(x.besonderheitGrund) ? null : "Besonderheit: Grund ist Pflicht";
    return x.schichtId ? null : "Bitte Schicht wählen.";
  }
  if (schritt === 2) return clean(x.startAdresse) ? null : "Startadresse angeben";
  if (schritt === 3) {
    const alle = x.umwege || [];
    return alle.every(umwegGueltig) ? null : "Jeder Umweg braucht Adresse und Grund";
  }
  if (schritt === 4) return (x.fahrzeugTyp === "auto" || x.fahrzeugTyp === "bus") ? null : "Fahrzeugtyp wählen";
  return null; // ⑤ récap : l'envoi revalide 1–4
}

/** Première étape encore invalide (pour reprendre un brouillon au bon endroit). */
export function ersteOffeneStufe(entwurf) {
  for (let s = 1; s <= 4; s++) if (schrittFehler(s, entwurf)) return s;
  return 5;
}

// ---------- Saldo (dérivé des bewegungen — jamais stocké côté KV) ----------
export function saldoAus(bewegungen) {
  return rund2((bewegungen || []).reduce((s, b) => s + (+b.betrag || 0), 0));
}

/** Différence Tankbeleg (sens serveur : beleg − gesendet ; négatif = dette MA). */
export function belegDifferenz(belegBetrag, betragGesendet) {
  return rund2((+belegBetrag || 0) - (+betragGesendet || 0));
}

// ---------- OCR (amendement 17.07.2026) : lecture du montant ----------
//  Un VORSCHLAG, jamais appliqué automatiquement. Heuristique :
//  1) lignes à mot-clé (Summe/Gesamt/Total/Betrag/Zu zahlen/Brutto/EUR),
//  2) sinon le plus grand montant plausible (0,5 € … 500 €) du texte.
const BETRAG_RE = /(\d{1,4})[.,](\d{2})(?!\d)/g;
const KEYWORD_RE = /(summe|gesamt|total|betrag|zu zahlen|brutto|zahlen|eur|€)/i;

function betraegeAus(zeile) {
  const out = [];
  let m;
  BETRAG_RE.lastIndex = 0;
  while ((m = BETRAG_RE.exec(zeile))) out.push(+(m[1] + "." + m[2]));
  return out;
}

export function ocrBetragAusText(text) {
  const zeilen = String(text || "").split(/\r?\n/);
  const plausibel = (x) => x >= 0.5 && x <= 500;
  // 1) lignes à mot-clé — on prend le plus grand montant de ces lignes.
  const mitKeyword = zeilen.filter((z) => KEYWORD_RE.test(z)).flatMap(betraegeAus).filter(plausibel);
  if (mitKeyword.length) return rund2(Math.max(...mitKeyword));
  // 2) repli : plus grand montant plausible du texte entier.
  const alle = zeilen.flatMap(betraegeAus).filter(plausibel);
  return alle.length ? rund2(Math.max(...alle)) : null;
}

// ---------- Récapitulatif itinéraire (étape ⑤ + carte Anfrage) ----------
export function routenPunkte(entwurf) {
  const e = entwurf || {};
  const pts = [];
  if (clean(e.startAdresse)) pts.push({ art: "start", adresse: clean(e.startAdresse) });
  for (const u of e.umwege || [])
    if (umwegGueltig(u)) pts.push({ art: "umweg", adresse: clean(u.adresse), grund: clean(u.grund) });
  if (clean(e.zielAdresse)) pts.push({ art: "ziel", adresse: clean(e.zielAdresse) });
  return pts;
}
