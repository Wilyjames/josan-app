// Parcours 066, repris par rev-datencenter 1111 (vert depuis la correction) — était ROUGE : la carte « Pflicht nicht gedeckt vor dem Einsatz » (Kompass du Zahlen-Cockpit, Lage, Entscheidungen) ne nomme jamais QUELLE pièce manque — à verdir par la correction dans src/modules/datencenter/deckungLage.js (l.274)
// ============================================================
//  PARCOURS 066 (11.11.2026) — Geschäftsführung · Dokumente, Pflichten, Sperre.
//
//  JOUÉ AU NAVIGATEUR (compte chefin, Zahlen-Cockpit › Kompass) : deux cartes
//  identiques « 🛡 Pflicht nicht gedeckt vor dem Einsatz · BÜ Wiesloch ·
//  13.11.2026 · <même personne> » — l'une pour l'Aufenthaltstitel, l'autre
//  pour le Prüfungsschein SI, impossible de savoir laquelle est laquelle.
//  La carte voisine « Nachweis läuft vor einer geplanten Schicht ab », elle,
//  dit « … · Aufenthaltstitel und Arbeitserlaubnis ».
//
//  CAUSE. `objektLesen` (lib/entscheidungen.js l.899 NAMENS_FELDER = title,
//  baustelle, name, titel) prend le PREMIER champ rempli. `vorschauQuelle`
//  (lib/vorschauAblauf.js l.699-706) le sait et met la pièce dans `title`.
//  `pflichtVorEinsatzAusLage` (datencenter/deckungLage.js l.274-276) met la
//  personne dans `name` et la pièce dans `titel` : `baustelle` passe avant les
//  deux, la pièce n'est jamais lue.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { pflichtVorEinsatzFuerSchale } from "../../modules/datencenter/deckungLage.js";
import { entscheidungen } from "../../lib/entscheidungen.js";
import { weltFuerKoordination } from "../../modules/koordination/sichten.js";
import { kompassFuerProfil } from "../../lib/kompass.js";

const MONTAG = "2026-11-16T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const p = { perDay: Array(7).fill(null).map((_, d) => (d < 2 ? { funktion: "100 SI", gemeldet: "E. Muster", abgerechnet: "", auto: "x" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
const block = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), pers: [p], mat: [],
  days: Array(7).fill(null).map((_, d) => (d < 2 ? { ...leerTag(), uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" } : leerTag())) };
const WEEKS = [{ tag: "16.11-22.11.26", monday: MONTAG, blocks: [block] }];
const MITARBEITER = [{ id: "m-e", name: "E. Muster" }];
const AUF = { id: "t-auf", name: "Aufenthaltstitel Muster", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const SI = { id: "t-si", name: "Prüfungsschein Muster SI", kategorie: "pruefung", pflicht: false, warnungTage: [30, 7], voraussetzungFuerFunktionen: ["100"] };
// Deux pièces échues (avec fichier : la forme que le moteur lit déjà) → deux cas pour la même personne.
const g = { status: "geprueft", wer: "Verwaltung Muster", am: "2026-01-01T08:00:00Z" };
const VW = { dokumentTypen: [AUF, SI], maFunktionen: { "m-e": ["100 SI"] }, maDokumente: [
  { id: "d-auf", mitarbeiterId: "m-e", typId: "t-auf", dateiId: "f1", fname: "a.pdf", ablaufAm: "2026-11-01", pruefung: g, createdAt: "2026-01-01" },
  { id: "d-si", mitarbeiterId: "m-e", typId: "t-si", dateiId: "f2", fname: "s.pdf", ablaufAm: "2026-11-02", pruefung: g, createdAt: "2026-01-01" },
] };
const JETZT = new Date("2026-11-11T09:00:00");

describe("Parcours 066 · la carte « Pflicht nicht gedeckt » nomme la pièce", () => {
  const quelle = pflichtVorEinsatzFuerSchale({ verwaltung: VW, stammdaten: { mitarbeiter: MITARBEITER }, weeks: WEEKS, jetzt: JETZT });
  const welt = weltFuerKoordination({ jetzt: JETZT, pflichtVorEinsatz: quelle });

  it("témoin : deux cas, un par pièce", () => {
    expect(quelle.map((q) => q.titel).sort()).toEqual(["Aufenthaltstitel Muster", "Prüfungsschein Muster SI"]);
  });

  it("chaque fait de la file porte le nom de SA pièce (objekte), pas seulement le chantier", () => {
    const e = entscheidungen(welt).filter((x) => x.regel === "pflicht_vor_einsatz");
    expect(e.length).toBe(2);
    const objekte = e.map((x) => (x.objekte || []).join(" "));
    expect(objekte.some((o) => o.includes("Aufenthaltstitel Muster"))).toBe(true);
    expect(objekte.some((o) => o.includes("Prüfungsschein Muster SI"))).toBe(true);
  });

  it("le Kompass de la Geschäftsführung montre deux cartes DISTINCTES (pas deux fois « Musterstadt · E. Muster »)", () => {
    const k = kompassFuerProfil("chefin", welt, { jetzt: JETZT });
    const liste = (k && (k.aufgaben || k.liste || k)) || [];
    const karten = (Array.isArray(liste) ? liste : []).filter((a) => a.regel === "pflicht_vor_einsatz")
      .map((a) => [a.baustelle, a.person, ...(a.objekte || [])].filter(Boolean).join(" · "));
    expect(karten.length).toBe(2);
    expect(new Set(karten).size, karten.join(" | ")).toBe(2);
  });

  it("garde-fou : la personne reste lue (le Kompass la montre)", () => {
    const e = entscheidungen(welt).filter((x) => x.regel === "pflicht_vor_einsatz");
    expect(e.every((x) => x.person === "E. Muster")).toBe(true);
  });
});
