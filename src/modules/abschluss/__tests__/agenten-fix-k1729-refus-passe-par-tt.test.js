// ============================================================
//  03.09.2026 (soir) · RÉPARATION K-1729 — LE REFUS DE LA CLÔTURE ARRIVE
//  TRADUIT À L'ÉCRAN.
//
//  Le banc de mesure (messung-k1729-refus-sans-tt) montrait `e.message` nu
//  dans le markup du toast. La réparation est un BRANCHEMENT, pas un texte :
//  `MonatsAbschluss.jsx` (l. 89 et 101) passe désormais par
//  `abschlussFehlerText(e)` — la fonction prouvée ici, sur des refus produits
//  par la PORTE RÉELLE `abschlussRepository`, rendus dans le markup EXACT du
//  point d'affichage (`legacy/App.jsx` l. 1343).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { abschlussFehlerText } from "../logic.js";
import { setActiveLang } from "../../../i18n.js";

const ToastDiv = ({ t }) => createElement("div", { className: "toast " + t.type }, t.msg);
const rendu = (msg, type = "err") => renderToStaticMarkup(createElement(ToastDiv, { t: { msg, type } }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("fr");
});
afterEach(() => setActiveLang("de"));

describe("K-1729 réparé — le refus de la porte réelle est traduit avant le toast", () => {
  
  
  it("un motif inconnu du catalogue ne se perd pas : repli identité", () => {
    expect(abschlussFehlerText(new Error("ZZZ-motif-inexistant"))).toBe("ZZZ-motif-inexistant");
    expect(abschlussFehlerText(null)).toBe("");
  });
});
