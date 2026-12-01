// ============================================================
//  M9 (01.12.2026) — HOTFIX « kraftstoff-mehrere-belege » : PLUSIEURS TANKBELEGE (« Teilbelege ») SUR UNE
//  MÊME Tankanfrage freigegeben (UNE transaction, UN Beleg — jamais un second Beleg par transaction).
//  Besoin de la propriétaire (confirmé) : tant que l'Anfrage n'est pas « abgeschlossen », le Mitarbeiter dépose
//  autant de tickets qu'il a fait de pleins ; chaque ticket part SÉPARÉMENT en Prüfung chez le Kraftstoff-Manager.
//  Le dépassement ne bloque jamais : le ticket arrive avec l'avertissement « übersteigt den freigegebenen Betrag »
//  et le manager tranche.
//  Interrupteur read_from["kraftstoff:mehrere_belege_1201"] = "an" (client ET serveur : migration
//  20261201005000_kraftstoff_mehrere_belege.sql) ; absent/autre : AUS, l'app d'aujourd'hui à l'octet.
//
//  MODÈLE (sous AN) : beleg.teile = [{ id, dateien[], dateienSha256[], betrag, ocrBetrag, ocrTickets[],
//  ocrNichtGelesen[], status "eingereicht"|"geprueft"|"abgelehnt", betragGeprueft, geprueftAm, geprueftVon,
//  ablehnung {grund, kommentar, am, von}, createdAt, clientRequestId, ueberzogen, kmStand, tankstelle }].
//  ARGENT (M9 01.12, suite revue M3) : `belegBetrag` du Beleg = Σ de ce qui COMPTE (Teil eingereicht : la saisie du MA ;
//  geprüft : betragGeprueft ; abgelehnt : 0) — exactement le Beleg unique d'aujourd'hui « déposé pour ce total ». À
//  CHAQUE geste (dépôt, Teil de plus, Prüfung, Ablehnung, réouverture) l'écart min(Σ − libéré, 0) est rebooké comme
//  aujourd'hui (dépôt : tankbeleg_differenz ; ensuite : korrektur du seul delta) : compte, Rückforderung et Lohnabzug
//  égaux à tout instant. La clôture appelle la Prüfung EXISTANTE (betragFinal = Σ geprüft) : elle ne rebooke plus rien.
//  Fichier PUR (sauf la lecture de la carte des interrupteurs).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { rund2, belegBasis } from "./logic.js";

export const MEHRERE_BELEGE_SCHALTER = "kraftstoff:mehrere_belege_1201";
export function mehrereBelegeAn() { try { return schalterAn(MEHRERE_BELEGE_SCHALTER) === true; } catch { return false; } }

export const UEBERZOGEN_TEXT = "übersteigt den freigegebenen Betrag";
export const TEIL_STATUS = Object.freeze(["eingereicht", "geprueft", "abgelehnt"]);
export const TEILE_SPERRE_TEXT = "Dieser Tankbeleg besteht aus mehreren Teilbelegen — bitte jeden Teilbeleg einzeln prüfen oder ablehnen und danach „Beleg abschließen“";
export const ABSCHLUSS_OFFEN_TEXT = "Beleg abschließen erst, wenn kein Teilbeleg mehr auf Prüfung wartet";
export const ANFRAGE_ZU_TEXT = "Die Anfrage ist abgeschlossen — kein weiterer Tankbeleg möglich";

const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);

/** Le Beleg porte-t-il des Teilbelege ? */
export function hatTeile(b) { return !!(b && Array.isArray(b.teile) && b.teile.length > 0); }

/** Ce qu'un Teil COMPTE contre le montant libéré : rien s'il est refusé ; le montant geprüft s'il l'est ; sinon la
 *  saisie du Mitarbeiter (l'autorité tant que la Prüfung n'a pas tranché ; l'OCR n'est qu'un Vorschlag). */
export function teilZaehlt(t) {
  if (!t || t.status === "abgelehnt") return 0;
  if (t.status === "geprueft") return zahl(t.betragGeprueft) || 0;
  return zahl(t.betrag) || 0;
}

/** Σ des montants geprüft (le montant de la clôture). */
export function summeGeprueft(b) {
  return rund2(((b && b.teile) || []).filter((t) => t && t.status === "geprueft").reduce((s, t) => s + (zahl(t.betragGeprueft) || 0), 0));
}

/** Σ de ce qui compte (refusés exclus). */
export function summeGezaehlt(b) { return rund2(((b && b.teile) || []).reduce((s, t) => s + teilZaehlt(t), 0)); }

/** Le montant libéré (la base de la Prüfung, belegBasis : betragAusgezahlt, sinon betragGesendet). */
export function freigegebenVon(b) { return rund2(belegBasis(b)); }

/** OFFEN = libéré − Σ(Teile non refusés). Peut être NÉGATIF (dépassement). */
export function offenBetrag(b) { return rund2(freigegebenVon(b) - summeGezaehlt(b)); }

/** Encore un Teil en attente de Prüfung ? */
export function teilWartet(b) { return ((b && b.teile) || []).some((t) => t && t.status === "eingereicht"); }

/** La clôture automatique : plus aucun Teil eingereicht ET Σ geprüft ≥ libéré. */
export function automatischAbschliessbar(b) {
  return hatTeile(b) && b.status === "eingereicht" && !teilWartet(b) && summeGeprueft(b) >= freigegebenVon(b) - 0.005;
}

/** « Beleg abschließen » à la main : Beleg eingereicht à Teile, aucun Teil eingereicht. */
export function abschliessbar(b) { return hatTeile(b) && b.status === "eingereicht" && !teilWartet(b); }

/** Le texte de l'état « offen » pour l'écran : « Offen: x € von y € » ou « überschritten um x € ». */
export function offenZeile(b, euro) {
  const o = offenBetrag(b);
  return o < 0 ? `überschritten um ${euro(-o)}` : `Offen: ${euro(o)} von ${euro(freigegebenVon(b))}`;
}

/** Un Teil neuf (eingereicht). `vorher` = la somme qui compte AVANT lui : le drapeau `ueberzogen` dit si, avec lui,
 *  la somme dépasse le montant libéré (le dépôt n'est JAMAIS refusé pour ça). */
export function teilNeu({ id, dateien, dateienSha256 = [], betrag, ocrBetrag = null, ocrTickets = [], ocrNichtGelesen = [],
  clientRequestId = null, kmStand = null, tankstelle = "", stellvertretend = null, basis, vorher = 0, jetzt }) {
  const b = rund2(+betrag || 0);
  return {
    id, dateien: [...new Set((dateien || []).filter(Boolean))], dateienSha256: [...new Set((dateienSha256 || []).filter(Boolean))],
    betrag: b, ocrBetrag: ocrBetrag == null ? null : rund2(ocrBetrag),
    ocrTickets: Array.isArray(ocrTickets) ? ocrTickets : [],
    ocrNichtGelesen: (Array.isArray(ocrNichtGelesen) ? ocrNichtGelesen : []).map((x) => ({ datei: (x && x.datei) || "", ticket: !!(x && x.ticket) })),
    status: "eingereicht", betragGeprueft: null, geprueftAm: null, geprueftVon: null,
    createdAt: jetzt, clientRequestId: clientRequestId || null,
    ueberzogen: rund2(vorher + b) > rund2(+basis || 0) + 0.005,
    kmStand: kmStand == null || kmStand === "" ? null : +kmStand,
    ...(String(tankstelle || "").trim() ? { tankstelle: String(tankstelle).trim() } : {}),
    ...(stellvertretend && typeof stellvertretend === "object" ? { stellvertretend } : {}),
  };
}

/** Les champs du Beleg DÉRIVÉS de ses Teile (pour que tout l'aval lise un Beleg cohérent, comme un Beleg unique) :
 *  dateien / dateienSha256 / ocrTickets = ceux des Teile NON refusés (un Teil refusé sort du Beleg, comme les pièces
 *  d'un refus d'aujourd'hui) ; ocrBetrag = Σ OCR des mêmes (Vorschlag) ; belegBetrag = Σ de ce qui compte. */
export function belegAusTeilen(b, teile) {
  const alle = teile || [];
  const gilt = alle.filter((t) => t && t.status !== "abgelehnt");
  const dateien = [...new Set(gilt.flatMap((t) => t.dateien || []))];
  const shas = [...new Set(gilt.flatMap((t) => t.dateienSha256 || []))];
  const ocr = gilt.filter((t) => t.ocrBetrag != null);
  const neu = { ...b, teile: alle, dateiId: dateien[0] || null, dateien, dateienSha256: shas,
    ocrTickets: gilt.flatMap((t) => (Array.isArray(t.ocrTickets) ? t.ocrTickets : [])),
    ocrBetrag: ocr.length ? rund2(ocr.reduce((s, t) => s + (+t.ocrBetrag || 0), 0)) : null };
  neu.ocrStatus = neu.ocrBetrag == null ? (b.ocrStatus || null) : (b.ocrStatus || "vorschlag");
  neu.belegBetrag = summeGezaehlt(neu);
  return neu;
}

/** M9 (01.12, suite revue M3) — l'écart PORTÉ AU COMPTE pour ce Beleg, la règle d'aujourd'hui : min(belegBetrag − libéré, 0),
 *  sauf avance tranchée (`gesperrt` : rien ne bouge, l'écart déjà porté reste). Rend { verbuchtDifferenz, delta }. Pure. */
export function teileUmbuchung(alt, neu, { gesperrt = false } = {}) {
  const verbucht = alt.verbuchtDifferenz != null ? rund2(+alt.verbuchtDifferenz || 0) : Math.min(rund2((+alt.belegBetrag || 0) - belegBasis(alt)), 0);
  const soll = gesperrt ? verbucht : Math.min(rund2((+neu.belegBetrag || 0) - belegBasis(neu)), 0);
  return { verbuchtDifferenz: soll, delta: rund2(soll - verbucht) };
}

/** Un Teil peut-il être (re)décidé ? Tant que le Beleg est « eingereicht » — y compris un Teil déjà geprüft ou
 *  abgelehnt, qui se corrige (après « Prüfung wieder öffnen » comme aujourd'hui). */
export function teilEntscheidbar(b, t) { return !!(b && t && b.status === "eingereicht"); }
