// ============================================================
//  Z1 · LOT N3 · reste Q2 (13.12.2026), 6.T2 — LE LECTEUR DE L'IMPACT CALCULÉ AU BUREAU (clé n3:q2_reste_1213).
//  Lit la semaine du Tausch (schichtLage, la même lecture que la porte n°245), les Unterkünfte, et — pour les
//  remplaçants — les sources du contexte du Planungsassistent, assemblées par le code de la maison (assistentCtxFuer) :
//  app:stammdaten, state:antraege, state:verf, state:qualis, Verwaltung (pièces, Schulungen, fonctions), Unterkünfte,
//  matrice des distances. Une source manquante → aucun classement (« nicht ermittelbar », la source nommée), jamais une
//  liste fabriquée. Les dépôts lourds sont chargés à la demande : sous AUS, rien n'est importé ni lu.
//  Un Vorschuss ne lit rien (aucune Schicht, aucun montant).
// ============================================================
import { useEffect, useState } from "react";
import { einreichenImpakt, ersatzOhne, ERSATZ_MAX, eigeneZelle } from "./einreichenImpakt1213.js";
import { planSchicht } from "../zwillingRegler/q2rest/impaktFolgen.js";

const sicher = async (fn) => { try { return await fn(); } catch { return null; } };

/** Les lectures par défaut — injectables (bancs, scènes). */
export const EINREICHEN_LESER = Object.freeze({
  woche: async (ref) => { const l = await (await import("../../data/schichtTor.js")).schichtLage(ref); return l && l.gefunden ? l.week : null; },
  unterkuenfte: async () => (await import("../unterkunft/repository.js")).unterkunftRepository.liste(),
  stammdaten: async () => (await import("../../lib/storage.js")).sGet("app:stammdaten", null),
  antraege: async () => (await import("../../lib/storage.js")).sGet("state:antraege", null),
  verf: async () => (await import("../../lib/storage.js")).sGet("state:verf", null),
  qualis: async () => (await import("../../lib/storage.js")).sGet("state:qualis", null),
  verwaltung: async () => (await import("../verwaltung/repository.js")).verwaltungRepository.uebersicht(),
  distanz: async () => (await import("../einsatzsteuerung/repository.js")).distanzRepository.lesen(),
});

const QUELLE_WORT = Object.freeze({ stammdaten: "Stammdaten", antraege: "Abwesenheiten", verf: "Verfügbarkeiten", qualis: "Nachweise",
  verwaltung: "Verwaltung", unterkuenfte: "Unterkünfte", distanz: "Entfernungen" });

/**
 * Les remplaçants rangés par effet. `quellen` : les sources lues (null = non lue). → { liste:[{name,rang,grund}] } | { grund }
 * Pur à part les deux modules de la maison (chargés à la demande) : kandidatenBefund puis wirkungsRangliste.
 */
export async function ersatzRangliste({ antrag, week, quellen }) {
  const r = (antrag && antrag.schichtRef) || {};
  const schicht = week ? planSchicht(week, r.block, r.tag) : null;
  if (!schicht) return { grund: "Ersatz nicht ermittelbar — Plan dieser Schicht nicht gelesen." };
  const fehlt = Object.keys(QUELLE_WORT).filter((k) => quellen[k] == null || (k === "verwaltung" && !Array.isArray(quellen.verwaltung.maDokumente)));
  if (fehlt.length) return { grund: `Ersatz nicht ermittelbar — nicht gelesen: ${fehlt.map((k) => QUELLE_WORT[k]).join(", ")}.` };
  const [{ assistentCtxFuer }, { kandidatenBefund }, { wirkungsRangliste }, { dayDate }] = await Promise.all([
    import("../../lib/assistent/assistCtx.js"), import("../../lib/planungsAssistent.js"), import("../zwillingRegler/r36/klassement.js"), import("../../lib/dates.js")]);
  const v = quellen.verwaltung;
  const ctxFuer = assistentCtxFuer({
    data: { weeks: [week], stammdaten: quellen.stammdaten }, antraege: quellen.antraege, verf: quellen.verf, qualis: quellen.qualis,
    vw: { laedt: false, maDokumente: v.maDokumente || [], dokumentTypen: v.dokumentTypen || [], schulungen: v.schulungen || [], maFunktionen: v.maFunktionen || {} },
    unterkuenfte: quellen.unterkuenfte, distanzMatrix: quellen.distanz, bewertungEreignisse: [],
  });
  const ctx = ctxFuer ? ctxFuer(dayDate(week.monday, +r.tag)) : null;
  if (!ctx) return { grund: "Ersatz nicht ermittelbar — Kontext des Planungsassistenten unvollständig." };
  const zelle = eigeneZelle(schicht, antrag);
  const befund = kandidatenBefund(week, +r.tag, ctx, { funktion: (zelle && zelle.funktion) || null, adresse: schicht.adresse || null, ziel: { bi: +r.block }, ohneSatz: true });   // Z1 13:05 : aucun tarif lu (rateFor jamais appelé)
  const namen = ersatzOhne(befund && befund.kandidaten, antrag).slice(0, 8);
  if (!namen.length) return { liste: [], grund: "Niemand ist an diesem Tag frei und passend." };
  const rang = wirkungsRangliste(namen, { ctx, adresse: schicht.adresse || "", welt: null, baustelle: schicht.baustelle });
  return { liste: rang.slice(0, ERSATZ_MAX).map((x) => ({ name: x.name, rang: x.rang, grund: x.grund })), weitere: Math.max(0, namen.length - ERSATZ_MAX) };
}

/** Tout ce que la carte montre, pour un Antrag. */
export async function einreichenImpaktLaden(antrag, { leser = EINREICHEN_LESER } = {}) {
  const a = antrag || {};
  if (a.typ !== "tausch") return einreichenImpakt({ antrag: a });
  const L = { ...EINREICHEN_LESER, ...(leser || {}) };
  const [week, unterkuenfte, stammdaten, antraege, verf, qualis, verwaltung, distanz] = await Promise.all(
    ["woche", "unterkuenfte", "stammdaten", "antraege", "verf", "qualis", "verwaltung", "distanz"].map((k) => sicher(() => (k === "woche" ? L.woche(a.schichtRef) : L[k]()))));
  const w = week && Array.isArray(week.blocks) ? week : null;
  const uk = Array.isArray(unterkuenfte) ? unterkuenfte : null;
  const quellen = { stammdaten: stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten : null, antraege: Array.isArray(antraege) ? antraege : null,
    verf: verf && typeof verf === "object" ? verf : null, qualis: Array.isArray(qualis) ? qualis : null,
    verwaltung: verwaltung && typeof verwaltung === "object" ? verwaltung : null, unterkuenfte: uk, distanz: distanz && typeof distanz === "object" ? distanz : null };
  const ersatz = await sicher(() => ersatzRangliste({ antrag: a, week: w, quellen })) || { grund: "Ersatz nicht ermittelbar." };
  return einreichenImpakt({ antrag: a, week: w, unterkuenfte: uk, ersatz });
}

/** Le crochet de la carte : `aktiv` faux → rien lu, null. `daten` (bancs, scènes) : l'impact déjà calculé. */
export function useEinreichenImpakt(a, aktiv, daten = undefined) {
  const schluessel = aktiv && a ? [a.id, a.typ, a.status, a.zielMitarbeiterId, a.einweisungBestaetigt ? 1 : 0, JSON.stringify(a.schichtRef || null)].join("|") : "";
  const [stand, setStand] = useState({ k: "", d: null });
  useEffect(() => {
    if (!schluessel || daten !== undefined) return undefined;
    let tot = false;
    einreichenImpaktLaden(a).then((d) => { if (!tot) setStand({ k: schluessel, d }); }, () => { if (!tot) setStand({ k: schluessel, d: { typ: a.typ, gelesen: false, grund: "Plan dieser Schicht nicht gelesen." } }); });
    return () => { tot = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel]);
  if (!schluessel) return null;
  if (daten !== undefined) return daten;
  if (a.typ === "vorschuss") return einreichenImpakt({ antrag: a });
  return stand.k === schluessel ? stand.d : { typ: a.typ, laedt: true };
}
