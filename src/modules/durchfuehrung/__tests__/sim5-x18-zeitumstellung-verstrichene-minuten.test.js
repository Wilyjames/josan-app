// ============================================================
//  SIM5 · SOLL-X18-DST — LA NUIT DU CHANGEMENT D'HEURE SE COMPTE EN HEURES
//  ÉCOULÉES, ET LE PLANNING COMPTAIT ENCORE À L'HORLOGE.
//
//  Décision de Proprietaire, 21.10.2026 au soir (CONSIGNES-SIM5.md §0 bis) :
//  « Tranche en heures écoulées : la nuit du 25.10 compte le temps réellement
//  écoulé (la nuit fait 9 h de présence réelle), pour le repos et la paie. »
//
//  O2 a aligné les quatre lectures de `src/lib` sur ce Soll et posé le repère
//  commun `minutenSeitBasis` (`lib/dates.js`). Deux lectures de PLUS vivent
//  hors de `src/lib`, routées ici (`ROUTAGE.jsonl`, deux entrées O2 → O3) :
//
//   ① `spanneMinuten` (`durchfuehrung/differenz.js`) — `d = b - a ; if (d < 0)
//      d += 1440`, sans aucune Date : le changement d'heure ne peut pas y
//      entrer. Elle est la cinquième jumelle à l'horloge.
//   ② `MINUTEN_MAX = 1440` (`zeitbefund/abrechnung.js`) — un jour décompté ne
//      peut pas dépasser 24 h, alors que le dimanche 25.10.2026 en dure 25.
//
//  ⚠ CE BANC EST ÉCRIT POUR QUE LES TÉMOINS COMPTENT AUTANT QUE LES ROUGES.
//  Sans date lisible, chaque fonction doit rendre EXACTEMENT le nombre
//  d'avant : une semaine ordinaire ne bouge pas, et c'est ce qui prouve
//  qu'aucun ancien vert ne se perd. Et le plafond du décompte DESCEND fin
//  mars (1380) autant qu'il monte fin octobre (1500) : ce n'est pas un
//  plafond haussé pour faire passer un rouge, c'est la longueur réelle du
//  jour. Un plafond qu'on hausse ne descend jamais.
//
//  Joué `TZ=Europe/Berlin`, sans aucune horloge truquée : les semaines
//  19-25.10.2026 et 23-29.03.2026 portent le cas pour de vrai.
// ============================================================
import { describe, it, expect } from "vitest";
import { spanneMinuten, istAbweichung } from "../differenz.js";
import { minutenZahl, abrechnungFehler, vorschlagVon, MINUTEN_MAX,
  ABRECHNUNG_MINUTEN_UNGUELTIG } from "../../zeitbefund/abrechnung.js";
import { minutenSeitBasis } from "../../../lib/dates.js";

// Ce banc se dit lui-même « joué TZ=Europe/Berlin » (en-tête) : les nuits du changement d'heure n'existent qu'à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

// La nuit d'octobre dure 25 h (03:00 → 02:00), celle de mars 23 h.
const NUIT_LONGUE = "2026-10-24";   // le service commence le 24, finit le 25
const JOUR_LONG = "2026-10-25";     // 1500 minutes
const NUIT_COURTE = "2026-03-28";   // le service commence le 28, finit le 29
const JOUR_COURT = "2026-03-29";    // 1380 minutes
const JOUR_ORDINAIRE = "2026-06-15";

describe("SOLL-X18 ⓪ le fuseau du banc, sans quoi rien de ce qui suit ne veut dire quelque chose", () => {
  it("Europe/Berlin est bien en vigueur : 25.10.2026 dure 1500 min, 29.03.2026 en dure 1380", () => {
    expect(minutenSeitBasis(JOUR_LONG, 1, 0)).toBe(1500);
    expect(minutenSeitBasis(JOUR_COURT, 1, 0)).toBe(1380);
    expect(minutenSeitBasis(JOUR_ORDINAIRE, 1, 0)).toBe(1440);
  });
});

describe("SOLL-X18 ① spanneMinuten compte le temps réellement écoulé quand la date est lisible", () => {
  it("TÉMOIN — sans date, une plage de nuit rend exactement le nombre d'avant", () => {
    expect(spanneMinuten({ von: "22:00", bis: "06:00" })).toBe(480);
    expect(spanneMinuten({ von: "08:00", bis: "16:30" })).toBe(510);
  });

  it("TÉMOIN — une date illisible ne fait rien inventer : on retombe sur l'horloge", () => {
    expect(spanneMinuten({ von: "22:00", bis: "06:00", datum: "pas une date" })).toBe(480);
    expect(spanneMinuten({ von: "22:00", bis: "06:00", datum: null })).toBe(480);
  });

  it("TÉMOIN — une semaine ordinaire datée rend le même nombre que sans date", () => {
    expect(spanneMinuten({ von: "22:00", bis: "06:00", datum: JOUR_ORDINAIRE })).toBe(480);
    expect(spanneMinuten({ von: "08:00", bis: "16:30", datum: JOUR_ORDINAIRE })).toBe(510);
  });

  it("TÉMOIN — deux bornes égales valent zéro, datées ou non (jamais un tour d'horloge)", () => {
    expect(spanneMinuten({ von: "08:00", bis: "08:00" })).toBe(0);
    expect(spanneMinuten({ von: "08:00", bis: "08:00", datum: NUIT_LONGUE })).toBe(0);
    expect(spanneMinuten({ von: "08:00", bis: "08:00", datum: JOUR_LONG })).toBe(0);
  });

  it("TÉMOIN — une borne manquante reste null, datée ou non", () => {
    expect(spanneMinuten({ von: "22:00", bis: "", datum: NUIT_LONGUE })).toBe(null);
    expect(spanneMinuten({ von: "", bis: "06:00", datum: NUIT_LONGUE })).toBe(null);
    expect(spanneMinuten()).toBe(null);
  });

  it("ROUGE — nuit du 24 au 25.10.2026 : 22:00 → 06:00 vaut 540 minutes, pas 480", () => {
    expect(spanneMinuten({ von: "22:00", bis: "06:00", datum: NUIT_LONGUE })).toBe(540);
  });

  it("ROUGE — nuit du 28 au 29.03.2026 : la même plage vaut 420 minutes, pas 480", () => {
    expect(spanneMinuten({ von: "22:00", bis: "06:00", datum: NUIT_COURTE })).toBe(420);
  });

  it("ROUGE — une plage qui n'enjambe PAS minuit le 25.10 suit aussi le jour réel", () => {
    // 02:00 → 06:00 ce jour-là : l'horloge recule à 02:00, donc cinq heures
    // se sont écoulées pour quatre heures d'horloge.
    expect(spanneMinuten({ von: "02:00", bis: "06:00", datum: JOUR_LONG })).toBe(300);
  });
});

describe("SOLL-X18 ② l'écart Plan/Ist ne se trompe plus quand un seul des deux côtés enjambe la nuit", () => {
  it("TÉMOIN — sans date, l'écart est celui d'avant", () => {
    const a = istAbweichung({ plan: { von: "18:00", bis: "23:00" },
      ist: { von: "18:00", bis: "06:00" } });
    expect(a.minuten).toBe(420);
    expect(a.text).toBe("+7:00");
  });

  it("TÉMOIN — quand les DEUX côtés enjambent la nuit, l'heure s'annule : rien ne bouge", () => {
    const a = istAbweichung({ plan: { von: "22:00", bis: "06:00" },
      ist: { von: "22:00", bis: "06:40" }, datum: NUIT_LONGUE });
    expect(a.minuten).toBe(40);
    expect(a.text).toBe("+0:40");
  });

  it("ROUGE — plan 18:00-23:00, Ist 18:00-06:00 la nuit du 24.10 : +8:00, pas +7:00", () => {
    const a = istAbweichung({ plan: { von: "18:00", bis: "23:00" },
      ist: { von: "18:00", bis: "06:00" }, datum: NUIT_LONGUE });
    expect(a.minuten).toBe(480);
    expect(a.text).toBe("+8:00");
  });
});

describe("SOLL-X18 ③ le plafond du décompte suit la longueur RÉELLE du jour", () => {
  it("TÉMOIN — sans date, le plafond de la maison ne bouge pas d'un cran", () => {
    expect(MINUTEN_MAX).toBe(1440);
    expect(minutenZahl(1440)).toBe(1440);
    expect(minutenZahl(1441)).toBe(null);
    expect(minutenZahl(1500)).toBe(null);
  });

  it("TÉMOIN — ce que le plafond protège reste refusé, daté ou non", () => {
    for (const datum of [null, JOUR_LONG, JOUR_ORDINAIRE]) {
      expect(minutenZahl(9999, datum)).toBe(null);   // la saisie absurde
      expect(minutenZahl(-1, datum)).toBe(null);     // le négatif
      expect(minutenZahl(60.5, datum)).toBe(null);   // le non entier
      expect(minutenZahl("  ", datum)).toBe(null);   // le champ d'espaces
      expect(minutenZahl(null, datum)).toBe(null);   // « pas décidé »
      expect(minutenZahl(0, datum)).toBe(0);         // clause 223 : zéro est un droit
    }
  });

  it("TÉMOIN — un jour ordinaire daté plafonne toujours à 1440", () => {
    expect(minutenZahl(1440, JOUR_ORDINAIRE)).toBe(1440);
    expect(minutenZahl(1441, JOUR_ORDINAIRE)).toBe(null);
  });

  it("TÉMOIN — une date illisible retombe sur le plafond de la maison", () => {
    expect(minutenZahl(1441, "pas une date")).toBe(null);
  });

  it("ROUGE — le dimanche 25.10.2026 dure 25 h : 1500 minutes se décomptent", () => {
    expect(minutenZahl(1500, JOUR_LONG)).toBe(1500);
    expect(minutenZahl(1441, JOUR_LONG)).toBe(1441);
  });

  it("ROUGE — et le plafond DESCEND le 29.03.2026, qui ne dure que 23 h", () => {
    // La preuve que ce n'est pas un plafond haussé : il bouge dans les deux
    // sens, parce qu'il n'est plus une constante mais la longueur du jour.
    expect(minutenZahl(1380, JOUR_COURT)).toBe(1380);
    expect(minutenZahl(1381, JOUR_COURT)).toBe(null);
    expect(minutenZahl(1440, JOUR_COURT)).toBe(null);
  });

  it("TÉMOIN — le plafond existe encore le 25.10 : 1501 minutes restent refusées", () => {
    expect(minutenZahl(1501, JOUR_LONG)).toBe(null);
  });

  it("ROUGE — la porte du décompte laisse passer les 25 h du 25.10, et elle seule", () => {
    const base = { kategorie: "schicht_vor_ort_geaendert", text: "Nachtdienst Zeitumstellung" };
    expect(abrechnungFehler({ ...base, minuten: 1500, datum: JOUR_LONG })).toBe("");
    expect(abrechnungFehler({ ...base, minuten: 1500 })).toBe(ABRECHNUNG_MINUTEN_UNGUELTIG);
    expect(abrechnungFehler({ ...base, minuten: 1500, datum: JOUR_ORDINAIRE }))
      .toBe(ABRECHNUNG_MINUTEN_UNGUELTIG);
    expect(abrechnungFehler({ ...base, minuten: 1501, datum: JOUR_LONG }))
      .toBe(ABRECHNUNG_MINUTEN_UNGUELTIG);
  });
});

describe("SOLL-X18 ④ la proposition du système passe le jour à netMinutes", () => {
  const ist = { von: "22:00", bis: "06:00", abgleich: "ok" };

  it("TÉMOIN — un Zeitbefund sans jour lisible propose le nombre d'avant", () => {
    const v = vorschlagVon({ ist });
    expect(v.minuten).toBe(450);
    expect(v.herkunft).toBe("ist");
  });

  it("TÉMOIN — une semaine ordinaire ne bouge pas", () => {
    expect(vorschlagVon({ tag: JOUR_ORDINAIRE, ist }).minuten).toBe(450);
  });

  it("ROUGE — la nuit du 24 au 25.10.2026 propose 510 minutes nettes, pas 450 (les minutes ÉCOULÉES décident)", () => {
    // 540 brutes écoulées (heure d'hiver : une heure de plus que l'heure murale) — c'est bien la durée réelle qui
    // décide du palier. 04.11.2026 · LN-ABGLEICH (Lohnnachweise de la maison, ab 01.09.2026) : 45 min seulement
    // AU-DELÀ de 9 h brutes ; 9 h pile = 30 min → 540 - 30 = 510 (avant le 01.09 : 45 min dès 9 h → 495).
    const v = vorschlagVon({ tag: NUIT_LONGUE, ist });
    expect(v.minuten).toBe(510);
    expect(v.herkunft).toBe("ist");
  });

  it("ROUGE — la nuit du 28 au 29.03.2026 propose 390 minutes nettes", () => {
    // 420 brutes - 30 de pause (au-delà de 5 h) = 390.
    expect(vorschlagVon({ tag: NUIT_COURTE, ist }).minuten).toBe(390);
  });

  it("ROUGE — le décompte du plan, lui aussi, passe par le plafond du jour", () => {
    const v = vorschlagVon({ tag: JOUR_LONG, plan: { netto: 1500, von: "00:00", bis: "01:00" } });
    expect(v.minuten).toBe(1500);
    expect(v.herkunft).toBe("plan");
  });
});
