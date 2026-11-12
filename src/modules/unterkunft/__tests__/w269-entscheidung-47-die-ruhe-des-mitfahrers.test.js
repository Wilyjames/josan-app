// ============================================================
//  01.10.2026 — DÉCISION 47 : LE REPOS D'UN PASSAGER DE COVOITURAGE.
//
//  LE TEXTE QUI FAIT FOI (décisions 21 à 57, n° 47) : « Il se déclenche, à un
//  seuil plus élevé que pour un conducteur, et sa phrase dit qu'il est
//  passager. Trois heures de route par jour fatiguent un passager, mais pas
//  comme celui qui tient le volant. Le supprimer nierait la fatigue, le
//  garder identique prêterait au passager un volant qu'il n'a pas. Le seuil
//  en jours est un paramètre, et son défaut est le double de celui du
//  conducteur. Retour en arrière : le paramètre. »
//
//  D'OÙ VIENT LA QUESTION. C'est moi qui l'ai posée ce matin, en corrigeant
//  le carburant du passager : j'avais laissé le signal de repos se déclencher
//  comme pour un conducteur, en écrivant dans le code que la question
//  appartenait à le propriétaire. Elle est tranchée ; le commentaire qui la disait
//  ouverte a été corrigé en même temps, parce qu'un commentaire qui dit
//  « ouvert » quand c'est décidé est une fausse affirmation dans le code.
//
//  CE QUE LE PARAMÈTRE EST, ET POURQUOI. Un FACTEUR (`ruheMitfahrerFaktor`,
//  défaut 2) et non un second nombre de jours : changer le seuil du
//  conducteur déplace celui du passager avec lui, et les deux ne peuvent donc
//  pas se contredire. Un second nombre vivrait sa vie et finirait sous le
//  premier, ce qui donnerait un passager plus protégé qu'un conducteur.
//
//  ⚠ BANC ÉCRIT SANS AVOIR ÉTÉ JOUÉ : la mémoire de la machine est tombée à
//  180 Mo, sous le plancher de 500. Il est commité en WIP pour ne pas se
//  perdre, et il reste à jouer. Rien de ce qu'il contient n'est annoncé comme
//  mesuré.
//
//  Aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { planSignal, tagesKosten, TANK_PRUEFUNG_STANDARD, TANK_PARAM_TEXT } from "../tankgeld.js";

const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };
/** Le coût d'un jour pour un PASSAGER : sa branche « distance × règle » est
 *  fermée, donc `proTag` est nul et `quelle` vaut « mitfahrer ». */
const passager = () => tagesKosten({ kmEinfach: 250, regeln: REGELN, nurMitfahrer: true });
/** Et pour un conducteur, la même route se chiffre. */
const conducteur = () => tagesKosten({ kmEinfach: 250, regeln: REGELN });

describe("Le paramètre existe, et c'est un facteur", () => {
  it("son défaut est 2, donc le double du seuil du conducteur", () => {
    expect(TANK_PRUEFUNG_STANDARD.ruheMitfahrerFaktor).toBe(2);
    expect(TANK_PRUEFUNG_STANDARD.ruheHinweisAbTagenInFolge).toBe(5);
  });

  it("il porte un nom lisible au panneau des paramètres", () => {
    expect(TANK_PARAM_TEXT.ruheMitfahrerFaktor).toMatch(/Mitfahrer/);
  });
});

describe("Le seuil du passager est plus haut, et il se lit", () => {
  it("le signal rend le seuil RÉELLEMENT appliqué, pour qu'il se vérifie", () => {
    const k = passager();
    const s = planSignal({ proTag: k.proTag, planTage: 3, kostenQuelle: k.quelle, regeln: REGELN });
    expect(s.ruheSchwelle).toBe(10);
    const d = planSignal({ proTag: conducteur().proTag, planTage: 3, kostenQuelle: "regel", regeln: REGELN });
    expect(d.ruheSchwelle).toBe(5);
  });

  it("CINQ jours : le conducteur déclenche le repos, le passager NON", () => {
    const d = planSignal({ proTag: conducteur().proTag, planTage: 5, kostenQuelle: "regel", regeln: REGELN });
    expect(d.familien).toContain("ruhe");
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 5, kostenQuelle: k.quelle, regeln: REGELN });
    expect(p.familien).not.toContain("ruhe");
  });

  it("DIX jours : le passager le déclenche aussi — on ne nie pas sa fatigue", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 10, kostenQuelle: k.quelle, regeln: REGELN });
    expect(p.aktiv).toBe(true);
    expect(p.familien).toContain("ruhe");
  });

  it("et sa phrase DIT qu'il est passager, avec son seuil", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 10, kostenQuelle: k.quelle, regeln: REGELN });
    const ligne = p.gruende.find((g) => /Tage in Folge/.test(g));
    expect(ligne).toMatch(/als Mitfahrer/);
    expect(ligne).toMatch(/er fährt nicht selbst/);
    expect(ligne).toMatch(/Schwelle für Mitfahrer: 10 Tage/);
    // Et jamais le volant qu'il n'a pas.
    expect(ligne).not.toMatch(/am Steuer/);
  });

  it("la ligne courte de la décision 50 suit le même mot", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 10, kostenQuelle: k.quelle, regeln: REGELN });
    expect(p.kurz).toMatch(/10 Tage in Folge unterwegs/);
    expect(p.kurz).not.toMatch(/am Steuer/);
  });
});

describe("Le retour en arrière est le paramètre, et rien d'autre", () => {
  it("un facteur à 1 rend au passager le seuil du conducteur", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 5, kostenQuelle: k.quelle,
      regeln: { ...REGELN, ruheMitfahrerFaktor: 1 } });
    expect(p.ruheSchwelle).toBe(5);
    expect(p.familien).toContain("ruhe");
  });

  it("un facteur plus grand repousse le seuil d'autant", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 10, kostenQuelle: k.quelle,
      regeln: { ...REGELN, ruheMitfahrerFaktor: 3 } });
    expect(p.ruheSchwelle).toBe(15);
    expect(p.familien).not.toContain("ruhe");
  });

  it("changer le seuil du CONDUCTEUR déplace celui du passager avec lui", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 5, kostenQuelle: k.quelle,
      regeln: { ...REGELN, ruheHinweisAbTagenInFolge: 2 } });
    // 2 × 2 = 4 : cinq jours dépassent, donc le repos parle.
    expect(p.ruheSchwelle).toBe(4);
    expect(p.familien).toContain("ruhe");
  });

  it("un facteur illisible ou nul ne descend JAMAIS sous le seuil du conducteur", () => {
    const k = passager();
    for (const mauvais of [0, -3, "", null, "zwei", undefined]) {
      const p = planSignal({ proTag: k.proTag, planTage: 5, kostenQuelle: k.quelle,
        regeln: { ...REGELN, ruheMitfahrerFaktor: mauvais } });
      // `tankParameter` écarte une valeur non finie ou <= 0 et garde le
      // défaut : un paramètre abîmé ne doit pas protéger MOINS qu'avant.
      expect(p.ruheSchwelle).toBeGreaterThanOrEqual(5);
    }
  });

  it("un lit ICI éteint le repos, passager ou conducteur, quel que soit le seuil", () => {
    const k = passager();
    const p = planSignal({ proTag: k.proTag, planTage: 30, kostenQuelle: k.quelle, regeln: REGELN,
      unterkunftVorhanden: { id: "u", name: "Haus Muster" } });
    expect(p.aktiv).toBe(false);
    expect(p.familien).not.toContain("ruhe");
  });
});
