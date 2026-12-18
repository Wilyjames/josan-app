// ============================================================
//  V2 · MODELL · messung.js (fenêtre V2, Lot F5, 18.12.2026) — LES CINQ NATURES D'UNE VALEUR AVEC CE QU'ELLES EXIGENT,
//  LA FRAÎCHEUR (« alternd »), L'INDICATEUR À DEUX POPULATIONS, LES COÛTS EN QUATRE ÉTATS.
//  Concept V2 : 6.2 (Mesurée : valeur, source, date, périmètre · Estimée : ≈, méthode, intervalle · Prévue : horizon, date
//  de calcul, hypothèses · Simulée : scénario, dépendances · Inconnue : tiret, motif, responsable, prochaine vérification ;
//  second axe « fraîche, vieillissante, périmée, contradictoire ou inaccessible avec les droits du lecteur »), 6.4 (« Une
//  nouvelle commande modifie la base de calcul. Conserver les deux populations »), 6.5 (coût : « montants manquants,
//  estimés, engagés et constatés. Un total partiel est explicitement partiel »). Étude V2·1 : E1-210, 211, 225, 227.
//
//  Complète l0/messung.js sans le modifier : `messwert` reste la forme de base ; on y ajoute ce que chaque nature exige,
//  et ce qui manque est listé (jamais inventé). Aucun seuil de fraîcheur n'est fixé ici : l'appelant les donne.
//  PUR : importe seulement l0/messung.js (lui-même : kern).
// ============================================================
import { messwert, NICHT_GEMESSEN } from "../l0/messung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const zahl = (n) => typeof n === "number" && Number.isFinite(n);
const R2 = (x) => Math.round(x * 100) / 100;

/** Ce que chaque nature exige (concept 6.2), en allemand pour la liste « fehlt ». */
export const PFLICHT_JE_ART = Object.freeze({
  gemessen: [["quelle", "Quelle"], ["stand", "Stand (Datum)"], ["umfang", "Umfang"]],
  geschaetzt: [["methode", "Methode"], ["intervall", "Intervall"]],
  prognose: [["horizont", "Horizont"], ["berechnetAm", "Berechnungsdatum"], ["annahmen", "Annahmen"]],
  simuliert: [["szenario", "Szenario"], ["abhaengigkeiten", "Abhängigkeiten"]],
  nicht_gemessen: [["motiv", "Grund"], ["verantwortlich", "zuständig"], ["naechstePruefung", "nächste Prüfung"]],
});

const vorhanden = (k, v) => {
  if (k === "intervall") return istObjekt(v) && zahl(v.unten) && zahl(v.oben) && v.unten <= v.oben;
  if (k === "annahmen" || k === "abhaengigkeiten") return Array.isArray(v) && v.length > 0 && v.every((x) => txt(x));
  return !!txt(v);
};

/**
 * Une valeur avec sa nature et ce que la nature exige.
 * @returns { wert: messwert (l0), art, angaben: {…}, fehlt: [texte], vollstaendig }
 *  Une valeur absente devient « nicht_gemessen » (l0) : on exige alors motif, responsable et prochaine vérification.
 */
export function messwertVoll(o = {}) {
  const m = messwert({ wert: o.wert, einheit: o.einheit, art: o.art || "gemessen", quelle: o.quelle, fenster: o.fenster || null });
  const pflicht = PFLICHT_JE_ART[m.art] || [];
  const angaben = {}, fehlt = [];
  for (const [k, text] of pflicht) {
    if (vorhanden(k, o[k])) angaben[k] = k === "intervall" ? { unten: o[k].unten, oben: o[k].oben } : Array.isArray(o[k]) ? [...o[k]] : txt(o[k]);
    else fehlt.push(text);
  }
  if (m.art === "geschaetzt" && angaben.intervall && m.wert != null && (m.wert < angaben.intervall.unten || m.wert > angaben.intervall.oben)) fehlt.push("Wert liegt außerhalb des Intervalls");
  return { wert: m, art: m.art, angaben, fehlt, vollstaendig: fehlt.length === 0 };
}

/** Texte court : « ≈ 7,5 Std. (6–9) », « — (Grund: …) ». */
export function messwertText(v) {
  if (!v || !v.wert) return NICHT_GEMESSEN;
  const m = v.wert;
  if (m.art === "nicht_gemessen" || m.wert == null) return v.angaben && v.angaben.motiv ? `— (${v.angaben.motiv})` : "—";
  const z = (x) => String(R2(x)).replace(".", ",");
  const basis = `${m.art === "geschaetzt" ? "≈ " : ""}${z(m.wert)} ${m.einheit}`;
  if (m.art === "geschaetzt" && v.angaben.intervall) return `${basis} (${z(v.angaben.intervall.unten)}–${z(v.angaben.intervall.oben)})`;
  if (m.art === "prognose") return `${basis} (Prognose)`;
  if (m.art === "simuliert") return `${basis} (Simulation)`;
  return basis;
}

// ------------------------------------------------------------
//  Fraîcheur (second axe, 6.2) : frisch · alternd · veraltet · nicht gelesen · widerspruch · nicht erlaubt
// ------------------------------------------------------------
export const FRISCHE = Object.freeze(["frisch", "alternd", "veraltet", "nicht gelesen", "widerspruch", "nicht erlaubt", "unbekannt"]);
export const FRISCHE_TEXT = Object.freeze({
  frisch: "aktuell", alternd: "wird alt", veraltet: "veraltet", "nicht gelesen": "nicht gelesen",
  widerspruch: "widersprüchlich", "nicht erlaubt": "keine Berechtigung", unbekannt: "Alter nicht bewertbar",
});

/**
 * @param o.gelesenAm  minute epoch de la lecture (null → « nicht gelesen »)
 * @param o.jetzt      minute epoch du calcul (passée : aucune horloge ici)
 * @param o.frischMin  âge maximal « frisch » ; o.veraltetMin : âge à partir duquel « veraltet » (l'appelant les fixe)
 * @param o.widerspruch, o.erlaubt  priment sur l'âge
 */
export function frische({ gelesenAm = null, jetzt = null, frischMin = null, veraltetMin = null, widerspruch = false, erlaubt = true } = {}) {
  if (erlaubt === false) return "nicht erlaubt";
  if (gelesenAm == null) return "nicht gelesen";
  if (widerspruch === true) return "widerspruch";
  if (!Number.isInteger(gelesenAm) || !Number.isInteger(jetzt) || !Number.isInteger(frischMin) || !Number.isInteger(veraltetMin) || frischMin > veraltetMin) return "unbekannt";
  const alter = jetzt - gelesenAm;
  if (alter < 0) return "unbekannt";
  if (alter <= frischMin) return "frisch";
  if (alter < veraltetMin) return "alternd";
  return "veraltet";
}

// ------------------------------------------------------------
//  L'indicateur à deux populations (6.4) : une nouvelle commande change la base, les deux restent visibles
// ------------------------------------------------------------
/**
 * @param vorher, nachher  { zaehler, nenner, basis: Text (ex. « Bestellung KW 50 ») }
 * @returns { vorher: {quote}, nachher: {quote}, basisGeaendert, vergleichbar, text }
 *  Base différente → jamais « besser » ni « schlechter » : les deux quotas sont donnés côte à côte.
 */
export function zweiPopulationen(vorher = {}, nachher = {}) {
  const q = (x) => (zahl(x && x.zaehler) && zahl(x && x.nenner) && x.nenner > 0 ? R2((x.zaehler / x.nenner) * 100) : null);
  const qa = q(vorher), qb = q(nachher);
  const basisGeaendert = txt(vorher.basis) !== txt(nachher.basis) || (zahl(vorher.nenner) && zahl(nachher.nenner) && vorher.nenner !== nachher.nenner);
  const p = (x) => (x == null ? NICHT_GEMESSEN : `${String(x).replace(".", ",")} %`);
  const vergleichbar = !basisGeaendert && qa != null && qb != null;
  const text = vergleichbar
    ? `${p(qa)} → ${p(qb)} (gleiche Basis: ${txt(nachher.basis) || "ohne Namen"})`
    : `${p(qa)} auf Basis ${txt(vorher.basis) || "unbekannt"} · ${p(qb)} auf Basis ${txt(nachher.basis) || "unbekannt"} – Basis geändert, kein Vergleich`;
  return { vorher: { ...vorher, quote: qa }, nachher: { ...nachher, quote: qb }, basisGeaendert, vergleichbar, text };
}

// ------------------------------------------------------------
//  Coûts en quatre états (6.5) : fehlend · geschätzt · gebunden · festgestellt — un total partiel est dit partiel
// ------------------------------------------------------------
export const KOSTEN_STAENDE = Object.freeze(["fehlend", "geschaetzt", "gebunden", "festgestellt"]);
/**
 * @param posten [{ id, stand: KOSTEN_STAENDE, betrag? }]  (« gebunden » = engagé, « festgestellt » = constaté)
 * @returns { je: { geschaetzt, gebunden, festgestellt } (sommes séparées), fehlend: [id], teilweise, text }
 */
export function kostenStand(posten = []) {
  const je = { geschaetzt: 0, gebunden: 0, festgestellt: 0 }, fehlend = [];
  for (const p of Array.isArray(posten) ? posten : []) {
    if (!istObjekt(p)) continue;
    if (p.stand !== "fehlend" && KOSTEN_STAENDE.includes(p.stand) && zahl(p.betrag)) je[p.stand] = R2(je[p.stand] + p.betrag);
    else fehlend.push(txt(p.id) || "?");
  }
  const e = (x) => `${x.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const teile = [`festgestellt ${e(je.festgestellt)}`, `gebunden ${e(je.gebunden)}`, `geschätzt ≈ ${e(je.geschaetzt)}`];
  const text = `${fehlend.length ? "Teilsumme – " : ""}${teile.join(" · ")}${fehlend.length ? ` · ${fehlend.length} ${fehlend.length === 1 ? "Betrag fehlt" : "Beträge fehlen"}` : ""}`;
  return { je, fehlend: fehlend.sort(), teilweise: fehlend.length > 0, text };
}

