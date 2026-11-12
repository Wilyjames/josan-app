// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : une ligne de la Personalakte « Bestätigungen » ne dit ni le JOUR ni la BAUSTELLE de la Schicht (colonne « Tag » = « 09.11-15.11.26 », la semaine ; « Baustelle » = « — ») alors que le plan de la semaine est passé à l'onglet et que la ligne est vérifiée contre lui — à verdir par la correction dans src/modules/verwaltung/bestaetigungenAkte.js (karteDerWoche l. 29, ligne l. 71) et BestaetigungenTab.jsx (l. 138-139)
// ============================================================
//  PARCOURS 042 (Verwaltung) — 11.11.2026. VU À L'ÉCRAN (1366×768 et
//  390×844) : Fabian … a deux Schichten dans la même semaine ; la Personalakte
//  en ferait deux lignes identiques « 09.11-15.11.26 · — · bestätigt ». On ne
//  peut pas dire QUELLE Schicht a été confirmée — c'est pourtant la question
//  qu'on pose au dossier « six mois plus tard, quand la Schicht est
//  contestée » (en-tête de BestaetigungenTab.jsx). Les réponses venues par
//  procuration ou par l'ancien chemin n'ont pas de `snap` : la Baustelle
//  n'existe alors QUE dans le plan.
//
//  ATTENDU : quand le plan de la semaine est là (`geprueft`), la ligne porte
//  le jour de la Schicht (`datum`, ISO) et sa Baustelle (celle du plan).
// ============================================================
import { describe, it, expect } from "vitest";
import { bestaetigungenVon } from "../../modules/verwaltung/bestaetigungenAkte.js";
import { NAME, woche, montag, schichtKey, vertretung } from "./p042-welt.js";

describe("Parcours 042 · ④ la ligne du dossier dit quel jour et quelle Baustelle", () => {
  it("réponse sans snap, plan connu : jour et Baustelle viennent du plan", () => {
    const w = woche();
    const e = montag(w);
    const conf2 = { [`${w.tag}_${NAME.toLowerCase()}`]: { ts: "2026-11-09T06:00:00.000Z", schichten: { [schichtKey(e)]: vertretung() } } };
    const [z] = bestaetigungenVon(conf2, NAME, { weeks: [w] });
    expect(z && z.geprueft, "témoin : la ligne est vérifiée contre le plan").toBe(true);
    expect(z.baustelle, "la Baustelle du plan").toBe(e.baustelle);
    expect(z.datum, "le jour de la Schicht, pas la semaine").toBe("2026-11-09");
  });
});
