// ============================================================
//  M3 · 28.11.2026 — CE QUI N'EST PAS COUVERT PAR UN TANKBELEG (décision de la propriétaire, 28.11).
//  Question : « Ersetzen d'un Tankbeleg : quel montant compte, celui saisi par le manager ou celui du
//  Mitarbeiter ? ». Réponse : « Le montant qui n'a pas encore de tankbeleg … c'est ce qui n'est pas
//  comblé qui doit être comblé ».
//  Le modèle réel (repository.js) : UNE Anfrage → UNE Transaktion (annehmen) → UN Beleg (belegEinreichen
//  remplace la case de la transaction), qui peut porter PLUSIEURS pièces (Multitank, Nachreichen : leurs
//  montants s'additionnent dans `belegBetrag`, aucun montant par pièce n'est gardé).
//  Ce que la clé fait (read_from["kraftstoff:beleg_teilannahme_1128"] = "an" ; absent/autre : AUS, l'app
//  d'aujourd'hui à l'octet) :
//   ① le NON-COUVERT d'une Anfrage = le montant libéré (belegBasis) moins les Belege des AUTRES
//     transactions de la même Anfrage (aucun aujourd'hui : une seule transaction) ;
//   ② « ersetzen » (dépôt stellvertretend) : le nouveau Beleg prend la place de TOUT l'ancien ; son montant
//     (celui saisi par le manager, obligatoire depuis 20261127150000) devient le montant du Beleg, et
//     l'écart (règle tankbeleg_differenz inchangée) se calcule sur le non-couvert ; seul le delta avec ce
//     qui est déjà au compte part, en UNE écriture « korrektur » (même mécanique que le Nachreichen) ;
//   ③ le Mitarbeiter voit le reste non couvert tant qu'il peut encore le couvrir (Beleg « fehlt » ou
//     « eingereicht » : nouveau Beleg ou Nachreichen).
//  « Tout refuser » = le refus existant (belegAblehnen.js : le Beleg entier, toutes ses pièces).
//   ④ « Accepter une partie » (décision du coordinateur Q1, 28.11) : sur un Beleg à plusieurs pièces, le manager
//     (droits du refus) coche les pièces acceptées et saisit le montant accepté (> 0, ≤ montant du Beleg) ; les
//     autres sont refusées avec un des 5 motifs (protocole serveur 20261128400200, entrée dans `ablehnungen[]`).
//     Le Beleg est « geprueft » au montant accepté — l'écart suit la règle de la Prüfung, inchangée ; le reste
//     non couvert reste OUVERT : le Mitarbeiter le voit et peut le couvrir par Nachreichen même après la Prüfung
//     (le Beleg repart « eingereicht » pour une nouvelle Prüfung).
//   ⑤ Ersetzen (Q3) : l'OCR de l'ancienne pièce passe dans l'historique de la pièce remplacée (`ersetzteDateien`) ;
//     le Beleg courant ne porte plus que celui de la nouvelle pièce (aucun : le dépôt stellvertretend ne lit pas).
//  Fichier PUR, sauf `teilannahmeProtokollieren` (l'appel RPC).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { zahlAusDe } from "../../lib/format.js";   // P1 23.12 : « 1.250 » se lisait 1,25 et passait sous le montant du Beleg
import { rund2, belegBasis, belegDifferenz } from "./logic.js";
import { verbuchtVon, ablehnbar, ablehnungFehler } from "./belegAblehnen.js";

export const BELEG_TEILANNAHME_SCHALTER = "kraftstoff:beleg_teilannahme_1128";
export function belegTeilannahmeAn() { try { return schalterAn(BELEG_TEILANNAHME_SCHALTER) === true; } catch { return false; } }

const DECKT = new Set(["eingereicht", "geprueft"]);
const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);

/** ① Le montant libéré de la transaction : la base que porte la case du Beleg (belegBasis, la même que la Prüfung
 *  et que la garde 20261111429400), sinon celle de belegEinreichen (betragFreigegeben de l'Anfrage, sinon tx.betrag). */
export function freigabeBasis(anfrage, tx, beleg = null) {
  if (beleg && (beleg.betragAusgezahlt != null || beleg.betragGesendet != null)) return rund2(belegBasis(beleg));
  const f = zahl(anfrage && anfrage.betragFreigegeben);
  if (f != null) return rund2(f);
  return rund2(zahl(tx && tx.betrag) || 0);
}

/** ① Le NON-COUVERT : ce qui, de l'Anfrage de `tx`, n'a pas encore de Tankbeleg — hors le Beleg `ohneBelegId`
 *  (celui qu'on remplace). Les Belege des autres transactions de la même Anfrage comptent s'ils sont déposés
 *  ou geprüft. Jamais négatif. Pure. */
export function nichtGedeckt(S, tx, { ohneBelegId = null } = {}) {
  if (!tx) return 0;
  const a = ((S && S.anfragen) || []).find((x) => x && x.id === tx.anfrageId) || null;
  const eigen = ((S && S.belege) || []).find((b) => b && b.transaktionId === tx.id && !b.geloescht) || null;
  const basis = freigabeBasis(a, tx, eigen);
  const txIds = new Set(((S && S.transaktionen) || []).filter((t) => t && t.anfrageId === tx.anfrageId).map((t) => t.id));
  const gedeckt = ((S && S.belege) || [])
    .filter((b) => b && !b.geloescht && txIds.has(b.transaktionId) && b.id !== ohneBelegId && DECKT.has(b.status))
    .reduce((s, b) => s + (zahl(b.belegBetrag) || 0), 0);
  return Math.max(rund2(basis - gedeckt), 0);
}

/** ② L'état après un « ersetzen » sous la clé. `alt` = le Beleg remplacé (eingereicht), `betrag` = le montant saisi
 *  par le manager (> 0), `gesperrt` = l'avance déjà tranchée (vorschussAbgeschlossen : rien ne bouge au compte).
 *  `archivEintrag` = { am, grund, protokollId, aktion } de chaque pièce remplacée (`ersetzteDateien`, comme AUS).
 *  Rend { S, beleg, referenz, delta, maId }. Le Beleg garde son id et sa transaction ; le montant d'avant est dans
 *  le protocole serveur (colonne `vorher`), pas dans state:fuelreq. Pure. */
export function ersetzenAnwenden(S, { transaktionId, dateiId, sha256, marke, archivEintrag = {}, betrag, gesperrt = false, bewegungId, jetzt = new Date().toISOString() }) {
  const belege = (S && S.belege) || [];
  const alt = belege.find((b) => b && b.transaktionId === transaktionId);
  if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");
  const tx = ((S && S.transaktionen) || []).find((t) => t && t.id === transaktionId) || null;
  const a = tx ? ((S && S.anfragen) || []).find((x) => x && x.id === tx.anfrageId) || null : null;
  const maId = (tx && tx.maId) || (a && a.maId) || null;
  const referenz = nichtGedeckt(S, tx || { id: transaktionId, anfrageId: null }, { ohneBelegId: alt.id });
  const verbucht = rund2(verbuchtVon(alt));
  const neuDiff = gesperrt ? verbucht : Math.min(belegDifferenz(betrag, referenz), 0);
  const delta = rund2(neuDiff - verbucht);
  // ⑤ l'OCR décrivait les pièces remplacées (ses tickets nomment des noms de fichier, pas des ids) : il part, entier,
  //   avec la première d'entre elles — rien n'est effacé ; le Beleg courant n'en porte plus.
  const ocrAlt = {};
  if (alt.ocrBetrag != null) ocrAlt.ocrBetrag = alt.ocrBetrag;
  if (alt.ocrStatus != null) ocrAlt.ocrStatus = alt.ocrStatus;
  if (Array.isArray(alt.ocrTickets) && alt.ocrTickets.length) ocrAlt.ocrTickets = alt.ocrTickets;
  if (Array.isArray(alt.ocrNichtGelesen) && alt.ocrNichtGelesen.length) ocrAlt.ocrNichtGelesen = alt.ocrNichtGelesen;
  const archiv = (alt.dateien && alt.dateien.length ? alt.dateien : [alt.dateiId]).filter(Boolean)
    .map((d, i) => ({ dateiId: d, ...archivEintrag, ...(i === 0 ? ocrAlt : {}) }));   // comme l'ersetzen AUS (belegStellvertretend.js), plus l'OCR d'avant
  const beleg = { ...alt, dateiId, dateien: [dateiId], dateienSha256: [sha256], stellvertretend: marke,
    ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv], belegBetrag: rund2(betrag), verbuchtDifferenz: neuDiff,
    ocrBetrag: null, ocrStatus: null, ocrTickets: [], ocrNichtGelesen: [] };
  const S2 = { ...S, belege: belege.map((b) => (b === alt ? beleg : b)),
    bewegungen: delta !== 0 && maId
      ? [...((S && S.bewegungen) || []), { id: bewegungId, maId, betrag: delta, grund: "korrektur", refId: alt.id,
          notiz: "Tankbeleg im Auftrag ersetzt: Differenz neu berechnet", createdAt: jetzt }]
      : ((S && S.bewegungen) || []) };
  return { S: S2, beleg, referenz, delta, maId };
}

/** ③ Ce que le Mitarbeiter voit : le reste de SON Anfrage sans Tankbeleg, tant qu'il peut encore le couvrir
 *  (case « fehlt » d'une Anfrage libérée, ou Beleg « eingereicht » plus bas que le libéré → Nachreichen).
 *  `a` = l'Anfrage de MeineAnfragen (a.beleg, a.transaktion, a.betragFreigegeben). null sinon. Pure. */
export function offenOhneBeleg(a) {
  const b = a && a.beleg;
  if (!b || !a.transaktion || b.geloescht || b.direkt) return null;
  const basis = freigabeBasis(a, a.transaktion, b);
  if (b.status === "fehlt") return basis > 0 ? basis : null;
  if (b.status !== "eingereicht" && !teilOffen(b)) return null;   // ④ geprüft par Teilannahme : le reste reste ouvert
  const rest = rund2(basis - (zahl(b.belegBetrag) || 0));
  return rest > 0 ? rest : null;
}

// ============================================================
//  ④ TEILANNAHME (Q1) — pur, sauf l'appel RPC.
// ============================================================
export const TEILANNAHME_MIN_DATEIEN = 2;
export const dateienVon = (b) => (b ? (b.dateien && b.dateien.length ? b.dateien : [b.dateiId]) : []).filter(Boolean);

/** Le Beleg se prête-t-il à une Teilannahme ? (comme le refus, et au moins deux pièces) */
export function teilannehmbar(b) { return ablehnbar(b) && dateienVon(b).length >= TEILANNAHME_MIN_DATEIEN; }

/** La dernière entrée de refus, si c'est une Teilannahme. */
export function letzteTeilannahme(b) {
  const l = b && Array.isArray(b.ablehnungen) && b.ablehnungen.length ? b.ablehnungen[b.ablehnungen.length - 1] : null;
  return l && l.teilannahme ? l : null;
}

/** Le reste d'une Teilannahme est-il encore ouvert (Beleg « geprueft » plus bas que sa base) ? Même règle que la
 *  garde serveur kraftstoff_beleg_teil_nachreichen. */
export function teilOffen(b) {
  if (!b || b.status !== "geprueft" || !letzteTeilannahme(b)) return false;
  return (zahl(b.belegBetrag) || 0) < belegBasis(b) - 0.005;
}

/** Les fautes du dialogue (vide = on peut confirmer). Pure. */
export function teilannahmeFehler({ beleg = null, angenommen = [], betrag = null, grund = "", kommentar = "" } = {}) {
  const fehler = ablehnungFehler({ grund, kommentar });
  const alle = dateienVon(beleg);
  const ang = [...new Set((angenommen || []).filter(Boolean))];
  if (!ang.length || ang.length >= alle.length || ang.some((d) => !alle.includes(d)))
    fehler.push({ feld: "angenommen", text: "Mindestens eine Datei annehmen — und nicht alle (sonst prüfen oder ablehnen)" });
  const v = typeof betrag === "number" ? betrag : (zahlAusDe(betrag) ?? NaN);
  const max = zahl(beleg && beleg.belegBetrag);
  if (!(Number.isFinite(v) && v > 0) || max == null || v > max + 0.005)
    fehler.push({ feld: "betrag", text: "Angenommener Betrag ist Pflicht (größer als 0, höchstens der Betrag des Belegs)" });
  return fehler;
}

/** L'ÉTAT APRÈS LA TEILANNAHME. `prot` = la réponse de la porte serveur. Le Beleg garde son id, ses seules pièces
 *  acceptées, le montant accepté, et passe « geprueft » ; l'écart suit la règle de la Prüfung (belegPruefen) ; le delta
 *  avec ce qui est au compte part en UNE « korrektur ». Les pièces refusées, le montant d'avant et le motif partent dans
 *  `ablehnungen[]` (entrée `teilannahme: true`, jamais effacée — garde trg_13). L'OCR reste sur le Beleg (ses tickets
 *  nomment des fichiers, pas des pièces). L'Anfrage est close comme par la Prüfung. Pure. */
export function teilannahmeAnwenden(S, { belegId, angenommen, betrag, grund, kommentar, prot, bearbeiter = null, gesperrt = false,
  dateienSha256 = [], bewegungId, jetzt = new Date().toISOString() }) {
  const b = ((S && S.belege) || []).find((x) => x && x.id === belegId);
  if (!b) throw new Error("Tankbeleg nicht gefunden");
  const tx = ((S && S.transaktionen) || []).find((t) => t && t.id === b.transaktionId) || null;
  const a = tx ? ((S && S.anfragen) || []).find((x) => x && x.id === tx.anfrageId) || null : null;
  const maId = (tx && tx.maId) || (a && a.maId) || (prot && prot.mitarbeiterId) || null;
  const alle = dateienVon(b);
  const ang = alle.filter((d) => (angenommen || []).includes(d));
  const weg = alle.filter((d) => !ang.includes(d));
  const final = rund2((zahlAusDe(betrag) ?? NaN));
  const verbucht = rund2(verbuchtVon(b));
  const neu = gesperrt ? verbucht : Math.min(rund2(final - belegBasis(b)), 0);
  const delta = rund2(neu - verbucht);
  const eintrag = { protokollId: prot.id, grund, kommentar: String(kommentar).trim(), am: prot.am || jetzt, von: bearbeiter || null,
    rolle: prot.rolle || null, eingereichtAm: b.createdAt || null, teilannahme: true, angenommen: ang, dateiId: weg[0] || null, dateien: weg,
    belegBetrag: b.belegBetrag == null ? null : b.belegBetrag, betragAngenommen: final, verbuchtDifferenz: verbucht, kontoKorrektur: delta };
  const beleg = { ...b, dateiId: ang[0] || null, dateien: ang, dateienSha256: Array.isArray(dateienSha256) ? dateienSha256 : [],
    belegBetrag: final, status: "geprueft", geprueftVon: bearbeiter || null, geprueftAm: jetzt, verbuchtDifferenz: neu,
    ablehnungen: [...(Array.isArray(b.ablehnungen) ? b.ablehnungen : []), eintrag] };
  const S2 = { ...S,
    belege: (S.belege || []).map((x) => (x === b ? beleg : x)),
    anfragen: (S.anfragen || []).map((x) => (a && x && x.id === a.id ? { ...x, status: "abgeschlossen" } : x)),
    bewegungen: delta !== 0 && maId
      ? [...(S.bewegungen || []), { id: bewegungId, maId, betrag: delta, grund: "korrektur", refId: b.id,
          notiz: `Teilannahme (${grund}): Differenz neu berechnet`, createdAt: jetzt }]
      : (S.bewegungen || []) };
  return { S: S2, beleg, eintrag, anfrage: a, maId, korrektur: delta, rest: Math.max(rund2(belegBasis(b) - final), 0) };
}

/** Le texte de la cloche au Mitarbeiter (le motif, jamais le commentaire libre). */
export function teilMeldungText(grund) { return `Dein Tankbeleg wurde teilweise angenommen — ein Teil abgelehnt: ${grund}. Den Rest bitte nachreichen.`; }

/** La porte serveur. Rend { id, am, mitarbeiterId, rolle, grund, verbuchtDifferenz, teilannahme, schon }. */
export async function teilannahmeProtokollieren({ belegId, angenommen, betrag, grund, kommentar }) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_beleg_teilannahme_protokollieren",
    { p_beleg_id: belegId, p_angenommen: angenommen, p_betrag: (zahlAusDe(betrag) ?? NaN), p_grund: grund, p_kommentar: String(kommentar || "").trim() });
  if (error) throw new Error(error.message || "Teilannahme abgelehnt");
  return data;
}
