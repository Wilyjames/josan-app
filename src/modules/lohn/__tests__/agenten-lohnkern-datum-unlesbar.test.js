// ============================================================
//  AGENT LOHNKERN · 03.09.2026 — LA SCHICHT DONT LA DATE NE SE LIT PAS
//  N'ÉTAIT VUE PAR PERSONNE.
//
//  LE PROPRIÉTAIRE TRANCHE (Q1) : « un Einsatz dont la date est ILLISIBLE (monday
//  cassé, tag absent) n'est plus invisible : il apparaît dans Lohn ▸ Klärung
//  avec la mention "Datum unlesbar", pour que ses heures et ses euros soient
//  vus par quelqu'un. La garde des dates (lib/dates.js rend null) reste telle
//  quelle : c'est la Klärung qui ramasse ce que la garde refuse. »
//
//  CE QUI L'A FAIT NAÎTRE. `lib/dates.js#dayDate` rend `null` dès que le lundi
//  de la semaine ne se relit pas ou que le `tag` n'est pas un nombre — c'est
//  la bonne règle : mieux vaut aucune date qu'une fausse. Mais ce `null` était
//  un `continue` MUET à chaque porte :
//    · `logic.js#berechneLohnMonat` — `if (!e || !e.date) continue;`
//    · `components/LohnBereich.jsx:1222` — `.filter((e) => e.date)`
//    · `klaerung.js#klaerungsKandidaten` — `if (!d) continue;`
//  La seule liste dont le MÉTIER est de ramasser ce que les portes refusent
//  refusait donc elle aussi. Une Schicht avec ses heures et ses euros pouvait
//  exister dans les données et n'être vue par personne : ni payée, ni
//  signalée, ni comptée nulle part.
//
//  CE QUI EST MESURÉ ICI. Le MÊME homme, la MÊME Schicht de 8 h à 20,00 €/h,
//  écrite deux fois : une fois avec un lundi lisible — 160,00 € au Lohn-Monat —
//  et une fois avec `monday: "kaputt"` — 0 ligne, 0,00 €, et 0 candidat à la
//  Klärung avant réparation. Après : 1 candidat, « Datum unlesbar ».
//
//  LA GARDE NE BOUGE PAS : `dayDate("kaputt", 0)` rend toujours `null` — le
//  dernier cas de ce banc le tient.
// ============================================================
import { describe, it, expect } from "vitest";
import { klaerungsKandidaten, GRUND_DATUM_UNLESBAR } from "../klaerung.js";
import { berechneLohnMonat } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { dayDate } from "../../../lib/dates.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();

const SD = normSd({
  mitarbeiter: [{ id: "ma-1", name: "Lili Muster", vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 20 } },
});
const KONFIG = { nurBestaetigt: false, rundung: "none" };

/** La Schicht mesurée : 8 h, 20,00 €/h — 160,00 € de Grundlohn. */
const schicht = (over = {}) => ({
  id: "e-1", name: "Lili Muster", monday: MONTAG, tag: 0,
  von: "08:00", bis: "16:00", net: 480, funktion: "100 SI",
  baustelle: "Speyer Bf", wirk: statusWirkung(""), ...over,
});

/** Le Lohn-Monat tel que l'écran le calcule : la date se CONSTRUIT. */
const lohnMonat = (einsaetze) => berechneLohnMonat({
  einsaetze: einsaetze.map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })),
  sd: SD, konfig: KONFIG, monat: "2026-08",
});

describe("LOHNKERN · la Schicht dont la date ne se lit pas", () => {
  it("le socle du scénario tient : la MÊME Schicht vaut 160,00 € quand sa date se lit", () => {
    const res = lohnMonat([schicht()]);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].brutto).toBeCloseTo(160, 2);
    expect(res.rows[0].netMin).toBe(480);
  });

  it("le socle du scénario tient : lundi cassé — le Lohn-Monat n'écrit AUCUNE ligne", () => {
    // Ni euro, ni heure, ni nom : l'argent de cette Schicht n'existe pour
    // personne. C'est exactement la raison d'être de la Klärung.
    const res = lohnMonat([schicht({ monday: "kaputt" })]);
    expect(res.rows).toHaveLength(0);
    expect(res.summe.brutto).toBe(0);
  });

  // RÉPARÉ (Q1) — la Klärung ramasse ce que la garde refuse.
  it("Q1 · une Schicht au lundi cassé remonte en Klärung avec « Datum unlesbar »", () => {
    // Mesuré avant : `klaerungsKandidaten` rendait 0 candidat — la Schicht
    // n'était ni pending ni unbestaetigt, et de toute façon `if (!d) continue`
    // l'écartait avant même qu'on regarde son statut.
    const k = klaerungsKandidaten([schicht({ monday: "kaputt" })], "2026-08");
    expect(k).toHaveLength(1);
    expect(k[0].grund).toBe(GRUND_DATUM_UNLESBAR);
    expect(k[0].grund).toContain("Datum unlesbar");
    expect(k[0].datumUnlesbar).toBe(true);
    // Le nom et le chantier voyagent : c'est par eux qu'on retrouve la Schicht.
    expect(k[0].name).toBe("Lili Muster");
    expect(k[0].baustelle).toBe("Speyer Bf");
    // Aucune date inventée — « — » dit « aucune date » sans en être une.
    expect(k[0].datum).toBe("—");
  });

  it("Q1 · un `tag` absent est le même défaut, et remonte de la même façon", () => {
    const k = klaerungsKandidaten([schicht({ tag: undefined })], "2026-08");
    expect(k).toHaveLength(1);
    expect(k[0].datumUnlesbar).toBe(true);
  });

  it("Q1 · une Date NaN et une chaîne qui n'est pas un jour remontent aussi", () => {
    const nan = klaerungsKandidaten([schicht({ date: new Date("nawak") })], "2026-08");
    expect(nan.map((x) => x.datumUnlesbar)).toEqual([true]);
    // « kaputt » passait AVANT par `String(d)` puis se faisait jeter en
    // silence par le filtre de mois (`slice(0, 7) !== monat`).
    const txt = klaerungsKandidaten([schicht({ date: "kaputt" })], "2026-08");
    expect(txt.map((x) => x.datumUnlesbar)).toEqual([true]);
  });

  it("Q1 · elle se voit QUEL QUE SOIT le mois choisi — elle n'appartient à aucun", () => {
    const casse = [schicht({ monday: "kaputt" })];
    for (const m of ["2026-08", "2026-09", "2025-01", null]) {
      expect(klaerungsKandidaten(casse, m), `mois ${m}`).toHaveLength(1);
    }
  });

  it("Q1 · deux Schichten cassées = deux lignes : ce sont deux faits à corriger", () => {
    const k = klaerungsKandidaten([
      schicht({ id: "e-1", monday: "kaputt" }),
      schicht({ id: "e-2", monday: "kaputt", baustelle: "Homburg" }),
    ], "2026-08");
    expect(k).toHaveLength(2);
    expect(k.map((x) => x.baustelle)).toEqual(["Homburg", "Speyer Bf"]);
  });

  it("Q1 · les illisibles passent EN TÊTE — l'écran n'en montre que vingt", () => {
    const k = klaerungsKandidaten([
      schicht({ tag: 1, wirk: statusWirkung("Ausfallschicht") }),
      schicht({ monday: "kaputt" }),
    ], "2026-08");
    expect(k.map((x) => x.datumUnlesbar)).toEqual([true, false]);
  });

  it("SAIN · la garde des dates n'a pas bougé : `dayDate` rend toujours null", () => {
    expect(dayDate("kaputt", 0)).toBeNull();
    expect(dayDate(MONTAG, undefined)).toBeNull();
    expect(dayDate(MONTAG, 0)).toBeInstanceOf(Date);
  });

  it("SAIN · les candidats à date LISIBLE gardent exactement leur règle", () => {
    const k = klaerungsKandidaten([
      schicht({ wirk: statusWirkung("Ausfallschicht") }),                 // pending
      schicht({ tag: 1, unbestaetigt: true,
        wirk: { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false } }),
      schicht({ tag: 2 }),                                               // rien à clarifier
      schicht({ tag: 3, wirk: statusWirkung("Storniert") }),             // exclu
      schicht({ tag: 4, wirk: statusWirkung("Ausfallschicht"),
        monday: new Date("2026-07-06T00:00:00.000Z").toISOString() }),   // autre mois
    ], "2026-08");
    expect(k).toHaveLength(2);
    expect(k[0].grund).toContain("Entscheidung");
    expect(k[1].grund).toContain("nicht bestätigt");
    expect(k.every((x) => x.datum.startsWith("2026-08"))).toBe(true);
  });

  it("SAIN · une Schicht SANS nom ne remonte pas : `anlegen` refuserait le cas", () => {
    // « Mitarbeiter ist Pflicht » — la liste ne propose pas un bouton qui ne
    // peut qu'échouer. Le défaut du nom manquant appartient à une autre porte.
    expect(klaerungsKandidaten([schicht({ monday: "kaputt", name: "  " })], "2026-08"))
      .toHaveLength(0);
  });

  it("SAIN · rejeu : deux appels identiques rendent la même liste", () => {
    const e = [schicht({ monday: "kaputt" }), schicht({ tag: 1, unbestaetigt: true })];
    expect(klaerungsKandidaten(e, "2026-08")).toEqual(klaerungsKandidaten(e, "2026-08"));
  });

  it("SAIN · une liste vide reste une liste vide", () => {
    expect(klaerungsKandidaten([], "2026-08")).toEqual([]);
    expect(klaerungsKandidaten(undefined, "2026-08")).toEqual([]);
  });
});
