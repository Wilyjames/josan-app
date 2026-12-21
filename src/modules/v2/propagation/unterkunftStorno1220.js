// ============================================================
//  V2 · PROPAGATION · unterkunftStorno1220.js (compte 3, K-CONCEPT-FIN-C, lot 11, 20.12.2026) — CONCEPT 12.1, ligne
//  « Hébergement annulé » (l. 893) : « solution confirmée pour chaque nuit nécessaire ET COÛTS RÉSIDUELS IDENTIFIÉS ».
//  Clé concept:v2_unterkunft_storno_1220 (AUS par défaut). Décision du Chef (20.12, 21:22Z) : les frais d'annulation restants
//  d'un logement s'affichent SEULEMENT s'ils ont été saisis à la main par le bureau ; sinon « Preis nicht festgelegt ».
//  Rien n'est jamais calculé ni inventé (ni le prix de l'offre, ni un loyer, ni un 0 par défaut).
//
//  Sources (lecture seule, jamais au démarrage de l'app) :
//   · les contrats d'Unterkunft (state:unterkunft_vertraege, statut « Storniert », cité depuis unterkunft/logic.js, non importé),
//     lus par la porte de lecture que zusatz.js reçoit de son hôte (posée ici SEULEMENT clé AN) ;
//   · les frais restants saisis par le bureau : RPC v2_unterkunft_storno_rest_lesen (BESOIN COORD2, migration écrite
//     seulement : docs/plan-1217/compte3/besoins/concept_v2_unterkunft_storno_1220.sql), lue par anschluss/unterkunftStornoTor1220.js
//     et PASSÉE ici (`rest`) : ce module reste pur (aucun client de base, noyau anschluss sans kern/appTor, banc vertretung-porte ①).
//     Sans elle, ou en erreur : aucun montant → « Preis nicht festgelegt ».
//  Calcul : au montage de « Meine Signale » seulement (signaleTor.js), pour les profils destinataires seulement ; index en Map.
//  Écran : jamais le nom de la maison, ni une ville, ni le motif de l'annulation (« eine Unterkunft »). Aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { geldText } from "../ziel/geldText.js";

export const V2_UNTERKUNFT_STORNO = "concept:v2_unterkunft_storno_1220";
/** Vrai seulement si la clé dit « an » (carte passée, sinon la carte read_from déjà lue). Ne lève jamais. */
export function unterkunftStornoAn(karte) {
  try {
    if (karte && typeof karte === "object") return karte[V2_UNTERKUNFT_STORNO] === "an";
    return schalterAn(V2_UNTERKUNFT_STORNO) === true;
  } catch { return false; }
}

export const VERTRAEGE_SCHLUESSEL = "state:unterkunft_vertraege";      // = unterkunft/repository.js UNTERKUNFT_VERTRAG_KEY (cité)
export const STORNIERT = "Storniert";                                   // = unterkunft/logic.js VERTRAG_STORNIERT (cité)
export const STORNO_EMPFAENGER = Object.freeze(["unterkunft", "verwaltung"]);   // = UNTERKUNFT_VERTRAG_EMPFAENGER (avis V1 « storniert »)
export const PREIS_NICHT_FESTGELEGT = "Preis nicht festgelegt";
export const REST_RPC = "v2_unterkunft_storno_rest_lesen";
export const NEU_LESEN_MS = 5 * 60 * 1000;

const txt = (v) => (v == null ? "" : String(v)).trim();
const istTag = (s) => /^\d{4}-\d{2}-\d{2}$/.test(txt(s));
const datum = (s) => (istTag(s) ? txt(s).split("-").reverse().join(".") : "");
const EURO = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Cents entiers → « 1.234,50 € ». */
export const euroText = (cent) => geldText(EURO.format(cent / 100));   // n°91 (21.12, C2-ROUGES-SUITE) : le seul composeur « montant + € » de v2, texte identique à l'octet

/** Les frais saisis, indexés par contrat. Une ligne invalide est ignorée (jamais devinée). → Map vertragId → { cent, am } */
export function restIndex(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || typeof z !== "object" || !txt(z.vertrag_id)) continue;
    const cent = z.betrag_cent;
    if (!Number.isInteger(cent) || cent < 0) continue;
    m.set(txt(z.vertrag_id), { cent, am: istTag(z.erfasst_am) ? txt(z.erfasst_am) : null });
  }
  return m;
}

/**
 * Les lignes « Meine Signale » des logements annulés dont la période n'est pas finie (fin = `bis`, sinon `von` ; ≥ heute).
 * @param vertraege  [{ id, von, bis?, status, storniertAm? }] ; null = non lus → [] (aucune ligne affirmée)
 * @param rest       Map de restIndex ; null = frais non lus → « Preis nicht festgelegt » partout
 * @param heute      « YYYY-MM-DD » (Berlin, passé par l'appelant)
 */
export function stornoZeilen(vertraege, rest, heute) {
  if (!Array.isArray(vertraege) || !istTag(heute)) return [];
  const r = rest instanceof Map ? rest : null;
  return vertraege
    .filter((v) => v && typeof v === "object" && txt(v.id) && txt(v.status) === STORNIERT && istTag(v.von) && (istTag(v.bis) ? txt(v.bis) : txt(v.von)) >= heute)
    .sort((a, b) => (txt(a.von) < txt(b.von) ? -1 : txt(a.von) > txt(b.von) ? 1 : txt(a.id) < txt(b.id) ? -1 : txt(a.id) > txt(b.id) ? 1 : 0))
    .map((v) => {
      const e = r ? r.get(txt(v.id)) : undefined;
      const kosten = e ? `Restkosten: ${euroText(e.cent)} (vom Büro erfasst${e.am ? ` am ${datum(e.am)}` : ""})` : `Restkosten: ${PREIS_NICHT_FESTGELEGT}`;
      return { typ: `v2:unterkunft_storno:${txt(v.id)}`, signalName: "Unterkunft storniert · Restkosten", kanal: "still", ablauf: null, v2: true,
        funktion: `ohne Ton · eine Unterkunft · ${datum(v.von)} – ${istTag(v.bis) ? datum(v.bis) : "offen"}${istTag(v.storniertAm) ? ` · storniert am ${datum(v.storniertAm)}` : ""} · ${kosten}` };
    });
}

// ------------------------------------------------------------
//  Lecture : à la demande de l'écran, jamais au démarrage. La porte `lesen(clé, défaut)` vient de zusatz.js (clé AN seulement).
// ------------------------------------------------------------
let LESER = null;
let STAND = null;          // { vertraege: [] | null, rest: Map | null }
let ZULETZT = -Infinity;
let LAEUFT = null;

/** zusatz.js : garde la porte de lecture de son hôte, SEULEMENT clé AN (AUS : rien gardé). Ne lève jamais. */
export function stornoLeserSetzen(lesen, { an = unterkunftStornoAn } = {}) {
  try { if (an() === true && typeof lesen === "function") LESER = lesen; } catch { /* rien */ }
}

/** Lit les contrats et les frais saisis (`rest` : lecteur passé → lignes ou null). Chaque échec = « non lu » (null), jamais un vide inventé. */
export async function stornoLesen({ lesen = LESER, rest: restLeser = null } = {}) {
  let vertraege = null, rest = null;
  try {
    const v = typeof lesen === "function" ? await lesen(VERTRAEGE_SCHLUESSEL, null) : null;
    vertraege = v && typeof v === "object" && Array.isArray(v.vertraege) ? v.vertraege : null;
  } catch { vertraege = null; }
  try {
    const zeilen = typeof restLeser === "function" ? await restLeser() : null;
    rest = Array.isArray(zeilen) ? restIndex(zeilen) : null;
  } catch { rest = null; }
  return { vertraege, rest };
}

/** Lance la lecture (au plus une par NEU_LESEN_MS) ; le résultat est gardé pour l'affichage suivant. */
export function stornoAnstossen({ jetzt = Date.now(), lesen = stornoLesen } = {}) {
  if (LAEUFT || jetzt - ZULETZT < NEU_LESEN_MS) return LAEUFT || null;
  ZULETZT = jetzt;
  LAEUFT = Promise.resolve().then(() => lesen()).then((s) => { STAND = s; return s; }, () => null).finally(() => { LAEUFT = null; });
  return LAEUFT;
}

/**
 * La part de « Meine Signale » (signaleTor.js, au montage de l'écran). Clé AUS ou profil non destinataire : [] et RIEN n'est lu.
 * Première ouverture : lance la lecture, les lignes viennent à l'affichage suivant (« neu laden » ou nouvelle ouverture).
 */
export function stornoZeilenFuer(profil, { heute, an = unterkunftStornoAn, jetzt = Date.now(), rest = null, anstossen = stornoAnstossen } = {}) {
  try {
    if (an() !== true || !STORNO_EMPFAENGER.includes(txt(profil))) return [];
    anstossen({ jetzt, lesen: () => stornoLesen({ rest }) });
    return STAND ? stornoZeilen(STAND.vertraege, STAND.rest, heute) : [];
  } catch { return []; }
}

/** Bancs seulement. */
export function _stornoLeeren() { LESER = null; STAND = null; ZULETZT = -Infinity; LAEUFT = null; }
export const _stornoLeser = () => LESER;
