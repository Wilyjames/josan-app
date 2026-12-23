// ============================================================
//  Z1 · LOT N3 · reste Q2, point 2 (13.12.2026) — LE LECTEUR DU TAUSCH VÉRIFIÉ (clé n3:q2_reste_1213).
//  Lit ce que la règle pure (tauschPruefung1213.js) juge : la Schicht au plan (schichtLage — la même lecture que la
//  porte n°245), app:stammdaten, state:verwaltung.maFunktionen, state:qualis. Une lecture qui échoue rend `null` :
//  la règle dit alors « nicht prüfbar », jamais OK et jamais refusé.
//  Les deux gardes du magasin (Zusage du collègue, Genehmigen) passent par ici ; clé AUS → null, sans rien lire.
// ============================================================
import { sGet, sGetStand } from "../../lib/storage.js";
import { medizinVorab } from "../verwaltung/medizinUrteil.js";
import { schichtLage } from "../../data/schichtTor.js";
import { tauschPruefungAn, tauschSchichtLesen, tauschPruefen, zusageFehler, genehmigenFehler } from "./tauschPruefung1213.js";

const sicher = async (fn) => { try { return await fn(); } catch { return null; } };

/** Les lectures par défaut — injectables (banc). */
export const STANDARD_LESER = Object.freeze({
  lage: (ref) => schichtLage(ref),
  stammdaten: () => sGet("app:stammdaten", null),
  verwaltung: () => sGet("state:verwaltung", null),
  qualis: () => sGet("state:qualis", null),
  abwesenheiten: async () => { const { wert, gefallen } = await sGetStand("state:antraege", []); return gefallen ? null : wert || []; },
});

/** Ce que la règle lit, pour un Tausch : { schicht, stammdaten, maFunktionen, qualis } (`null` = non lu). */
export async function tauschPruefungDaten(antrag, { leser = STANDARD_LESER } = {}) {
  const a = antrag || {};
  const L = { ...STANDARD_LESER, ...(leser || {}) };
  const [lage, stammdaten, verwaltung, qualis, abwesenheiten] = await Promise.all([
    sicher(() => L.lage(a.schichtRef)), sicher(() => L.stammdaten()), sicher(() => L.verwaltung()), sicher(() => L.qualis()), sicher(() => L.abwesenheiten()),
  ]);
  return {
    schicht: lage && lage.gefunden && lage.week ? tauschSchichtLesen(lage.week, a.schichtRef, a) : { gefunden: false },
    stammdaten: stammdaten && typeof stammdaten === "object" ? stammdaten : null,
    maFunktionen: verwaltung && verwaltung.maFunktionen && typeof verwaltung.maFunktionen === "object" ? verwaltung.maFunktionen : null,
    qualis: Array.isArray(qualis) ? qualis : null, abwesenheiten: Array.isArray(abwesenheiten) ? abwesenheiten : null,
    dokumente: verwaltung && Array.isArray(verwaltung.dokumentTypen) ? { dokumentTypen: verwaltung.dokumentTypen, maDokumente: verwaltung.maDokumente || [] } : null,
  };
}

/** Le verdict complet pour un Tausch ; `bestaetigt` = { von } quand l'Einweisung est confirmée. */
export async function tauschPruefungLaden(antrag, { bestaetigt = null, leser = STANDARD_LESER } = {}) {
  const daten = await tauschPruefungDaten(antrag, { leser });
  return medizinVorab(() => tauschPruefen({ antrag: antrag || {}, ...daten, bestaetigt }));   // 23.12 : qui ne lit pas les pièces médicales attend le oui / non du serveur
}

/** Garde de la Zusage (« ja ») du collègue : le refus (a)/(b), ou null. AUS : null sans rien lire. */
export async function tauschZusageSperre(antrag, opts = {}) {
  if (!tauschPruefungAn()) return null;
  return zusageFehler(await tauschPruefungLaden(antrag, opts));
}

/** Garde du Genehmigen : (a)/(b), puis l'Einweisung non confirmée, ou null. AUS : null sans rien lire. */
export async function tauschGenehmigenSperre(antrag, { bestaetigt = null, ...opts } = {}) {
  if (!tauschPruefungAn()) return null;
  return genehmigenFehler(await tauschPruefungLaden(antrag, { ...opts, bestaetigt }));
}
