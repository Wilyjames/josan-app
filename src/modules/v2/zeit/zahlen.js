// ============================================================
//  V2 · ZEIT · zahlen.js (R-A, vague 2, 16.12.2026) — LA VÉRITÉ DES CHIFFRES (concept ch. 06.1, 06.3 à 06.7).
//  Clé concept:v2_zeit_1216, livrée AUS (aucun fichier de l'app n'importe src/modules/v2).
//   6.1  GLIEDER : les 7 maillons, leur source et leur règle ; « Freigegeben » ne lit JAMAIS la paie.
//   6.3  gewinnMarginal / gewinnKombiniert : recalcul avant/après sur le MÊME périmètre (jamais un score), pertes déplacées
//        incluses, variante écartée si elle prend des heures fermes protégées.
//   6.4  kennzahl + les 8 indicateurs : dénominateur nul → « ohne Bezug » (besoin établi absent) ou « nicht gemessen ».
//   6.5  fristStand : l'échéance change le sens de la couleur ; rouge seulement avec une date ET un responsable.
//   6.6  angleichen : rapprocher deux indicateurs en trois gestes (base, même périmètre, reliquat expliqué).
//   6.7  stundenJeDienst : heures distinctes communes + union propre à chaque service ; alertes sans poste à part.
//  PUR : importe seulement le kern et l0.
// ============================================================
import { messwert, anteil, summe, NICHT_GEMESSEN } from "../l0/messung.js";
import { stundenEinmal } from "../l0/regeln.js";
import { istSegment, schnitt, minutenEinmal } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => R1(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });

// ------------------------------------------------------------
//  6.1 · les sept maillons
// ------------------------------------------------------------
export const GLIEDER = Object.freeze([
  { nr: 1, key: "beauftragt", label: "Beauftragt", quelle: "Auftrag, Projekt, Projektierung, LV-Abrufe", regel: "fest, verteilt geschätzt und aus dem Plan abgeleitet getrennt halten" },
  { nr: 2, key: "geplant", label: "Geplant", quelle: "Wochenplan", regel: "offene Posten, besetzte Posten und vollständige Teams getrennt" },
  { nr: 3, key: "bestaetigt", label: "Bestätigt", quelle: "Antwort auf diese Planversion", regel: "eine Antwort vor einer wesentlichen Änderung wird neu bewertet" },
  { nr: 4, key: "durchgefuehrt", label: "Durchgeführt", quelle: "Durchführung, Anwesenheit, gemeldete Stunden", regel: "Tatsache, Nicht-Durchführung, Warten und Widerspruch getrennt" },
  { nr: 5, key: "nachgewiesen", label: "Nachgewiesen", quelle: "LN mit Schicht-Bezug", regel: "Entwurf oder abgelehnter LN ist kein Nachweis" },
  { nr: 6, key: "freigegeben", label: "Freigegeben", quelle: "Freigabestatus ohne Lohndaten", regel: "der Zwilling rechnet keinen Lohn und gibt keinen Lohn frei" },
  { nr: 7, key: "bilanz", label: "Bilanz", quelle: "LV-Mengen je Position", regel: "Rechnung, Zahlungseingang und Rentabilität getrennt" },
]);

// ------------------------------------------------------------
//  6.3 · gain marginal et combiné
// ------------------------------------------------------------
/**
 * `rechne(aktionen)` → { [ort]: { bereit: Std., fest?: Std. } } sur le MÊME ensemble d'engagements.
 * Gain net = somme(après) − somme(avant), pertes déplacées comprises. Écartée si un site perd des heures FERMES.
 */
export function gewinnMarginal(rechne, basis = [], aktion) {
  const vor = rechne([...basis]), nach = rechne([...basis, aktion]);
  const orte = [...new Set([...Object.keys(vor), ...Object.keys(nach)])].sort();
  const jeOrt = orte.map((o) => ({ ort: o, vor: (vor[o] && vor[o].bereit) || 0, nach: (nach[o] && nach[o].bereit) || 0, festVor: (vor[o] && vor[o].fest) || 0 }));
  const netto = R1(jeOrt.reduce((s, x) => s + x.nach - x.vor, 0));
  const festVerlust = jeOrt.filter((x) => x.nach < x.vor && x.festVor > 0).map((x) => ({ ort: x.ort, stunden: R1(Math.min(x.vor - x.nach, x.festVor)) }));
  return { aktion, netto, jeOrt, verworfen: festVerlust.length > 0, grund: festVerlust.length ? `Feste Stunden gehen verloren: ${festVerlust.map((f) => `${f.ort} ${de(f.stunden)} Std.`).join(", ")}` : null };
}

/** Toutes les combinaisons (≤ 6 actions) : la meilleure non écartée, et la dernière condition qui manque à chaque action seule. */
export function gewinnKombiniert(rechne, basis = [], aktionen = []) {
  const A = aktionen.slice(0, 6), out = [];
  for (let m = 1; m < 1 << A.length; m += 1) {
    const set = A.filter((_, i) => m & (1 << i));
    const vor = rechne([...basis]), nach = rechne([...basis, ...set]);
    let netto = 0, fest = false;
    for (const o of new Set([...Object.keys(vor), ...Object.keys(nach)])) {
      const v = (vor[o] && vor[o].bereit) || 0, n = (nach[o] && nach[o].bereit) || 0;
      netto += n - v; if (n < v && vor[o] && vor[o].fest > 0) fest = true;
    }
    out.push({ aktionen: set, netto: R1(netto), verworfen: fest });
  }
  const gut = out.filter((x) => !x.verworfen).sort((a, b) => b.netto - a.netto || a.aktionen.length - b.aktionen.length);
  const beste = gut[0] || null;
  const einzeln = A.map((a) => out.find((x) => x.aktionen.length === 1 && x.aktionen[0] === a));
  const satz = beste && beste.aktionen.length > 1 && einzeln.every((e) => e.netto < beste.netto)
    ? `${einzeln.map((e) => `${e.aktionen[0]} allein: ${de(e.netto)} Std.`).join(" · ")} · zusammen: ${de(beste.netto)} Std.` : null;
  return { alle: out, beste, satz };
}

// ------------------------------------------------------------
//  6.4 · indicateurs et dénominateurs
// ------------------------------------------------------------
const h = (w) => messwert({ wert: w, einheit: "Std." });

/** Indicateur générique : { name, zaehler, nenner, quote, grenze }. */
export function kennzahl(name, zaehler, nenner, { bedarfFestgestellt = false, grenze = "" } = {}) {
  return { name, zaehler: h(zaehler), nenner: h(nenner), quote: anteil(h(zaehler), h(nenner), { bedarfFestgestellt }), grenze };
}

/** Couverture du besoin : sans source indépendante de la demande → « Basis Plan ». */
export function bedarfsDeckung({ zugeteiltZulaessig, festBestellt, quelleUnabhaengig = false }) {
  const k = kennzahl("Bedarfsdeckung", zugeteiltZulaessig, festBestellt);
  return { ...k, basis: quelleUnabhaengig ? "Auftrag" : "Basis Plan", grenze: quelleUnabhaengig ? "" : "Keine vom Plan unabhängige Bestellung gelesen." };
}

/** Confirmation du plan, sur tout le plan ET sur les seules Schichten échues. `schichten` = [{ stunden, bestaetigt, beginn }] (beginn en minutes). */
export function planBestaetigung(schichten = [], jetzt) {
  const s = schichten.filter((x) => Number.isFinite(Number(x.stunden)));
  const sum = (l) => l.reduce((a, x) => a + Number(x.stunden), 0);
  const faellig = s.filter((x) => Number.isInteger(x.beginn) && x.beginn <= jetzt);
  return {
    gesamt: kennzahl("Bestätigung", sum(s.filter((x) => x.bestaetigt)), sum(s), { bedarfFestgestellt: true }),
    faellig: kennzahl("Bestätigung fälliger Schichten", sum(faellig.filter((x) => x.bestaetigt)), sum(faellig), { bedarfFestgestellt: true }),
  };
}

/** Préparation : seules les heures dont TOUTES les conditions obligatoires sont vérifiées ; équipes partielles et sources inconnues ventilées. */
export function einsatzBereitschaft(dienste = []) {
  const sum = (f) => dienste.filter(f).reduce((a, x) => a + Number(x.stunden || 0), 0);
  return { ...kennzahl("Einsatzbereitschaft", sum((x) => x.alleBedingungenGeprueft), sum(() => true), { bedarfFestgestellt: true }),
    teilteams: sum((x) => x.teilteam), quelleUnbekannt: sum((x) => x.quelleUnbekannt) };
}

/** Preuve dans le délai : les pièces pas encore dues ne comptent pas. `leistungen` = [{ stunden, faelligAm (minutes), nachweisAm? }] */
export function nachweisImZeitraum(leistungen = [], jetzt) {
  const faellig = leistungen.filter((x) => x.faelligAm <= jetzt);
  const rechtzeitig = faellig.filter((x) => Number.isInteger(x.nachweisAm) && x.nachweisAm <= x.faelligAm);
  const sum = (l) => l.reduce((a, x) => a + Number(x.stunden || 0), 0);
  return { ...kennzahl("Nachweis im Zeitraum", sum(rechtzeitig), sum(faellig), { bedarfFestgestellt: true }), nichtFaellig: sum(leistungen) - sum(faellig) };
}

/** Perte établie : seulement un défaut constaté définitivement ; une absence de saisie ou un retard ne suffit pas. */
export function verlustFestgestellt(einheiten = []) {
  const fest = einheiten.filter((x) => x.zustand === "endgueltig_nicht_erbracht");
  return { stunden: R1(fest.reduce((a, x) => a + Number(x.stunden || 0), 0)), ausgeschlossen: einheiten.length - fest.length,
    text: `${de(fest.reduce((a, x) => a + Number(x.stunden || 0), 0))} Std. endgültig verloren · ${einheiten.length - fest.length} Fälle offen, nicht als Verlust gezählt` };
}

/** Réserve mobilisable : une personne polyvalente compte une seule fois dans un scénario simultané. */
export function reserve(personen = [], { funktion }) {
  const ids = new Set(personen.filter((p) => (p.funktionen || []).includes(funktion) && p.frei).map((p) => txt(p.id)));
  return { funktion, anzahl: ids.size };
}

/** Couverture documentaire : unités dont l'état est déterminable ÷ unités du périmètre. */
export const dokumentDeckung = (einheiten = []) => kennzahl("Dokumentdeckung", einheiten.filter((x) => x.bestimmbar).length, einheiten.length, { bedarfFestgestellt: true });

/** Coût supplémentaire entre deux variantes : seulement les postes dont le prix EXISTE ; total partiel explicitement partiel. */
export function zusatzKosten(a = {}, b = {}) {
  const posten = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  const diff = posten.map((p) => {
    const va = a[p] == null ? null : Number(a[p]), vb = b[p] == null ? null : Number(b[p]);
    return messwert({ wert: va == null || vb == null ? null : vb - va, einheit: "€" });
  });
  const s = summe(diff);
  return { ...s, posten, fehlend: posten.filter((p, i) => diff[i].wert == null) };
}

// ------------------------------------------------------------
//  6.5 · l'échéance change le sens de la couleur
// ------------------------------------------------------------
/**
 * @param o { faelligAm (minutes) , eingegangen?: bool, abgelehnt?: bool, beobachtbar?: bool (défaut true), verantwortlich? }
 * @returns { stand: "wartet"|"ueberfaellig"|"korrektur"|"zu_pruefen"|"erledigt", ton, text }
 *   « gefahr » (rouge) seulement si l'échéance est dépassée ET qu'une date et un responsable sont connus.
 */
export function fristStand({ faelligAm = null, eingegangen = false, abgelehnt = false, beobachtbar = true, verantwortlich = "" } = {}, jetzt) {
  if (!beobachtbar) return { stand: "zu_pruefen", ton: "neutral", text: "zu prüfen: Schritt nicht beobachtbar" };
  if (abgelehnt) return { stand: "korrektur", ton: "warnung", text: "abgelehnt: Korrektur nötig" };
  if (eingegangen) return { stand: "erledigt", ton: "gut", text: "eingegangen" };
  if (!Number.isInteger(faelligAm)) return { stand: "zu_pruefen", ton: "neutral", text: "zu prüfen: keine Frist bekannt" };
  if (faelligAm > jetzt) return { stand: "wartet", ton: "neutral", text: "wartet, Frist noch nicht erreicht" };
  return txt(verantwortlich)
    ? { stand: "ueberfaellig", ton: "gefahr", text: `überfällig · zuständig: ${txt(verantwortlich)}` }
    : { stand: "ueberfaellig", ton: "warnung", text: "überfällig · zuständig unbekannt" };
}

/** Ordre de priorité expliqué : une urgence irréversible bientôt passe avant un grand écart hebdomadaire. */
export function reihenfolge(faelle = [], jetzt, { dringendMinuten = 60 } = {}) {
  const rang = (f) => (Number.isInteger(f.unumkehrbarAb) && f.unumkehrbarAb - jetzt <= dringendMinuten && f.unumkehrbarAb > jetzt ? 0 : 1);
  return [...faelle].sort((a, b) => rang(a) - rang(b) || (b.abweichung || 0) - (a.abweichung || 0))
    .map((f) => ({ ...f, regel: rang(f) === 0 ? `wird in ${f.unumkehrbarAb - jetzt} Min. unumkehrbar` : "größte Abweichung zum Ziel" }));
}

// ------------------------------------------------------------
//  6.6 · rapprocher deux indicateurs en trois gestes
// ------------------------------------------------------------
/**
 * a, b : { name, fenster: {von,bis}, schichten: [{ id, stunden, zaehlt }] } — `zaehlt` = la Schicht entre au numérateur de l'indicateur.
 * 1. Basis : les deux fenêtres, dites. 2. Gleicher Umfang : recalcul sur les Schichten communes. 3. Rest : propres, communes, sans identité.
 */
export function angleichen(a, b) {
  const ids = (x) => new Map(x.schichten.filter((s) => txt(s.id)).map((s) => [s.id, s]));
  const A = ids(a), B = ids(b);
  const gemeinsam = [...A.keys()].filter((k) => B.has(k)).sort();
  const sum = (l) => R1(l.reduce((s, x) => s + Number(x.stunden || 0), 0));
  const quote = (m, l) => anteil(h(sum(l.map((k) => m.get(k)).filter((s) => s.zaehlt))), h(sum(l.map((k) => m.get(k)))));
  return {
    basis: [{ name: a.name, fenster: a.fenster }, { name: b.name, fenster: b.fenster }],
    gleicheBasis: a.fenster.von === b.fenster.von && a.fenster.bis === b.fenster.bis,
    gleicherUmfang: { schichten: gemeinsam.length, [a.name]: quote(A, gemeinsam), [b.name]: quote(B, gemeinsam) },
    rest: {
      nurA: { name: a.name, stunden: sum([...A.keys()].filter((k) => !B.has(k)).map((k) => A.get(k))) },
      nurB: { name: b.name, stunden: sum([...B.keys()].filter((k) => !A.has(k)).map((k) => B.get(k))) },
      ohneIdentitaet: sum([...a.schichten, ...b.schichten].filter((s) => !txt(s.id))),
    },
  };
}

// ------------------------------------------------------------
//  6.7 · heures distinctes sans effacer le travail de chaque service
// ------------------------------------------------------------
/**
 * @param posten  [{ id, segment, teilbar? }]
 * @param signale [{ postenId?, ursache, dienst, segment?, stundenGeschaetzt? }]  sans postenId : en attente de rapprochement
 * @returns { gemeinsam: { minutenBedroht, minutenDirekt }, jeDienst: { dienst: minuten }, ohnePosten: { anzahl, stundenGeschaetzt }, text }
 */
export function stundenJeDienst(posten = [], signale = []) {
  const mit = signale.filter((s) => txt(s.postenId)), ohne = signale.filter((s) => !txt(s.postenId));
  const g = stundenEinmal(posten, mit);
  const jeDienst = {};
  for (const d of [...new Set(mit.map((s) => txt(s.dienst)))].sort()) {
    const segs = mit.filter((s) => txt(s.dienst) === d).map((s) => {
      const p = posten.find((x) => x.id === s.postenId);
      return p && istSegment(p.segment) ? (s.segment ? schnitt(s.segment, p.segment) : p.segment) : null;
    }).filter(Boolean);
    // union par poste, puis somme entre postes : deux personnes distinctes restent deux contributions
    const jeP = new Map();
    mit.filter((s) => txt(s.dienst) === d).forEach((s, i) => { if (segs[i]) (jeP.get(s.postenId) || jeP.set(s.postenId, []).get(s.postenId)).push(segs[i]); });
    jeDienst[d] = [...jeP.values()].reduce((a, l) => a + minutenEinmal(l), 0);
  }
  const ohnePosten = { anzahl: ohne.length, stundenGeschaetzt: R1(ohne.reduce((a, s) => a + Number(s.stundenGeschaetzt || 0), 0)) };
  const einzel = Object.values(g.gewinn).every((x) => x === 0) && Object.keys(g.gewinn).length > 1;
  return { gemeinsam: { minutenBedroht: g.minutenBedroht, minutenDirekt: g.minutenDirekt, blockaden: g.blockaden }, jeDienst, ohnePosten,
    text: `${de(g.minutenBedroht / 60)} Std. bedroht · ${g.blockaden} Ursachen${einzel ? " · 0 Std. durch einen einzelnen Eingriff" : ""} · ${de(g.gewinnAlle / 60)} Std., wenn alle behoben sind`
      + (ohne.length ? ` · ${ohne.length} Meldungen ohne Posten, getrennt geschätzt` : "") };
}

export { NICHT_GEMESSEN };
