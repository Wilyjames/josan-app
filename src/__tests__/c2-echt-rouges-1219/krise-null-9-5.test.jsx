// ============================================================
//  C2-ECHT-ROUGES (I158f, patch besoins/I158f/01) · §9.5 — l'écran Krise RÉEL quand le Wochenplan n'est pas lu.
//  Clé concept:v2_echte_daten_1217 = "an" (chaîne) + concept:v2_ecran_krise_1217. Vrai lecteur : V2Krise → EchtKrise →
//  echteKrise(appStand), relais VIDE. ROUGE sur 2357025d7f : « 0 Std. », « 0 von 0 », « Alle Schichten bereit. » et
//  « Diese Woche fehlt nichts Gemessenes. » alors que rien n'est lu. VERT avec le patch : « nicht gelesen » partout.
//  Contre-épreuve : relais plein → les vrais chiffres reviennent (le patch ne masque pas la semaine lue).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2Krise } from "../../modules/v2/ansicht/V2Krise.jsx";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { ECHTE_DATEN, echtPruefen, kopieImHtml, htmlText } from "./_echt.js";

const bild = () => { const html = r(h(V2Krise)); return { html, text: htmlText(html), kopie: kopieImHtml(html) }; };
beforeEach(() => { _appStandLeeren(); _laufLeeren(); alsProfil("chefin"); schalterLeserSetzen(() => ({ "concept:v2_ecran_krise_1217": "an", [ECHTE_DATEN]: "an" })); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); rechteLeeren(); schalterLeserSetzen(null); });

describe("§9.5 — Wochenplan non lu : jamais 0, jamais « bereit »", () => {
  it("relais vide : « Diese Woche: nicht gelesen. », les trois chiffres « nicht gelesen »", () => {
    const b = bild();
    expect(echtPruefen(b, { zeigt: ["Diese Woche: nicht gelesen.", "Wochenplan nicht gelesen."], nie: ["0 Std.", "0 von 0", "Alle Schichten bereit.", "fehlt nichts Gemessenes"] })).toEqual([]);
  });
  it("contre-épreuve : relais plein → 81 Std., 5 von 5, « Diese Woche fehlt etwas. »", () => {
    expect(appStandMelden(echtStand())).toBe(true);
    expect(echtPruefen(bild(), { zeigt: ["81 Std.", "5 von 5", "Diese Woche fehlt etwas."], nie: ["Diese Woche: nicht gelesen."] })).toEqual([]);
  });
});
