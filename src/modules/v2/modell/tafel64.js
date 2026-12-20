// ============================================================
//  V2 · MODELL · tafel64.js (compte 2, fenêtre C2-CHIFFRES, lot 1, 19.12.2026) — LE TABLEAU DE BORD AUX DÉNOMINATEURS
//  EXPLICITES (concept 6.4).
//
//  Déjà là (non refait, non modifié) : zeit/zahlen.js — les huit calculs un par un (`bedarfsDeckung`, `planBestaetigung`,
//  `einsatzBereitschaft`, `nachweisImZeitraum`, `verlustFestgestellt`, `reserve`, `dokumentDeckung`, `zusatzKosten`) ;
//  modell/messung.js — `zweiPopulationen`, `kostenStand`. Banc existant : zeit/__tests__/zeit.test.js « §6.4 ».
//  Ce qui manquait (ajouté ici) :
//   · kennzahlenTafel() : LE tableau — les huit indicateurs ensemble, chacun avec sa définition V2, son numérateur ET son
//     dénominateur écrits en toutes lettres (« 72 Std. von 80 Std. · 90 % »), sa limite ; la couverture documentaire est
//     TOUJOURS présentée avec les autres pourcentages ; une entrée absente → « nicht gelesen », jamais 0 ;
//     une nouvelle commande → les deux populations, jamais présentées comme une amélioration ;
//   · reserveMobilisierbar() : la réserve pour une fonction, une ZONE et une PLAGE (zahlen.reserve ne connaît que la
//     fonction) ; zone ou disponibilité non lues → comptées à part (« unbekannt »), jamais dans la réserve ;
//   · reserveSzenario() : plusieurs recherches simultanées — une personne polyvalente peut apparaître dans plusieurs
//     recherches, mais une seule fois dans le scénario (couplage maximal, chemins augmentants) ;
//   · mehrkosten() : différence entre deux variantes par état (festgestellt · gebunden · geschätzt), montants manquants
//     nommés, total partiel dit partiel.
//  Clé : concept:v2_chiffres_1219 (modell/chiffresSchalter.js), livrée AUS ; ce module est PUR et ne la lit pas.
//  Aucun montant de paie : les coûts sont ceux des variantes (location, hôtel, carburant…), jamais un salaire.
//  PUR : importe seulement zeit/zahlen.js, modell/messung.js, l0, kern.
// ============================================================
import {
  bedarfsDeckung, planBestaetigung, einsatzBereitschaft, nachweisImZeitraum, verlustFestgestellt, dokumentDeckung,
} from "../zeit/zahlen.js";
import { zweiPopulationen, kostenStand } from "./messung.js";
import { messText, NICHT_GEMESSEN, NICHT_GELESEN } from "../l0/messung.js";
import { istSegment, enthaelt } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R2 = (x) => Math.round(x * 100) / 100;
const de = (x) => (Math.round(x * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });

/** Les huit indicateurs du concept 6.4, dans l'ordre du concept : clé, nom allemand, définition, limite à montrer. */
export const KENNZAHLEN_64 = Object.freeze([
  { key: "bedarf", name: "Bedarfsdeckung", definition: "zulässig zugeteilte Std. ÷ fest bestellte Std.", grenze: "Ohne vom Plan unabhängige Bestellung: „Basis Plan“ und fehlende Deckung zeigen." },
  { key: "bestaetigung", name: "Bestätigung des Plans", definition: "bestätigte Std. ÷ geplante Std. derselben Menge", grenze: "Auch die Bestätigung der bereits fälligen Schichten zeigen." },
  { key: "bereitschaft", name: "Einsatzbereitschaft", definition: "Std. mit allen Pflichtbedingungen geprüft ÷ fällige Std.", grenze: "Teilteams und unbekannte Quellen getrennt zeigen." },
  { key: "nachweis", name: "Nachweis im Zeitraum", definition: "Std. mit rechtzeitig angenommenem Nachweis ÷ Std., deren Nachweis fällig ist", grenze: "Noch nicht fällige Nachweise zählen nicht." },
  { key: "verlust", name: "Festgestellter Verlust", definition: "Leistungseinheiten, deren Unmöglichkeit endgültig festgestellt ist", grenze: "Fehlende Erfassung oder Verspätung reicht nicht. Korrekturen bleiben erhalten." },
  { key: "reserve", name: "Mobilisierbare Reserve", definition: "zulässige freie Personen je Funktion, Zone und Zeitraum", grenze: "Eine vielseitige Person zählt im gleichzeitigen Szenario nur einmal." },
  { key: "dokumente", name: "Dokumentdeckung", definition: "Einheiten mit bestimmbarem Stand ÷ Einheiten des Umfangs", grenze: "Wird immer zusammen mit den anderen Prozentwerten gezeigt." },
  { key: "kosten", name: "Mehrkosten", definition: "Differenz der relevanten Kostenposten zwischen zwei Varianten auf demselben Umfang", grenze: "Fehlende, geschätzte, gebundene und festgestellte Beträge getrennt; Teilsumme wird gesagt." },
]);

const def = (key) => KENNZAHLEN_64.find((k) => k.key === key);

/** Une ligne de rapport : numérateur et dénominateur toujours écrits. */
function quoteZeile(key, k, extra = {}) {
  const z = messText(k.zaehler), n = messText(k.nenner);
  const satz = `${z} von ${n} · ${k.quote.text}`;
  return { key, name: def(key).name, definition: def(key).definition, grenze: k.grenze || def(key).grenze, zaehler: z, nenner: n, quote: k.quote.text, zustand: k.quote.zustand, satz, ...extra };
}

const nichtGelesen = (key) => ({ key, name: def(key).name, definition: def(key).definition, grenze: def(key).grenze,
  zaehler: NICHT_GELESEN, nenner: NICHT_GELESEN, quote: NICHT_GEMESSEN, zustand: "nicht_gelesen", satz: `${NICHT_GELESEN} · ${NICHT_GEMESSEN}` });

// ------------------------------------------------------------
//  Réserve : fonction, zone, plage ; et le scénario simultané
// ------------------------------------------------------------
/**
 * @param personen [{ id, funktionen: [..], zonen?: [..] (absent = non lu), frei?: [segments] (absent = non lu) }]
 * @param o { funktion, zone?, segment? }
 * @returns { funktion, zone, anzahl, ids, unbekannt: { anzahl, ids } }
 */
export function reserveMobilisierbar(personen = [], { funktion, zone = null, segment = null } = {}) {
  const ok = new Set(), unbekannt = new Set();
  for (const p of Array.isArray(personen) ? personen : []) {
    if (!p || !txt(p.id) || !(p.funktionen || []).includes(funktion)) continue;
    const zoneGelesen = Array.isArray(p.zonen), freiGelesen = Array.isArray(p.frei);
    if (zone != null && zoneGelesen && !p.zonen.includes(zone)) continue;
    if (segment != null && istSegment(segment) && freiGelesen && !enthaelt(p.frei.filter(istSegment), segment)) continue;
    if ((zone != null && !zoneGelesen) || (segment != null && !freiGelesen)) unbekannt.add(txt(p.id));
    else ok.add(txt(p.id));
  }
  for (const id of ok) unbekannt.delete(id);
  return { funktion, zone, anzahl: ok.size, ids: [...ok].sort(), unbekannt: { anzahl: unbekannt.size, ids: [...unbekannt].sort() } };
}

/**
 * Scénario simultané : chaque recherche { id, funktion, zone?, segment?, anzahl } ; une personne sert UNE seule recherche.
 * Couplage maximal (chemins augmentants) : la meilleure couverture possible, jamais deux fois la même personne.
 * @returns { jeSuche: [{ id, gesucht, gedeckt, ids }], mehrfachKandidat: [ids présents dans ≥ 2 recherches], gedeckt, gesucht }
 */
export function reserveSzenario(personen = [], suchen = []) {
  const S = (Array.isArray(suchen) ? suchen : []).filter((s) => s && txt(s.id));
  const plaetze = [];
  const kandidaten = new Map();
  for (const s of S) {
    const r = reserveMobilisierbar(personen, s);
    for (const id of r.ids) kandidaten.set(id, (kandidaten.get(id) || 0) + 1);
    for (let i = 0; i < Math.max(0, Math.floor(Number(s.anzahl) || 0)); i += 1) plaetze.push({ suche: s.id, ids: r.ids });
  }
  const belegt = new Map(); // personId → index du poste
  const versuche = (pi, gesehen) => {
    for (const id of plaetze[pi].ids) {
      if (gesehen.has(id)) continue;
      gesehen.add(id);
      if (!belegt.has(id) || versuche(belegt.get(id), gesehen)) { belegt.set(id, pi); return true; }
    }
    return false;
  };
  plaetze.forEach((_, pi) => versuche(pi, new Set()));
  const jeSuche = S.map((s) => {
    const ids = [...belegt].filter(([, pi]) => plaetze[pi].suche === s.id).map(([id]) => id).sort();
    return { id: s.id, gesucht: Math.max(0, Math.floor(Number(s.anzahl) || 0)), gedeckt: ids.length, ids };
  });
  return { jeSuche, mehrfachKandidat: [...kandidaten].filter(([, n]) => n > 1).map(([id]) => id).sort(),
    gesucht: jeSuche.reduce((a, x) => a + x.gesucht, 0), gedeckt: jeSuche.reduce((a, x) => a + x.gedeckt, 0) };
}

// ------------------------------------------------------------
//  Coût supplémentaire : B − A par état
// ------------------------------------------------------------
const euro = (x) => `${x >= 0 ? "+" : "−"}${Math.abs(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
/** @param a, b posten de kostenStand ([{ id, stand, betrag? }]) — même périmètre. */
export function mehrkosten(a = [], b = []) {
  const A = kostenStand(a), B = kostenStand(b);
  const diff = { festgestellt: R2(B.je.festgestellt - A.je.festgestellt), gebunden: R2(B.je.gebunden - A.je.gebunden), geschaetzt: R2(B.je.geschaetzt - A.je.geschaetzt) };
  const fehlend = [...new Set([...A.fehlend, ...B.fehlend])].sort();
  const teile = `festgestellt ${euro(diff.festgestellt)} · gebunden ${euro(diff.gebunden)} · geschätzt ≈ ${euro(diff.geschaetzt)}`;
  return { je: diff, fehlend, teilweise: fehlend.length > 0,
    text: `${fehlend.length ? "Teilsumme – " : ""}${teile}${fehlend.length ? ` · fehlt: ${fehlend.join(", ")}` : ""}` };
}

// ------------------------------------------------------------
//  Le tableau
// ------------------------------------------------------------
/**
 * @param e {
 *   bedarf?: { zugeteiltZulaessig, festBestellt, quelleUnabhaengig?, basis?, vorher?: { zaehler, nenner, basis } },
 *   schichten?: [{ stunden, bestaetigt, beginn }], dienste?: [{ stunden, alleBedingungenGeprueft, teilteam?, quelleUnbekannt? }],
 *   leistungen?: [{ stunden, faelligAm, nachweisAm? }], einheiten?: [{ stunden, zustand }],
 *   reserve?: { personen, suche: { funktion, zone?, segment? } }, dokumente?: [{ bestimmbar }], kosten?: { a, b } }
 *   Une entrée absente (undefined/null) = source non lue → ligne « nicht gelesen ». Une liste vide est lue et vide.
 * @param jetzt minutes epoch
 * @returns { zeilen: [8 lignes, ordre du concept], prozente: [les lignes en %, la Dokumentdeckung comprise] }
 */
export function kennzahlenTafel(e = {}, jetzt) {
  const z = [];
  if (e.bedarf == null) z.push(nichtGelesen("bedarf"));
  else {
    const k = bedarfsDeckung(e.bedarf);
    const extra = { basis: k.basis };
    if (e.bedarf.vorher) extra.zweiPopulationen = zweiPopulationen(e.bedarf.vorher, { zaehler: e.bedarf.zugeteiltZulaessig, nenner: e.bedarf.festBestellt, basis: e.bedarf.basis }).text;
    const zl = quoteZeile("bedarf", k, extra);
    if (k.basis === "Basis Plan") zl.satz = `${zl.satz} · Basis Plan`;
    z.push(zl);
  }
  if (e.schichten == null) z.push(nichtGelesen("bestaetigung"));
  else {
    const b = planBestaetigung(e.schichten, jetzt);
    z.push(quoteZeile("bestaetigung", b.gesamt, { faellig: `${messText(b.faellig.zaehler)} von ${messText(b.faellig.nenner)} · ${b.faellig.quote.text}` }));
  }
  if (e.dienste == null) z.push(nichtGelesen("bereitschaft"));
  else {
    const b = einsatzBereitschaft(e.dienste);
    z.push(quoteZeile("bereitschaft", b, { teilteams: `${de(b.teilteams)} Std.`, quelleUnbekannt: `${de(b.quelleUnbekannt)} Std.` }));
  }
  if (e.leistungen == null) z.push(nichtGelesen("nachweis"));
  else {
    const n = nachweisImZeitraum(e.leistungen, jetzt);
    z.push(quoteZeile("nachweis", n, { nichtFaellig: `${de(n.nichtFaellig)} Std. noch nicht fällig` }));
  }
  if (e.einheiten == null) z.push(nichtGelesen("verlust"));
  else {
    const v = verlustFestgestellt(e.einheiten);
    z.push({ key: "verlust", name: def("verlust").name, definition: def("verlust").definition, grenze: def("verlust").grenze,
      zaehler: `${de(v.stunden)} Std.`, nenner: "—", quote: "—", zustand: "gemessen", satz: v.text });
  }
  if (e.reserve == null) z.push(nichtGelesen("reserve"));
  else {
    const r = reserveMobilisierbar(e.reserve.personen, e.reserve.suche || {});
    z.push({ key: "reserve", name: def("reserve").name, definition: def("reserve").definition, grenze: def("reserve").grenze,
      zaehler: `${r.anzahl} Personen`, nenner: "—", quote: "—", zustand: "gemessen",
      satz: `${r.anzahl} ${r.anzahl === 1 ? "Person" : "Personen"} frei · ${r.funktion || "?"}${r.zone ? ` · Zone ${r.zone}` : ""}${r.unbekannt.anzahl ? ` · ${r.unbekannt.anzahl} nicht gelesen` : ""}` });
  }
  if (e.dokumente == null) z.push(nichtGelesen("dokumente"));
  else {
    const k = dokumentDeckung(e.dokumente);
    const zl = quoteZeile("dokumente", k);
    zl.zaehler = `${e.dokumente.filter((x) => x && x.bestimmbar).length} Einheiten`; zl.nenner = `${e.dokumente.length} Einheiten`;
    zl.satz = `${zl.zaehler} von ${zl.nenner} · ${k.quote.text}`;
    z.push(zl);
  }
  if (e.kosten == null) z.push(nichtGelesen("kosten"));
  else {
    const m = mehrkosten(e.kosten.a, e.kosten.b);
    z.push({ key: "kosten", name: def("kosten").name, definition: def("kosten").definition, grenze: def("kosten").grenze,
      zaehler: "—", nenner: "—", quote: "—", zustand: m.teilweise ? "teilweise" : "gemessen", satz: m.text });
  }
  const PROZENT = ["bedarf", "bestaetigung", "bereitschaft", "nachweis", "dokumente"];
  return { zeilen: z, prozente: z.filter((x) => PROZENT.includes(x.key)) };
}
