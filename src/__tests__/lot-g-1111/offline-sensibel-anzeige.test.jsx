// ============================================================
//  LOT G 1 (11.11.2026) — CE QUE LA PERSONNE LIT : le message allemand, les
//  DEUX valeurs de chaque champ, et les mots des gestes. Rendu réel du
//  composant (react-dom/server), sans DOM.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OfflineSensibel } from "../../components/OfflineSensibel.jsx";
import { haltZeile, haltGesten } from "../../lib/kollisionsText.js";

const garee = { key: "state:ist", ts: Date.now(), grund: "kollision", wartetAufBestaetigung: true,
  geparkt: { ursache: "sensibel", am: Date.now(), sv: 4, weitere: 3,
    felder: [{ pfad: "05.10.26_3_1.bis", feld: "bis", meins: "14:00", server: "13:00" }, { pfad: "05.10.26_3_1.pause", feld: "pause", meins: "60", server: null }] } };

describe("LOT G 1 · le bandeau d'une saisie garée pour un champ sensible", () => {
  it("dit, en allemand, que rien n'a été écrasé et montre les deux valeurs de chaque champ", () => {
    const html = renderToStaticMarkup(<OfflineSensibel eintrag={garee} />);
    expect(html).toContain("Nichts wurde überschrieben");
    expect(html).toContain("<b>Ende</b>: deine Eingabe <b>14:00</b> · inzwischen gespeichert <b>13:00</b>");
    expect(html).toContain("<b>Pause</b>: deine Eingabe <b>60</b> · inzwischen gespeichert <b>(leer)</b>");
    expect(html).toContain("+3 weitere Felder");
    expect(html).toContain('role="alert"');
  });
  it("ne rend rien pour une entrée garée pour une autre cause, ni pour une entrée qui attend le réseau", () => {
    expect(renderToStaticMarkup(<OfflineSensibel eintrag={{ ...garee, geparkt: { ursache: "positionell" } }} />)).toBe("");
    expect(renderToStaticMarkup(<OfflineSensibel eintrag={{ key: "state:ist", grund: "netz" }} />)).toBe("");
  });
  it("la ligne du bandeau et de la Diagnose nomme la cause ; les gestes restent « senden » et « verwerfen »", () => {
    expect(haltZeile(garee).warum).toBe("Derselbe Wert wurde inzwischen von jemand anderem geändert — bitte entscheiden");
    expect(haltGesten(garee)).toEqual({ senden: true, datei: false, verwerfen: true, zuGross: false });
  });
});
