// Tests de CARACTÉRISATION : ils capturent le comportement ACTUEL de src/lib/dates.js.
// Les valeurs attendues sont dérivées du code existant — ne pas « corriger » sans décision produit.
import { describe, it, expect } from "vitest";
import {
  DAYS, DAYS_S, isoWeek, excelDate, dateLabel, isoDay, weekTagFor,
  weekLabel, dayDate, revDate, monthKey, quartalLabel,
  berlinDatum, berlinZeit,
} from "../dates.js";

describe("isoWeek — numéro de semaine ISO 8601", () => {
  it("1er janvier 2026 (jeudi) → KW 1", () => {
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1);
  });
  it("lundi 29.12.2025 appartient déjà à la KW 1 de 2026 (année charnière)", () => {
    expect(isoWeek(new Date(2025, 11, 29))).toBe(1);
  });
  it("lundi 13.07.2026 → KW 29", () => {
    expect(isoWeek(new Date(2026, 6, 13))).toBe(29);
  });
  it("1er janvier 2021 (vendredi) → KW 53 de 2020 (année à 53 semaines)", () => {
    expect(isoWeek(new Date(2021, 0, 1))).toBe(53);
    expect(isoWeek(new Date(2020, 11, 31))).toBe(53);
  });
  it("lundi 30.12.2024 → KW 1 de 2025", () => {
    expect(isoWeek(new Date(2024, 11, 30))).toBe(1);
  });
});

describe("dateLabel / isoDay", () => {
  it("dateLabel → JJ.MM.AA (année sur 2 chiffres)", () => {
    expect(dateLabel(new Date(2026, 6, 17))).toBe("17.07.26");
  });
  it("dateLabel sur entrée invalide → chaîne vide", () => {
    expect(dateLabel(new Date("nope"))).toBe("");
    expect(dateLabel("2026-07-17")).toBe(""); // seul un objet Date valide est accepté
  });
  it("isoDay utilise les getters LOCAUX (pas UTC)", () => {
    expect(isoDay(new Date(2026, 6, 17))).toBe("2026-07-17");
    expect(isoDay("2026-07-17")).toBe(""); // pas un Date → ""
  });
});

describe("weekTagFor / weekLabel / dayDate", () => {
  it("weekTag Lun→Dim : le début n'a PAS d'année, la fin oui (bizarrerie assumée)", () => {
    expect(weekTagFor(new Date(2026, 6, 13))).toBe("13.07-19.07.26");
  });
  it("weekLabel préfixe KW zéro-paddé", () => {
    const mon = new Date(2026, 6, 13);
    expect(weekLabel({ monday: mon, tag: "13.07-19.07.26" })).toBe("KW 29 · 13.07-19.07.26");
  });
  it("dayDate = lundi + n jours (0=Mo … 4=Fr)", () => {
    expect(isoDay(dayDate(new Date(2026, 6, 13), 4))).toBe("2026-07-17");
    expect(dayDate(null, 2)).toBeNull();
  });
  it("revDate : Date → Date, string parsable → Date, autre → null", () => {
    expect(revDate("2026-07-13")).toBeInstanceOf(Date);
    expect(revDate("garbage")).toBeNull();
    expect(revDate(42)).toBeNull();
  });
});

describe("excelDate / monthKey / quartalLabel", () => {
  it("numéro de série Excel 45000 → 15.03.2023 UTC", () => {
    expect(excelDate(45000).toISOString()).toBe("2023-03-15T00:00:00.000Z");
  });
  it("monthKey → AAAA-MM", () => {
    expect(monthKey(new Date(2026, 6, 17))).toBe("2026-07");
  });
  it("quartalLabel : plage multi-mois n'affiche que l'année de FIN", () => {
    expect(quartalLabel({ weeks: [{ monday: new Date(2026, 2, 30) }, { monday: new Date(2026, 3, 6) }] }))
      .toBe("Mär–Apr 2026");
  });
  it("quartalLabel : mois unique", () => {
    expect(quartalLabel({ weeks: [{ monday: new Date(2026, 6, 6) }] })).toBe("Jul 2026");
  });
  it("quartalLabel à cheval sur deux années : CHAQUE année se dit (bizarrerie fermée, BUGS-947 L04)", () => {
    // 16.10.2026 — le banc de caractérisation épinglait l'ancienne bizarrerie
    // (« Dez–Jan 2026 », l'année de départ perdue). Le code la répare : c'est
    // le banc qui tourne, pas le code — un témoin retourné garde la réparation.
    expect(quartalLabel({ weeks: [{ monday: new Date(2025, 11, 29) }, { monday: new Date(2026, 0, 5) }] }))
      .toBe("Dez 2025–Jan 2026");
  });
  it("quartalLabel sans semaines → chaîne vide", () => {
    expect(quartalLabel(null)).toBe("");
    expect(quartalLabel({ weeks: [] })).toBe("");
  });
});

describe("constantes jours", () => {
  it("semaine commence lundi", () => {
    expect(DAYS[0]).toBe("Montag");
    expect(DAYS_S).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
  });
});

// Bloc 2 (mission 48) : « Utilise le fuseau horaire : Europe/Berlin.
// Chaque Verlauf doit contenir une date et une heure complètes. »
describe("berlinDatum / berlinZeit — l'horodatage des Verlauf", () => {
  it("hiver (UTC+1) : 23:30 UTC le 15.01 = 00:30 le 16.01 à Berlin — année COMPLÈTE", () => {
    expect(berlinDatum("2026-01-15T23:30:00.000Z")).toBe("16.01.2026");
    expect(berlinZeit("2026-01-15T23:30:00.000Z")).toContain("16.01.2026");
    expect(berlinZeit("2026-01-15T23:30:00.000Z")).toContain("00:30");
  });
  it("été (UTC+2) : 06:00 UTC le 04.08 = 08:00 à Berlin", () => {
    expect(berlinZeit("2026-08-04T06:00:00.000Z")).toContain("04.08.2026");
    expect(berlinZeit("2026-08-04T06:00:00.000Z")).toContain("08:00");
  });
  it("entrée vide ou invalide → tiret, jamais un plantage", () => {
    expect(berlinDatum(null)).toBe("—");
    expect(berlinZeit("garbage")).toBe("—");
  });
});
