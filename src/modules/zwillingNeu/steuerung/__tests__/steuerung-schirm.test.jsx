import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Steuerung from "../Steuerung.jsx";
import Host from "../Host.jsx";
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
  it("Ordre du Chef, 25.12. : l'écran d'origine et ses onglets en haut, sans clic, quelle que soit la clé ; la page neuve dessous", () => {
    const seite = renderToStaticMarkup(<Host lesen={() => new Promise(() => {})} hoeren={() => () => {}} porten={{}} auftraege={{ kann: () => null }} bisher={<p data-alt="">Ziele Glieder Fristen Szenarien</p>} />);
    expect(seite.startsWith('<div data-zst-seiten=""><p data-alt="">Ziele Glieder Fristen Szenarien</p></div>')).toBe(true); expect(seite.length).toBeGreaterThan(120);
    const ohne = renderToStaticMarkup(<Host lesen={() => new Promise(() => {})} hoeren={() => () => {}} porten={{}} auftraege={{ kann: () => null }} />); expect(ohne).not.toContain("data-zst-seiten");
    const host = readFileSync(new URL("../Host.jsx", import.meta.url), "utf8"); expect(host).not.toContain("ruheAn"); expect(host).not.toContain("onMehr");
  });
});
