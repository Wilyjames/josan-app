// ============================================================
//  V2 · ANSCHLUSS · assistentDeckungFunktion1220.js (compte 3, 20.12.2026) — CONCEPT 15.3 (l. 1176, 15-29) : « La semaine 51 affiche un
//  déficit estimé de 53 journées-personnes par fonction. Les six postes ouverts ont été contrôlés par bloc. »
//  Clé concept:v2_assistent_deckung_funktion_1220, AUS par défaut : `deckungFunktionLesen` rend null et l'Assistent garde
//  `deckung: welt.deckung || null` comme avant (app identique à l'octet).
//  AN : la Deckung par fonction de la semaine MONTRÉE, prise SEULEMENT dans ce que le client a déjà calculé — jamais recalculée ici
//  (la prévision V1 bedarfsprognose tire la paie : ni importée, ni copiée) :
//   ① `welt.abdeckung`, si l'hôte de l'Assistent la fournit (forme abdeckung4Wochen : { stand, wochen: [{ kw, isoJahr, defizit,
//      funktionen: [{ funktion, defizit }], unsicher }] }) ;
//   ② sinon la carte « Abdeckung » du Wochenplan déjà calculée dans cette session (lib/hotfixChiffresEinsatz1215.js
//      `planAbdeckungLetzte`, déposée seulement sous hotfix:chiffres_einsatz_1215 AN).
//  La semaine doit être la MÊME (KW et année ISO du lundi montré) ; sinon, ou sans calcul déjà fait : « nicht gelesen », avec la
//  lecture qui manque. Les postes « contrôlés par bloc » restent ceux du V1 (l.v1, déjà dans la réponse). Aucun nom de personne,
//  aucun montant, aucune paie, aucune écriture, aucun réseau. PUR (lecteurs injectables).
//  Fiche : docs/schalter/concept-v2-assistent-deckung-funktion-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { planAbdeckungLetzte } from "../../../lib/hotfixChiffresEinsatz1215.js";

export const DECKUNG_FUNKTION_SCHALTER = "concept:v2_assistent_deckung_funktion_1220";
export const deckungFunktionAn = () => { try { return schalterAn(DECKUNG_FUNKTION_SCHALTER) === true; } catch { return false; } };
export const FEHLT_ALT = "Deckung je Funktion (Personentage) nicht gelesen";

const pad = (n) => String(n).padStart(2, "0");
/** KW et année ISO d'un jour « AAAA-MM-JJ » (calcul pur, UTC) ; null si illisible. */
export function isoWoche(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (!Number.isFinite(t)) return null;
  const wt = (new Date(t).getUTCDay() + 6) % 7;   // lundi = 0
  const donnerstag = t + (3 - wt) * 86400000;
  const jahr = new Date(donnerstag).getUTCFullYear();
  return { kw: Math.floor((donnerstag - Date.UTC(jahr, 0, 1)) / 86400000 / 7) + 1, jahr };
}

const zahl = (x) => { const n = Number(x); return Number.isFinite(n) ? n : null; };

/** La semaine `w` (KW/année) dans une prévision abdeckung4Wochen ; null si absente ou non mesurée. */
export function wocheAusAbdeckung(a, w) {
  if (!a || typeof a !== "object" || a.rechnet === true || a.stand === "nicht_gemessen" || !Array.isArray(a.wochen) || !w) return null;
  const x = a.wochen.find((y) => y && Number(y.kw) === w.kw && (y.isoJahr == null || Number(y.isoJahr) === w.jahr));
  if (!x || zahl(x.defizit) == null) return null;
  return { woche: x, teilweise: a.stand === "teilweise" };
}

/**
 * La Deckung par fonction de la semaine montrée. Clé AUS → null (l'appelant garde welt.deckung). AN →
 * { deckung: { personentageFehlen, kw, funktionen } | null, zeilen: [{ text }], fehlt: string | null, quelle }
 */
export function deckungFunktionLesen(welt, woche, { an = deckungFunktionAn, plan = planAbdeckungLetzte } = {}) {
  let ein = false; try { ein = an() === true; } catch { ein = false; }
  if (!ein) return null;
  const w = woche && isoWoche(woche.von);
  const kwText = w ? `KW ${pad(w.kw)}/${w.jahr}` : "die gezeigte Woche";
  let treffer = null, quelle = null;
  if (w) {
    treffer = wocheAusAbdeckung(welt && welt.abdeckung, w); if (treffer) quelle = "Prognose des Assistenten";
    if (!treffer) { let p = null; try { p = plan(); } catch { p = null; } treffer = wocheAusAbdeckung(p && p.a, w); if (treffer) quelle = "Prognose des Wochenplans"; }
  }
  if (!treffer) {
    const fehlt = `Deckung je Funktion nicht gelesen: die Prognose für ${kwText} ist hier noch nicht berechnet (erst im Wochenplan)`;
    return { deckung: null, zeilen: [], fehlt, quelle: null };
  }
  const x = treffer.woche;
  const personentageFehlen = Math.max(0, Math.round(zahl(x.defizit)));
  const funktionen = (Array.isArray(x.funktionen) ? x.funktionen : [])
    .filter((f) => f && typeof f.funktion === "string" && f.funktion.trim() && zahl(f.defizit) != null && zahl(f.defizit) > 0)
    .map((f) => ({ funktion: f.funktion.trim(), defizit: Math.round(zahl(f.defizit)) }));
  const zeilen = [];
  if (funktionen.length) zeilen.push({ text: `Je Funktion (${kwText}): ${funktionen.map((f) => `${f.funktion} ${f.defizit}`).join(" · ")} Personentage` });
  else if (personentageFehlen === 0) zeilen.push({ text: `Je Funktion (${kwText}): rechnerisch gedeckt` });
  const unsicher = zahl(x.unsicher);
  if (unsicher != null && unsicher > 0) zeilen.push({ text: `Davon unsicher: ${Math.round(unsicher)} Personentage (Angaben noch offen)` });
  zeilen.push({ text: `Quelle: ${quelle}${treffer.teilweise ? " · teilweise gemessen" : ""}` });
  return { deckung: { personentageFehlen, kw: pad(w.kw), funktionen }, zeilen, fehlt: null, quelle };
}

/** Les données manquantes : sous AN, la phrase générale est remplacée par la lecture qui manque (même place). */
export function fehlendMit(fehlendeDaten, df) {
  if (!df) return fehlendeDaten;
  const l = Array.isArray(fehlendeDaten) ? fehlendeDaten : [];
  return df.fehlt ? l.map((x) => (x === FEHLT_ALT ? df.fehlt : x)) : l;
}
