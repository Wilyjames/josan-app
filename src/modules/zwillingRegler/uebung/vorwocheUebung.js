// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 82 (concept 5.12 « Répondre et former : la Vertretung s'exerce sur la
//  semaine passée »). Q2 : « le mode training enregistre un scénario, pas une copie rejouable de la semaine passée ».
//
//  CE QUE L'APP GARDE DE LA SEMAINE PASSÉE : sa chaîne d'heures mesurée (le Leitstand, curseur « Vorwoche
//  (rejouée) » : ketteVoll sur le Plan de la semaine close, les Bedingungen qui ont bloqué des heures). Elle ne
//  garde PAS les décisions prises une à une : on n'en invente pas. L'Übung rejoue donc cette chaîne réelle en
//  questions — où la Kette a perdu le plus, quelle Bedingung a bloqué le plus, combien d'heures sont arrivées au
//  bout — et chaque réponse se corrige par le chiffre MESURÉ. Une question dont la réponse n'est pas mesurée
//  n'est pas posée. Rien n'est écrit : on la refait autant de fois qu'on veut (« rejouable »).
//
//  N2 · 13.12 (ligne 82, suite) : les DÉCISIONS réelles de la semaine close entrent aussi dans l'Übung. Le Verlauf
//  relie maintenant chaque geste à l'objet du Zwilling (q5t7/gesteObjekt.js : gesteEreignis — jamais l'auteur, le
//  détail ni le motif ; jamais paie, santé, absences, Zeitbefund, accident, personne). Trois questions de plus,
//  posées seulement quand le chiffre est mesuré : le Bereich qui a le plus décidé, la décision la plus fréquente,
//  combien de Schichten ont été touchées (uebung/vorwocheEntscheidungen.js, chargé à la demande, clé allumée). La
//  réponse est le chiffre compté ; rien n'est écrit.
//
//  Pur. Clé zwilling:vorwoche_uebung_1213 (AUS : l'écran ne l'appelle pas).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { bedingungenMessen } from "../stundenKette.js";
import { ketteVoll } from "../leitstand/kette.js";
import { zeitraumFenster } from "../leitstand/ausnahmen.js"; import { eineQuelleAn } from "../quelle/zahlenQuelle1216.js";

export const VORWOCHE_UEBUNG_SCHALTER = "zwilling:vorwoche_uebung_1213";
export function vorwocheUebungAn() {
  try { return schalterAn(VORWOCHE_UEBUNG_SCHALTER) === true; } catch { return false; }
}

const R1 = (x) => Math.round(x * 10) / 10;
const h = (x) => `${R1(x).toLocaleString("de-DE")} Std.`;
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/**
 * @param r  la lecture du Leitstand pour la Vorwoche : { kette: { glieder, engpass, ende, basis, luecke }, bed: [...] }
 * @returns  null (rien de mesuré) | { fragen: [{ id, frage, optionen: [{ key, text }], richtig, erklaerung }] }
 */
export function vorwocheUebung(r, dazuFragen = null) {   // N2 13.12 : `dazuFragen` = les questions des décisions (vorwocheEntscheidungen.js, chargé à la demande)
  const kette = r && r.kette;
  const ketteDa = !!kette && Array.isArray(kette.glieder);
  const dazu = Array.isArray(dazuFragen) ? dazuFragen : [];
  if (!ketteDa) return dazu.length ? { fragen: dazu } : null;
  const fragen = [];

  // ① Le maillon qui a perdu le plus (le Engpass mesuré) parmi trois maillons mesurés.
  const gem = kette.glieder.filter((g) => g && g.gemessen && zahl(g.verlust) != null);
  const eng = kette.engpass ? gem.find((g) => g.nr === kette.engpass) : null;
  if (eng && eng.verlust > 0 && gem.length >= 2) {
    const andere = gem.filter((g) => g !== eng).sort((a, b) => b.verlust - a.verlust).slice(0, 2);
    const optionen = [eng, ...andere].sort((a, b) => a.nr - b.nr).map((g) => ({ key: `g${g.nr}`, text: g.label }));
    fragen.push({ id: "engpass", frage: "Wo hat die Kette in der Vorwoche die meisten Stunden verloren?", optionen, richtig: `g${eng.nr}`,
      erklaerung: `${eng.label}: ${h(eng.verlust)} verloren${andere.length ? ` — ${andere.map((g) => `${g.label} ${h(g.verlust)}`).join(", ")}` : ""}.` });
  }

  // ② La Bedingung qui a bloqué le plus d'heures, parmi celles mesurées en heures.
  const bed = (Array.isArray(r.bed) ? r.bed : []).filter((b) => b && zahl(b.stunden) != null && b.stunden > 0).sort((a, b) => b.stunden - a.stunden);
  if (bed.length >= 2) {
    const drei = bed.slice(0, 3);
    fragen.push({ id: "bedingung", frage: "Welche Bedingung hat in der Vorwoche die meisten Stunden blockiert?",
      optionen: drei.map((b) => ({ key: b.key, text: b.label })).sort((a, b) => a.text.localeCompare(b.text, "de")), richtig: bed[0].key,
      erklaerung: drei.map((b) => `${b.label} ${h(b.stunden)}`).join(" · ") + "." });
  }

  // ③ Arrivé au bout de la Kette : plus ou moins de la moitié de ce qui était beauftragt ? (les deux bouts mesurés)
  const basis = zahl(kette.basis), ende = zahl(kette.ende);
  if (basis != null && basis > 0 && ende != null) {
    const anteil = ende / basis;
    fragen.push({ id: "ende", frage: "Wie viel der beauftragten Stunden kam in der Vorwoche bis zum Ende der Kette?",
      optionen: [{ key: "wenig", text: "Weniger als die Hälfte" }, { key: "viel", text: "Die Hälfte oder mehr" }], richtig: anteil < 0.5 ? "wenig" : "viel",
      erklaerung: `${h(ende)} von ${h(basis)} beauftragt (${Math.round(anteil * 100)} %).` });
  }
  fragen.push(...dazu);
  return fragen.length ? { fragen } : null;
}

/** Le bilan : { beantwortet, richtig, von }. `antworten` : { [frageId]: optionKey }. */
export function uebungAuswerten(uebung, antworten = {}) {
  const f = (uebung && uebung.fragen) || [];
  const beantwortet = f.filter((x) => antworten[x.id] != null).length;
  return { beantwortet, richtig: f.filter((x) => antworten[x.id] === x.richtig).length, von: f.length };
}

/** La semaine close, mesurée comme le Leitstand la rejoue (curseur « Vorwoche ») : { kette, bed } ou null (Plan pas lu). */
export function vorwocheMessen(daten, faelle, heute) {
  if (!daten || !Array.isArray(daten.weeks) || !heute) return null;
  const fenster = zeitraumFenster("vorwoche", heute);
  const iso = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };
  const w = daten.weeks.filter((x) => iso(x) === fenster.montag);
  if (!w.length) return null;
  const v = ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: fenster.bis, stand: daten.stand, vorschau: fenster.vorschau, ...(eineQuelleAn() ? { wahr: daten.wahr || null, historie: daten.historie } : {}) });   /* FIX-CHIFFRES 16.12 (audit 4, 1.2) ; AUS : comme hier */
  return { kette: v.kette, bed: bedingungenMessen(Array.isArray(faelle) ? faelle : [], v.einsaetze) };
}
