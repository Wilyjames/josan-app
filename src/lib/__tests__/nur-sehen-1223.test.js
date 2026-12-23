// A2 n° 63 : une absence non tranchée n'est jamais la première action de qui ne la tranche pas ; il la voit toujours. Vrai code, noms inventés.
import { describe, it, expect } from "vitest";
import { nurSehen, entscheiderWort, werEntscheidet } from "../nurSehen.js";
import { startKacheln } from "../smart/startseite.js";
import { profilRegelkreis } from "../../modules/zwillingRegler/etape4/profilRegelkreis.js";
import { profilZieleVoll } from "../../modules/zwillingRegler/leitstand/ziele.js";
import { morgenAusKompass } from "../../modules/smart/morgenAbend.js";
import { ansichtenVon } from "../roles.js";

const a = (id, regel, x = {}) => ({ id, regel, text: regel, anzahl: 1, rang: 1, aktion: { view: "abwesenheiten" }, ...x });
const kompass = (p) => ({ gelesen: true, stumm: [], aufgaben: [a("1", "abwesenheit_offen", { rang: 99, anzahl: 5, stunden: 40, ...(nurSehen(p, "abwesenheit_offen") ? { nurSehen: true } : null) }), a("2", "aufgabe_ueberfaellig")] });

describe("voir n'est pas trancher", () => {
  it("le Teamleiter voit les absences et garde son écran, mais ne les tranche pas ; Einsatzleitung, GF, Administrator, Verwaltung et Lohn : rien ne change", () => {
    expect(ansichtenVon("teamleiter")).toContain("abwesenheiten"); expect(nurSehen("teamleiter", "abwesenheit_offen")).toBe(true);
    for (const p of ["einsatzleiter", "chefin", "master", "verwaltung", "lohn"]) expect([p, nurSehen(p, "abwesenheit_offen")]).toEqual([p, false]);
    expect(nurSehen("teamleiter", "aufgabe_ueberfaellig")).toBe(false); expect(nurSehen("", "abwesenheit_offen")).toBe(false);
  });
  it("la ligne dit qui tranche", () => {
    expect(entscheiderWort("abwesenheit_offen")).toBe("Einsatzleitung oder Geschäftsführung");
    expect(werEntscheidet({ regel: "abwesenheit_offen", nurSehen: true })).toBe(" · entscheidet: Einsatzleitung oder Geschäftsführung"); expect(werEntscheidet({ regel: "abwesenheit_offen" })).toBe("");
  });
  it("« Jetzt zuerst » et « Deine Aufgaben » : son travail d'abord, l'absence ensuite, jamais perdue", () => {
    const k = kompass("teamleiter");
    expect(profilRegelkreis("teamleiter", k).aktionen.map((x) => [x.regel, !!x.nurSehen])).toEqual([["aufgabe_ueberfaellig", false], ["abwesenheit_offen", true]]);
    expect(profilZieleVoll("teamleiter", k, { heute: "2026-12-23" }).aktionen.map((x) => x.regel)).toEqual(["aufgabe_ueberfaellig", "abwesenheit_offen"]);
    expect(startKacheln(k).map((x) => x.regel)).toEqual(["aufgabe_ueberfaellig", "abwesenheit_offen"]);
  });
  it("« Heute zuerst » : son travail ; s'il ne reste que l'absence, rien n'est « zuerst »", () => {
    const k = kompass("teamleiter"); expect(morgenAusKompass("teamleiter", k).zuerst).toMatchObject({ zahl: 1, aufgabe: { regel: "aufgabe_ueberfaellig" } });
    expect(morgenAusKompass("teamleiter", { ...k, aufgaben: k.aufgaben.slice(0, 1) }).zuerst).toBe(null);
  });
  it("qui tranche garde l'ordre d'hier", () => {
    const k = kompass("einsatzleiter");
    expect(profilRegelkreis("einsatzleiter", k).aktionen[0].regel).toBe("abwesenheit_offen"); expect(startKacheln(k)[0].regel).toBe("abwesenheit_offen");
  });
});
