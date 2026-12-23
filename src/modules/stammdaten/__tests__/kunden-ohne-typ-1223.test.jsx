import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import StammKopf from "../StammKopf.jsx";
import { kundenOhneTyp } from "../kundenOhneTyp.js";

const sd = { kunden: ["Kunde Eins", "Kunde Eins ", "Kunde Zwei", ""], kundenStammdaten: [] };
it("la pastille du menu et l'écran nomment les mêmes Kunden", () => {
  expect(kundenOhneTyp(sd)).toEqual(["Kunde Eins", "Kunde Zwei"]);
  const h = renderToStaticMarkup(<StammKopf sd={sd} />);
  expect(h).toContain("2 Kunden ohne LNW-Typ: Kunde Eins, Kunde Zwei</div>");
  const viele = renderToStaticMarkup(<StammKopf sd={{ kunden: ["K1", "K2", "K3", "K4", "K5", "K6", "K7", "K8"] }} />);
  expect(viele).toContain("K5, K6 +2</div>");
});
it("rien d'ouvert ou rien de lu : aucun nombre", () => {
  for (const x of [null, { kunden: [] }]) expect(renderToStaticMarkup(<StammKopf sd={x} />)).not.toContain("LNW-Typ");
});
