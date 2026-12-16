// ============================================================
//  V2 · AUSFÜHRUNG (T-A, 16.12.2026, vague 2) · vorpruefung.js — VALIDATION JUSTE AVANT APPLICATION (concept 14.3, 16.8 ; R15, R16, R19).
//  Juste avant d'envoyer une opération, l'appelant relit les VRAIS objets (droits, versions, disponibilités concurrentes) et
//  remet ici ce qu'il a lu. Ce module compare à l'état de départ du dossier et dit, opération par opération :
//   · gueltig      : rien n'a changé qui touche l'opération ;
//   · ungueltig    : un changement de prix (hors mandat), de date, de personne, de repli, de disponibilité ou de droit touche
//                    l'opération ou une opération dont elle dépend → l'autorisation concernée tombe (nouvel accord) ;
//   · konflikt     : la ressource est déjà tenue par un AUTRE dossier (la réservation fait foi dans le métier) ;
//   · nicht_gelesen: une source n'a pas pu être relue → on n'applique pas (CONTRAT §2 règle 1).
//  Un simple changement de libellé (16.8) garde preuves et accords. Une opération déjà confirmée n'est jamais « défaite » ici.
//  PUR : importe seulement le dossier (T-A, vague 1).
// ============================================================
import { mandatPruefen } from "../dossier/entscheidung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Les sortes de changement qui peuvent modifier le choix (14.3 point 2) ; « bezeichnung » n'en est pas (16.8). */
export const WESENTLICH = Object.freeze(["preis", "datum", "person", "rueckfall", "verfuegbarkeit", "recht", "menge"]);

/** Les opérations qui dépendent (transitivement, sans boucle) d'un ensemble d'opérations. */
export function abhaengige(operationen, ids) {
  const aus = new Set(ids);
  let gewachsen = true;
  while (gewachsen) {
    gewachsen = false;
    for (const o of operationen) if (!aus.has(o.id) && o.abhaengig.some((a) => aus.has(a))) { aus.add(o.id); gewachsen = true; }
  }
  return aus;
}

/**
 * @param dossier  dossier de décision (dossier/entscheidung.js), phase autorisiert / revalidierung / in_ausfuehrung
 * @param relesen  {
 *   quellen:     { name: "gelesen"|"nicht gelesen" }        relecture faite juste avant,
 *   versionen:   { name: version }                          versions relues (comparées à dossier.ausgang.versionen),
 *   aenderungen: [{ objekt, art, alt, neu }]                ce qui a changé sur un objet (art ∈ WESENTLICH ∪ {"bezeichnung"}),
 *   belegt:      { [objekt]: dossierId }                    qui tient la ressource maintenant (réservation métier),
 *   neuerBetrag: nombre | null                              total révisé (Testdaten dans les bancs ; sinon « nicht gemessen »)
 * }
 */
export function vorAnwendung(dossier, relesen = {}) {
  const ops = dossier.operationen.filter((o) => !["bestaetigt", "storniert", "abgelehnt"].includes(o.status));
  const nichtGelesen = Object.entries(relesen.quellen || {}).filter(([, z]) => z !== "gelesen").map(([k]) => k).sort();
  const versionWechsel = Object.entries(relesen.versionen || {})
    .filter(([k, v]) => dossier.ausgang.versionen[k] != null && txt(dossier.ausgang.versionen[k]) !== txt(v))
    .map(([k, v]) => ({ quelle: k, alt: dossier.ausgang.versionen[k], neu: v }));
  const ungueltig = new Map(), konflikt = [], hinweise = [];
  const markieren = (ids, grund) => { for (const id of abhaengige(dossier.operationen, ids)) if (ops.some((o) => o.id === id) && !ungueltig.has(id)) ungueltig.set(id, grund); };
  for (const a of relesen.aenderungen || []) {
    const art = txt(a.art);
    if (art === "bezeichnung") { hinweise.push(`Nur die Bezeichnung von ${txt(a.objekt)} hat sich geändert: Freigabe bleibt.`); continue; }
    if (!WESENTLICH.includes(art)) { hinweise.push(`Unbekannte Änderung „${art}“ an ${txt(a.objekt)}: neu prüfen.`); }
    const betroffen = ops.filter((o) => txt(o.ziel) === txt(a.objekt)).map((o) => o.id);
    if (art === "preis") {
      const m = mandatPruefen(dossier, relesen.neuerBetrag);
      if (m.zustand === "im_rahmen") { hinweise.push(`Preis von ${txt(a.objekt)} geändert, im Rahmen des Mandats.`); continue; }
      markieren(betroffen.length ? betroffen : ops.map((o) => o.id), `Preis geändert: ${m.text}`);
      continue;
    }
    markieren(betroffen, `${art === "verfuegbarkeit" ? "Nicht mehr verfügbar" : "Geändert"}: ${txt(a.objekt)} (${art}). Neue Freigabe nötig.`);
  }
  for (const o of ops) {
    const halter = relesen.belegt && relesen.belegt[txt(o.ziel)];
    if (halter && txt(halter) !== dossier.id) konflikt.push({ op: o.id, objekt: txt(o.ziel), durch: txt(halter), text: `${txt(o.ziel)} ist schon von einer anderen Entscheidung belegt. Alternative nötig.` });
  }
  for (const k of konflikt) markieren([k.op], k.text);
  const sperre = nichtGelesen.length ? `Quelle nicht gelesen: ${nichtGelesen.join(", ")}. Erst neu lesen.` : null;
  const gueltig = sperre ? [] : ops.filter((o) => !ungueltig.has(o.id)).map((o) => o.id);
  return {
    gueltig, ungueltig: [...ungueltig].map(([op, grund]) => ({ op, grund })), konflikt, versionWechsel, nichtGelesen, hinweise,
    neueFreigabe: ungueltig.size > 0, sperre,
    behalten: dossier.operationen.filter((o) => o.status === "bestaetigt").map((o) => o.id),
  };
}
