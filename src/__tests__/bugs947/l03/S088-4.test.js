// BUGS-947 / L03 — S088-4 : LE JOUR D UN REFUS D ACCES EST UN JOUR DE BERLIN.
//
// `verweigerungenZaehlen` prenait `txt(e.ts).slice(0, 10)`, donc la date UTC.
// Un refus survenu entre 22:00 et 24:00 UTC le dernier jour d une periode
// appartient en realite au jour SUIVANT a Berlin : il se comptait dans la
// mauvaise periode. Et une entree SANS horodatage passait TOUTES les bornes,
// donc gonflait chaque periode du meme bruit.
//
// Ce banc ne touche pas au fuseau du processus : les horodatages sont ecrits
// en UTC explicite, et le resultat attendu est le meme partout.
import { describe, it, expect } from "vitest";
import { verweigerungenZaehlen } from "../../../lib/zustaendigkeit.js";
import { ZUGRIFF_VERWEIGERT } from "../../../lib/verlauf.js";

const refus = (ts, porte = "lohn", rolle = "einsatzleiter") => ({
  aktion: ZUGRIFF_VERWEIGERT, ts, details: { porte, rolle },
});

describe("S088-4 — la periode se compte en jours de Berlin", () => {
  it("22:30 UTC le 04.10 est le 05.10 a Berlin, donc hors d une periode qui finit le 04.10", () => {
    const r = verweigerungenZaehlen([refus("2026-10-04T22:30:00.000Z")],
      { von: "2026-10-01", bis: "2026-10-04" });
    expect(r.gemessen).toBe(true);
    expect(r.gesamt).toBe(0);
  });

  it("et il compte dans la periode qui commence le 05.10", () => {
    const r = verweigerungenZaehlen([refus("2026-10-04T22:30:00.000Z")],
      { von: "2026-10-05", bis: "2026-10-10" });
    expect(r.gesamt).toBe(1);
  });

  it("en heure d hiver la bascule est a 23:00 UTC, pas a 22:00", () => {
    // 04.01.2026 22:30 UTC = 23:30 a Berlin, donc ENCORE le 04.
    const dedans = verweigerungenZaehlen([refus("2026-01-04T22:30:00.000Z")],
      { von: "2026-01-01", bis: "2026-01-04" });
    expect(dedans.gesamt).toBe(1);
    // 04.01.2026 23:30 UTC = 00:30 le 05 a Berlin, donc dehors.
    const dehors = verweigerungenZaehlen([refus("2026-01-04T23:30:00.000Z")],
      { von: "2026-01-01", bis: "2026-01-04" });
    expect(dehors.gesamt).toBe(0);
  });

  it("une entree sans horodatage ne passe plus toutes les bornes", () => {
    const r = verweigerungenZaehlen([refus(""), refus(null), refus(undefined)],
      { von: "2026-10-01", bis: "2026-10-31" });
    expect(r.gesamt).toBe(0);
    // Sans borne, elle se compte toujours : la periode entiere est demandee.
    expect(verweigerungenZaehlen([refus("")], {}).gesamt).toBe(1);
  });

  it("le compte par porte et par profil reste celui d avant", () => {
    const r = verweigerungenZaehlen([
      refus("2026-10-02T09:00:00.000Z", "lohn", "einsatzleiter"),
      refus("2026-10-02T10:00:00.000Z", "lohn", "einsatzleiter"),
      refus("2026-10-03T09:00:00.000Z", "material", "mitarbeiter"),
    ], { von: "2026-10-01", bis: "2026-10-31" });
    expect(r.gesamt).toBe(3);
    expect(r.jeBereich).toEqual([
      { schluessel: "lohn", anzahl: 2 },
      { schluessel: "material", anzahl: 1 },
    ]);
  });

  it("un Verlauf non lu reste NON MESURE, jamais zero", () => {
    const r = verweigerungenZaehlen(null, {});
    expect(r.gemessen).toBe(false);
    expect(r.gesamt).toBeNull();
  });
});
