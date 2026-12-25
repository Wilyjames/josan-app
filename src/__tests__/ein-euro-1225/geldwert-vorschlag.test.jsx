// Z2-GELD (25.12.2026) — la proposition sous les champs « Verbrauch » : quand elle parle, ce qu'elle dit, ce qu'elle envoie. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GeldwertVorschlag from "../../modules/standardwerte/GeldwertVorschlag.jsx";
import { geldwertFeld, geldwertRpcErsetzen, geldwertUebernehmen, geldwertZeilen, geldwertZurueck } from "../../modules/standardwerte/geldwerte.js";

const w = (o) => ({ schluessel: "verbrauch_auto", wert: 8, vorschlag: 9.5, faelle: 40, fahrzeuge: 7, euro_100km: 19, preis: 2, letzte: null, ...o });
const text = (start) => renderToStaticMarkup(<GeldwertVorschlag start={start} />).replace(/<[^>]+>/g, " ").replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ").trim();
afterEach(() => geldwertRpcErsetzen(async () => { throw new Error("zu"); }));

describe("GeldwertVorschlag", () => {
  it("propose avec sa raison, dit ce qui a été posé, et se tait quand il n'y a rien à dire", () => {
    expect(text([w()])).toBe("Auto: 9,5 l passen besser als 8 l. 40 Tankbelege von 7 Fahrzeugen: 100 km kosten 19,00 €, ein Liter 2,00 €. Übernehmen");
    expect(text([w({ wert: 9.5, letzte: { id: 3, vorher: 8, nachher: 9.5 } })])).toContain("Auto: 9,5 l gelten, vorher 8 l.");
    expect(text([w({ wert: 9.5, letzte: { id: 3, vorher: 8, nachher: 9.5 } })])).toMatch(/Rückgängig$/);
    for (const s of [null, [], [w({ wert: 9.5 })], [w({ vorschlag: null })], [w({ schluessel: "lohn" })]]) expect(text(s)).toBe("");
  });
  it("une valeur réglée à la main, sans mesure : elle se rend aussi", () => {
    expect(geldwertZeilen([w({ schluessel: "verbrauch_bus", wert: 11, vorschlag: null, letzte: { id: 5, vorher: 12, nachher: 11 } })])).toMatchObject([{ art: "gesetzt", satz: "Bus: 11 l gelten, vorher 12 l.", grund: "", id: 5, zurueck: 12 }]);
  });
  it("Übernehmen et Rückgängig appellent leur porte avec la raison", async () => {
    const rufe = []; geldwertRpcErsetzen(async (n, a) => { rufe.push([n, a]); return {}; });
    const [z] = geldwertZeilen([w()]); await geldwertUebernehmen(z); await geldwertZurueck({ id: 9 });
    expect(rufe).toEqual([["geldwert_setzen", { p_schluessel: "verbrauch_auto", p_wert: 9.5, p_grund: z.grund }], ["geldwert_zurueck", { p_id: 9 }]]);
    expect([geldwertFeld("verbrauch_auto"), geldwertFeld("verbrauch_bus"), geldwertFeld("x")]).toEqual(["verbrauch", "verbrauchBus", null]);
  });
});
