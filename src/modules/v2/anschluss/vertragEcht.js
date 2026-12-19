// ============================================================
//  V2 · ANSCHLUSS · vertragEcht.js (fenêtre V2, lot G5 de l'AUDIT-16, ordre COORD 18.12 22:03) — LES CONTRATS 16.3 SUR
//  LEURS VRAIS APPELANTS. Clé concept:v2_vertraege_echt_1218, livrée AUS (AUS : v2Lage et le Vergleich rendent exactement
//  ce qu'ils rendaient ; ce module n'est pas appelé).
//  AN :
//   · v2Lage (le calcul commun que lisent tous les écrans) porte `vertrag` : chaque engagement RÉEL de la semaine passe
//     par le contrat « Engagement », chaque source LUE par le contrat « Fait » (16.3 complet : audit16.js vertragPruefen).
//     Rendu : par ensemble, combien sont contrôlés, combien sont complets, et pour chaque champ combien le manquent.
//     Aucun nom, aucun identifiant de personne, aucun montant. Rien n'est inventé : un champ que l'app ne porte pas
//     manque, et c'est le constat (ex. « frist » : l'échéance n'existe pas dans le Wochenplan).
//   · le Vergleich (ansicht/vergleich.js) porte `abgleich` par variante : la règle d'intégrité du Résultat (16.3 l. 1236,
//     « la synthèse se réconcilie avec le détail ») appliquée aux COÛTS. Le total est recalculé depuis les postes et
//     comparé. Le résultat est un MOT, jamais un montant : il est le même pour tous les profils (les montants restent
//     filtrés par sicht.js, fix:v2_geld_sicht_1218, hors profils Geld). Un prix manquant → « nicht gemessen ».
//  PUR (lecture de la carte des clés seulement).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { vertragPruefen } from "./audit16.js";
import { betragLesen } from "../resilienz/kosten.js";   // F49 (G5) : la même lecture des montants que summe

export const V2_VERTRAEGE_ECHT = "concept:v2_vertraege_echt_1218";
export const vertraegeEchtAn = () => { try { return schalterAn(V2_VERTRAEGE_ECHT) === true; } catch { return false; } };

const VOLL = () => true;   // le contrat 16.3 complet (champs d'origine + champs du concept)
const txt = (v) => (v == null ? "" : String(v)).trim();
const r2 = (n) => Math.round(n * 100) / 100;

/** Un engagement réel (anschluss/lesen.js `welt.engagements`) → la forme du contrat. Seuls les champs portés par l'app. */
export function engagementAlsVertrag(e) {
  const posten = Array.isArray(e && e.posten) ? e.posten.map((p) => txt(p && (p.funktion || p.id))).filter(Boolean) : [];
  const b = txt(e && e.baustelle);
  return {
    id: txt(e && e.engagementId) || null,
    baustelle: b && b !== "—" ? b : null,
    segment: e && e.segment ? e.segment : null,
    posten: posten.length ? posten : null,
  };
}

/** Une source lue (anschluss/lesen.js `stand`) → la forme du contrat « Fait ». */
export function quelleAlsFakt(s) {
  return {
    id: txt(s && s.quelle) || null, quelle: txt(s && s.herkunft) || null, objekt: txt(s && s.quelle) || null,
    zustand: txt(s && s.stand) || null, version: s && s.version != null ? String(s.version) : null, qualitaet: txt(s && s.stand) || null,
  };
}

const FELD = /^[A-Za-zÄÖÜäöüß]+: ([A-Za-z]+) (fehlt|muss|ungültig)/;
/** Les erreurs d'un ensemble → { geprueft, vollstaendig, fehlt: { champ: n } } (champs triés). */
function zusammenfassen(art, objekte) {
  const fehlt = {};
  let ok = 0;
  for (const o of objekte) {
    const r = vertragPruefen(art, o, { an: VOLL });
    if (r.ok) { ok += 1; continue; }
    const felder = new Set(r.fehler.map((t) => { const m = FELD.exec(t); return m ? m[1].toLowerCase() : /Volumen/.test(t) ? "volumen" : "sonstiges"; }));
    for (const f of felder) fehlt[f] = (fehlt[f] || 0) + 1;   // garde:null-ok compteur de manques réels
  }
  return { geprueft: objekte.length, vollstaendig: ok, fehlt: Object.fromEntries(Object.entries(fehlt).sort(([a], [b]) => (a < b ? -1 : 1))) };
}

/**
 * Le contrôle des contrats sur le calcul commun (`lauf` de echt.js) : les engagements de la semaine montrée et les
 * sources lues. → { engagement, fakt, text } ; rien de lu → « nicht gelesen ».
 */
export function lageVertrag(l) {
  const a = l && l.a;
  if (!a || !a.welt || !Array.isArray(a.welt.engagements)) return { engagement: null, fakt: null, text: "Verträge 16.3: nicht gelesen" };
  const woche = l.woche instanceof Set ? l.woche : null;
  const eng = a.welt.engagements.filter((e) => !woche || woche.has(e.engagementId)).map(engagementAlsVertrag);
  const fakt = (Array.isArray(a.stand) ? a.stand : []).filter((s) => s && s.stand === "gelesen").map(quelleAlsFakt);
  const E = zusammenfassen("engagement", eng), F = zusammenfassen("fakt", fakt);
  return { engagement: E, fakt: F, text: `Verträge 16.3: ${E.vollstaendig} von ${E.geprueft} Einsätzen vollständig · ${F.vollstaendig} von ${F.geprueft} Quellen vollständig` };
}

export const ABGLEICH_TEXT = Object.freeze({
  stimmt: "Summe stimmt mit den Einzelposten überein.",
  weicht: "Summe weicht von den Einzelposten ab.",
  offen: "Abgleich nicht gemessen: nicht alle Preise sind bekannt.",
});

/**
 * La règle d'intégrité du Résultat sur les coûts : le total (`resilienz/kosten.js summe`) contre les postes.
 * @param s       le résultat de `summe(posten)` : { bekannt, vollstaendig }
 * @param posten  les postes bruts [{ betrag }] (ceux passés à `summe`)
 * → { stimmt: true|false|null, text } — jamais un montant.
 */
export function kostenAbgleich(s, posten = []) {
  if (!s || s.vollstaendig !== true || !Number.isFinite(s.bekannt)) return { stimmt: null, text: ABGLEICH_TEXT.offen };
  // F49 (relecture compte 2, G5 ; fenêtre DOSSIER) : chaque montant lu comme summe le lit (resilienz/kosten.js betragLesen,
  // Number(p.betrag) avec sa source) — « 70 » compte 70 des deux côtés : plus de fausse alerte « weicht ab » sur une somme juste.
  const detail = (Array.isArray(posten) ? posten : []).reduce((acc, p) => { const b = betragLesen(p); return acc + (b ? b.betrag : 0); }, 0);
  const stimmt = r2(detail) === r2(s.bekannt);
  return { stimmt, text: stimmt ? ABGLEICH_TEXT.stimmt : ABGLEICH_TEXT.weicht };
}
