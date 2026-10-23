// ============================================================
//  BUGS-947 / L10 · S130-3 — LE MOTIF DU RETRAIT NOMMAIT LA MAUVAISE
//  COLONNE.
//
//  Le fait : `wegen` dit QUELLE colonne a fait basculer le destinataire,
//  « abgerechnet » ou « gemeldet ». Le second motif disait pourtant
//  « Abgerechnet als geaendert » : un changement de la colonne
//  « gemeldet als » etait annonce a l'homme retire comme un changement de
//  l'AUTRE colonne. Et la meme phrase servait de REPLI quand `wegen` est
//  vide : un retrait dont on ne connait pas la cause affirmait une cause.
//
//  Les deux phrases retenues sont des libelles que la maison porte DEJA dans
//  ses cinq langues — aucun texte neuf n'entre par ce defaut.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ENTZUG_GRUND, entzugGrund, empfaengerWechsel,
} from "../../../modules/einsatzsteuerung/personen.js";
import i18n from "../../../i18n.auto.js";

const SD = { mitarbeiter: [
  { id: "K-X", name: "Xaver Muster" },
  { id: "K-Y", name: "Yvonne Beispiel" },
] };

describe("S130-3 · chaque motif de retrait dit ce qui est vrai", () => {
  it("la colonne `abgerechnet` garde sa phrase, qui etait juste", () => {
    expect(entzugGrund({ wegen: "abgerechnet" })).toBe(ENTZUG_GRUND.abgerechnet);
    expect(ENTZUG_GRUND.abgerechnet).toContain("abgerechnet als");
  });

  it("la colonne `gemeldet` ne nomme plus « abgerechnet »", () => {
    expect(entzugGrund({ wegen: "gemeldet" })).toBe(ENTZUG_GRUND.gemeldet);
    expect(ENTZUG_GRUND.gemeldet).not.toBe("Abgerechnet als geändert");
    expect(ENTZUG_GRUND.gemeldet.toLowerCase()).not.toContain("abgerechnet");
  });

  it("le repli est neutre, et il existe — un retrait n'est jamais muet", () => {
    for (const w of [{}, null, undefined, { wegen: "" }, { wegen: "sonst" }]) {
      expect(entzugGrund(w)).toBe(ENTZUG_GRUND.standard);
      expect(entzugGrund(w)).toBeTruthy();
    }
    expect(ENTZUG_GRUND.standard.toLowerCase()).not.toContain("abgerechnet");
  });

  it("les trois motifs sont traduits dans les cinq langues, sans recopie", () => {
    for (const t of Object.values(ENTZUG_GRUND)) {
      for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
        const trad = i18n[langue] && i18n[langue][t];
        expect(trad, `${langue} · ${t}`).toBeTruthy();
        expect(trad, `${langue} · ${t}`).not.toBe(t);
      }
    }
  });

  it("et le motif suit bien la colonne que `empfaengerWechsel` a nommee", () => {
    const w1 = empfaengerWechsel({ gemeldet: "Xaver Muster" },
      { gemeldet: "Xaver Muster", abgerechnet: "Yvonne Beispiel" }, SD);
    expect(w1.wegen).toBe("abgerechnet");
    expect(entzugGrund(w1)).toBe(ENTZUG_GRUND.abgerechnet);

    const w2 = empfaengerWechsel({ gemeldet: "Xaver Muster" },
      { gemeldet: "Yvonne Beispiel" }, SD);
    expect(w2.wegen).toBe("gemeldet");
    expect(entzugGrund(w2)).toBe(ENTZUG_GRUND.gemeldet);
  });
});
