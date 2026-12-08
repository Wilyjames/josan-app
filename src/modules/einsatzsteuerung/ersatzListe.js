// ============================================================
//  QCM PK.1 — DIE LISTE DER ERSATZLEUTE IM PLAN.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile PK.1
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:144): « Plan : « facturé
//  comme » et remplacements — a) Oui, seulement la liste des remplaçants ;
//  le reste comme votre décision ». Von allem, was zu „abgerechnet als"
//  und den Ersatzleuten vorgeschlagen war, ist genau EINES gewollt: die
//  LISTE der Ersatzleute. Alles andere bleibt, wie es entschieden war.
//
//  WAS EIN ERSATZ IST, UND WO DAS SCHON STEHT. Die Zelle eines Plantages
//  trägt zwei Namen (lib/woche.js:781, `effektiveZelle`):
//   · `gemeldet`    — wer gemeldet wurde;
//   · `abgerechnet` — wer FAKTURIERT wird, « facturé comme », und was in
//     Plan, LN und Lohn als Person zählt (woche.js:788, logic.js:1765).
//  Trägt die Zelle beide, und sind sie verschieden, dann hat jemand für
//  jemanden anderen gearbeitet: das ist ein Ersatz. Die Quelle sagt es
//  selbst — logic.js:3917: « Un remplaçant déjà écrit en « Abgerechnet
//  als » n'est jamais écrasé ».
//
//  KEINE ZWEITE AUTORITÄT. Dieses Modul zählt nichts selbst nach: es liest
//  `weekEinsaetze` (lib/woche.js:794), denselben Richter, den Plan, LN und
//  Lohn lesen, und vergleicht die Namen mit `gleicherName`
//  (lib/format.js:105, Gesetz n°321 — ein zusätzliches Leerzeichen ist
//  nicht ein anderer Mensch). Eine Zeile ohne beide Namen ist kein Ersatz,
//  und eine Zelle, die nur `abgerechnet` trägt, ist keiner: dort ist gar
//  nichts gemeldet worden.
//
//  NICHTS WIRD GESCHRIEBEN. Die Liste ist eine LESUNG. Der Entscheid gibt
//  eine Liste, kein neues Feld, keine neue Regel und keinen Eingriff in
//  die Spalte `abgerechnet` — die ist ein Geldfakt und wird nicht angefasst
//  (logic.js:1765: « LA COLONNE `abgerechnet` NE SE TOUCHE PAS »).
//
//  Bank: src/modules/einsatzsteuerung/__tests__/qcm-pk-1-ersatz-liste.test.jsx
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";

const putz = (v) => String(v == null ? "" : v).trim();

/** Ist dieser Einsatz ein Ersatz? Beide Namen da, und verschieden. */
export function istErsatz(e) {
  const gm = putz(e && e.gm), ab = putz(e && e.ab);
  return !!gm && !!ab && !gleicherName(gm, ab);
}

/** Die Ersatzleute der Woche, eine Zeile je Zelle — nach Tag, dann
 *  Baustelle, dann Posten geordnet, damit die Liste jeden Tag gleich
 *  aussieht. */
export function ersatzZeilen(week) {
  return weekEinsaetze(week).filter(istErsatz).map((e) => ({
    id: e.id,
    tag: e.tag,
    block: e.block,
    posten: e.pi,
    baustelle: e.baustelle,
    funktion: e.funktion || "",
    uhrzeit: e.uhrzeit || "",
    gemeldet: putz(e.gm),
    abgerechnet: putz(e.ab),
    maId: e.maId || "",
  })).sort((a, b) => (a.tag - b.tag)
    || String(a.baustelle).localeCompare(String(b.baustelle))
    || (a.block - b.block) || (a.posten - b.posten));
}

/** Die Liste und ihr Maß. `anzahl` = Zellen, `leute` = verschiedene
 *  Ersatzleute (einer kann an vier Tagen einspringen). */
export function ersatzListe(week) {
  const zeilen = ersatzZeilen(week);
  // M3 audit-fix 08.12 (27) : deux homonymes sont deux personnes — l'id d'abord ; une case sans id prend l'id que le même
  // nom porte ailleurs dans la semaine (s'il n'y en a qu'un), sinon le nom en repli.
  const idsVon = new Map();
  for (const z of zeilen) if (putz(z.maId)) { const n = putz(z.abgerechnet).toLowerCase(); idsVon.set(n, new Set([...(idsVon.get(n) || []), putz(z.maId)])); }
  const kopf = (z) => { if (putz(z.maId)) return "id:" + putz(z.maId); const ids = idsVon.get(putz(z.abgerechnet).toLowerCase()); return ids && ids.size === 1 ? "id:" + [...ids][0] : "n:" + putz(z.abgerechnet).toLowerCase(); };
  const leute = new Set(zeilen.map(kopf));
  const fuer = new Set(zeilen.map((z) => putz(z.gemeldet).toLowerCase()));
  return { zeilen, anzahl: zeilen.length, leute: leute.size, fuer: fuer.size };
}

/** Der Satz über der Liste. Ohne Ersatz sagt er das, statt eine leere
 *  Tabelle zu zeigen. */
export function ersatzSatz(liste) {
  const l = liste || { anzahl: 0, leute: 0, fuer: 0 };
  if (!l.anzahl) return "Diese Woche springt niemand für jemanden ein.";
  const p = (n, ein, viele) => n + " " + (n === 1 ? ein : viele);
  return p(l.anzahl, "Schicht", "Schichten") + " mit Ersatz: "
    + p(l.leute, "Person springt", "Personen springen") + " für "
    + p(l.fuer, "Kollegen ein.", "Kollegen ein.");
}
