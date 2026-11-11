// ============================================================
//  SMART v2 · LOT H, PARTIE 1 — L'ÉCRAN DU WÖRTERBUCH, RENDU.
//   ① une liste non lue le dit, jamais « aucun mot » ;
//   ② sans fonction de porte (ou en lecture seule) : AUCUN bouton ;
//   ③ avec les portes : « Annehmen » et « Ablehnen », ce dernier FERMÉ tant
//     que le motif est vide ;
//   ④ les mots acceptés portent leur provenance (qui, quand) ;
//   ⑤ le fichier de classes : chaque classe peinte a sa règle, ni couleur en
//     dur ni accent grave.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import WoerterbuchSchirm from "../components/WoerterbuchSchirm.jsx";
import { vorschlagen, annehmen } from "../../../lib/smart/woerterbuch.js";

const ZEIT = "2026-10-07T03:00:00.000Z";
const r1 = vorschlagen([], { wort: "kandl", bedeutung: { art: "baustelle", name: "Kandel" }, von: "Erika Muster", zeit: ZEIT });
const r2 = vorschlagen(r1.liste, { wort: "bf ns", bedeutung: { art: "ort", name: "Bahnhof Neustadt" }, von: "Otto Muster", zeit: ZEIT });
const LISTE = annehmen(r2.liste, r1.eintrag.id, "Admin Muster", ZEIT).liste;
const rendre = (props) => renderToStaticMarkup(createElement(WoerterbuchSchirm, props));

describe("Wörterbuch · l'écran", () => {
  it("① une liste non lue le dit", () => {
    expect(rendre({ liste: null })).toContain('data-anker="woerterbuch-ungelesen"');
  });
  it("② sans porte, ou en lecture seule : aucun bouton", () => {
    const a = rendre({ liste: LISTE });
    expect(a).toContain('data-anker="woerterbuch-vorschlag"');
    expect(a).not.toContain("woerterbuch-annehmen");
    const b = rendre({ liste: LISTE, onAnnehmen: () => {}, onAblehnen: () => {}, nurLesen: true });
    expect(b).not.toContain("woerterbuch-annehmen");
  });
  it("③ avec les portes : les deux gestes, et le refus fermé sans motif", () => {
    const h = rendre({ liste: LISTE, onAnnehmen: () => {}, onAblehnen: () => {} });
    expect(h).toContain('data-anker="woerterbuch-annehmen"');
    expect(h).toMatch(/<button[^>]*data-anker="woerterbuch-ablehnen"[^>]*disabled=""|<button[^>]*disabled=""[^>]*data-anker="woerterbuch-ablehnen"/);
    // TÉMOIN : exactement une proposition en attente porte les gestes.
    expect((h.match(/data-anker="woerterbuch-annehmen"/g) || []).length).toBe(1);
  });
  it("④ un mot accepté porte sa provenance", () => {
    const h = rendre({ liste: LISTE });
    expect(h).toContain('data-anker="woerterbuch-eintrag"');
    expect(h).toContain("Admin Muster");
    expect(h).toContain("07.10.2026"); expect(h).not.toContain("2026-10-07");   // MOD-SMART 11.11 : le même jour, lu TT.MM.JJJJ (jour de Berlin) et plus en ISO brut
  });
  it("⑤ le fichier de classes tient la charte", () => {
    const css = readFileSync(new URL("../woerterbuch.css.txt", import.meta.url), "utf8");
    const corps = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(corps).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important|gradient/);
    expect(css).not.toContain(String.fromCharCode(96));
    const src = readFileSync(new URL("../components/WoerterbuchSchirm.jsx", import.meta.url), "utf8");
    const klassen = new Set([...src.matchAll(/["' ](wb-[a-z-]+)/g)].map((m) => m[1]));
    expect(klassen.size, "TÉMOIN : des classes sont lues").toBeGreaterThan(8);
    for (const k of klassen) expect(corps, "règle manquante : ." + k).toMatch(new RegExp("\\." + k + "[{ :,.>]"));
  });
});
