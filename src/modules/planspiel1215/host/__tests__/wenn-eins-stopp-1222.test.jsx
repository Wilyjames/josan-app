// PLANSPIEL · WENN-EINS P7 (C2, 22.12.2026, clé planspiel:plan_konzept_1222) — recette R36 : une recherche interrompue à la main garde
// la meilleure variante déjà calculée, la qualifie, et n'affirme jamais qu'il n'y a pas de solution.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as M from "../wennEinsModell1222.js";
import * as O from "../wennEinsOptionen1222.js";
import { WennEinsOptionen } from "../WennEinsOptionen1222.jsx";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

const Hand = { Angebot: () => null, Regler: () => null }, b = () => M.basisLesen(weltStand(), { heute: H, profil: "chefin", leser: LESER });
const rechnen = async (w) => gesamtPruefen(w);
const html = (B, E, r, start, o = {}) => renderToStaticMarkup(createElement(WennEinsOptionen, { b: B, ereignisse: E, r, namen: new Map(), rechnen, schluessel: "s", Zeile: () => null, start, ...o }));
beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("R36 · Suche beenden", () => {
  it("arrêtée tout de suite : la première variante reste, l'interruption est dite, aucune fausse impossibilité", async () => {
    const B = b(), E = [M.ereignis("person", P.SI1)], r = M.durchspielen(B, E), x = await O.optionenRechnen(B, E, r, { rechnen, weiter: () => false });
    expect(x.abgebrochen).toBe(true); expect(x.optionen).toHaveLength(1);
    const h = html(B, E, r, { ...x, vonHand: true }, { Hand });
    expect(h).toContain("Bisher ist keine Lösung gefunden. Das heißt nicht, dass es keine gibt."); expect(h).toContain("Weitersuchen"); expect(h).not.toContain("Eine andere Möglichkeit bringt nichts");
  });
  it("une solution déjà calculée est « beste bisher »", async () => {
    const B = b(), E = [M.ereignis("person", P.SA1)], r = M.durchspielen(B, E), x = await O.optionenRechnen(B, E, r, { rechnen, weiter: () => false });
    expect(html(B, E, r, { ...x, vonHand: true }, { Hand })).toContain("die beste bisher gerechnete Möglichkeit, nicht sicher die beste überhaupt");
  });
  it("le bouton pendant le calcul, sous la clé seulement", () => {
    const B = b(), E = [M.ereignis("person", P.SI1)], r = M.durchspielen(B, E);
    expect(html(B, E, r, null, { Hand })).toContain("Suche beenden"); expect(html(B, E, r, null)).not.toContain("Suche beenden");
  });
});
