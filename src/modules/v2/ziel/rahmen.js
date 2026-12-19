// ============================================================
//  V2 · ZIEL · rahmen.js (C2-AUDIT-08, 19.12.2026) — LES ÉCARTS DE L'AUDIT §08 COMBLÉS, À CÔTÉ DU MOTEUR.
//  Rapport : docs/plan-1217/audit/AUDIT-08.md. Clé concept:v2_ziel_rahmen_1219 (AUS) ; aucun écran n'importe ce fichier :
//  clé AUS = app identique à l'octet. zielSuche, rang et gewinnRechnen ne changent pas : ce fichier LIT leurs résultats.
//  · betraegeFuer       (8.1 « personnes autorisées à voir les montants ») : le champ du mandat n'était lu nulle part.
//                       Un profil non autorisé reçoit une copie sans aucun montant (« Betrag verborgen »).
//  · reserveSollPruefen (8.2 ④ « la réserve définie par la direction ») : chaque variante est comparée à la réserve
//                       fixée ; l'ordre 8.2 n'est pas changé, l'écart est dit.
//  · aenderungsLast     (8.2 ⑥ « changements tardifs, kilomètres, notifications, charge induite ») : personnes à
//                       prévenir par variante ; kilomètres « nicht gemessen » (aucune distance dans l'état).
//  · erwerbWirkung      (8.3 « Effet d'une acquisition ») : heures de service rendues possibles (gewinnRechnen) ET coût
//                       restant à instruire, montant seulement avec sa source, sinon « nicht gemessen ».
//  PUR : importe seulement ./gewinn.js et ./kosten.js. Le droit de voir les montants est une PORTE injectée par l'hôte (fix:rollen_recht_1219).
// ============================================================
import { gewinnRechnen } from "./gewinn.js";
import { euroText, NICHT_GEMESSEN } from "./kosten.js";

export const SCHALTER_RAHMEN = "concept:v2_ziel_rahmen_1219";
/** Profils qui voient les montants si le mandat n'en nomme pas (même règle que l'écran Strategie : Geschäftsführung, Admin). */
export const BETRAEGE_STANDARD = Object.freeze(["chefin", "master"]);
/** Réserve fixée par défaut : une solution de repli (concept 8.1, exemple « conserver une solution de repli »). */
export const RESERVE_SOLL_STANDARD = 1;
export const VERBORGEN = "Betrag verborgen";

const txt = (v) => (v == null ? "" : String(v)).trim();
const GELD = new Set(["betrag", "summe", "bekannt", "um", "obergrenze", "kostenOhne", "referenzOhne", "rueckzug", "weiterKostetMehr", "gegenReferenz", "gegenUrsprung"]);
const EURO = /[+−-]?\d+(?:,\d+)?\s?€/g;

function maskieren(x) {
  if (typeof x === "string") return x.replace(EURO, VERBORGEN);
  if (Array.isArray(x)) return x.map(maskieren);
  if (x && typeof x === "object" && !(x instanceof Set) && !(x instanceof Map)) {
    const o = {};
    for (const [k, v] of Object.entries(x)) o[k] = GELD.has(k) && (typeof v === "number" || v == null) ? null : maskieren(v);
    return o;
  }
  return x;
}

/**
 * 8.1 · Destinataires : seuls les profils autorisés voient les montants.
 * @param ergebnis      résultat de zielSuche (ou tout objet de résultat du lot), jamais modifié
 * @param o.rolle       profil qui regarde (code drole)
 * @param o.betraegeSehen profils autorisés (mandat.empfaenger.betraegeSehen) ; absent → la porte `darf` de l'hôte (rollenRecht1219 : sonder.gewinn_sehen), sans porte BETRAEGE_STANDARD
 * @returns le MÊME objet si autorisé ; sinon une copie sans montant, `betraegeVerborgen: true`
 */
export function betraegeFuer(ergebnis, { rolle, betraegeSehen, darf = null } = {}) {
  const mandat = Array.isArray(betraegeSehen) && betraegeSehen.length ? betraegeSehen.map(txt) : null;   // le mandat nomme ses destinataires : une donnée, pas une liste de rôles
  if (ergebnis == null || (mandat ? mandat.includes(txt(rolle)) : (typeof darf === "function" ? darf(txt(rolle)) === true : [...BETRAEGE_STANDARD].includes(txt(rolle))))) return ergebnis;
  return Object.freeze({ ...maskieren(ergebnis), betraegeVerborgen: true,
    betraegeHinweis: "Beträge nur für die im Auftrag genannten Personen sichtbar." });
}

/**
 * 8.2 ④ · Réserve fixée par la direction.
 * @param o.reserveSoll nombre de ressources de réserve à garder libres (défaut RESERVE_SOLL_STANDARD)
 */
export function reserveSollPruefen(ergebnis, { reserveSoll = RESERVE_SOLL_STANDARD } = {}) {
  const soll = Number.isInteger(reserveSoll) && reserveSoll >= 0 ? reserveSoll : RESERVE_SOLL_STANDARD;
  const quelle = reserveSoll === soll && reserveSoll !== RESERVE_SOLL_STANDARD ? "Vorgabe der Geschäftsführung" : "Standard: eine Rückfalllösung (Konzept 8.1)";
  const zeilen = ((ergebnis && ergebnis.varianten) || []).map((v) => {
    const n = (v.reserve || []).length;
    const unter = n < soll;
    return Object.freeze({ key: v.key, titel: v.titel, reserve: n, unterSoll: unter,
      text: unter ? `„${v.titel}“: ${n} von ${soll} Reserve frei — unter der Vorgabe.` : `„${v.titel}“: ${n} Reserve frei, Vorgabe ${soll} gehalten.` });
  });
  const unter = zeilen.filter((z) => z.unterSoll).map((z) => z.key);
  return Object.freeze({ soll, quelle, zeilen: Object.freeze(zeilen), unterSoll: unter,
    hinweis: unter.length ? "Die Reihenfolge 8.2 bleibt; eine Variante unter der Reserve-Vorgabe braucht die ausdrückliche Entscheidung." : "Alle Varianten halten die Reserve-Vorgabe.",
    kopie: true });
}

const SACHE = new Set(["fahrzeug", "bett", "artikel"]);

/**
 * 8.2 ⑥ · Charge induite : personnes à prévenir (affectation nouvelle ou retirée sur un engagement couvert).
 * @param o.bestehend [{ ressourceId, engagementId, rolle? }] le plan tenu (zustand.bestehend)
 */
export function aenderungsLast(ergebnis, { bestehend = [] } = {}) {
  const alt = (Array.isArray(bestehend) ? bestehend : []).filter((b) => !SACHE.has(txt(b.rolle)));
  const zeilen = ((ergebnis && ergebnis.varianten) || []).map((v) => {
    const z = (v.zuteilungen || []).filter((x) => !SACHE.has(txt(x.rolle)));
    const paare = new Set(z.map((x) => `${x.ressourceId}|${x.engagementId}`));
    const altPaare = new Set(alt.map((b) => `${b.ressourceId}|${b.engagementId}`));
    const gedeckt = new Set(v.abgedeckt || []);
    const personen = new Set([
      ...z.filter((x) => !altPaare.has(`${x.ressourceId}|${x.engagementId}`)).map((x) => x.ressourceId),
      ...alt.filter((b) => gedeckt.has(b.engagementId) && !paare.has(`${b.ressourceId}|${b.engagementId}`)).map((b) => b.ressourceId),
    ]);
    const liste = [...personen].sort();
    return Object.freeze({ key: v.key, titel: v.titel, aenderungen: v.aenderungen || 0, benachrichtigungen: liste.length, personen: liste,
      kilometer: NICHT_GEMESSEN,
      text: `„${v.titel}“: ${liste.length} ${liste.length === 1 ? "Person" : "Personen"} zu benachrichtigen · Kilometer ${NICHT_GEMESSEN}.` });
  });
  return Object.freeze({ zeilen: Object.freeze(zeilen), kopie: true });
}

function kostenAktion(a) {
  const ks = (a.ressourcen || []).map((r) => r && r.eigenschaften && r.eigenschaften.kosten).filter(Boolean);
  const bekannt = ks.filter((k) => typeof k.betrag === "number" && Number.isFinite(k.betrag));
  const offen = (a.ressourcen || []).length - bekannt.length;
  if (!bekannt.length) return { betrag: null, quellen: [], vollstaendig: false, text: `Kosten ${NICHT_GEMESSEN}, noch zu prüfen` };
  const summe = Math.round(bekannt.reduce((s, k) => s + k.betrag, 0) * 100) / 100;
  const quellen = [...new Set(bekannt.map((k) => txt(k.quelle) || "Eingabe"))].sort();
  return { betrag: summe, quellen, vollstaendig: offen === 0,
    text: offen === 0 ? `${euroText(summe)} (Quelle: ${quellen.join(", ")})` : `${euroText(summe)} bekannt · ${offen} Betrag ${NICHT_GEMESSEN}, noch zu prüfen` };
}

/**
 * 8.3 · Effet d'une acquisition : mêmes entrées que gewinnRechnen ; chaque action reçoit son coût restant à instruire.
 */
export function erwerbWirkung({ mandat = {}, zustand = {}, aktionen = [], suche } = {}) {
  const g = gewinnRechnen({ mandat, zustand, aktionen, suche });
  const einzeln = g.einzeln.map((x, i) => {
    const k = kostenAktion(aktionen[i] || {});
    return Object.freeze({ ...x, kosten: k, text: `${x.text} mehr Dienst · ${k.text}` });
  });
  return Object.freeze({ ...g, einzeln: Object.freeze(einzeln), kopie: true });
}
