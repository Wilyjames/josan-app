// ============================================================
//  Bloc 6 (mission 48) — « La fonction Team vom Vortag doit uniquement
//  être un Vorschlag. […] Une modification faite par l'utilisateur ne
//  doit pas être écrasée par le Vorschlag. »
// ============================================================
import { describe, it, expect } from "vitest";
import { letzterTagMitTeam, teamVomVortagAnwenden } from "../vortag.js";

const leerPd = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const mkBlock = () => ({
  titles: ["Speyer Bf", "Speyer Bf", "", "", "", "", ""],
  days: Array(7).fill(null).map(() => ({})),
  pers: [ { perDay: Array(7).fill(null).map(leerPd) },
          { perDay: Array(7).fill(null).map(leerPd) } ],
});

describe("letzterTagMitTeam", () => {
  it("trouve le dernier jour actif AVANT d qui avait une équipe", () => {
    const b = mkBlock();
    b.days[0] = { uhrzeit: "07:00-15:00" };
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    b.days[1] = { uhrzeit: "07:00-15:00" }; // actif mais SANS équipe
    expect(letzterTagMitTeam(b, 2), "le lundi (équipe), pas le mardi (vide)").toBe(0);
  });
  it("aucun jour précédent avec équipe → -1", () => {
    expect(letzterTagMitTeam(mkBlock(), 3)).toBe(-1);
    expect(letzterTagMitTeam(null, 3)).toBe(-1);
  });
});

describe("teamVomVortagAnwenden — un Vorschlag, jamais un écrasement", () => {
  it("remplit les cellules VIDES : fonction + nom (gemeldet)", () => {
    const b = mkBlock();
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "", abgerechnet: "Ben", auto: "" };
    const { namen } = teamVomVortagAnwenden(b, 0, 1);
    expect(b.pers[0].perDay[1].funktion).toBe("100 SI");
    expect(b.pers[0].perDay[1].gemeldet).toBe("Anna");
    expect(b.pers[1].perDay[1].gemeldet, "nom = abgerechnet ∥ gemeldet").toBe("Ben");
    expect(namen.sort()).toEqual(["Anna", "Ben"]);
  });

  it("« Une modification faite par l'utilisateur ne doit pas être écrasée » — mot à mot", () => {
    const b = mkBlock();
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    // L'utilisateur a DÉJÀ saisi autre chose pour mardi :
    b.pers[0].perDay[1] = { funktion: "300 SAS", gemeldet: "Timon", abgerechnet: "", auto: "X" };
    const { namen, abgelehnt } = teamVomVortagAnwenden(b, 0, 1);
    expect(b.pers[0].perDay[1].funktion, "fonction saisie conservée").toBe("300 SAS");
    expect(b.pers[0].perDay[1].gemeldet, "Mitarbeiter saisi conservé").toBe("Timon");
    expect(b.pers[0].perDay[1].auto, "les autres colonnes ne sont pas touchées").toBe("X");
    expect(namen, "rien proposé — la ligne était prise").toEqual([]);
    expect(abgelehnt, "une ligne prise n'est pas un refus de la porte : "
      + "personne n'a été écarté, donc personne à nommer").toEqual([]);
  });

  it("un abgerechnet déjà saisi bloque aussi la proposition de nom", () => {
    const b = mkBlock();
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    b.pers[0].perDay[1] = { funktion: "", gemeldet: "", abgerechnet: "Milan", auto: "" };
    teamVomVortagAnwenden(b, 0, 1);
    expect(b.pers[0].perDay[1].abgerechnet, "abgerechnet conservé").toBe("Milan");
    expect(b.pers[0].perDay[1].gemeldet, "pas de 2ᵉ nom par-dessus").toBe("");
    expect(b.pers[0].perDay[1].funktion, "la fonction vide, elle, est proposée").toBe("100 SI");
  });

  it("les horaires/Baustelle du jour cible ne sont jamais touchés par le Vorschlag", () => {
    const b = mkBlock();
    b.days[1] = { uhrzeit: "06:00-14:00", kunde: "InfraGo" };
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    teamVomVortagAnwenden(b, 0, 1);
    expect(b.days[1], "le Vorschlag ne touche que les lignes personnes").toEqual({ uhrzeit: "06:00-14:00", kunde: "InfraGo" });
  });
});
