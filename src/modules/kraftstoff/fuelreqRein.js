// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026, OUI M4 …zv0x) — LES NORMALISEURS PURS DE state:fuelreq.
//  Déplacés de kraftstoff/repository.js (norm l.115, leitstand l.1228, verbrauchRegeln l.1091,
//  rueckzahlungAmVon / rueckzahlungStatusVon l.3257) SANS changement : le repository les importe, et
//  l'edge ks-schaetz-waechter les importe aussi. Une seule source, aucun second calcul.
//  AUCUN import du navigateur : seulement la règle (verbrauchSchaetzung.js, wegToleranz.js).
//  Banc d'égalité avant/après : src/__tests__/t40/ks-normaliseurs-gleich.test.js.
// ============================================================
import { VERBRAUCH_SCHWELLE_STANDARD } from "./verbrauchSchaetzung.js";
import { wegToleranzWert } from "./wegToleranz.js";

export const LEER = { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [],
  rueckzahlungen: [], lohnabzuege: [], belegverluste: [] };
// 03.09.2026 · R15/A7 — un magasin abîmé ne fait plus exploser les portes (voir repository.js l.105).
export const ALS_LISTE = (x) => (Array.isArray(x) ? x : []);
export const LISTEN = ["anfragen", "transaktionen", "belege", "bewegungen", "chats",
  "rueckzahlungen", "lohnabzuege", "belegverluste"];
export const norm = (s) => {
  const o = { ...LEER, ...(s && typeof s === "object" && !Array.isArray(s) ? s : {}) };
  for (const k of LISTEN) o[k] = ALS_LISTE(o[k]);
  o.konten = (o.konten && typeof o.konten === "object" && !Array.isArray(o.konten)) ? o.konten : {};
  return o;
};

/** HOTFIX bureau ③ (11.11) — le jour où l'argent est REVENU (la réclamation
 *  « erledigt » la plus récente), pour ranger la Rückgabe ; `null` sinon. */
export function rueckzahlungAmVon(S, anfrageId) {
  const am = ((S && S.rueckzahlungen) || []).filter((r) => r && r.anfrageId === anfrageId && r.status === "erledigt" && r.erledigtAm)
    .map((r) => String(r.erledigtAm)).sort();
  return am.length ? am[am.length - 1] : null;
}

export function rueckzahlungStatusVon(S, anfrageId) {
  const rz = ((S && S.rueckzahlungen) || []).filter((r) => r && r.anfrageId === anfrageId);
  if (rz.some((r) => r.status === "offen")) return "offen";
  if (rz.some((r) => r.status === "erledigt")) return "erledigt";
  return null;
}

/** Le modèle de lecture du Leitstand, sur un S DÉJÀ normalisé (corps de repository.leitstand). */
export function leitstandAus(S) {
  const txVon = new Map(S.transaktionen.map((t) => [t.anfrageId, t]));
  // 04.09.2026 — la corbeille du Tankbeleg : le Leitstand ne montre pas ce qui a été retiré.
  const belegVon = new Map(S.belege.filter((b) => !b.geloescht).map((b) => [b.transaktionId, b]));
  const anfragen = S.anfragen.map((a) => {
    const transaktion = txVon.get(a.id) || null;
    return { ...a, transaktion, beleg: transaktion ? belegVon.get(transaktion.id) || null : null, rueckzahlungStatus: rueckzahlungStatusVon(S, a.id), rueckzahlungAm: rueckzahlungAmVon(S, a.id) };
  });
  // DEFAUT n248 — §4.3 : le Verlauf de la perte voyage avec le modèle de lecture.
  return { anfragen, transaktionen: S.transaktionen, belege: S.belege.filter((b) => !b.geloescht), bewegungen: S.bewegungen, konten: S.konten || {}, chats: S.chats || [],   // 25.12.2026 : « Kosten je Abteilung » zählt wie die Statistik, mit den Belegen
    rueckzahlungen: S.rueckzahlungen || [], lohnabzuege: S.lohnabzuege || [],
    belegverluste: S.belegverluste || [],
    // 04.09.2026 — le Papierkorb voyage AVEC le modèle de lecture du gestionnaire.
    tankbelegPapierkorb: (S.belege || [])
      .filter((b) => b.geloescht)
      .sort((a, b) => String(b.deletedAt || "").localeCompare(String(a.deletedAt || ""))) };
}

/** Les règles de l'alarme, sur un S DÉJÀ normalisé (corps de repository.verbrauchRegeln).
 *  Weg-Toleranz (24.10) : `wegToleranzWert` est la seule autorité du défaut ; 0 réglé = 0 voulu (S151-7). */
export function verbrauchRegelnAus(S) {
  const r = S.verbrauchRegeln || {};
  return { schwelleProzent: +r.schwelleProzent > 0 ? +r.schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD,
    wegToleranzProzent: wegToleranzWert(r),
    wegToleranzVon: r.wegToleranzVon || null, wegToleranzAm: r.wegToleranzAm || null,
    gesetztVon: r.gesetztVon || null, gesetztAm: r.gesetztAm || null };
}

// ---- Les véhicules de la Kraftstoff-Anfrage, backend « tables » (corps de repository.tablesFahrzeuge, l.2565) ----
// 03.11.2026 (audit serveur) : l'enum fahrzeug_status = verfuegbar, unterwegs, werkstatt, stillgelegt.
export const FAHRZEUG_AUSSER_DIENST = "stillgelegt";
// Test final 09.08 — `tuev_bis` fait partie de la projection (l'avertissement TÜV de la Kraftstoff-Anfrage).
export const FAHRZEUG_SPALTEN = "id,kennzeichen,typ,verbrauch_l_100km,status,aktueller_mitarbeiter_id,tuev_bis";
export const fahrzeugZeileAus = (f) => ({
  id: f.id, kennzeichen: f.kennzeichen, typ: f.typ,
  verbrauch: f.verbrauch_l_100km, status: f.status,
  mitarbeiterUuid: f.aktueller_mitarbeiter_id,
  tuevBis: f.tuev_bis || null,
});
