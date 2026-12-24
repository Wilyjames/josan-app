// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LE MODÈLE (pur) DES TROIS ONGLETS DU REGLER COMPLET EN PREMIUM :
//  « Glieder », « Fristen », « Vergleich » (clés zwilling:leitstand_voll_1213 / zwilling:fristen_wirken_1213, posés par fix2 ;
//  premium sous zwilling:regler_premium_1213). Les calculs restent ceux de leitstand/ (anteile, Soll, vergleichen) :
//  ici seulement le tri, le statut, la phrase. Un maillon sans mesure n'est jamais un 0 % ni un goulot.
// ============================================================
import { GLIEDER } from "../stundenKette.js"; import { wirkungDatumAn, querWirkungDatiert } from "../q6/wirkungDatum.js";
import { fristenKatalog } from "../leitstand/fristenWirken.js"; import { chiffresC1217An } from "../../../lib/hotfixChiffresC1217.js";   // C8 17.12 C9 (hotfix:chiffres_c_1217) : nieWochen ; AUS : absent   // Q1 ② : sous la clé, les Fristen de Q1 en plus

const R1 = (x) => Math.round(x * 10) / 10;

/**
 * Les maillons 2…7 comme objectifs : { glieder: [{ nr, key, label, profil, modul, ist, soll, quelle, erreichbar, verlauf,
 * gapPkt, stand, engpass, nieErreicht, enger }], gemessen, unter, engpass, ungemessen }.
 * `anteile` : { [nr]: [part 0..1…] } (anciennes d'abord) ; `soll` : sollJeGliederVoll().
 */
export function gliederZiele(anteile = {}, soll = {}, woche = null) {   // FIX-CHIFFRES 16.12 G7 (hotfix:eine_quelle_1216) : `woche` = letzteWocheAnteile(...) — tous les Ist de la MÊME semaine close ; null (AUS) : comme hier
  const glieder = GLIEDER.filter((g) => g.nr > 1).map((g) => {
    const w = (anteile && Array.isArray(anteile[g.nr]) ? anteile[g.nr] : []).filter((x) => Number.isFinite(Number(x))).map(Number);
    const s = soll ? soll[g.nr] : null;
    const ist = woche ? (woche.anteile[g.nr] != null ? woche.anteile[g.nr] : null) : w.length ? w[w.length - 1] : null;
    const sw = s && Number.isFinite(Number(s.wert)) ? Number(s.wert) : null;
    const gapPkt = ist != null && sw != null ? R1((ist - sw) * 100) : null;
    const stand = ist == null ? "ungemessen" : gapPkt == null || gapPkt >= 0 ? "ok" : gapPkt > -5 ? "warn" : "gefahr";
    return {
      nr: g.nr, key: g.key, label: g.label, profil: g.profil, modul: g.modul,
      ist, soll: sw, quelle: s ? s.quelle : null, erreichbar: s && s.erreichbar != null ? Number(s.erreichbar) : null, erreichbarAus: s && s.erreichbar != null ? Math.min(4, Number(s.wochen) || 4) : null,
      verlauf: w.slice(-8), gapPkt, stand, engpass: false, ...(woche ? { woche: woche.text } : {}),
      nieErreicht: !!(s && s.nieErreicht), ...(s && s.nieErreicht && (chiffresC1217An() || s.wochen !== 8) ? { nieWochen: s.wochen } : {}), enger: !!(s && s.vorschlag != null), vorschlag: s && s.vorschlag != null ? Number(s.vorschlag) : null,
    };
  });
  const gemessen = glieder.filter((g) => g.stand !== "ungemessen");
  const unter = gemessen.filter((g) => g.gapPkt != null && g.gapPkt < 0);
  const eng = unter.length ? unter.reduce((a, b) => (b.gapPkt < a.gapPkt ? b : a)) : null;
  if (eng) eng.engpass = true;
  return { glieder, gemessen: gemessen.length, unter: unter.length, engpass: eng ? eng.nr : null, ungemessen: glieder.filter((g) => g.stand === "ungemessen") };
}

/** La tendance d'un maillon en points : les 2 dernières semaines contre les 2 d'avant ; avec 2 ou 3 semaines, la dernière contre celle d'avant (`wochen` le dit). */
export function gliedTrend(verlauf = []) {
  const w = (verlauf || []).map(Number).filter(Number.isFinite);
  if (w.length < 2) return null;
  const m = (a) => a.reduce((x, y) => x + y, 0) / a.length, k = w.length < 4 ? 1 : 2;
  return { werte: w.map((x) => x * 100), delta: R1((m(w.slice(-k)) - m(w.slice(-2 * k, -k))) * 100), wochen: 2 * k };
}

export const FRIST_ARTEN = Object.freeze([["objektiv", "Ziel"], ["schritt", "Schritt"], ["relance", "Erinnerung"], ["vorwarnung", "Vorwarnung"], ["veraltet", "Veraltet nach"]]);
export const FRIST_PORTEES = Object.freeze([["firma", "Firma"], ["projekt", "Projekt"], ["profil", "Profil"]]);

/**
 * Les Fristen connues, chacune avec ce qui est réglé : [{ art, element, einheit, hier, bereich, titel, eigene: [...], frei }].
 * Les réglées d'abord, puis l'ordre du catalogue. `frei` : la Frist se règle d'un geste (pas un modèle « <modell>#<nr> »).
 */
export function fristenZeilen(liste = [], katalog = fristenKatalog()) {
  const eig = Array.isArray(liste) ? liste : [];
  const z = katalog.map((f, i) => {
    const [bereich, ...rest] = String(f.wo).split(": ");
    const eigene = eig.filter((x) => x && x.art === f.art && (f.element.includes("<") ? /#\d+$/.test(String(x.element)) : x.element === f.element));
    return { ...f, i, bereich, titel: rest.join(": ") || f.wo, eigene, frei: !f.element.includes("<") };
  });
  return z.sort((a, b) => (b.eigene.length > 0) - (a.eigene.length > 0) || a.i - b.i);
}

/** Le verdict de la comparaison : { a, b, gleich, satz } — combien de mesures chaque scénario tient mieux. */
export function vergleichUrteil(erg = []) {
  const z = Array.isArray(erg) ? erg : [];
  const a = z.filter((x) => x.besser === "a").length;
  const b = z.filter((x) => x.besser === "b").length;
  const gleich = z.length - a - b;
  const satz = !z.length ? "Keine Messgröße zu vergleichen."
    : a === b ? "Beide Szenarien wirken gleich stark."
      : `Szenario ${a > b ? "A" : "B"} hält mehr: besser in ${Math.max(a, b)} von ${z.length} Messgrößen.`;
  return { a, b, gleich, satz };
}

// ------------------------------------------------------------
//  Q6 (contre-audit du concept, ch. 15 « Regler ») — ce qui manquait au Regler complet :
//   · les EFFETS CROISÉS calculés (non plus une liste déclarée) : sur les 4 dernières semaines mesurées, la part du maillon
//     k rapportée à celle du maillon n ; un point gagné sur n en porte r_k sur chaque maillon k en aval ;
//   · le SOLL GÉNÉRAL saisi comme objectif : Ist = part du dernier maillon mesuré, atteignable = sa médiane des 4 meilleures.
// ------------------------------------------------------------
const R2 = (x) => Math.round(x * 100) / 100;

/** Effets croisés d'un point gagné sur le maillon `nr` : [{ nr, label, pkt }] (null sans 2 semaines communes mesurées). */
export function querWirkung(anteile = {}, nr) {
  if (wirkungDatumAn()) return querWirkungDatiert(anteile, nr, { GLIEDER, R2 }); const quelle = Array.isArray(anteile[nr]) ? anteile[nr].slice(-4) : [];
  if (quelle.length < 2) return null;
  const out = [];
  for (const g of GLIEDER) {
    if (g.nr <= nr) continue;
    const ziel = Array.isArray(anteile[g.nr]) ? anteile[g.nr].slice(-4) : [];
    const n = Math.min(quelle.length, ziel.length);
    if (n < 2) continue;
    const q = quelle.slice(-n), z = ziel.slice(-n);
    const r = z.reduce((s, x, i) => s + (q[i] > 0 ? Math.min(1, x / q[i]) : 0), 0) / n;
    out.push({ nr: g.nr, label: g.label, pkt: R2(r) });
  }
  return out.length ? out : null;
}

/** Le Soll général comme objectif : { bis, ist, soll, quelle, erreichbar, gapPkt } ; null sans maillon mesuré. */
export function gesamtZiel(anteile = {}, serverSoll = []) {
  const mess = GLIEDER.filter((g) => g.nr > 1 && Array.isArray(anteile[g.nr]) && anteile[g.nr].length);
  if (!mess.length) return null;
  const letzte = mess[mess.length - 1];
  const w = anteile[letzte.nr].map(Number).filter(Number.isFinite);
  const ist = w[w.length - 1];
  const g = (Array.isArray(serverSoll) ? serverSoll : []).find((s) => s && s.ziel === "gesamt" && s.einheit === "anteil");
  const soll = g ? Number(g.wert) : null;
  const beste = w.slice(-12).sort((a, b) => b - a).slice(0, 4);
  const erreichbar = w.length >= 2 ? R2((beste[(beste.length - 1) >> 1] + beste[beste.length >> 1]) / 2 * 100) / 100 : null;
  return { bis: letzte.nr, bisLabel: letzte.label, ist, soll, quelle: g ? "leitung" : null, erreichbar, erreichbarAus: erreichbar == null ? null : beste.length, gapPkt: soll == null ? null : Math.round((ist - soll) * 1000) / 10 };
}
