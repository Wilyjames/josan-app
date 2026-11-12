// ============================================================
//  12.11.2026 · SMART CH4 — le relais dans la Lage, côté écran (interrupteur smart.staffelstab_lage).
//  AUS (défaut) : aucune carte pour les quinze profils, aucun appel de la cloche ni de l'assistant.
//  EIN : « Wartet auf dich » (questions ouvertes adressées au profil), « Deine Fragen » (avec la
//  réponse revenue) ; pas lu = « nicht gemessen », jamais une liste vide inventée.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

let KARTE = {};
vi.mock("../../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE }));
const { default: Lage, RelaisKarte } = await import("../components/Lage.jsx");
const { relaisStellen, relaisBeantworten } = await import("../relaisRepository.js");
const { lageFuer } = await import("../../../lib/smart/lage.js");

const JETZT = "2026-11-12T08:00:00.000Z";
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const rendu = (drole) => renderToStaticMarkup(createElement(Lage, { lage: lageFuer(drole, null, { jetzt: JETZT }), drole, jetzt: JETZT, relaisLaden: () => null, radarLaden: () => [] }));
const STAND = {
  wartet: [{ id: "assistent-relais:einsatzleiter:verwaltung:a1", von_profil: "einsatzleiter", frage: "Welche Adresse?", angelegt_am: JETZT }],
  meine: [
    { id: "r1", an_profil: "lohn", frage: "Stundenlohn?", angelegt_am: JETZT, antwort: "Steht im Vertrag", beantwortet_am: JETZT },
    { id: "r2", an_profil: "fuhrpark", frage: "Welcher Wagen?", angelegt_am: JETZT, antwort: null, beantwortet_am: null },
  ],
};

describe("CH4 · AUS", () => {
  beforeEach(() => { KARTE = {}; });
  it("aucune carte pour les quinze profils", () => {
    for (const d of ALLE) expect(rendu(d), d).not.toContain('data-anker="lage.relais"');
  });
  it("ni l'assistant ni la cloche n'appellent le serveur", async () => {
    const rpc = vi.fn();
    expect(await relaisStellen({ id: "x", an: "dispo:verwaltung", text: "?" }, { rpc })).toBeUndefined();
    expect(await relaisBeantworten({ id: "x" }, "ok", { rpc })).toBeUndefined();
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("CH4 · EIN", () => {
  beforeEach(() => { KARTE = { "smart.staffelstab_lage": "ein" }; });
  it("chaque profil de bureau a la carte ; avant lecture : « nicht gemessen »", () => {
    for (const d of ALLE) {
      const h = rendu(d);
      expect(h, d).toContain('data-anker="lage.relais"');
      expect(h, d).toContain('data-anker="lage.relais.stumm"');
    }
  });
  it("« Wartet auf dich » et « Deine Fragen », avec la réponse revenue", () => {
    const h = renderToStaticMarkup(createElement(RelaisKarte, { r: STAND }));
    expect(h).toContain('data-anker="lage.relais.wartet"');
    expect(h).toContain("Einsatzleitung");
    expect(h).toContain("Welche Adresse?");
    expect(h).toContain('data-stand="beantwortet"');
    expect(h).toContain("Steht im Vertrag");
    expect(h).toContain('data-stand="offen"');
    expect(renderToStaticMarkup(createElement(RelaisKarte, { r: { wartet: [], meine: [] } }))).toContain('data-anker="lage.relais.leer"');
  });
  it("le relais n'est rangé qu'après un départ réussi (assistant, plan) ; la cloche ferme après sa réponse", () => {
    const af = readFileSync(new URL("../../assistent/components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(af).toMatch(/if \(r && r\.ok\) \{ fadenSetzen\(eintrag\.id, \{ relaisGesendet: true \}\); relaisStellen\(v\.meldung\); \}/);
    const pp = readFileSync(new URL("../../einsatzsteuerung/components/PlanungsPanel.jsx", import.meta.url), "utf8");
    expect(pp).toMatch(/if \(lauf\.ok\) relaisStellen\(v\.meldung\)/);
    const nb = readFileSync(new URL("../../notifications/components/NotificationBell.jsx", import.meta.url), "utf8");
    expect(nb).toMatch(/zurueckziehen\(n\.id\);\s*relaisBeantworten\(n, a\.text\)/);
  });
});
