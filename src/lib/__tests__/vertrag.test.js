// ============================================================
//  VERTRAGSARTEN & AZK — cahier §6 (Bloc 2.2) + Steuerklasse (2.5)
//
//  « Geringfügig 36 h (SAKRA) ou 40 h ; Teilzeit 80/100 h avec ou sans
//    Zuschläge ; Werkstudent 80 h ; Vollzeit 168 h. Au-delà du contrat,
//    l'excédent tombe dans l'AZK. »  Template : NEU = Vormonat + Aufbau − Abbau.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  VERTRAGSARTEN, vertragsart, vertragVon, vertragMitVolumen, zuschlaegeErlaubt,
  STEUERKLASSEN, steuerklasseVon, azkMonat, azkKette,
} from "../vertrag.js";
import { normSd, lohnVoll } from "../lohn.js";

describe("le catalogue des contrats", () => {
  it("porte les contrats du cahier, avec leurs heures mensuelles", () => {
    const stunden = Object.fromEntries(VERTRAGSARTEN.map((v) => [v.id, v.stunden]));
    expect(stunden.geringfuegig_36, "① geringfügig SAKRA").toBe(36);
    expect(stunden.geringfuegig_40).toBe(40);
    expect(stunden.teilzeit_80).toBe(80);
    expect(stunden.teilzeit_100).toBe(100);
    expect(stunden.werkstudent_80).toBe(80);
    expect(stunden.vollzeit_168, "② Vollzeit").toBe(168);
  });

  it("les variantes « ohne Zuschläge » existent — et disent non", () => {
    expect(vertragsart("teilzeit_80_oz").zuschlaege).toBe(false);
    expect(vertragsart("teilzeit_100_oz").zuschlaege).toBe(false);
    expect(vertragsart("vollzeit_168").zuschlaege).toBe(true);
  });

  it("sans contrat réglé, rien ne change en douce", () => {
    expect(vertragVon({ id: "x" })).toBeNull();
    expect(zuschlaegeErlaubt({ id: "x" }), "Zuschläge comme avant").toBe(true);
    expect(zuschlaegeErlaubt(null)).toBe(true);
  });

  it("Lohnsteuerklasse : 1 à 6, rien d'autre", () => {
    expect(STEUERKLASSEN).toEqual([1, 2, 3, 4, 5, 6]);
    expect(steuerklasseVon({ steuerklasse: 3 })).toBe(3);
    expect(steuerklasseVon({ steuerklasse: 9 }), "hors gamme : rien").toBeNull();
    expect(steuerklasseVon({})).toBeNull();
  });
});

describe("Bloc 12 — « Tous les volumes doivent rester configurables »", () => {
  const MA = { id: "m1", name: "Lili Muster", vertrag: "teilzeit_80" };

  it("sans réglage : le volume du catalogue", () => {
    expect(vertragMitVolumen(MA, {}).stunden).toBe(80);
    expect(vertragMitVolumen(MA, null).stunden).toBe(80);
  });

  it("réglé (sd.vertragStunden) : le volume de la maison remplace le défaut — le catalogue, lui, ne bouge pas", () => {
    const v = vertragMitVolumen(MA, { vertragStunden: { teilzeit_80: 85 } });
    expect(v.stunden, "① 85 h réglées").toBe(85);
    expect(v.zuschlaege, "② le reste du contrat est intact").toBe(true);
    expect(VERTRAGSARTEN.find((x) => x.id === "teilzeit_80").stunden, "③ défaut inchangé").toBe(80);
  });

  it("réglage invalide (0, texte) : retour au défaut ; sans contrat : null", () => {
    expect(vertragMitVolumen(MA, { vertragStunden: { teilzeit_80: 0 } }).stunden).toBe(80);
    expect(vertragMitVolumen(MA, { vertragStunden: { teilzeit_80: "abc" } }).stunden).toBe(80);
    expect(vertragMitVolumen({ id: "x" }, { vertragStunden: { teilzeit_80: 85 } })).toBeNull();
  });
});

describe("la chaîne AZK — NEU = Vormonat + Aufbau − Abbau", () => {
  it("au-delà du contrat : l'excédent QUITTE le mois payé (Aufbau, −)", () => {
    const r = azkMonat({ soll: 80, ist: 92, vormonat: 10 });
    expect(r.aufbau, "① 12 h versées au compte").toBe(12);
    expect(r.abbau).toBe(0);
    expect(r.neu, "② 10 + 12").toBe(22);
  });

  it("sous le contrat : le manque REVIENT du compte (Abbau, +)", () => {
    const r = azkMonat({ soll: 80, ist: 65, vormonat: 22 });
    expect(r.abbau, "① 15 h reprises").toBe(15);
    expect(r.aufbau).toBe(0);
    expect(r.neu, "② 22 − 15").toBe(7);
  });

  it("le compte peut passer NÉGATIF — signalé, jamais maquillé", () => {
    const r = azkMonat({ soll: 168, ist: 100, vormonat: 20 });
    expect(r.neu).toBe(-48);
    expect(r.unterdeckung, "l'alerte est levée").toBe(true);
  });

  it("mois exactement au contrat : rien ne bouge", () => {
    const r = azkMonat({ soll: 80, ist: 80, vormonat: 5 });
    expect([r.aufbau, r.abbau, r.neu]).toEqual([0, 0, 5]);
  });

  it("la CHAÎNE : le NEU d'un mois EST le Vormonat du suivant (contrôle n° 3 du template)", () => {
    const kette = azkKette([
      { soll: 80, ist: 92 },   // +12 → 12
      { soll: 80, ist: 70 },   // −10 → 2
      { soll: 80, ist: 81 },   // +1  → 3
    ], 0);
    expect(kette.map((m) => m.neu)).toEqual([12, 2, 3]);
    expect(kette[1].vormonat, "juillet lit le solde de juin").toBe(12);
    expect(kette[2].vormonat).toBe(2);
  });
});

describe("le contrat parle dans la PAIE", () => {
  const MA = { id: "m1", name: "Lili Muster", vertrag: "teilzeit_80_oz" };
  const sonntag = new Date(2026, 6, 19); // dimanche
  const einsatz = { name: "Lili Muster", funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, status: "" };

  it("« ohne Zuschläge » : un DIMANCHE travaillé ne majore rien", () => {
    const sd = normSd({ mitarbeiter: [MA], loehne: { m1: { std: 15 } } });
    const L = lohnVoll(sd, einsatz, sonntag, null);
    expect(L.zu.sum, "① aucun Zuschlag").toBe(0);
    expect(L.grund, "② le Grundlohn, lui, est payé").toBeCloseTo(112.5, 5);
  });

  it("le même dimanche AVEC un contrat normal : le Sonntagszuschlag tombe", () => {
    const sd = normSd({ mitarbeiter: [{ ...MA, vertrag: "teilzeit_80" }], loehne: { m1: { std: 15 } } });
    expect(lohnVoll(sd, einsatz, sonntag, null).zu.sum).toBeGreaterThan(0);
  });
});

// n°282 — BANC RETOURNÉ : le réglage par Mitarbeiter n'existe plus
// (Wortlaut 154). Ce qui se prouve désormais, c'est qu'il a bien DISPARU du
// module — sinon un écran pourrait le rouvrir sans que personne le voie.
describe("l'Überzeit — plus aucun réglage par Mitarbeiter (Wortlaut 154)", () => {
  it("le module n'exporte plus ni régimes, ni lecture, ni libellé", async () => {
    const mod = await import("../vertrag.js");
    expect(mod.UEBERZEIT_REGELN, "① le catalogue des régimes").toBeUndefined();
    expect(mod.ueberzeitRegel, "② la lecture du réglage").toBeUndefined();
    expect(mod.ueberzeitRegelLabel, "③ son libellé d'écran").toBeUndefined();
  });

  it("l'excédent va au compte quoi qu'une vieille fiche porte encore", async () => {
    const { azkMonat } = await import("../vertrag.js");
    // Le compte ne reçoit AUCUN Mitarbeiter : il ne peut donc plus consulter
    // un réglage. Soll 80, Ist 90 → 10 h d'Aufbau, sans condition.
    expect(azkMonat({ soll: 80, ist: 90, vormonat: 5 }))
      .toEqual({ soll: 80, ist: 90, vormonat: 5, aufbau: 10, abbau: 0, neu: 15, unterdeckung: false });
  });
});
