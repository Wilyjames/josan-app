// ============================================================
//  AUDIT 3e tour (M1.a3-lib, groupe g1) — « MEINE UNTERWEISUNGEN ».
//
//  FAUTE : eigeneUnterweisungen (eigene-unterweisungen.js:17-24) complète la
//  liste du magasin par TOUTE la table public.schulungen (100 lignes, sans
//  filtre), en croyant que la base « ne rend que les lignes de l'appelant ».
//  C'est vrai pour un Mitarbeiter simple (politique schulungen_eigene_select),
//  faux pour tout compte qui porte aussi `schulungen.select` (master, chefin,
//  teamleiter, verwaltung, qm, statistiker : les politiques s'ADDITIONNENT,
//  migration 20260913100000). Un Teamleiter qui a son dossier de Mitarbeiter
//  voit alors, sous « Meine Unterweisungen », les Schulungen des AUTRES (et
//  celles effacées : schulungLoeschen ne touche pas la table) comme les
//  siennes. tabellenZeilenErgaenzen (unterweisung-zeilen.js:51) n'écarte que
//  les lignes déjà connues.
//
//  Monde inventé. ATTENDU : seule la ligne du dossier lu reste. ROUGE aujourd'hui.
// ============================================================
import { describe, it, expect } from "vitest";
import { unterweisungenAusAblage, tabellenZeilenErgaenzen } from "../../../lib/unterweisung-zeilen.js";

const HEUTE = new Date("2026-11-13T12:00:00.000Z");
const ABLAGE = { schulungen: [
  { id: "s-mein", mitarbeiterId: "m-tl", thema: "Muster-Unterweisung TL", von: "2026-10-01", ablaufAm: "2027-10-01" },
  { id: "s-fremd", mitarbeiterId: "m-andere", thema: "Muster-Erste-Hilfe Andere", von: "2026-09-01", ablaufAm: "2028-09-01" },
  { id: "s-geloescht", mitarbeiterId: "m-tl", thema: "Muster-Kurs gelöscht", von: "2026-08-01", deletedAt: "2026-08-02T10:00:00Z" },
] };
// Ce que la table rend à un compte qui porte schulungen.select : TOUT, tel que le
// miroir l'a écrit (verwaltung/repository.js schulungSpeichern : source_key, sans
// mitarbeiter_id, et rien n'y efface la ligne supprimée).
const TABELLE = [
  { id: "t1", source_key: "s-mein", thema: "Muster-Unterweisung TL", datum: "2026-10-01", ablauf_am: "2027-10-01", notiz: null },
  { id: "t2", source_key: "s-fremd", thema: "Muster-Erste-Hilfe Andere", datum: "2026-09-01", ablauf_am: "2028-09-01", notiz: null },
  { id: "t3", source_key: "s-geloescht", thema: "Muster-Kurs gelöscht", datum: "2026-08-01", ablauf_am: null, notiz: null },
];

describe("g1 · Meine Unterweisungen — un compte Verwaltung/Teamleiter ne reçoit pas les lignes des autres", () => {
  it("la Schulung d'un autre ne devient pas « la mienne »", () => {
    const r = tabellenZeilenErgaenzen(unterweisungenAusAblage(ABLAGE, "m-tl", HEUTE), TABELLE, HEUTE);
    expect(r.ok).toBe(true);
    expect(r.zeilen.map((z) => z.thema)).not.toContain("Muster-Erste-Hilfe Andere");
  });
  it("une Schulung effacée par la Verwaltung ne revient pas par la table", () => {
    const r = tabellenZeilenErgaenzen(unterweisungenAusAblage(ABLAGE, "m-tl", HEUTE), TABELLE, HEUTE);
    expect(r.zeilen.map((z) => z.thema)).toEqual(["Muster-Unterweisung TL"]);
  });
});
