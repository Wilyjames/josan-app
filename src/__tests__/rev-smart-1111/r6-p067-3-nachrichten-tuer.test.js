// ============================================================
//  REVUE smart · 11.11.2026 — P067-3 (parcours 067), part smart : la ligne « Nachrichten » de
//  « Jetzt erledigen » vise la porte de la SOURCE de son compte. Aujourd'hui le compte vient de
//  `state:msgs` (App.jsx:4335), lu dans Team › Anfragen (view « msgs », KOMM-11) : la porte reste.
//  Quand le lot C y ajoutera les fils du Postfach, il passe `ungelesenView` (la vue de Team › Postfach,
//  route à créer côté dispoteam/App) : la ligne y mène. Changer la porte SEULE mènerait ailleurs
//  que le compte : refusé tant que le compte ne change pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoErledigen } from "../../lib/smart/startTag.js";
const msgs = (p) => dispoErledigen({ ungelesen: 2, erlaubt: ["msgs"], ...p }).find((r) => r.id === "msgs");

describe("P067-3 · la porte des Nachrichten", () => {
  it("sans paramètre : inchangée (Team › Anfragen, la source du compte actuel)", () => {
    expect(msgs({}).view).toBe("msgs");
  });
  it("avec `ungelesenView` : la ligne mène là où le compte se lit", () => {
    // A.l-zero (11.11.2026, P037-F6) : le libellé dit CE qu'il compte (les Mitarbeiter) — porte et compte inchangés.
    expect(msgs({ ungelesenView: "showroom" })).toMatchObject({ view: "showroom", verb: "Mitarbeiter-Nachrichten beantworten", zahl: 2 });
  });
});
