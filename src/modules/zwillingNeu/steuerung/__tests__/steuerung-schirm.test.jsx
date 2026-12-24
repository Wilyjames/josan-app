import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Steuerung from "../Steuerung.jsx";
import { daten, JETZT } from "./beispiel.js";
import { startWort, stoppWas, stoppWeiter } from "../../../planspiel1215/host/pupitre/stopp.js";
const html = (d, mehr = {}) => renderToStaticMarkup(<Steuerung d={d} jetzt={JETZT} kannZurueck={() => true} {...mehr} />);
describe("Zwilling-Steuerung : l'écran", () => {
  it("l'arrêt vient avant tout le reste, et l'état est dit", () => { const h = html(daten()); expect(h).toContain("Dein Zwilling arbeitet"); expect(h.indexOf("Alles anhalten")).toBeLessThan(h.indexOf("Planung")); expect(h).toContain("4 warten auf dein Ja"); });
  it("Stopp non lu : ne dit pas qu'il travaille", () => { const h = html(daten({ stopp: null })); expect(h).not.toContain("Dein Zwilling arbeitet"); expect(h).toContain("nicht gelesen"); expect(h).not.toContain("Alles anhalten"); });
  it("sans le droit : ni arrêt ni retour", () => { const h = html(daten({ darf: false })); expect(h).not.toContain("Alles anhalten"); expect(h).not.toContain("Rückgängig"); });
  it("lecture tombée ou profil non ouvert : dit", () => { expect(html({ fehler: true, code: "" })).toContain("hier nicht bekannt"); expect(html({ fehler: true, code: "42501" })).toContain("für dein Profil nicht offen"); });
  it("R35 : qui ne peut pas relancer lit « bis der Administrator … wieder startet », jamais « bis du » ; qui peut : la phrase d'avant", () => {
    const alle = ["Der Zwilling beginnt nichts Neues, bis du ihn wieder startest. Die Einstellungen bleiben.", "Sie bleiben liegen, bis du den Bereich wieder startest.", stoppWeiter(), stoppWas({ bereich: "plan" })];
    for (const t of alle) { expect(startWort(t, true)).toBe(t); expect(startWort(t, false)).not.toMatch(/bis du|startest/); expect(startWort(t, false)).toMatch(/bis der Administrator .*wieder startet/); }
    expect(startWort(alle[0], false)).toBe("Der Zwilling beginnt nichts Neues, bis der Administrator ihn wieder startet. Die Einstellungen bleiben.");
  });
  it("jamais de <select>", () => expect(html(daten())).not.toContain("<select"));
  it("Ordre du Chef, 19:40 : une ligne par Bereich ; ce qui informe et ses retours dans un bloc fermé en bas", () => {
    const h = html(daten()), unten = h.indexOf('<details class="zst-unten"'), vorn = h.slice(0, unten); expect(unten).toBeGreaterThan(h.lastIndexOf("data-bereich="));
    expect(vorn).not.toMatch(/Diese Woche|Gezählt sind|Schritte erledigt|Zuletzt umgestellt/); for (const t of ["Heute passiert", "Zuletzt umgestellt", "Gezählt sind"]) expect(h.slice(unten)).toContain(t); expect(h).not.toMatch(/<details[^>]* open/);
  });
  it("Ordre du Chef, 24.12. : les pages d'hier (Ziele, Glieder, Fristen …) sont sur la page, sans clic", () => {
    const host = readFileSync(new URL("../Host.jsx", import.meta.url), "utf8"); expect(host).toContain('{da && (!ruhe || auf) ? <div ref={unten} data-zst-seiten="">{bisher}</div> : null}'); expect(host).toContain("da = d !== null && !!bisher");
    // 24.12., 14:32 (tranché par COORD) : seulement sous zwilling:ruhe_1224, elles sont derrière un clic ; clé éteinte, `ruhe` est faux : sans clic, comme ce matin
    expect(host).toContain("const ruhe = ruheAn() && !!bisher"); expect(host).toContain("mehr = ruhe ? { onMehr:"); expect(host).toContain("useState(() => !!ziel)");
  });
});
