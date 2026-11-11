// Repris du parcours 031 (P031-F2), vert depuis rev-lib 11.11 (interrupteur `lohn_minute_streng`).
// ROUGE VOULU : une heure aux minutes impossibles (« 07:61 », « 15:75 ») se compte et se paie comme une heure juste — à verdir par la correction dans src/lib/lohn.js (echteUhrzeit, l.1068, et ses trois appels l.673, l.829, l.1071)
//
// PARCOURS 031 (Disposition · Plan, 11.11.2026). Geste joué au téléphone,
// profil Einsatzleitung, KW 46 : Kasten ouvert, champ « Uhrzeit », saisie
// « 07:00-15:75 » (faute de frappe pour 15:45) puis sortie du champ. L'écran
// n'avertit pas (le contrôle de l'écran, App.jsx:10231, ne juge que la forme
// \d{1,2}:\d{2}) et la Schicht part au serveur. Ensuite la paie la compte :
// `netMinutes("07:00","15:75")` = 510 minutes nettes, `"07:61"` = 08:01.
//
// La règle de la maison est écrite au-dessus de `echteUhrzeit` (AUDIT G16) :
// « une saisie impossible ne se paie pas, elle vaut zéro — et zéro se voit ».
// Elle tient pour « 25:99 » mais pas pour la minute : `echteUhrzeit` teste
// `(min%60)<=59` sur le TOTAL de minutes (07:61 → 481 → 481 % 60 = 1), ce qui
// est toujours vrai. La minute doit se juger sur la saisie elle-même.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { netMinutes, zuschlaegeFuer, lohnMinuteStrengSetzen } from "../../lib/lohn.js";
import { demoData } from "../../lib/demoData.js";

describe("PARCOURS 031 · une heure impossible ne se paie pas", () => {
  // revue 11.11 : règle de PAIE livrée derrière l'interrupteur `lohn_minute_streng` (AUS par défaut) — ce banc la joue AN
  beforeAll(() => lohnMinuteStrengSetzen(true));
  afterAll(() => lohnMinuteStrengSetzen(false));
  it("témoins : les heures justes gardent leur valeur (07:00-15:00, 22:00-24:00, 07.00-15.30)", () => {
    expect(netMinutes("07:00", "15:00")).toBe(450);
    expect(netMinutes("22:00", "24:00")).toBe(120);
    expect(netMinutes("07.00", "15.30")).toBe(480);
    expect(netMinutes("25:00", "99:00")).toBe(0);   // la règle G16, déjà tenue pour l'heure
  });

  it("« 07:00-15:75 » vaut zéro (pas 510 minutes)", () => {
    expect(netMinutes("07:00", "15:75")).toBe(0);
  });

  it("« 07:61-15:00 » vaut zéro (pas 08:01-15:00 = 389 minutes)", () => {
    expect(netMinutes("07:61", "15:00")).toBe(0);
  });

  it("les majorations ne fabriquent pas de fenêtre sur une minute impossible", () => {
    const sd = demoData().stammdaten;
    const datum = new Date(2026, 10, 11);
    const juste = zuschlaegeFuer(sd, { von: "20:00", bis: "05:45", net: 540 }, datum, 20);
    expect(juste.sum).toBeGreaterThan(0);   // témoin : une nuit juste porte des majorations
    expect(zuschlaegeFuer(sd, { von: "20:00", bis: "05:75", net: 540 }, datum, 20).sum).toBe(0);
  });
});

describe("PARCOURS 031 · interrupteur AUS (défaut, tant que Wilfrid n'a pas basculé) : la paie d'hier", () => {
  it("« 07:00-15:75 » se compte comme avant (le refus vit au champ, Lot C)", () => {
    expect(netMinutes("07:00", "15:75")).toBe(netMinutes("07:00", "16:15"));
    expect(netMinutes("07:00", "15:00")).toBe(450);
  });
});
