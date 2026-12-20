// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · entscheidung.js — PRÉPARATION L6/L7 : IDENTIFIANTS DE DÉCISION ET TRACE DES OPÉRATIONS.
//  Concept 14.1 (le dossier de décision), 14.2 (cycle de vie), 14.3-14.4 (relecture, reprise), 16.3 (« Décision et opération » :
//  une opération reçue deux fois ne produit pas deux effets), 17.1 (« prévoir dès L1 les identifiants de décision et la trace »).
//  · MODÈLES PURS + MACHINE D'ÉTATS + IDENTIFIANTS STABLES. AUCUNE écriture, aucune table, aucun appel de porte :
//    chaque fonction rend un NOUVEL objet gelé ; l'appelant (L7, plus tard) décidera de passer par la porte habituelle.
//  · La clé d'opération suit la forme déterministe des gestes Autopilot existants (autopilotRessourcen/planer.js:13 `sicher`,
//    :43 « res:fg:analyse:<baustelle>:<tag> », utilisée comme clientRequestId) : « v2:<entscheidung>:<schritt> ».
//  · Garde-fous du CONTRAT §0 : aucune opération sur la paie (domaine lohn/paie refusé) ; geld et Lexoffice : jamais
//    automatiques (art forcée « zustimmungspflichtig », `nurMensch: true`) ; fournisseurs externes : demande humaine puis
//    attente de confirmation (`extern: true` → « zustimmungspflichtig »).
//  PUR : importe le kern et autopilotRessourcen/planer.js (pur : planer.js → inventar.js, vérifié par le banc).
// ============================================================
import { fnv64 } from "../kern/verdikt.js"; import { euroSatz } from "../../../lib/format.js";
import { sicher } from "../../autopilotRessourcen/planer.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const frei = (o) => Object.freeze(o);

// ------------------------------------------------------------
//  Cycle de vie (14.2)
// ------------------------------------------------------------
export const PHASEN = Object.freeze([
  "uebung", "variante", "vorgeschlagen", "autorisiert", "abgelehnt", "abgelaufen", "revalidierung", "aenderung_erkannt",
  "in_ausfuehrung", "teilweise", "wiederaufnehmen", "ausgefuehrt", "ergebnis_geprueft", "abgeschlossen", "korrektur", "verworfen",
]);
export const PHASE_TEXT = Object.freeze({
  uebung: "Übung", variante: "Variante gespeichert", vorgeschlagen: "Entscheidung vorgeschlagen", autorisiert: "Freigabe erteilt",
  abgelehnt: "Abgelehnt", abgelaufen: "Abgelaufen", revalidierung: "Wird neu geprüft", aenderung_erkannt: "Änderung erkannt",
  in_ausfuehrung: "In Ausführung", teilweise: "Teilweise ausgeführt", wiederaufnehmen: "Wieder aufnehmen", ausgefuehrt: "Ausgeführt",
  ergebnis_geprueft: "Ergebnis geprüft", abgeschlossen: "Abgeschlossen", korrektur: "Korrektur", verworfen: "Verworfen (ohne Wirkung)",
});
/** Transitions admises. Une Übung s'abandonne sans effet ; une Variante se recalcule sans réécrire son histoire. */
export const UEBERGAENGE = Object.freeze({
  uebung: ["variante", "verworfen"],
  variante: ["variante", "vorgeschlagen", "verworfen"],
  vorgeschlagen: ["autorisiert", "abgelehnt", "abgelaufen"],
  autorisiert: ["revalidierung", "abgelaufen"],
  revalidierung: ["in_ausfuehrung", "aenderung_erkannt"],
  aenderung_erkannt: ["vorgeschlagen", "verworfen"],                  // nouvelle décision
  in_ausfuehrung: ["teilweise", "wiederaufnehmen", "ausgefuehrt"],
  teilweise: ["in_ausfuehrung", "wiederaufnehmen", "ausgefuehrt", "aenderung_erkannt"],
  wiederaufnehmen: ["in_ausfuehrung", "aenderung_erkannt"],
  ausgefuehrt: ["ergebnis_geprueft"],
  ergebnis_geprueft: ["abgeschlossen", "korrektur"],
  korrektur: ["in_ausfuehrung", "abgeschlossen"],
  abgelehnt: [], abgelaufen: [], abgeschlossen: [], verworfen: [],
});

// ------------------------------------------------------------
//  Identifiants stables
// ------------------------------------------------------------
/** id de décision : même mandat (objet, responsable, état de départ, instant) → même id. « ent-<16 hex> ». */
export function entscheidungsId({ objekt, verantwortlich, stichtag, ausgangVersion = "" }) {
  if (!txt(objekt) || !txt(verantwortlich) || !Number.isInteger(stichtag)) throw new TypeError("Entscheidung: objekt, verantwortlich und stichtag (Minute) nötig");
  return `ent-${fnv64(`${txt(objekt)}|${txt(verantwortlich)}|${stichtag}|${txt(ausgangVersion)}`)}`;
}
export const variantenId = (entscheidungId, name, parent = "") => `var-${fnv64(`${entscheidungId}|${txt(name)}|${txt(parent)}`)}`;
/** La clé de requête d'une opération : déterministe, au format des gestes Autopilot (clientRequestId). */
export const operationsSchluessel = (entscheidungId, schritt) => `v2:${sicher(entscheidungId)}:${sicher(schritt)}`;
export const operationsId = (entscheidungId, schritt) => `op-${fnv64(`${entscheidungId}|${txt(schritt)}`)}`;

// ------------------------------------------------------------
//  Le dossier de décision (14.1)
// ------------------------------------------------------------
/**
 * Ouvre un dossier en phase « uebung » (copie : rien n'est appliqué).
 * mandat: { objekt, verantwortlich, ziel, geschuetzt: [], umfang, gueltigBis (minute), kostenGrenze (nombre|null) }
 * ausgang: { stichtag (minute), versionen: {quelle: version}, quellen: {quelle: "gelesen"|"nicht gelesen"}, einheiten: [] }
 */
export function dossierOeffnen({ mandat = {}, ausgang = {} } = {}) {
  const id = entscheidungsId({ objekt: mandat.objekt, verantwortlich: mandat.verantwortlich, stichtag: ausgang.stichtag, ausgangVersion: JSON.stringify(ausgang.versionen || {}) });
  const quellen = {};
  for (const [k, z] of Object.entries(ausgang.quellen || {})) quellen[k] = z === "gelesen" ? "gelesen" : "nicht gelesen";
  return frei({
    id, phase: "uebung", kopie: true,
    mandat: frei({ objekt: txt(mandat.objekt), verantwortlich: txt(mandat.verantwortlich), ziel: txt(mandat.ziel),
      geschuetzt: [...(mandat.geschuetzt || [])], umfang: txt(mandat.umfang), gueltigBis: mandat.gueltigBis ?? null,
      kostenGrenze: Number.isFinite(mandat.kostenGrenze) ? mandat.kostenGrenze : null }),
    ausgang: frei({ stichtag: ausgang.stichtag, versionen: { ...(ausgang.versionen || {}) }, quellen,
      fehlendeLesung: Object.keys(quellen).filter((k) => quellen[k] !== "gelesen").sort(), einheiten: [...(ausgang.einheiten || [])] }),
    varianten: [], wahl: null, operationen: [], pruefung: null, folge: null,
    verlauf: [{ von: null, nach: "uebung", zeit: ausgang.stichtag, grund: "Übung geöffnet" }],
  });
}

/** Changement de phase pur : { ok, dossier, fehler }. Jamais d'exception pour une transition refusée. */
export function uebergang(d, nach, { zeit = null, grund = "", wer = "" } = {}) {
  if (!d || !PHASEN.includes(nach)) return { ok: false, dossier: d, fehler: `Unbekannte Phase: ${nach}` };
  if (!(UEBERGAENGE[d.phase] || []).includes(nach)) return { ok: false, dossier: d, fehler: `Übergang nicht erlaubt: ${PHASE_TEXT[d.phase]} → ${PHASE_TEXT[nach]}` };
  if (nach === "revalidierung" || nach === "in_ausfuehrung") {
    if (d.ausgang.fehlendeLesung.length && nach === "in_ausfuehrung") return { ok: false, dossier: d, fehler: `Quelle nicht gelesen: ${d.ausgang.fehlendeLesung.join(", ")}. Erst neu lesen.` };
  }
  if (nach === "autorisiert" && !d.wahl) return { ok: false, dossier: d, fehler: "Keine Variante gewählt" };
  const verlauf = [...d.verlauf, { von: d.phase, nach, zeit, grund: txt(grund), wer: txt(wer) }];
  return { ok: true, dossier: frei({ ...d, phase: nach, verlauf }), fehler: null };
}

/** Ajoute (ou recalcule) une variante : une nouvelle version garde la précédente (`parent`), rien n'est réécrit. */
export function varianteHinzufuegen(d, { name, parent = null, hypothesen = [], ergebnis = {}, abgelehnt = [], kosten = null }) {
  const id = variantenId(d.id, name, parent || "");
  const v = frei({ id, name: txt(name), parent, hypothesen: [...hypothesen], ergebnis: { ...ergebnis }, abgelehnt: [...abgelehnt],
    kosten: kosten == null ? { wert: null, text: "nicht gemessen" } : { ...kosten } });
  const varianten = [...d.varianten.filter((x) => x.id !== id), v];
  const neu = frei({ ...d, varianten });
  return d.phase === "uebung" ? uebergang(neu, "variante", { grund: `Variante ${txt(name)}` }).dossier : neu;
}

/** Le choix (14.1 « Choix ») : variante, auteur habilité, délai d'opposition, limite de coût et changements admis. */
export function waehlen(d, { varianteId, autor, widerspruchBis = null, kostenGrenze = null, aenderungenErlaubt = [] }) {
  if (!d.varianten.some((v) => v.id === varianteId)) return { ok: false, dossier: d, fehler: "Variante unbekannt" };
  const n = frei({ ...d, wahl: frei({ varianteId, autor: txt(autor), widerspruchBis, kostenGrenze: Number.isFinite(kostenGrenze) ? kostenGrenze : d.mandat.kostenGrenze, aenderungenErlaubt: [...aenderungenErlaubt] }) });
  return uebergang(n, "vorgeschlagen", { grund: "Variante gewählt", wer: autor });
}

/** Contrôle du mandat avant une nouvelle action (9.5, R19, R60) : dépassement → nouvel accord nécessaire. */
export function mandatPruefen(d, neuerBetrag) {
  const g = d.wahl && d.wahl.kostenGrenze != null ? d.wahl.kostenGrenze : d.mandat.kostenGrenze;
  if (!Number.isFinite(neuerBetrag)) return { zustand: "zu_bestaetigen", text: "Betrag nicht gemessen", ueber: null };
  if (g == null) return { zustand: "zu_bestaetigen", text: "Kein Kostenrahmen im Mandat", ueber: null };
  const ueber = neuerBetrag - g;
  return ueber > 0
    ? { zustand: "neue_freigabe", ueber, text: `Rahmen um ${euroSatz(ueber)} überschritten. Neue Freigabe nötig.` }
    : { zustand: "im_rahmen", ueber, text: "Im Rahmen des Mandats" };
}

// ------------------------------------------------------------
//  Les opérations et leur trace (14.1 « Exécution », 14.3, 14.4, 16.3)
// ------------------------------------------------------------
export const OP_ARTEN = Object.freeze(["vorbereitend", "umkehrbar", "zustimmungspflichtig", "unumkehrbar"]);
export const OP_STATUS = Object.freeze(["geplant", "gesendet", "bestaetigt", "abgelehnt", "ohne_antwort", "ausgesetzt", "storniert"]);
const NIE = /(^|[:_\-\s])(lohn|paie|gehalt|lohnsaetze)([:_\-\s]|$)/i;
const NUR_MENSCH = /(^|[:_\-\s])(geld|lexoffice)([:_\-\s]|$)/i;
/** Ordre d'envoi recommandé : d'abord ce qui prépare, puis le réversible, puis l'accord, enfin l'irréversible (14.1). */
const RANG = { vorbereitend: 0, umkehrbar: 1, zustimmungspflichtig: 2, unumkehrbar: 3 };

/**
 * Planifie une opération (rien n'est envoyé). geste : le geste Autopilot EXISTANT (« autopilot:res_1214 », …) ou une
 * tâche humaine (« aufgabe »). extern : fournisseur externe → demande humaine puis confirmation.
 * @returns { ok, dossier, fehler }
 */
export function operationPlanen(d, { schritt, modul, geste, art = "vorbereitend", abhaengig = [], ziel = "", extern = false }) {
  const s = txt(schritt), g = txt(geste), m = txt(modul);
  if (!s || !m || !g) return { ok: false, dossier: d, fehler: "Operation: schritt, modul und geste nötig" };
  if (NIE.test(g) || NIE.test(m)) return { ok: false, dossier: d, fehler: "Lohn ist tabu: keine Operation" };
  if (!OP_ARTEN.includes(art)) return { ok: false, dossier: d, fehler: `Operation: art unbekannt (${art})` };
  const nurMensch = NUR_MENSCH.test(g) || NUR_MENSCH.test(m) || extern;
  const id = operationsId(d.id, s);
  if (d.operationen.some((o) => o.id === id)) return { ok: true, dossier: d, fehler: null };   // déjà planifiée : aucun double
  const op = frei({ id, schluessel: operationsSchluessel(d.id, s), schritt: s, modul: m, geste: g,
    art: nurMensch && art !== "unumkehrbar" ? "zustimmungspflichtig" : art, nurMensch, extern: !!extern,
    abhaengig: [...abhaengig], ziel: txt(ziel), status: "geplant", versuche: 0, antworten: [] });
  const operationen = [...d.operationen, op].sort((a, b) => RANG[a.art] - RANG[b.art] || (a.schritt < b.schritt ? -1 : 1));
  return { ok: true, dossier: frei({ ...d, operationen }), fehler: null };
}

/**
 * Enregistre la réponse d'un module pour une opération (forme { schluessel, status, antwortId?, zeit? }).
 * Une réponse déjà reçue (même schluessel ET même antwortId, ou même statut final) ne change RIEN : pas de second effet.
 * @returns { dossier, neu: bool }
 */
export function antwortEmpfangen(d, { schluessel, status, antwortId = null, zeit = null, text = "" }) {
  const i = d.operationen.findIndex((o) => o.schluessel === schluessel);
  if (i < 0 || !OP_STATUS.includes(status)) return { dossier: d, neu: false };
  const o = d.operationen[i];
  const schon = o.antworten.some((a) => (antwortId && a.antwortId === antwortId) || (a.status === status && ["bestaetigt", "abgelehnt", "storniert"].includes(status)));
  if (schon) return { dossier: d, neu: false };
  if (["bestaetigt", "abgelehnt", "storniert"].includes(o.status) && status !== "storniert") return { dossier: d, neu: false };   // état final : figé
  const n = frei({ ...o, status, versuche: o.versuche + (status === "gesendet" ? 1 : 0), antworten: [...o.antworten, { status, antwortId, zeit, text: txt(text) }] });
  const operationen = d.operationen.map((x, j) => (j === i ? n : x));
  return { dossier: frei({ ...d, operationen }), neu: true };
}

/**
 * Le prochain geste permis pour une opération : jamais de second envoi d'un appel sans réponse avant vérification (14.3).
 * @returns "senden" | "erst_pruefen" | "warten_auf_abhaengige" | "mensch" | "nichts"
 */
export function naechsterSchritt(d, opId) {
  const o = d.operationen.find((x) => x.id === opId);
  if (!o) return "nichts";
  if (["bestaetigt", "abgelehnt", "storniert"].includes(o.status)) return "nichts";
  if (o.status === "ohne_antwort" || o.status === "gesendet") return "erst_pruefen";
  const vor = o.abhaengig.map((id) => d.operationen.find((x) => x.id === id));
  if (vor.some((x) => !x || x.status !== "bestaetigt")) return "warten_auf_abhaengige";
  return o.nurMensch ? "mensch" : "senden";
}

/** Bilan d'exécution (14.4, R17) : conserve ce qui a réussi, suspend seulement ce qui dépend d'un échec. */
export function ausfuehrungsStand(d) {
  const ops = d.operationen;
  const fehl = new Set(ops.filter((o) => o.status === "abgelehnt" || o.status === "ohne_antwort").map((o) => o.id));
  let gewachsen = true;
  while (gewachsen) {                                                 // la suspension se propage sans boucle
    gewachsen = false;
    for (const o of ops) if (!fehl.has(o.id) && o.abhaengig.some((a) => fehl.has(a))) { fehl.add(o.id); gewachsen = true; }
  }
  const ausgesetzt = ops.filter((o) => fehl.has(o.id) && o.status !== "abgelehnt" && o.status !== "ohne_antwort").map((o) => o.id);
  const erfolgreich = ops.filter((o) => o.status === "bestaetigt").map((o) => o.id);
  const offen = ops.filter((o) => !fehl.has(o.id) && o.status !== "bestaetigt" && o.status !== "storniert").map((o) => o.id);
  const gescheitert = ops.filter((o) => o.status === "abgelehnt" || o.status === "ohne_antwort").map((o) => o.id);
  const phase = !ops.length ? null : gescheitert.length ? (erfolgreich.length ? "teilweise" : "wiederaufnehmen")
    : offen.length ? "in_ausfuehrung" : "ausgefuehrt";
  return { phase, erfolgreich, gescheitert, ausgesetzt, offen };
}

/** Une annulation est une NOUVELLE opération documentée (14.4) : elle dit ce qu'elle restaure et ce qui demeure. */
export function stornoPlanen(d, opId, { bleibt = "", kosten = null } = {}) {
  const o = d.operationen.find((x) => x.id === opId);
  if (!o) return { ok: false, dossier: d, fehler: "Operation unbekannt" };
  if (o.art === "unumkehrbar") return { ok: false, dossier: d, fehler: "Nicht umkehrbar: nur eine Korrektur ist möglich" };
  const r = operationPlanen(d, { schritt: `storno:${o.schritt}`, modul: o.modul, geste: o.geste, art: "zustimmungspflichtig", abhaengig: [o.id], ziel: o.ziel, extern: o.extern });
  if (!r.ok) return r;
  const id = operationsId(d.id, `storno:${o.schritt}`);
  const operationen = r.dossier.operationen.map((x) => (x.id === id ? frei({ ...x, storniert: o.id, bleibt: txt(bleibt), kosten: kosten == null ? "nicht gemessen" : kosten }) : x));
  return { ok: true, dossier: frei({ ...r.dossier, operationen }), fehler: null };
}

/** Vérification (14.1 « Vérification ») : état relu, preuves manquantes, résultat attendu et observé, horizon. */
export function pruefungSetzen(d, { relesen = {}, fehlendeBelege = [], erwartet = "", beobachtet = null, horizont = null }) {
  return frei({ ...d, pruefung: frei({ relesen: { ...relesen }, fehlendeBelege: [...fehlendeBelege], erwartet: txt(erwartet),
    beobachtet: beobachtet == null ? "nicht gemessen" : beobachtet, horizont }) });
}

/** Suite (14.1 « Suite ») : incidents résiduels, reprise, correction, leçon proposée, lien vers la mesure économique. */
export function folgeSetzen(d, { rest = [], wiederaufnahme = null, korrektur = null, lektion = null, wirtschaft = null }) {
  return frei({ ...d, folge: frei({ rest: [...rest], wiederaufnahme, korrektur, lektion, wirtschaft: wirtschaft == null ? "nicht gemessen" : wirtschaft }) });
}
