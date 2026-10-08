// ============================================================
//  08.10.2026 · Wortlaut 455, lot F — L'ONGLET « EINSTELLUNGEN » DU
//  PLANUNGSASSISTENT, COMPLET.
//  (docs/KONZEPT-PLANUNGSASSISTENT-V2.md §3.3 et §8 ; V5 SMART V2 §7.4.3 et
//   §7.4.4.)
//
//  L'onglet renvoyait « stehen unter dem Plan ». Il porte désormais :
//   ① LA MATRICE DES DISTANCES (§7.4.4) : les paires calculées et les paires
//     manquantes, groupées par cause, et la SOURCE de chaque distance connue.
//     Jamais une distance devinée, jamais zéro pris pour une mesure : une
//     paire sans valeur est « nicht berechnet ».
//   ② LES RÉPARATIONS PAR RESPONSABLE (§7.4.3) : ce que « Optimierbar »
//     compte, rangé par celui qui peut le faire baisser (Lohn, Fuhrpark,
//     Kraftstoff, Unterkunft, Einsatzleitung), avec l'écran où il agit.
//
//  PUR : l'hôte lit le magasin et passe ce qu'il a ; ce fichier range.
// ============================================================
import { clean } from "../format.js";
import { distanzSchluessel, MATRIX_ART } from "../../modules/einsatzsteuerung/logic.js";

/** Les adresses de chantier de la semaine, et les Kästen qui n'en ont pas. */
function baustellenDerWoche(week) {
  const adressen = [];
  let ohne = 0;
  for (const b of (week && week.blocks) || []) {
    if (!b) continue;
    const a = clean(b.addr);
    if (a) { if (!adressen.includes(a)) adressen.push(a); } else if ((b.titles || []).some((t) => clean(t))) ohne++;
  }
  return { adressen, ohne };
}

/**
 *  ① L'état de la matrice pour la semaine affichée.
 *  @param matrix     la matrice lue (`distanzMatrix`), ou `null` si non lue.
 *  @param stammdaten pour les adresses de départ des Mitarbeiter.
 *  @returns `{ gemessen, paare:{gesamt, berechnet, fehlen, aufgegeben},
 *              quellen:[{quelle, anzahl}], ursachen:{baustellenOhneAdresse,
 *              mitarbeiterOhneStart, mitarbeiterGesamt} }` ou `{ gemessen:false, grund }`.
 */
export function distanzLage({ matrix = null, week = null, stammdaten = null } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  if (!matrix || typeof matrix !== "object") return { gemessen: false, grund: "matrix_ungelesen" };
  const { adressen, ohne } = baustellenDerWoche(week);
  const mas = ((stammdaten && stammdaten.mitarbeiter) || []).filter(Boolean);
  const mitStart = mas.map((m) => clean(m.start || m.adresse)).filter(Boolean);
  const paare = { gesamt: 0, berechnet: 0, fehlen: 0, aufgegeben: 0 };
  const quellen = new Map();
  const gesehen = new Set();
  const zaehle = (art, von, nach) => {
    const k = distanzSchluessel({ art, von, nach });
    if (!k || gesehen.has(k)) return;
    gesehen.add(k);
    paare.gesamt++;
    const e = matrix[k];
    if (e && e.km != null && !Number.isNaN(+e.km)) {
      paare.berechnet++;
      const q = clean(e.quelle) || "ohne Angabe";
      quellen.set(q, (quellen.get(q) || 0) + 1);
    } else if (e && e.endgueltig === true) paare.aufgegeben++;
    else paare.fehlen++;
  };
  for (const s of mitStart) for (const b of adressen) zaehle(MATRIX_ART.MA_BAU, s, b);
  for (let i = 0; i < adressen.length; i++) for (let j = i + 1; j < adressen.length; j++) zaehle(MATRIX_ART.BAU_BAU, adressen[i], adressen[j]);
  return {
    gemessen: true, paare,
    quellen: [...quellen.entries()].map(([quelle, anzahl]) => ({ quelle, anzahl })).sort((a, b) => b.anzahl - a.anzahl),
    ursachen: { baustellenOhneAdresse: ohne, mitarbeiterOhneStart: mas.length - mitStart.length, mitarbeiterGesamt: mas.length },
  };
}

/** ② Qui répare quoi, et où. `ansicht` est la vue de l'app où le geste se
 *  fait ; `null` quand c'est le plan lui-même (l'Einsatzleitung est ici). */
export const VERANTWORTUNG = Object.freeze({
  "Lohn + Zuschläge": { wer: "Lohn", ansicht: "loehne", geste: "Stundensatz erfassen", relais: true },
  Fahrzeuganteil: { wer: "Fuhrpark", ansicht: "statkosten", geste: "Kostenmodell öffnen", relais: true },
  Kraftstoff: { wer: "Kraftstoff", ansicht: "fuel", geste: "Kraftstoff öffnen", relais: true },
  Unterkunft: { wer: "Unterkunft", ansicht: "unterkunft", geste: "Unterkunft öffnen", relais: true },
  Verpflegungsmehraufwand: { wer: "Einsatzleitung", ansicht: null, geste: null, relais: false },
});
const EINSATZLEITUNG = { wer: "Einsatzleitung", ansicht: null, geste: null, relais: false };
const REIHE = ["Lohn", "Fuhrpark", "Kraftstoff", "Unterkunft", "Einsatzleitung"];

/**
 *  Les réparations (`reparaturenListe`) rangées par responsable, dans l'ordre
 *  fixe du concept. Une cause inconnue revient à l'Einsatzleitung : elle est
 *  dite, jamais perdue.
 *  @returns `[{ wer, ansicht, geste, relais, anzahl, posten:[{name, grund, anzahl}] }]`
 */
export function reparaturenNachVerantwortung(reparaturen) {
  const gruppen = new Map();
  for (const r of Array.isArray(reparaturen) ? reparaturen : []) {
    if (!r) continue;
    const v = VERANTWORTUNG[clean(r.name)] || EINSATZLEITUNG;
    if (!gruppen.has(v.wer)) gruppen.set(v.wer, { ...v, anzahl: 0, posten: [] });
    const g = gruppen.get(v.wer);
    g.anzahl += Number(r.anzahl) || 0;
    g.posten.push({ name: clean(r.name), grund: clean(r.grund), anzahl: Number(r.anzahl) || 0 });
  }
  return [...gruppen.values()].sort((a, b) => REIHE.indexOf(a.wer) - REIHE.indexOf(b.wer));
}

/** La question qui part au responsable par le relais (« Schick das der
 *  Lohn ») : ce qui manque, compté, et la semaine. Un texte de message, pas
 *  une clé d'écran : il voyage tel quel avec ses faits. */
export function relaisFrage(gruppe, wochenTag) {
  const g = gruppe || {};
  const was = (g.posten || []).map((p) => `${p.anzahl}× ${p.name}${p.grund ? ` (${p.grund})` : ""}`).join(", ");
  return {
    frage: `Planungsassistent, ${clean(wochenTag) || "diese Woche"}: bitte ergänzen, damit die Schichten bewertbar werden.`,
    fakten: was ? [was] : [],
  };
}
