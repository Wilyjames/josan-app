// C2-PS-INTERIEURS-3 · 22.12.2026 — Autopilot, Quartiere, un Ablauf : un bâtiment, pas une liste ; chaque objet d'hier y est.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { allgemeinWeg, zustandVon } from "../allgemein.js";
import { vertragFehler } from "../_vertrag.js";
import { gebaeudeHuelle } from "../../../../host/Modell1222Ansicht.jsx";
import { AUTOPILOT, QUARTIERE, ablaufInnen } from "./_allgemein.js";

const gleich = (M, alt) => expect(M.objekte.map((o) => o.id).sort()).toEqual(alt.map((o) => o.id).sort());
describe("les lieux sans fichier à eux", () => {
  it("Autopilot : une pièce par état, l'arrêté d'abord ; l'élément touché est choisi", () => {
    const A = allgemeinWeg(AUTOPILOT, { auswahl: "quartier:eingestellt", filter: { element: "ap.komm" } }), M = A.modell1222; expect(vertragFehler(M)).toEqual([]); gleich(M, AUTOPILOT.quartiere[0].innen.objekte);
    expect(M.achse.stufen.map((s) => s.name)).toEqual(["Gestoppt", "Teilweise gestoppt", "Läuft", "Manuell"]); expect(M.start).toBe("bereich:komm"); expect(A.pfad).toBe("Eingestellt");
    expect(M.objekte.find((o) => o.id === "bereich:plan").zustand).toBe("blockiert");
  });
  it("l'ensemble : une pièce par quartier ; un quartier interdit n'est pas dessiné", () => {
    const M = allgemeinWeg(QUARTIERE).modell1222; expect(vertragFehler(M)).toEqual([]); expect(M.achse.stufen.map((s) => s.name)).toEqual(["Garage", "Lager"]); expect(M.achse.stufen[1].leer).toBe("Stand nicht gelesen"); expect(M.nichtGelesen).toEqual(["Lager"]);
    expect(allgemeinWeg(QUARTIERE, { auswahl: "quartier:katalog" })).toBeNull(); expect(allgemeinWeg({ verweigert: true })).toBeNull();
  });
  it("un Ablauf : ses pas sont les pièces, un Auftrag à son pas ; la paie garde sa vue", () => {
    const i = ablaufInnen(), M = allgemeinWeg(i).modell1222; expect(vertragFehler(M)).toEqual([]);
    const S = i.objekte.filter((o) => o.art === "schritt"); expect(M.achse.stufen.length).toBe(S.length); expect(M.objekte.filter((o) => o.id.startsWith("auftrag:")).map((o) => o.stufe)).toEqual([`raum:${S[1].id}`]);
    expect(allgemeinWeg({ ...i, paie: true })).toBeNull();
  });
  it("chaque état connu a sa gravité", () => { expect(["läuft", "gestoppt", "teilweise gestoppt", "nicht gelesen", "kein Auftrag offen", "in der Werkstatt", "nicht möglich", "ausgeführt", "manuell"].map(zustandVon)).toEqual(["ok", "blockiert", "offen", "ohne", "ok", "offen", "blockiert", "ok", "ok"]); });
  it("dessiné, sans mot technique ; rien à dessiner : la vue d'hier", () => {
    const V = gebaeudeHuelle(() => <p>gestern</p>), h = renderToStaticMarkup(<V innen={AUTOPILOT} auswahl="quartier:eingestellt" pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: "Autopilot" }]} onZiel={() => {}} onZurueck={() => {}} />);
    expect((h.match(/class="gb-raum"/g) || []).length).toBe(4); expect(h).toContain("Eingestellt"); expect(h).not.toMatch(/undefined|NaN|\[object|quartier:|bereich:[a-z]+</); expect(renderToStaticMarkup(<V innen={{ verweigert: true }} />)).toBe("<p>gestern</p>");
  });
});
