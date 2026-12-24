// ============================================================
//  PLANSPIEL · EINGESTELLT (21.12.2026, C2-PS-EING, paquet 1) — clé planspiel:eingestellt_1221 (AUS par défaut).
//  Exigence du Chef (21.12) : « Tous les paramètres possibles du Planspiel doivent avoir un réglage automatique ou un réglage
//  standard et doivent d'abord fonctionner avec ce réglage avant que vienne un réglage manuel » ; « … automatique jusqu'au
//  niveau 4 ».
//  UNE résolution pour chaque paramètre du Planspiel : Manuell (réglé par la Leitung) → Automatisch (déduit des données réelles
//  ou d'un autre réglage) → Standard (valeur de départ). Jamais vide, jamais « nicht eingestellt ». Une LECTURE ratée reste
//  « nicht gelesen » (on ne sait pas si un réglage manuel existe) — jamais un faux chiffre.
//  MODULE PUR : ni React, ni supabase, ni horloge. Il n'importe que des fichiers purs.
// ============================================================

import { historienSoll, historienWochen } from "../../zwillingRegler/historieRegel1224.js";   // JUMEAU-3 24.12 : la règle « Historie » une seule fois (dès deux semaines) ; fichier pur, sans import
export const EINGESTELLT_SCHALTER = "planspiel:eingestellt_1221";
export const HERKUNFT = Object.freeze({ standard: "Standard", auto: "Automatisch", manuell: "Manuell" });

/** Startwerte du concept (ch. 11), recopiés de zwillingRegler/stundenKette.js STARTWERTE (banc de concordance). */
export const STARTWERTE = Object.freeze({ 2: 1, 3: 0.97, 4: 0.97, 5: 0.95, 6: 0.95, 7: 0.95 });
/** Gesamt-Ziel standard : PROPOSITION (aucune valeur dans le concept) = Startwert du dernier maillon (95 %), l'exemple
 *  « G = 95 % » du concept Q1 (q1Konzept.js:172). À faire valider par le Chef (doc PLANSPIEL-EINGESTELLT-1221 §5). */
export const GESAMT_STANDARD = 0.95;
/** Niveau d'autonomie standard (ordre du Chef 21.12 : automatique jusqu'au niveau 4). */
export const STUFE_STANDARD = 4;

const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const ganz15 = (n) => (Number.isInteger(n) && n >= 1 && n <= 5 ? n : null);

/** Le Gesamt-Ziel descendu aux maillons 2–7 : recopie PURE de zwillingRegler/q1Konzept/q1Konzept.js gesamtAbgeleitet
 *  (ce fichier lit la carte des clés : non importable ici) — banc de concordance. */
export function gesamtAbgeleitet(g, start = {}) {
  const G = zahl(g);
  if (G == null || !(G > 0) || G > 1) return null;
  const ende = zahl(start[7]);
  const total = ende != null ? 1 - ende : 0;
  const out = {};
  for (const nr of [2, 3, 4, 5, 6, 7]) {
    const sv = zahl(start[nr]);
    const teil = total > 0 && sv != null ? Math.min(1, Math.max(0, (1 - sv) / total)) : 1;
    out[nr] = Math.round(Math.max(G, 1 - (1 - G) * teil) * 10000) / 10000;
  }
  return out;
}

export const eingestelltAn = (karte) => !!karte && typeof karte === "object" && karte[EINGESTELLT_SCHALTER] === "an";

/** La même règle que le Regler, par la même fonction (historieRegel1224.js) : dès deux semaines, quatre meilleures au plus. */
export const historie = (werte) => historienSoll(werte, { lesen: zahl });
/** « aus den besten 4 von 12 Wochen », ou « aus 2 Wochen » tant qu'il y en a moins de quatre. */
const grundHistorie = (werte) => { const n = historienWochen(werte, { lesen: zahl }); return n >= 4 ? "aus den besten 4 von 12 Wochen" : `aus ${n} Wochen`; };

/**
 * Le Ziel d'un maillon (ziel = "gesamt" | "glied:<n>"), quand la Leitung n'a rien réglé.
 * gesamtRow : la ligne « gesamt » lue (réglée par la Leitung), ou null ; anteile : { [nr]: [parts des semaines] } (facultatif).
 * → { wert (0..1), herkunft: "Automatisch"|"Standard", grund }
 */
export function zielOhneEinstellung(ziel, { gesamtRow = null, anteile = null } = {}) {
  if (ziel === "gesamt") {
    const h = historie(anteile && anteile[7]);
    if (h != null) return { wert: h, herkunft: HERKUNFT.auto, grund: grundHistorie(anteile && anteile[7]) };
    return { wert: GESAMT_STANDARD, herkunft: HERKUNFT.standard, grund: "Startwert" };
  }
  const nr = Number(String(ziel).replace(/^glied:/, ""));
  if (!Number.isInteger(nr) || nr < 2 || nr > 7) return null;
  const g = gesamtRow && gesamtRow.einheit === "anteil" ? zahl(gesamtRow.wert) : null;
  const abg = g != null ? gesamtAbgeleitet(g, STARTWERTE) : null;
  if (abg && abg[nr] != null) return { wert: abg[nr], herkunft: HERKUNFT.auto, grund: "aus dem Gesamt-Ziel" };
  const h = historie(anteile && anteile[nr]);
  if (h != null) return { wert: h, herkunft: HERKUNFT.auto, grund: grundHistorie(anteile && anteile[nr]) };
  return { wert: STARTWERTE[nr], herkunft: HERKUNFT.standard, grund: "Startwert" };
}

/**
 * Le niveau d'autopilot d'un domaine : réglé (Manuell) → la Selbstständigkeit du Bereich lue (Automatisch) → 4 (Standard).
 * gesetzt : la valeur lue d'autopilot_stufen_lesen pour ce domaine (ou null) ; bereichStufe : la Selbstständigkeit du Bereich.
 */
export function autopilotStufe(gesetzt, bereichStufe = null) {
  if (ganz15(gesetzt) != null) return { stufe: gesetzt, herkunft: HERKUNFT.manuell };
  if (ganz15(bereichStufe) != null) return { stufe: bereichStufe, herkunft: HERKUNFT.auto };
  return { stufe: STUFE_STANDARD, herkunft: HERKUNFT.standard };
}

/** La classe d'une source du lecteur unique stufeFuer (stufe.js de la Vernetzung). */
export function stufeHerkunft(quelle) {
  if (quelle === "standard") return HERKUNFT.standard;
  if (quelle === "kette" || quelle === "domaene") return HERKUNFT.auto;
  return HERKUNFT.manuell;
}

/** Le mot d'une origine de Frist, de palier ou de Soll de l'app → Standard / Automatisch / Manuell. */
export function herkunftKlasse(art) {
  const a = String(art || "").toLowerCase();
  if (!a || a === "standard" || a === "hier" || a === "start" || a === "konzept" || a === "ausgangswert") return HERKUNFT.standard;
  if (["abgeleitet", "verlauf", "historie", "gesamt", "fristen", "vertrag", "kette", "domaene"].includes(a)) return HERKUNFT.auto;
  return HERKUNFT.manuell;
}

export const prozentText = (w) => `${String(Math.round(w * 1000) / 10).replace(".", ",")} %`;

/**
 * Contrat des lecteurs : le relevé « Eingestellt » — chaque paramètre réglable du Planspiel avec sa valeur ET son origine.
 * quellen : { schalter|karte, soll (zwilling_soll_lesen), autopilotStufen, anteile } ; clé AUS → null (rien n'est monté).
 */
export function lesenEinstellung1221(quellen = {}, { profil = null, heute = null } = {}) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  if (!eingestelltAn(q.schalter || q.karte)) return null;
  const sollGelesen = !!q.soll && typeof q.soll === "object" && Array.isArray(q.soll.soll);
  const rows = new Map((sollGelesen ? q.soll.soll : []).filter((r) => r && typeof r === "object").map((r) => [String(r.ziel || ""), r]));
  const eintraege = [];
  for (const ziel of ["gesamt", "glied:2", "glied:3", "glied:4", "glied:5", "glied:6", "glied:7"]) {
    const row = rows.get(ziel);
    const w = row && row.einheit === "anteil" ? zahl(row.wert) : null;
    if (!sollGelesen) { eintraege.push({ id: `ziel.${ziel}`, wert: "nicht gelesen", einstellung: null }); continue; }
    if (w != null) { eintraege.push({ id: `ziel.${ziel}`, wert: prozentText(w), einstellung: HERKUNFT.manuell }); continue; }
    const z = zielOhneEinstellung(ziel, { gesamtRow: rows.get("gesamt") || null, anteile: q.anteile || null });
    eintraege.push({ id: `ziel.${ziel}`, wert: prozentText(z.wert), einstellung: z.herkunft });
  }
  const ap = q.autopilotStufen && typeof q.autopilotStufen === "object" && !q.autopilotStufen.fehler ? q.autopilotStufen : null;
  for (const d of ["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]) {
    if (!ap) { eintraege.push({ id: `stufe.${d}`, wert: "nicht gelesen", einstellung: null }); continue; }
    const s = autopilotStufe(ap[d]);
    eintraege.push({ id: `stufe.${d}`, wert: `Stufe ${s.stufe}`, einstellung: s.herkunft });
  }
  return { stand: { profil: profil || null, heute: heute || null }, eintraege, ohneWert: eintraege.filter((e) => e.einstellung == null).map((e) => e.id) };
}
