// Réception h98 (ABNAHME-H98-1223), points 6 et 8 : une date passée dit « Überfällig seit » ; une panne ouvre l'écran où la personne peut agir.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../liste.js";
import { ZnListe } from "../Karten.jsx";
import { punktVon } from "../info.js";
import { ansichtenVon, darfFuhrparkSchreiben, darfSchreiben } from "../../../../lib/roles.js";

const jetzt = Date.parse("2030-01-10T09:00:00Z"), nichts = () => {};
const fall = (id, o) => ({ id, sorte: "Stelle unbesetzt", zustand: "offen", zustaendig: "einsatzleiter", titel: `Fall ${id}`, objekte: [], folgen: [], gesten: [], personen: [], ...o });
const liste = (profil, faelle) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle: [], grund: null, ungeprueft: [] } }, FAELLE: { faelle, nichtGelesen: [] }, DRAN: null, SPAETER: [] } }).eintraege;
const zeig = (l) => renderToStaticMarkup(<ZnListe eintraege={l} oeffnen={nichts} />);

describe("Punkt 6 · eine Frist, die vorbei ist", () => {
  it.each([["2030-01-08", "Überfällig seit:"], ["2030-01-08T06:00", "Überfällig seit:"], ["2030-01-10", "Bis:"], ["2030-01-11", "Bis:"], ["2030-01-14", "Bis:"]])("%s → %s", (fristIso, kopf) => {
    const l = liste("einsatzleiter", [fall("a", { fristIso })]); expect(l).toHaveLength(1); const h = zeig(l);
    expect(h).toContain(kopf); expect(h).not.toContain(kopf === "Bis:" ? "Überfällig seit:" : "Bis:");
    expect(punktVon(l[0], jetzt).bis.includes("überfällig")).toBe(kopf !== "Bis:");
  });
});
describe("Punkt 8 · eine Panne", () => {
  const panne = (profil) => liste(profil, [fall("p", { sorte: "Panne oder Schaden", titel: "Bus 5 Panne: gemeldet", zustaendig: profil })])[0];
  it("Einsatzleitung : der Wochenplan, den sie ändern darf, und wer sich um das Fahrzeug kümmert", () => {
    const e = panne("einsatzleiter"); expect(darfFuhrparkSchreiben("einsatzleiter")).toBe(false); expect(darfSchreiben("plan", "einsatzleiter")).toBe(true);
    expect(e.ziel).toMatchObject({ view: "plan", pfad: "/plan" }); expect(e.geste).toBe("Schicht prüfen"); expect(e.warumDu).toBe("Um das Fahrzeug kümmert sich der Fuhrpark. Du prüfst, ob das Team trotzdem zur Baustelle kommt.");
  });
  it("Fahrgemeinschaft : ihr eigener Bildschirm", () => { const e = panne("fahrgemeinschaft"); expect(ansichtenVon("fahrgemeinschaft")).toContain("fahrgemeinschaft"); expect(e.ziel.pfad).toBe("/fahrgemeinschaft"); });
  it.each(["fuhrpark", "chefin", "master"])("%s darf schreiben : das Fahrzeug, wie bisher", (p) => { const e = panne(p); expect(e.ziel.view).toMatch(/^fz/); expect(e.geste).toBe("Fahrzeug öffnen"); });
});
