// Réception h98 (ABNAHME-H98-1223), points 6 et 8 : une date passée dit « Überfällig seit » ; une panne ouvre l'écran où la personne peut agir.
import { afterEach, describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../liste.js";
import { ZnGrosseKarte } from "../Karten.jsx";
import { mehrDa, punktVon } from "../info.js";
import { ansichtenVon, darfFuhrparkSchreiben, darfSchreiben, setSchreibRechteAktuell } from "../../../../lib/roles.js";

const jetzt = Date.parse("2030-01-10T09:00:00Z"), nichts = () => {};
const fall = (id, o) => ({ id, sorte: "Stelle unbesetzt", zustand: "offen", zustaendig: "einsatzleiter", titel: `Fall ${id}`, objekte: [], folgen: [], gesten: [], personen: [], ...o });
const liste = (profil, faelle) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle: [], grund: null, ungeprueft: [] } }, FAELLE: { faelle, nichtGelesen: [] }, DRAN: null, SPAETER: [] } }).eintraege;
const zeig = (l) => l.map((e) => renderToStaticMarkup(<ZnGrosseKarte eintrag={e} tun={nichts} />)).join("");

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

describe("Fahrzeug, TÜV, Führerschein · wer nur lesen darf, liest « Ansehen »", () => {
  afterEach(() => setSchreibRechteAktuell(null));
  const fakt = (profil, regel) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle: [{ id: `${regel}:x`, regel, schwere: "orange", text: "Titel", frist: "2030-01-12" }] } } } }).eintraege[0];
  const SACHEN = ["fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab", "fahrzeug_bedarf"];
  it.each(SACHEN)("Einsatzleitung · %s : derselbe Bildschirm, « Ansehen », und wer es macht", (r) => { const e = fakt("einsatzleiter", r); expect(e.ziel.view).toMatch(/^fz/); expect(e.geste).toBe("Ansehen"); expect(e.ziel.text).toBe("Ansehen"); expect(zeig([e])).toContain("Das macht der Fuhrpark. Du kannst es nur ansehen."); });
  it.each(SACHEN)("Fuhrpark und Geschäftsführung · %s : unverändert", (r) => { for (const p of ["fuhrpark", "chefin"]) { const e = fakt(p, r); expect(e.geste).not.toBe("Ansehen"); expect(e.warumDu).not.toContain("nur ansehen"); } });
  it("hat die Einsatzleitung das Schreibrecht bekommen, steht wieder die Geste da", () => { setSchreibRechteAktuell({ fuhrpark: ["master", "chefin", "fuhrpark", "einsatzleiter"] }); expect(fakt("einsatzleiter", "fahrzeug_bedarf").geste).toBe("Fahrzeug zuordnen"); });
});
describe("« Mehr dazu » · nur, was die App weiß", () => {
  const e = { id: "a", was: "Stelle unbesetzt", dran: "einsatzleiter", geste: "Besetzen", ziel: { view: "plan" }, anzahl: 1, quelle: "Planspiel" };
  it("ohne Grund, ohne Beginn : keine Zeile dazu ; die Frist bleibt", () => { const m = mehrDa({ ...e, bis: "heute" }); expect(m.map((x) => x.k)).toEqual(["zeit", "tun", "woher"]); expect(m[0].text).toBe("bis heute"); expect(JSON.stringify(m)).not.toMatch(/nicht eingetragen|nicht berechnet/); });
  it("mit Grund : er steht da ; niemand zuständig : nur der Schritt", () => { const m = mehrDa({ ...e, warum: "Absage am Morgen", dran: "" }); expect(m.find((x) => x.k === "warum").text).toBe("Absage am Morgen"); expect(m.find((x) => x.k === "tun").text).toBe("Besetzen"); expect(m.some((x) => x.k === "zeit")).toBe(false); });
});
