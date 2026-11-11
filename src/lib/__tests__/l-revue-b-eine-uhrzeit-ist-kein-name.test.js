// ============================================================
//  l-revue-b (11.11.2026) · n°55 — « ERFASST VON 06:00 ». UNE HEURE N'EST PAS
//  UN NOM.
//
//  CE QUE LA PERSONNE VOYAIT. Le board de la Durchführung écrit l'origine
//  d'un constat sous chaque ligne (`DurchfuehrungBoard.jsx` l.547,
//  « Erfasst von … »). Sur une ligne bâtie par le plan, elle affichait
//  « Erfasst von 06:00 · 24.07.26 » : l'HORAIRE de la Schicht, donné pour la
//  personne qui a saisi.
//
//  CAUSE. `herkunft` lit cinq alias de nom, et `von` est le dernier. L'en-tête
//  du fichier nomme déjà DEUX sens de `von` — l'auteur (Tankbeleg, Rechnung)
//  ou le DÉBUT d'une période (box LN) — et garde contre le second. Il en a un
//  troisième, le plus répandu de la maison : une ligne de Durchführung est
//  bâtie par `{ ...e }` sur l'Einsatz du plan, et ses `von` / `bis` sortent de
//  `splitUhrzeit(D.uhrzeit)` (`modules/durchfuehrung/abschluss.js` l.215-221).
//
//  C'est « ein Unbekanntes als Tatsache zeigen » (n°449) sous sa forme la plus
//  trompeuse : pas un vide, un FAUX nom — et qui a l'air d'un fait. Personne
//  ne s'appelle « 06:00 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { herkunft, herkunftText } from "../herkunft.js";

const TS = "2026-07-24T06:00:00.000Z";   // TZ=Europe/Berlin → 24.07.26

describe("n°55 · `von` n'est un nom que s'il n'est ni une date ni une heure", () => {
  it("① LE DÉFAUT — une ligne du plan sans auteur ne montre plus l'horaire comme la personne", () => {
    expect(herkunft({ von: "06:00", bis: "18:00", ts: TS }).name).toBe("");   // ← rouge avant : "06:00"
    expect(herkunftText({ von: "06:00", bis: "18:00", ts: TS })).toBe("24.07.26");   // ← rouge avant : "06:00 · 24.07.26"
  });

  it("② les trois graphies que la maison écrit", () => {
    for (const u of ["6:00", "06:00", "06:00:00"]) {
      expect(herkunft({ von: u, ts: TS }).name, u).toBe("");
    }
  });

  it("③ témoin — un VRAI auteur dans `von` est toujours lu (Tankbeleg, Rechnung)", () => {
    expect(herkunft({ von: "Anna Beispiel", ts: TS }).name).toBe("Anna Beispiel");
    expect(herkunftText({ von: "Anna Beispiel", ts: TS })).toBe("Anna Beispiel · 24.07.26");
  });

  it("④ témoin — la garde d'avant tient : un `von` qui est un DÉBUT de période reste écarté", () => {
    expect(herkunft({ von: "2026-07-24", ts: TS }).name).toBe("");
    expect(herkunft({ von: "24.07.2026", ts: TS }).name).toBe("");
  });

  it("⑤ témoin — `akteur` passe avant `von`, donc le cas normal ne bouge pas", () => {
    expect(herkunft({ akteur: "Clara Muster", von: "06:00", ts: TS }).name).toBe("Clara Muster");
    expect(herkunft({ zugeordnetVon: "Bert Beispiel", von: "06:00", ts: TS }).name).toBe("Bert Beispiel");
  });

  it("⑥ témoin — la garde est ANCRÉE : un nom qui contient un chiffre et deux points reste un nom", () => {
    expect(herkunft({ von: "Schicht 06:00 Anna", ts: TS }).name).toBe("Schicht 06:00 Anna");
    expect(herkunft({ von: "06:00 Uhr", ts: TS }).name).toBe("06:00 Uhr");
  });

  it("⑦ témoin — sans nom NI date, la phrase est vide, elle n'invente rien", () => {
    expect(herkunftText({})).toBe("");
    expect(herkunft({}).name).toBe("");
    expect(herkunft({}).ts).toBe("");
  });
});
