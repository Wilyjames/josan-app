// ============================================================
//  Logic Notation — fonctions PURES (testées).
//  P5 (§2.6, Wortlaut : « chaque Mitarbeiter doit pouvoir être noté »).
//  Miroir des tables public.ma_bewertung_ereignisse + public.stellungnahmen.
//    · La NOTE (zuverlaessigkeit) est une somme pondérée transparente
//      (Art. 22 DSGVO) : Startwert 100 + Σ delta, bornée [0,100].
//    · Note OBJECTIVE (composantes auto : taux bestätigt à temps +
//      ponctualité via check-in) montrée À CÔTÉ de la note manuelle (★ 0–5
//      des Stammdaten) — jamais visible du Mitarbeiter (§3.4, gate serveur).
//    · Stellungnahme : chantier + Mitarbeiter CONCERNÉ. Décision 08.08.2026
//      (Wilfrid) : « on doit manuellement trancher si c'est notre
//      Mitarbeiter qui a eu tort et dans ce cas sa note diminue. » Être
//      nommé dans une Stellungnahme n'est donc PAS une faute — c'est une
//      question ouverte. Tant que personne n'a tranché, la note ne bouge
//      pas d'un point. La décision est réversible : la retirer efface le
//      malus, parce qu'une note punie pour une faute non établie est pire
//      qu'une note trop douce.
// ============================================================
import { clean } from "../../lib/format.js";

export const NOTE_START = 100;

// Sources d'un événement de notation (miroir de l'enum bewertung_quelle).
// Enrichissement Wortlaut 19.07 (note de fiabilité, §2.6) : la fiabilité tient
// aussi compte des LN rendus en retard, des Tankbelege manquants et de la
// ponctualité des documents — composantes OBJECTIVES supplémentaires.
export const BEWERTUNG_QUELLE = [
  "stellungnahme", "ln_ablehnung", "bestaetigungs_quote", "puenktlichkeit", "manuell",
  "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
];
// Composantes OBJECTIVES (calculées automatiquement, pas la main humaine).
export const AUTO_QUELLEN = [
  "bestaetigungs_quote", "puenktlichkeit",
  "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
];

// Deltas par défaut (alignés sur app_config du migration P5).
export const DELTA_STANDARD = {
  stellungnahme: -5, ln_ablehnung: -3,
  ln_verspaetung: -3, tankbeleg_fehlt: -2, dokument_verspaetung: -2,
};

// Libellés lisibles des sources (Übersicht + détail « pourquoi »).
export const QUELLE_LABEL = {
  stellungnahme: "Stellungnahme", ln_ablehnung: "LN abgelehnt",
  bestaetigungs_quote: "Bestätigungs-Quote", puenktlichkeit: "Pünktlichkeit (Check-in)",
  manuell: "Manuell", ln_verspaetung: "LN verspätet abgegeben",
  tankbeleg_fehlt: "Tankbeleg fehlt", dokument_verspaetung: "Dokument verspätet",
};
export function quelleLabel(q) { return QUELLE_LABEL[q] || q || "—"; }

// Actions rapides « objectives » proposées dans la Noten-Übersicht (Dispo/Leitung).
export const OBJEKTIV_AKTIONEN = [
  { quelle: "ln_verspaetung", ic: "📄", label: "LN verspätet", delta: DELTA_STANDARD.ln_verspaetung },
  { quelle: "tankbeleg_fehlt", ic: "⛽", label: "Tankbeleg fehlt", delta: DELTA_STANDARD.tankbeleg_fehlt },
  { quelle: "dokument_verspaetung", ic: "🗂", label: "Dokument spät", delta: DELTA_STANDARD.dokument_verspaetung },
];

const clamp = (x) => Math.max(0, Math.min(100, x));

/** Somme pondérée bornée. `quellen` (optionnel) restreint aux sources voulues. */
export function noteSumme(ereignisse, { quellen } = {}, start = NOTE_START) {
  const liste = (ereignisse || []).filter((e) => !quellen || quellen.includes(e.quelle));
  const somme = liste.reduce((s, e) => s + (+e.delta || 0), 0);
  return clamp(start + somme);
}

/** Note GLOBALE (Zuverlässigkeit) d'un lot d'événements (toutes sources). */
export function zuverlaessigkeitWert(ereignisse, start = NOTE_START) {
  return noteSumme(ereignisse, {}, start);
}

/** Note OBJECTIVE (uniquement les composantes auto : bestätigt-Quote + Pünktlichkeit). */
export function objektiveNote(ereignisse, start = NOTE_START) {
  return noteSumme(ereignisse, { quellen: AUTO_QUELLEN }, start);
}

/** Note objective à partir de QUOTES brutes (0–100) — moyenne des composantes,
 *  avec le détail affichable. Utilisée pour le seed & l'affichage. */
export function objektiveNoteAusQuoten({ bestaetigtQuote, puenktlichkeitQuote } = {}) {
  const komponenten = [];
  if (bestaetigtQuote != null) komponenten.push({ key: "bestaetigt", label: "Bestätigt (fristgerecht)", quote: Math.round(bestaetigtQuote) });
  if (puenktlichkeitQuote != null) komponenten.push({ key: "puenktlich", label: "Pünktlichkeit (Check-in)", quote: Math.round(puenktlichkeitQuote) });
  const wert = komponenten.length
    ? Math.round(komponenten.reduce((s, k) => s + k.quote, 0) / komponenten.length)
    : null;
  return { wert, komponenten };
}

// Palier + couleur d'une note 0–100 (chip Ampel, comme la note Kasten).
export const NOTE_FARBE = { gut: "gruen", mittel: "orange", schwach: "rot" };
export function noteStufe100(wert) {
  if (wert == null || wert === "") return null;
  const n = +wert;
  if (Number.isNaN(n)) return null;
  return n >= 80 ? "gut" : n >= 60 ? "mittel" : "schwach";
}

/** La note est visible en Disposition/direction, JAMAIS pour le Mitarbeiter
 *  (§3.4). Ce module n'est rendu qu'en contexte Dispo (drole défini) — le vrai
 *  verrou est la RLS serveur ; ce helper documente la règle côté UI. */
export function noteSichtbar(drole) {
  return !!drole; // tout accès Dispo ; aucun MA n'a de drole
}

// ---------- Pünktlichkeit → delta (alimenté par les check-ins) ----------
/** Retard en minutes → delta de note (à l'heure/en avance = +1 ; tolérance
 *  5 min = 0 ; sinon pénalité progressive, plancher −5). */
export function puenktlichkeitDelta(minutenVerspaetung) {
  const m = +minutenVerspaetung || 0;
  if (m <= 0) return 1;
  if (m <= 5) return 0;
  if (m <= 15) return -2;
  return -5;
}

// ============================================================
//  Stellungnahmen
// ============================================================
export const STELLUNGNAHME_STATUS = ["offen", "erledigt"];

/** null = valide, sinon message d'erreur. */
export function stellungnahmeFehler(s) {
  const x = s || {};
  if (!clean(x.baustelle)) return "Baustelle ist Pflicht";
  if (!clean(x.betreff)) return "Betreff ist Pflicht";
  return null;
}

/** Stellungnahmen ouvertes, plus récentes d'abord. */
export function offeneStellungnahmen(stellungnahmen) {
  return (stellungnahmen || [])
    .filter((s) => s.status === "offen")
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

/** Stellungnahmen OUVERTES d'un chantier (comparaison par nom, tolérante). */
export function stellungnahmenFuerBaustelle(stellungnahmen, baustelle) {
  const n = clean(baustelle).toLowerCase();
  if (!n) return [];
  return offeneStellungnahmen(stellungnahmen)
    .filter((s) => clean(s.baustelle).toLowerCase() === n);
}

/** Y a-t-il une Stellungnahme ouverte pour ce chantier ? (bandeau planif). */
export function hatOffeneStellungnahme(stellungnahmen, baustelle) {
  return stellungnahmenFuerBaustelle(stellungnahmen, baustelle).length > 0;
}

/** Mitarbeiter NOMMÉS dans les Stellungnahmen ouvertes d'un chantier.
 *  Nommé ≠ fautif : voir schuldStand(). Le champ stocké garde son nom
 *  historique `verursacher` (table stellungnahme_verursacher). */
export function verursacherFuerBaustelle(stellungnahmen, baustelle) {
  const ids = new Set();
  for (const s of stellungnahmenFuerBaustelle(stellungnahmen, baustelle))
    for (const v of s.verursacher || []) ids.add(v);
  return [...ids];
}

/** Draft d'événement de notation — posé UNIQUEMENT par une décision
 *  humaine « verschuldet » (plus jamais par le seul fait d'être nommé). */
export function verursacherEreignis(mitarbeiterId, stellungnahmeId) {
  return {
    mitarbeiterId, quelle: "stellungnahme",
    delta: DELTA_STANDARD.stellungnahme,
    refTabelle: "stellungnahmen", refId: stellungnahmeId,
    notiz: "Verschulden festgestellt (Stellungnahme)",
  };
}

// ============================================================
//  LA SCHULDFRAGE — décision 08.08.2026 : elle se tranche à la main.
// ============================================================
export const SCHULD_STATUS = ["offen", "verschuldet", "kein_verschulden"];
export const SCHULD_WORT = {
  offen: "Schuldfrage offen",
  verschuldet: "Verschulden festgestellt",
  kein_verschulden: "kein Verschulden",
};

/** Le malus existe-t-il vraiment pour ce MA sur cette Stellungnahme ? */
function istBestraft(ereignisse, stellungnahmeId, mitarbeiterId) {
  return (ereignisse || []).some((e) => e && e.quelle === "stellungnahme"
    && e.refId === stellungnahmeId && e.mitarbeiterId === mitarbeiterId);
}

/**
 * État de la question pour UN Mitarbeiter d'UNE Stellungnahme.
 *  · `status` : la décision prise, ou "offen" tant que personne n'a tranché.
 *  · `bestraft` : la note est-elle effectivement abaissée (les événements
 *    font foi, pas l'étiquette). Les données d'avant cette décision n'ont
 *    pas de schuldfrage : un malus déjà posé y vaut « verschuldet », sinon
 *    la question s'ouvre — on ne condamne personne rétroactivement.
 *  · `widerspruch` : l'étiquette et la note se contredisent.
 */
export function schuldStand(stellungnahme, mitarbeiterId, ereignisse) {
  const s = stellungnahme || {};
  const e = (s.schuldfrage || {})[mitarbeiterId] || null;
  const bestraft = istBestraft(ereignisse, s.id, mitarbeiterId);
  const status = e && SCHULD_STATUS.includes(e.status) ? e.status
    : (bestraft ? "verschuldet" : "offen");
  return {
    stellungnahmeId: s.id, mitarbeiterId, status, bestraft,
    entschiedenVon: (e && e.entschiedenVon) || null,
    entschiedenAm: (e && e.entschiedenAm) || null,
    begruendung: (e && e.begruendung) || null,
    widerspruch: (status === "verschuldet") !== bestraft,
    wort: SCHULD_WORT[status],
  };
}

/** Les questions que PERSONNE n'a encore tranchées — la file de travail de
 *  la Disposition. Seules les Stellungnahmen ouvertes comptent : une
 *  affaire close sans décision reste sans malus, et c'est voulu. */
export function offeneSchuldfragen(stellungnahmen, ereignisse) {
  const out = [];
  for (const s of offeneStellungnahmen(stellungnahmen))
    for (const maId of s.verursacher || []) {
      const stand = schuldStand(s, maId, ereignisse);
      if (stand.status === "offen")
        out.push({ ...stand, baustelle: s.baustelle, betreff: s.betreff, createdAt: s.createdAt });
    }
  return out.sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
}

/**
 * NIVEAU 1 — le signalement suit L'HOMME, pas le chantier. Ce que la
 * Disposition doit voir partout où elle le planifie, y compris ailleurs.
 * Ne remonte JAMAIS au Mitarbeiter (Wortlaut 32 : la note est interne).
 */
export function maStellungnahmeHinweise(stellungnahmen, ereignisse, mitarbeiterId) {
  if (!mitarbeiterId) return [];
  return offeneStellungnahmen(stellungnahmen)
    .filter((s) => (s.verursacher || []).includes(mitarbeiterId))
    .map((s) => {
      const stand = schuldStand(s, mitarbeiterId, ereignisse);
      return { stellungnahmeId: s.id, baustelle: s.baustelle, betreff: s.betreff,
        status: stand.status, wort: stand.wort,
        text: `${SCHULD_WORT[stand.status]}: ${clean(s.betreff)}`
          + (clean(s.baustelle) ? ` (${clean(s.baustelle)})` : "") };
    });
}

/** Le même signalement pour une liste de noms — forme attendue par la
 *  Schicht-Bereitschaft §3.1 (`hinweise: [{ name, text }]`). */
export function hinweiseFuerPersonen(stellungnahmen, ereignisse, personen = [], mitarbeiter = []) {
  const out = [];
  for (const p of personen) {
    const name = clean(p && (p.name || p));
    if (!name) continue;
    const m = mitarbeiter.find((x) => x && clean(x.name).toLowerCase() === name.toLowerCase());
    if (!m) continue;
    for (const h of maStellungnahmeHinweise(stellungnahmen, ereignisse, m.id))
      out.push({ name, text: h.text, status: h.status });
  }
  return out;
}

// ---------- Note d'un MA (helper d'affichage) ----------
/** Récap notation d'un MA : note globale, objective, nb d'événements. */
export function notationFuerMa(ereignisse, mitarbeiterId) {
  const eigene = (ereignisse || []).filter((e) => e.mitarbeiterId === mitarbeiterId);
  const hatObjektiv = eigene.some((e) => AUTO_QUELLEN.includes(e.quelle));
  // Détail « pourquoi » : Σ des deltas objectifs par source (mahnungen négatives).
  const abzuege = {};
  for (const e of eigene) {
    if (!AUTO_QUELLEN.includes(e.quelle)) continue;
    const d = +e.delta || 0;
    if (d < 0) abzuege[e.quelle] = (abzuege[e.quelle] || 0) + d;
  }
  return {
    mitarbeiterId,
    gesamt: eigene.length ? zuverlaessigkeitWert(eigene) : null,
    objektiv: hatObjektiv ? objektiveNote(eigene) : null,
    abzuege, // { quelle → somme des deltas négatifs } pour l'affichage détaillé
    ereignisse: eigene,
    stellungnahmen: eigene.filter((e) => e.quelle === "stellungnahme").length,
  };
}
