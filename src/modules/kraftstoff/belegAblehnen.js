// ============================================================
//  M3 · 28.11.2026 — LE TANKBELEG REFUSÉ (« Beleg ablehnen »).
//  Le Kraftstoff-Manager refuse un Beleg déposé et pas encore geprüft : motif (liste fermée) et
//  commentaire (≥ 10 caractères) obligatoires. Le Beleg n'est JAMAIS supprimé : ses pièces, son
//  montant et sa trace partent dans `ablehnungen[]` du même Beleg, qui redevient « fehlt » — le
//  Mitarbeiter (ou le manager, stellvertretend) dépose un nouveau Beleg sur la même transaction.
//  Interrupteur read_from["kraftstoff:beleg_ablehnen"] = "an" ; absent/autre : AUS, aucun bouton,
//  la porte serveur refuse — l'app d'aujourd'hui.
//  Protocole serveur EN AJOUT SEUL : migration 20261128180000_kraftstoff_beleg_ablehnen.sql.
//  Fiche : docs/schalter/kraftstoff-beleg-ablehnen.md
//
//  Ordre du geste (repository.js `belegAblehnen`) : ① porte serveur
//  `kraftstoff_beleg_ablehnen_protokollieren` (droit, motif, commentaire, statut, paie) → ligne de
//  protocole ; ② écriture KV de state:fuelreq (`ablehnungAnwenden`, l'entrée cite la ligne — la
//  garde serveur refuse une entrée sans ligne et une entrée qui s'efface) ; ③ cloche + push au MA.
//  Ce fichier est PUR, sauf `ablehnungProtokollieren` (l'appel RPC).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { rund2, belegBasis, belegDifferenz } from "./logic.js";
import { darfSchreiben } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

export const BELEG_ABLEHNEN_SCHALTER = "kraftstoff:beleg_ablehnen";
export function belegAblehnenAn() { try { return schalterAn(BELEG_ABLEHNEN_SCHALTER) === true; } catch { return false; } }

/** Les motifs — EXACTEMENT ceux de la propriétaire, et ceux de la porte serveur (kba_grund). */
export const ABLEHNUNG_GRUENDE = Object.freeze(["unleserlich", "falsche Transaktion", "Betrag oder Datum passt nicht", "doppelt", "Sonstiges"]);
/** A4 (24.12.2026) — le commentaire est facultatif : personne n'avait demandé « 10 signes ». Le serveur garde son contrôle (20261128180000, 20261128400200) :
 *  sans commentaire il reçoit « Ohne Kommentar », un mot court part derrière « Kommentar: ». Jamais une raison inventée. Même forme que lib/grundFrei.js. */
const SERVER_MIN = 10;
export const OHNE_KOMMENTAR = "Ohne Kommentar";
export const kommentarSatz = (k) => { const t = String(k ?? "").trim(); return !t ? OHNE_KOMMENTAR : t.length < SERVER_MIN ? `Kommentar: ${t}` : t; };

/** QUI refuse : le droit d'écrire « Kraftstoff » (celui de la Prüfung) ET kraftstoff.bearbeiten — Kraftstoff-Manager,
 *  Geschäftsführung, Administrator, comme le dépôt stellvertretend et comme la porte serveur. L'Einsatzleitung prüft à
 *  l'écran mais écrit state:fuelreq par SA part, où les montants des autres sont masqués : sa contre-écriture du compte
 *  partirait sans montant (dette fausse, banc pglite) — elle ne refuse donc pas. Pure (lit la table des droits si chargée). */
export function darfAblehnen(rolle, schreibRechte = null) {
  return darfSchreiben("kraftstoff", rolle, schreibRechte) && rechtOderStandard("kraftstoff.bearbeiten", rolle, ["master", "chefin", "kraftstoff"]);
}

/** Le Beleg peut-il être refusé ? (déposé, pas encore geprüft, issu d'une transaction, pas à la corbeille) */
export function ablehnbar(b) {
  return !!(b && b.status === "eingereicht" && b.transaktionId && !b.geloescht && !b.direkt);
}

/** Les fautes du dialogue (vide = on peut confirmer). Pure. */
export function ablehnungFehler({ grund = "" } = {}) {
  const fehler = [];
  if (!ABLEHNUNG_GRUENDE.includes(grund)) fehler.push({ feld: "grund", text: "Grund ist Pflicht" });
  return fehler;
}

/** Ce qui est déjà au compte pour CE Beleg (même règle que la Prüfung). */
export function verbuchtVon(b) {
  if (!b) return 0;
  return b.verbuchtDifferenz != null ? +b.verbuchtDifferenz || 0 : Math.min(belegDifferenz(b.belegBetrag, belegBasis(b)), 0);
}

const ts = (x) => { const t = Date.parse(x || ""); return Number.isFinite(t) ? t : null; };

/** PAIE — la différence de ce Beleg (dette < 0) est-elle peut-être déjà passée dans une retenue sur
 *  salaire (Lohnabzug vorgeschlagen/bestätigt) ou une Aufrechnung posées DEPUIS son dépôt ? Alors le
 *  refus n'est pas codé : la reprise d'une écriture de paie est une décision de la propriétaire.
 *  Rend null (rien ne bloque) ou { grund, text }. Même règle que la porte serveur. Pure. */
export const LOHN_SPERRE_TEXT = "Die Differenz dieses Belegs ist bereits in einem Lohnabzug oder einer Aufrechnung — Ablehnen erst nach Klärung mit der Lohnbuchhaltung";
export function lohnSperre(S, b, maId) {
  if (!(verbuchtVon(b) < 0) || !maId) return null;
  const seit = ts(b.createdAt);
  const danach = (x) => seit == null || ts(x) == null || ts(x) >= seit;
  const lz = ((S && S.lohnabzuege) || []).find((l) => l && l.maId === maId && (l.status === "vorgeschlagen" || l.status === "bestaetigt")
    && danach(l.vorgeschlagenAm || l.createdAt));
  if (lz) return { grund: "lohnabzug", text: LOHN_SPERRE_TEXT };
  const bw = ((S && S.bewegungen) || []).find((w) => w && w.maId === maId && (w.grund === "aufrechnung" || w.grund === "lohnabzug") && danach(w.createdAt));
  if (bw) return { grund: bw.grund, text: LOHN_SPERRE_TEXT };
  return null;
}

/** L'ÉTAT APRÈS LE REFUS. `S` = state:fuelreq normalisé, `prot` = la réponse de la porte serveur.
 *  Le Beleg garde son id et sa transaction, redevient « fehlt » (aucun montant, aucune pièce, rien
 *  au compte) ; tout ce qu'il portait part, intact, dans `ablehnungen[]`. La différence déjà portée
 *  au compte (`verbuchtDifferenz` < 0) est reprise par UNE contre-écriture « korrektur » (même
 *  mécanique que la Prüfung : refId = Beleg) — un Beleg refusé ne laisse aucune dette. L'Anfrage
 *  « beleg_erhalten » revient à « angenommen » (FREIGEGEBEN — BELEG FEHLT). Pure. */
export function ablehnungAnwenden(S, { belegId, grund, kommentar, prot, bearbeiter = null, jetzt = new Date().toISOString(), bewegungId }) {
  const b = (S.belege || []).find((x) => x && x.id === belegId);
  if (!b) throw new Error("Tankbeleg nicht gefunden");
  const tx = (S.transaktionen || []).find((t) => t && t.id === b.transaktionId) || null;
  const a = tx ? (S.anfragen || []).find((x) => x && x.id === tx.anfrageId) || null : null;
  const maId = (tx && tx.maId) || (a && a.maId) || (prot && prot.mitarbeiterId) || null;
  const verbucht = rund2(verbuchtVon(b));
  const delta = verbucht < 0 ? rund2(-verbucht) : 0;
  const eintrag = {
    protokollId: prot.id, grund, kommentar: kommentarSatz(kommentar), am: prot.am || jetzt, von: bearbeiter || null, rolle: prot.rolle || null,
    eingereichtAm: b.createdAt || null, dateiId: b.dateiId || null, dateien: (b.dateien && b.dateien.length ? b.dateien : [b.dateiId]).filter(Boolean),
    dateienSha256: Array.isArray(b.dateienSha256) ? b.dateienSha256 : [], belegBetrag: b.belegBetrag == null ? null : b.belegBetrag,
    ocrBetrag: b.ocrBetrag == null ? null : b.ocrBetrag, ocrTickets: Array.isArray(b.ocrTickets) ? b.ocrTickets : [],
    baustellen: Array.isArray(b.baustellen) ? b.baustellen : [], trajektReal: b.trajektReal || "", kmStand: b.kmStand == null ? null : b.kmStand,
    tankstelle: b.tankstelle || "", verbuchtDifferenz: verbucht, kontoKorrektur: delta,
    ...(b.stellvertretend && typeof b.stellvertretend === "object" ? { stellvertretend: b.stellvertretend } : {}),
  };
  const rest = { ...b };
  for (const k of ["ergaenzungIds", "differenzGesperrt"]) delete rest[k];
  const neu = { ...rest, dateiId: null, dateien: [], dateienSha256: [], belegBetrag: null, ocrBetrag: null, ocrStatus: null, ocrTickets: [],
    ocrNichtGelesen: [], status: "fehlt", verbuchtDifferenz: 0, clientRequestId: null, doppelFreigabeId: null, baustellen: [],
    trajektReal: "", kmStand: null, tankstelle: "",
    // la marque « im Auftrag » ne s'efface pas (garde 20261127140000) : elle dit désormais le Beleg d'AVANT
    ...(b.stellvertretend && typeof b.stellvertretend === "object" ? { stellvertretend: { ...b.stellvertretend, abgelehnt: true } } : {}),
    ablehnungen: [...(Array.isArray(b.ablehnungen) ? b.ablehnungen : []), eintrag] };
  const S2 = { ...S,
    belege: (S.belege || []).map((x) => (x === b ? neu : x)),
    anfragen: (S.anfragen || []).map((x) => (a && x && x.id === a.id && x.status === "beleg_erhalten" ? { ...x, status: "angenommen", updatedAt: jetzt } : x)),
    bewegungen: delta > 0 && maId
      ? [...(S.bewegungen || []), { id: bewegungId, maId, betrag: delta, grund: "korrektur", refId: b.id,
          notiz: `Tankbeleg abgelehnt (${grund}): Differenz zurückgebucht`, createdAt: jetzt }]   // R1 28.11 : aucun montant dans la note — `betrag` est masqué à l'Einsatzleitung (einsatzleitung_ohne), `notiz` ne l'est pas
      : (S.bewegungen || []) };
  return { S: S2, beleg: neu, eintrag, anfrage: a, maId, korrektur: delta };
}

/** Ce qu'un nouveau dépôt garde du Beleg refusé (repository.js `belegEinreichen`) : la trace des refus,
 *  les fichiers remplacés (garde 20261127140000) et la marque d'avant si le nouveau dépôt n'en porte pas.
 *  Rien d'autre — surtout PAS le montant du Beleg refusé. {} hors refus (AUS : rien ne change). Pure. */
export function ablehnungErbe(alt, neueMarke = null) {
  if (!alt || alt.status !== "fehlt" || !Array.isArray(alt.ablehnungen) || !alt.ablehnungen.length) return {};
  return { ablehnungen: alt.ablehnungen,
    ...(Array.isArray(alt.ersetzteDateien) && alt.ersetzteDateien.length ? { ersetzteDateien: alt.ersetzteDateien } : {}),
    ...(alt.stellvertretend && typeof alt.stellvertretend === "object" && !neueMarke ? { stellvertretend: alt.stellvertretend } : {}) };
}

/** La dernière Ablehnung d'un Beleg, ou null. */
export function letzteAblehnung(b) {
  const l = b && Array.isArray(b.ablehnungen) ? b.ablehnungen : [];
  return l.length ? l[l.length - 1] : null;
}

/** Le texte de la notification (cloche + push) — le motif seulement, jamais le commentaire libre. */
export function meldungText(grund) { return `Dein Tankbeleg wurde abgelehnt: ${grund}. Bitte neuen Beleg hochladen.`; }

/** La porte serveur. Rend { id, am, mitarbeiterId, rolle, grund, verbuchtDifferenz, schon }. */
export async function ablehnungProtokollieren({ belegId, grund, kommentar }) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_beleg_ablehnen_protokollieren",
    { p_beleg_id: belegId, p_grund: grund, p_kommentar: kommentarSatz(kommentar) });
  if (error) throw new Error(error.message || "Ablehnung abgelehnt");
  return data;
}
