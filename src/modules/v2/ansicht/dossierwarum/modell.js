// ============================================================
//  K-DOSSIER-WARUM · dossierwarum/modell.js — le Dossier d'un engagement (une Schicht réelle du Wochenplan) et son
//  « Warum? » en clair. PUR : aucun React, aucune lecture, aucune écriture, aucune horloge.
//
//  Dossier (concept 14.1, les sept parties) : Auftrag, Ausgangslage, Warum?, Varianten, Entscheidung, Ausführung, Prüfung.
//  Ce que la V2 ne lit pas encore (aucune décision stockée : R6 ; aucune exécution relue) est écrit « nicht gelesen » —
//  jamais un 0, jamais un exemple.
//  « Warum? » : pour chaque condition (warum/modell.js BEDINGUNGEN, mêmes états geprüft / offen / unbekannt), la RÈGLE
//  appliquée en une phrase, ses SOURCES avec la DATE DE LECTURE (heure du relais, Berlin, TT.MM.JJJJ HH:MM), et le
//  résultat. Une source non lue : « nicht gelesen », et la règle n'a pas été appliquée. Aucun code, aucun id, aucun motif
//  d'absence (« Abwesend » seulement), aucun nom de personne (les postes disent « besetzt » ou « offen »).
// ============================================================
import { berlinTeile } from "../../kern/zeit.js";
import { warumBaum, privatFrei } from "../warum/modell.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const zwei = (n) => String(n).padStart(2, "0");
const escRe = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Un texte du moteur sans id technique : les ids connus (et la forme « KW51-2026|0|0 ») deviennent « eine Schicht ». */
export function ohneIds(t, ids = []) {
  let s = String(t == null ? "" : t);
  for (const id of liste(ids).filter(Boolean).sort((a, b) => String(b).length - String(a).length)) s = s.replace(new RegExp(escRe(id), "g"), "eine Schicht");
  return s.replace(/\b[A-Za-z0-9_-]+(\|\d+){2,}\b/g, "eine Schicht").replace(/\bv2-[0-9a-f]{8,}\b/g, "ein Verdikt");
}

/** Champs du relais (anschluss/appStand.js) par source — même table que quellenZeit.js FELD_JE_QUELLE. */
export const FELD = Object.freeze({
  Wochenplan: ["weeks"], Stammdaten: ["sd"], Qualifikationen: ["qualis"], Abwesenheiten: ["antraege"], "Verfügbarkeit": ["verf"],
  Fahrzeuge: ["fuhrpark"], "Fahrzeug-Zuordnungen": ["fuhrpark"], "Führerscheine": ["fuhrpark"],
  "Unterkünfte": ["unterkuenfte"], Betten: ["unterkuenfte"], Material: ["material"], "Material-Bewegungen": ["material"],
});

/** La règle appliquée, en clair (aucun code). */
export const REGEL = Object.freeze({
  besetzung: "Jede Pflichtfunktion der Schicht braucht eine eingeteilte Person mit gültiger Qualifikation an diesem Tag.",
  abwesenheiten: "Wer eingeteilt ist, darf an diesem Tag nicht abwesend sein. Gezeigt wird nur „Abwesend“, nie der Grund.",
  fahrzeug: "Für die Fahrt braucht das Team ein Fahrzeug, eine Person mit Führerschein und genug Plätze.",
  material: "Das nötige Material muss vor Beginn der Schicht vor Ort sein.",
  bett: "Nach der Schicht braucht jede Person, die nicht nach Hause fährt, ein Bett für die Ruhezeit.",
});
export const REGEL_GESAMT = "Ein Verdikt ist nur „bereit“, wenn alle Pflichtquellen gelesen sind und keine Bedingung offen ist.";
const WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
export const NICHT_GELESEN = "nicht gelesen";

/** Minute epoch → « 15.12.2026, 08:30 » (Berlin) ; sinon null. */
export function datumZeit(minute) {
  if (!Number.isInteger(minute)) return null;
  const t = berlinTeile(minute);
  const [y, m, d] = String(t.tag).split("-");
  return `${d}.${m}.${y}, ${zwei(t.stunde)}:${zwei(t.minute)}`;
}
/** « 2026-12-14 » → « 14.12.2026 » ; sinon "". */
export const tagDatum = (iso) => { const [y, m, d] = txt(iso).split("-"); return y && m && d ? `${d}.${m}.${y}` : ""; };

/** Une source : son statut dans le verdict et sa date de lecture (la plus ancienne de ses champs). */
export function quelleZeile(name, gelesen, zeiten = {}) {
  const um = (FELD[name] || []).map((f) => zeiten && zeiten[f]).filter(Number.isInteger);
  const am = gelesen && um.length ? datumZeit(Math.min(...um)) : null;
  return { name, gelesen: !!gelesen, am, text: !gelesen ? `${name}: ${NICHT_GELESEN}` : am ? `${name}: gelesen am ${am}` : `${name}: gelesen · Zeitpunkt ${NICHT_GELESEN}` };
}

/** « Warum? » en clair d'un verdict réel. → { gesamt:{ zustand, wort, regel }, bedingungen:[{ key, titel, zustand, regel, angewendet, quellen[], ergebnis, gruende[] }] } */
export function warumKlar(v, zeiten = {}, ids = []) {
  const baum = warumBaum(v);
  if (!baum) return null;
  const bedingungen = baum.bedingungen.map((b) => {
    const quellen = b.quellen.map((q) => quelleZeile(q.name, q.gelesen, zeiten));
    const angewendet = quellen.every((q) => q.gelesen);
    const ergebnis = b.zustand === "offen" ? `Offen: ${b.text}.`
      : b.zustand === "geprueft" ? "Erfüllt: alle Quellen gelesen, nichts offen."
      : `Nicht geprüft: ${quellen.filter((q) => !q.gelesen).map((q) => q.name).join(", ")} ${NICHT_GELESEN}.`;
    return { key: b.key, titel: b.titel, zustand: b.zustand, regel: REGEL[b.key] || "", angewendet, quellen, ergebnis, gruende: b.gruende.map((g) => ohneIds(privatFrei(g), ids)) };
  });
  return { gesamt: { zustand: v.zustand, wort: WORT[v.zustand] || NICHT_GELESEN, regel: REGEL_GESAMT, zusammen: baum.zusammen }, bedingungen };
}

/**
 * Le dossier d'une ligne du Wochenplan réel (`zeile` de planSicht : { id, baustelle, zeit, posten[], verdikt }).
 * → { id, titel, woche, teile:[{ key, titel, zeilen[] }], warum } ; null sans ligne.
 */
export function engagementDossier(zeile, { von = "", bis = "", zeiten = {}, ids = [] } = {}) {
  if (!zeile || !zeile.id) return null;
  const v = zeile.verdikt || null;
  const woche = von ? `${tagDatum(von)} – ${tagDatum(bis)}` : NICHT_GELESEN;
  const posten = liste(zeile.posten).map((p) => `${txt(p.funktion)}: ${p.wer ? "besetzt" : "offen"}`);
  const alle = [zeile.id, ...liste(ids)];
  const warum = v ? warumKlar(v, zeiten, alle) : null;
  // l'état de départ : les sources du verdict ET celles des conditions (une source absente du verdict : « nicht gelesen »)
  const namen = new Map(Object.entries((v && v.quellen) || {}).map(([n, s]) => [n, s === "gelesen"]));
  if (warum) for (const b of warum.bedingungen) for (const q of b.quellen) if (!namen.has(q.name)) namen.set(q.name, q.gelesen);
  const quellen = namen.size ? [...namen].sort(([a], [b]) => (a < b ? -1 : 1)).map(([n, g]) => quelleZeile(n, g, zeiten).text) : [NICHT_GELESEN];
  const teile = [
    { key: "auftrag", titel: "Auftrag", zeilen: [`Baustelle ${txt(zeile.baustelle) || "—"}`, `Schicht ${txt(zeile.zeit)}`, v && v.team ? v.team : "", `Woche ${woche}`, ...posten].filter(Boolean) },
    { key: "ausgangslage", titel: "Ausgangslage", zeilen: quellen },
    { key: "varianten", titel: "Varianten", zeilen: [`Gespeicherte Varianten: ${NICHT_GELESEN}`] },
    { key: "entscheidung", titel: "Entscheidung", zeilen: [`Gespeicherte Entscheidung: ${NICHT_GELESEN}`] },
    { key: "ausfuehrung", titel: "Ausführung", zeilen: [`Ausgeführte Schritte: ${NICHT_GELESEN}`] },
    { key: "pruefung", titel: "Prüfung", zeilen: [`Ergebnis vor Ort: ${NICHT_GELESEN}`] },
  ];
  return { id: zeile.id, titel: `${txt(zeile.baustelle) || "—"} · ${txt(zeile.zeit)}`, woche, teile, warum };
}
