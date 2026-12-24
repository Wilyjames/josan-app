// MA-3 24.12.2026 — « Melde mich für morgen krank » ouvre la Krankmeldung à demain, pas à aujourd'hui.
import { describe, it, expect } from "vitest";
import { tagAusZeit, vorgabeSetzen, vorgabeFuer } from "../antragVorgabe.js";
import { antragVorlageNehmen } from "../../../ma/profilHilfen.js";
import { antragTuer } from "../handelnTueren.js";
const DO = new Date(2026, 11, 24, 13, 0);

describe("le jour compris", () => {
  it("jour exact, jour sans année (le plus proche), jour de semaine", () => {
    expect(tagAusZeit({ iso: "2026-12-25" }, DO)).toBe("2026-12-25");
    expect(tagAusZeit({ datum: { tag: 28, monat: 12, jahr: null } }, DO)).toBe("2026-12-28");
    expect(tagAusZeit({ datum: { tag: 11, monat: 1, jahr: null } }, DO)).toBe("2027-01-11");
    expect(tagAusZeit({ datum: { tag: 11, monat: 1, jahr: 2027 } }, DO)).toBe("2027-01-11");
    expect(tagAusZeit({ wochentag: 0 }, DO)).toBe("2026-12-28");
    expect(tagAusZeit({ wochentag: 3 }, DO)).toBe("2026-12-24");
    expect(tagAusZeit({ wochentag: 0, naechsteWoche: true }, DO)).toBe("2026-12-28");
    expect(tagAusZeit({ wochentag: 4, naechsteWoche: true }, DO)).toBe("2027-01-01");
  });
  it("pas UN jour : rien, le formulaire garde son départ", () => {
    for (const z of [null, "morgen", {}, { kw: 2 }, { datum: { tag: 31, monat: 2, jahr: 2027 } }]) expect(tagAusZeit(z, DO)).toBe("");
  });
});
describe("la porte", () => {
  const karte = { "josan.handeln": "ein", "josan.antrag_arten": "ein" };
  it("donne le jour au bon formulaire seulement, avant de l'ouvrir", async () => {
    let gesehen = null;
    const t = antragTuer({ oeffne: (art) => { gesehen = vorgabeFuer(art); }, nurLesen: false }, karte);
    await t.antragVorbereiten({ art: "krank", zeit: { iso: "2026-12-25" } });
    expect(gesehen.von).toBe("2026-12-25"); expect(vorgabeFuer("urlaub").von).toBe("");
    await t.antragVorbereiten({ art: "sonstige", vorlage: "handschuhe" }); expect(antragVorlageNehmen()).toBe("Handschuhe");
    await t.antragVorbereiten({ art: "vorschuss", betrag: 200 }); expect(gesehen.betrag).toBe("200");
  });
  it("expire : un formulaire ouvert à la main plus tard part comme toujours ; une fin avant le début est ignorée", () => {
    vorgabeSetzen("krank", { zeit: { iso: "2026-12-28" }, zeitBis: { iso: "2026-12-25" } }, DO.getTime());
    expect(vorgabeFuer("krank", DO.getTime()).bis).toBe(""); expect(vorgabeFuer("krank", DO.getTime() + 6000).von).toBe("");
  });
});
