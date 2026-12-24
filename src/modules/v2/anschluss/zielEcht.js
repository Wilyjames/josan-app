// ============================================================
//  V2 · ANSCHLUSS · zielEcht.js (fenêtre QUELLEN, lot P-F de l'audit P, arbitrage COORD 22:12) — « Gleiches Ziel, vier
//  Blickwinkel » (concept 10.6 l.814 : niveau visé · meilleure performance historique · capacité future · capacité en
//  incident) sur le PLAN RÉEL lu, par la porte existante (`lauf`, echt.js) ; lecteur inscrit dans LAUF_LESER et sortie
//  filtrée (sans le droit « plan » : le refus, rien d'autre).
//   · Angestrebt : les Std. de toutes les Schichten de la semaine montrée, équipes complètes ;
//   · Beste vergleichbare Woche : « nicht gelesen » — la règle existe (reglerPremium/modellVoll.js gesamtZiel) mais la V2
//     ne peut pas la lire (stundenKette.js tire la paie) ; elle attend qu'un hôte passe le chiffre (LIMITE, fiche) ;
//   · Künftig berechnet : « nicht gemessen » tant qu'aucune ressource future n'est saisie (Strategie) ;
//   · Bei Störung : la personne qui porte le plus de Std. de la semaine est retirée, SUR LA COPIE, et tout est recalculé
//     (szenario/gesamt.js) — aucun nom : « die Person mit den meisten Std. ».
//  Rien n'est écrit, rien n'est envoyé. Clé concept:v2_ziel_echt_1218 (lue par l'écran, pas ici).
// ============================================================
import { lauf } from "./echt.js";
import { verweigertText } from "./sicht.js";
import { gesamtPruefen } from "../szenario/gesamt.js";
import { stundenText as std } from "../kern/index.js";
import { besteVergleichbareWoche } from "./besteWoche.js";   // K-STEUERUNG-ECHT (c3) : seulement si l'hôte passe `kette`

const tag = (iso) => { const [, m, d] = String(iso).split("-"); return `${d}.${m}.`; };
const summe = (je, ids, k) => je.filter((x) => ids.has(x.engagementId)).reduce((n, x) => n + x.minuten[k], 0);

/** La personne (id, jamais montré) qui porte le plus de minutes sur les Schichten `ids` ; aucune → null. */
export function meisteStunden(zuteilungen = [], ids = new Set()) {
  const je = new Map();
  for (const z of Array.isArray(zuteilungen) ? zuteilungen : []) {
    if (!z || !z.ressourceId || !ids.has(z.engagementId) || !z.segment) continue;
    je.set(z.ressourceId, (je.get(z.ressourceId) || 0) + Math.max(0, z.segment.bis - z.segment.von));
  }
  let best = null;
  for (const [id, m] of [...je.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (!best || m > best.minuten) best = { id, minuten: m };
  return best;
}

const NG_WOCHE = Object.freeze({ id: "historisch", titel: "Beste vergleichbare Woche", wert: null, gemessen: false,
  satz: "Nicht gelesen: die guten Wochen kennt nur der Regler; kein Bildschirm reicht sie hierher." });
const NG_KUENFTIG = Object.freeze({ id: "kuenftig", titel: "Künftig berechnet", wert: null, gemessen: false,
  satz: "Keine künftigen Ressourcen erfasst (Einstellung, Schulung, Miete in „Strategie“): nicht gemessen." });

/**
 * @param stand  l'état du relais (appStand)   @param o { heute, L (lecteur sicht.js), kette? }
 *   `kette` (K-STEUERUNG-ECHT, clé concept:v2_steuerung_echt_1219) : les lignes zwilling_kette_woche lues par l'hôte (null = non
 *   lues) → « Beste vergleichbare Woche » calculée (besteWoche.js) ; ABSENT (undefined) → la colonne d'hier, le même objet.
 * @returns { verweigert, text } | { echt: true, uebung: false, kopie: true, gelesen, ziel, spalten[4] }
 */
export function echtesZiel(stand, { heute = "", L = null, kette = undefined } = {}) {
  if (!(L && L.darf && L.darf.plan)) return { verweigert: true, text: verweigertText(L) };
  const l = lauf(stand, { heute });
  if (!l.gelesen || !l.woche.size) {
    return { echt: true, uebung: false, kopie: true, gelesen: false, ziel: "Wochenplan nicht gelesen",
      spalten: [{ id: "ziel", titel: "Angestrebt", wert: null, gemessen: false, satz: "Wochenplan nicht gelesen." }, NG_WOCHE, NG_KUENFTIG,
        { id: "stoerfall", titel: "Bei Störung", wert: null, gemessen: false, satz: "Wochenplan nicht gelesen." }] };
  }
  const ids = l.woche;
  const gefordert = summe(l.g.jeEngagement, ids, "gefordert");
  const bereit = summe(l.g.jeEngagement, ids, "bereit");
  // JUMEAU-3 (24.12.2026) : « Heute bereit: 0 Std. » seul faisait croire que rien ne tient. Le calcul connaît trois états ; l'écran dit les trois,
  // avec les mots du moteur (szenario/gesamt.js : bereit, unter Bedingungen, nicht möglich). Un état à zéro ne se dit pas.
  const bedingt = summe(l.g.jeEngagement, ids, "bedingt"), exponiert = summe(l.g.jeEngagement, ids, "exponiert");
  const rest = (m, x) => [m ? `${std(m)} unter Bedingungen` : "", x ? `${std(x)} nicht möglich` : ""].filter(Boolean).join(", ");
  const k = meisteStunden(l.g.personal.zuteilungen, ids);
  let stoer = null, stoerBedingt = null, ihre = "";
  if (k) {
    const p = l.welt.personal || {};
    const g2 = gesamtPruefen({ ...l.welt, personal: { ...p, ressourcen: (p.ressourcen || []).filter((r) => r.id !== k.id),
      zuteilungen: (p.zuteilungen || []).filter((z) => z.ressourceId !== k.id) } });
    stoer = summe(g2.jeEngagement, ids, "bereit"); stoerBedingt = summe(g2.jeEngagement, ids, "bedingt");
    // JUMEAU-3 (24.12.2026, COORD2 16:06 point 8) : « 932,5 Std. statt 932,5 Std. » ne disait pas pourquoi rien ne bouge. Le moteur reforme
    // les équipes sans elle : la phrase dit dans combien de ses Schichten une autre personne peut tenir le poste, et dans combien non.
    const sie = new Set((p.zuteilungen || []).filter((z) => z.ressourceId === k.id && ids.has(z.engagementId)).map((z) => z.engagementId));
    const faellt = g2.jeEngagement.filter((x) => sie.has(x.engagementId) && x.minuten.exponiert > 0).length - l.g.jeEngagement.filter((x) => sie.has(x.engagementId) && x.minuten.exponiert > 0).length;
    const n = sie.size, sch = (z) => `${z} ${z === 1 ? "Schicht" : "Schichten"}`;
    ihre = faellt > 0 ? ` Sie steht in ${sch(n)}: ${faellt === n ? (n === 1 ? "sie" : "alle") : `${faellt} davon`} ${faellt === 1 ? "wäre" : "wären"} ohne sie nicht möglich.`
      : ` Sie steht in ${sch(n)}: in ${n === 1 ? "ihr" : "allen"} kann eine andere Person den Posten halten, das ist noch zu bestätigen.`;
  }
  return {
    echt: true, uebung: false, kopie: true, gelesen: true,
    ziel: `Alle Schichten ${tag(l.von)}–${tag(l.bis)} mit vollständigen Teams · Plan wie gelesen`,
    spalten: [
      { id: "ziel", titel: "Angestrebt", wert: std(gefordert), gemessen: true, satz: `Heute bereit: ${std(bereit)}.${rest(bedingt, exponiert) ? ` Dazu ${rest(bedingt, exponiert)}.` : ""}` },
      kette === undefined ? NG_WOCHE : besteVergleichbareWoche(kette, { montag: l.von, angestrebtMinuten: gefordert }), NG_KUENFTIG,
      k ? { id: "stoerfall", titel: "Bei Störung · die Person mit den meisten Std. fällt aus", wert: std(stoer), gemessen: true,
        satz: `${stoer === bereit && stoerBedingt === bedingt ? "Die Stunden bleiben gleich" : `Statt ${std(bereit)} bereit${bedingt || stoerBedingt ? `, unter Bedingungen ${std(stoerBedingt)} statt ${std(bedingt)}` : ""}`}; sie trägt ${std(k.minuten)} dieser Woche (angenommen, nichts geändert).${ihre}` }
        : { id: "stoerfall", titel: "Bei Störung", wert: null, gemessen: false, satz: "Niemand ist in dieser Woche eingeteilt: nicht gemessen." },
    ],
  };
}
