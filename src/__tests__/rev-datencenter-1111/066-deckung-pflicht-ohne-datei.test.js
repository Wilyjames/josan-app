// Parcours 066, repris par rev-datencenter 1111 (vert depuis la correction) — était ROUGE : « Pflicht nicht gedeckt vor dem Einsatz — kein zulässiger Nachweis » pour une pièce valide et contrôlée saisie sans fichier — à verdir par la correction dans src/modules/datencenter/deckungLage.js (l.172-175)
// ============================================================
//  PARCOURS 066 (11.11.2026) — Geschäftsführung · Dokumente, Pflichten, Sperre.
//
//  JOUÉ AU NAVIGATEUR (build local, monde de banc PGlite, compte chefin) :
//  « Dokumente & Befähigungen » dit d'un homme « ✓ 25.03.28 · geprüft », il
//  n'est pas dans « Wer ist nicht planbar » ; au MÊME moment la Lage de la GF
//  écrit en rouge « Pflicht nicht gedeckt vor dem Einsatz · <lui> · +7 »,
//  « Entscheidungen » en fait 5 cartes « Kritisch », et le Datencenter
//  (« Zu klären ») : « Aufenthaltstitel … — kein zulässiger Nachweis ». Pour
//  CHAQUE personne planifiée, chaque pièce exigée.
//
//  CAUSE. Le formulaire « ＋ Dokument hinzufügen » (VerwaltungBereich.jsx
//  l.1324) n'a pas de champ fichier, et `dokumentSpeichern` (verwaltung/
//  repository.js l.488 SENSIBEL, l.786-790) range `dateiId`/`fname` dans la
//  Personalakte : la pièce de `state:verwaltung` n'en porte JAMAIS. Or le
//  moteur de couverture lit les pièces par `leseDatencenter` →
//  `sammleDokumente`, qui jette toute pièce sans fichier
//  (datencenter/logic.js l.477 `if (… (!d.dateiId && !d.fname)) continue;`).
//  Le juge du plan (`nichtPlanbar`) lit la pièce ; celui de la file ne la voit
//  pas : deux juges, deux verdicts (le banc k2 ne joue que des pièces AVEC
//  `dateiId`, forme que le magasin ne produit pas).
//
//  DONNÉES INVENTÉES (« … Muster », « Musterstadt »).
// ============================================================
import "../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie } from "../_kasten-ohne-paie/kasten.js";
import { describe, it, expect } from "vitest";
import { personenDeckungsLage, pflichtVorEinsatzFuerSchale } from "../../modules/datencenter/deckungLage.js";
import { nichtPlanbar } from "../../modules/verwaltung/logic.js";

const MONTAG = "2026-11-16T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
function kasten(titel, tage, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}
const WEEKS = [{ tag: "16.11-22.11.26", monday: MONTAG, blocks: [
  kasten("Musterstadt", [0, 1, 2], [{ name: "E. Muster", funktion: "100 SI", tage: [0, 1, 2] }]),
] }];
const MITARBEITER = [{ id: "m-e", name: "E. Muster" }];
const AUF = { id: "t-auf", name: "Aufenthaltstitel Muster", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const SI = { id: "t-si", name: "Prüfungsschein Muster SI", kategorie: "pruefung", pflicht: false, warnungTage: [30, 7], voraussetzungFuerFunktionen: ["100"] };
const geprueft = { status: "geprueft", wer: "Verwaltung Muster", am: "2026-10-01T08:00:00Z" };
// La forme EXACTE que `dokumentSpeichern` écrit dans state:verwaltung : sans dateiId, sans fname.
const VERWALTUNG = {
  dokumentTypen: [AUF, SI],
  maDokumente: [
    { id: "d-auf", mitarbeiterId: "m-e", typId: "t-auf", ausgestelltAm: "2025-01-10", ablaufAm: "2028-03-25", pruefung: geprueft, createdAt: "2026-10-01T08:00:00Z" },
    { id: "d-si", mitarbeiterId: "m-e", typId: "t-si", ausgestelltAm: "2025-01-10", ablaufAm: "2027-05-30", pruefung: geprueft, createdAt: "2026-10-01T08:00:00Z" },
  ],
  maFunktionen: { "m-e": ["100 SI"] },
};
const SD = { mitarbeiter: MITARBEITER };
const JETZT = new Date("2026-11-11T09:00:00");

describe("Parcours 066 · la couverture lit la pièce que le formulaire Dokumente enregistre", () => {
  it("témoin : le juge du plan tient l'homme pour planifiable (pièces valides, contrôlées)", () => {
    expect(nichtPlanbar(MITARBEITER, VERWALTUNG.maDokumente, VERWALTUNG.dokumentTypen, VERWALTUNG.maFunktionen, JETZT, SD)).toEqual([]);
  });

  itMitPaie("la lage de couverture ne lève AUCUN cas « kein zulässiger Nachweis » pour lui", () => {
    const l = personenDeckungsLage({ verwaltung: VERWALTUNG, mitarbeiter: MITARBEITER, weeks: WEEKS, stammdaten: SD, jetzt: JETZT });
    expect(l.stand.fehlendeQuellen).toEqual([]);
    expect(l.stand.einsaetze, "les trois vacations sont lues").toBe(3);
    expect((l.faelle || []).map((f) => f.bezeichnung + " · " + f.ergebnis)).toEqual([]);
  });

  itMitPaie("la source de la Lage / des Entscheidungen de la GF (`pflichtVorEinsatz`) est vide, pas trois alarmes critiques", () => {
    expect(pflichtVorEinsatzFuerSchale({ verwaltung: VERWALTUNG, stammdaten: SD, weeks: WEEKS, jetzt: JETZT })).toEqual([]);
  });

  itMitPaie("garde-fou : une pièce ÉCHUE sans fichier reste un cas, dit « abgelaufen » (pas « kein Nachweis »)", () => {
    const vw = { ...VERWALTUNG, maDokumente: VERWALTUNG.maDokumente.map((d) => (d.id === "d-auf" ? { ...d, ablaufAm: "2026-11-08" } : d)) };
    const l = personenDeckungsLage({ verwaltung: vw, mitarbeiter: MITARBEITER, weeks: WEEKS, stammdaten: SD, jetzt: JETZT });
    expect((l.faelle || []).map((f) => f.code.includes("t-auf") ? f.ergebnis : null).filter(Boolean)).toEqual(["abgelaufen"]);
  });
});
