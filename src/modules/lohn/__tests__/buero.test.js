// ============================================================
//  BAUSTELLE ET BÜRO, SÉPARÉS — cahier §6 (Bloc 2.3)
//
//  « Deux calculs qui ne se mélangent jamais, même pour la même personne.
//    Le bureau suit ce que le Lohnmanager saisit et valide, pas
//    l'Einsatztabelle. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { normSd } from "../../../lib/lohn.js";
import { bueroRepository, bueroMonat, ventilation, BUERO_KEY } from "../buero.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const sd = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster" }], loehne: { m1: { std: 15, "150 SA": 22 } } });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("la saisie du Lohn-Managers — jamais l'Einsatztabelle", () => {
  it("von/bis passe par la Pausenregel ; la trace universelle enregistre l'acte", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", von: "08:00", bis: "16:30", akteur: "Lohnbüro" });
    expect(e.stunden, "8,5 h brutes − 30 min de pause").toBe(8);
    const v = await verlaufListe("lohn");
    expect(v[0].aktion, "chaque écriture est tracée (cahier §1)").toBe("buero_erfasst");
  });

  it("des heures directes sont acceptées ; zéro heure est refusé", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-06", stunden: 4 });
    expect(e.stunden).toBe(4);
    await expect(bueroRepository.eintragen({ maId: "m1", datum: "2026-08-07" }))
      .rejects.toThrow(/Stunden/);
    await expect(bueroRepository.eintragen({ datum: "2026-08-07", stunden: 2 }))
      .rejects.toThrow(/Pflicht/);
  });

  it("supprimer retire l'écriture ET trace la suppression", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 3 });
    expect(await bueroRepository.loeschen(e.id, "Lohnbüro")).toBe(true);
    expect(await sGet(BUERO_KEY, [])).toEqual([]);
    const v = await verlaufListe("lohn");
    expect(v[0].aktion).toBe("buero_geloescht");
  });
});

describe("le calcul Büro — Grundlohn nu, mois par mois", () => {
  it("Büro paie le GRUNDLOHN individuel : ni Zusatz, ni taux de fonction", () => {
    // Lili a un taux « 150 SA » à 22 € — le Büro n'en veut rien savoir : 15 €.
    const je = bueroMonat([
      { maId: "m1", datum: "2026-08-05", stunden: 4 },
      { maId: "m1", datum: "2026-08-06", stunden: 3.5 },
      { maId: "m1", datum: "2026-09-01", stunden: 8 },   // autre mois : dehors
    ], sd, "2026-08");
    expect(je.m1.stunden).toBe(7.5);
    expect(je.m1.betrag, "7,5 × 15 €").toBe(112.5);
  });
});

describe("la ventilation — trois colonnes, jamais fusionnées en amont", () => {
  it("Baustelle | Büro | Gesamt : chacun garde ses chiffres", () => {
    const v = ventilation({ stunden: 120, betrag: 1980 }, { stunden: 7.5, betrag: 112.5 });
    expect(v.baustelle, "① la Baustelle ne bouge pas").toEqual({ stunden: 120, betrag: 1980 });
    expect(v.buero, "② le Büro non plus").toEqual({ stunden: 7.5, betrag: 112.5 });
    expect(v.gesamt, "③ seul le TOTAL les additionne").toEqual({ stunden: 127.5, betrag: 2092.5 });
  });

  it("sans Büro : le total EST la Baustelle — rien d'inventé", () => {
    const v = ventilation({ stunden: 40, betrag: 600 }, null);
    expect(v.gesamt).toEqual({ stunden: 40, betrag: 600 });
  });
});
