// ============================================================
//  NACHWEIS — LES RÈGLES D'ÉCRAN, PURES (11.11.2026 · revue complète lohn,
//  M1.c-lohn2). Lues par NachweisTab.jsx et par le banc
//  `lohn2-nachweis-schirm`. Aucun calcul de paie ici : seulement ce que
//  l'écran a le droit de MONTRER et de PROPOSER.
// ============================================================
import { monthLabel, berlinDatum } from "../../../../lib/dates.js";

// N-1 · `null` N'EST PAS `[]`. Le Stundenzettel se remplit depuis SEPT sources
// (Anträge, Schulungen, mémoire AZK, corrections AZK, réglages AZK, jours et
// Konditionen Büro). Tant qu'elles n'étaient pas lues, l'écran les remplaçait
// par des vides et rendait quand même le document — avec ses boutons « PDF
// (Vorlage) », « Drucken » et le PDF groupé du mois : un Nachweis sans Urlaub,
// sans Krank, sans jour de bureau, sans correction AZK, remis au Mitarbeiter
// (cloche comprise). Et le champ « AZK Vormonat » restait ouvert : la garde de
// `setVormonat` le dit elle-même, « si la toute première lecture est déjà
// tombée […] la garde n'a plus de témoin » — une saisie réécrivait alors tout
// `state:nachweis` avec la seule correction du moment.
// La règle : rien ne se rend ni ne s'écrit avant la première lecture RÉUSSIE.
export const nachweisQuellenStand = (q) =>
  (q && q.data !== undefined ? (nachweisUnlesbarNamen(q.data) ? "fehler" : "gelesen") : q && q.isError ? "fehler" : "liest");

// L-1 (11.11, porte de M1.c-lohn1) : `nachweisQuellenLesen()` NOMME les sources
// tombées dans `unlesbar` ([] = tout lu ; absent = porte d'avant, rien ne change).
// Une source tombée sans miroir revenait « lue et vide » : c'est l'état « fehler ».
const QUELLEN_NAME = Object.freeze({ "state:antraege": "Anträge", "state:verwaltung": "Schulungen", "state:nachweis": "AZK-Vormonate",
  "state:azkkorrektur": "AZK-Korrekturen", "state:azkeinstellungen": "AZK-Einstellungen", "state:buero": "Büro-Tage", "state:buerokonfig": "Büro-Konditionen" });
export const nachweisUnlesbarNamen = (data) =>
  (data && Array.isArray(data.unlesbar) ? data.unlesbar.map((k) => QUELLEN_NAME[k] || String(k)).join(", ") : "");

export const NACHWEIS_QUELLEN_TEXT = Object.freeze({
  liest: "Abwesenheiten, Büro-Tage und AZK werden gelesen — der Stundenzettel erscheint erst danach.",
  fehler: "Abwesenheiten, Büro-Tage und AZK konnten nicht gelesen werden — der Stundenzettel wird nicht angezeigt, er wäre unvollständig.",
});

// N-2 · LE JOURNAL AZK NOMMAIT « Korrektur (Hand) » CE QUE PERSONNE N'A
// CORRIGÉ. Le moteur (`azkJournalFuer`) émet sept natures de mouvement ;
// l'écran n'en connaissait que trois et rangeait tout le reste sous
// « Korrektur (Hand) » — y compris « auszahlung » (l'Aufbau payé, qui n'entre
// pas au compte) et « ausgleich » (le solde négatif ramené à 0), deux
// mouvements AUTOMATIQUES. Sur le journal que le Lohn-Manager oppose à un
// Mitarbeiter, une ligne automatique signée « Hand » accuse quelqu'un.
const ART_TEXT = Object.freeze({
  aufbau: "AZK Aufbau",
  abbau: "AZK Abbau",
  startsaldo: "AZK-Startsaldo",
  korrektur: "Korrektur (Hand)",
  "korrektur-zeile": "Korrektur (Hand)",
  auszahlung: "AZK Aufbau nicht ins Konto",
  ausgleich: "AZK-Ausgleich (nie unter 0)",
});
export const journalArtText = (art) => ART_TEXT[art] || "AZK-Bewegung";

// N-3 · LES DATES DU JOURNAL ET DES CORRECTIONS SORTAIENT EN CLEF. Le moteur
// date un mouvement par son jour (« 2026-11-03 ») ou, pour un mouvement de
// mois, par le mois (« 2026-11 ») ; l'écran imprimait la clef nue. Même règle
// que le reste du Lohn (AUD-D16-G5-007) : la clef reste dans les données, la
// personne lit « 03.11.2026 » ou « November 2026 ».
export const journalDatum = (d) => {
  const s = String(d == null ? "" : d).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return berlinDatum(s);
  if (/^\d{4}-\d{2}$/.test(s)) return monthLabel(s);
  return s || "—";
};

// P068-F2 · UNE FRAPPE ILLISIBLE NE SE BUCHE PAS. `ZahlFeld` n'émet que la
// dernière valeur LISIBLE : « 7:30 » laisse `stunden` à « 7 » et crie « Keine
// gültige Zahl » — le bouton restait armé et buchait +7 h (compte, Verlauf,
// cloche du Mitarbeiter). La règle : il faut des Stunden, une frappe lisible
// (`onGueltig`) et un Grund ; sinon le bouton est grisé avec son motif.
export const AZK_KORREKTUR_UNGUELTIG = "Stunden nicht lesbar — erst korrigieren, dann buchen";
export const AZK_KORREKTUR_PFLICHT = "Stunden und Grund sind Pflicht — ohne beides wird nichts gebucht";
export const azkKorrekturSperre = ({ stunden, gueltig, grund }) =>
  gueltig === false ? AZK_KORREKTUR_UNGUELTIG : (!stunden || !String(grund ?? "").trim()) ? AZK_KORREKTUR_PFLICHT : "";
