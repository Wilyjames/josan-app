// S1 · 24.12.2026 (ordre du Chef : « tu me les remets ») — quand rien n'est à décider sur cette page mais que la Lage attend : le titre, la phrase, le compte et « Lage öffnen » sont visibles sans clic, comme le 22.12. Jamais dans l'app Mitarbeiter (pas de porte `onLage`).
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import JosanBand from "../components/JosanBand.jsx";

const satz = { id: "a", regel: "nachweis", dimension: "plan", text: "Ein Nachweis ist abgelaufen", namen: ["Probeheim Strecke"], schwere: "rot" };
const html = (b, p = {}) => renderToStaticMarkup(createElement(JosanBand, { beifahrer: { gelesen: true, weitere: 0, grund: "", ...b }, kompakt: true, onLage: () => {}, ...p }));
describe("Josan denkt mit, am Seitenende", () => {
  it("nur anderswo etwas : Titel, Satz, Zahl und Knopf ohne Klick", () => { const h = html({ saetze: [{ ...satz, anderswo: true }], anderswo: 26 }); for (const w of ["Josan denkt mit</b>", "Am dringendsten", "in deiner Lage wartet etwas", "26", "Lage öffnen</button>"]) expect(h).toContain(w); expect(h.match(/jd-marke/g)).toHaveLength(1); });
  it("etwas auf dieser Seite : die eine Zeile von gestern", () => { const h = html({ saetze: [satz] }); expect(h).not.toContain("Lage öffnen"); expect(h).not.toContain("josan-band-kopf"); });
  it("ohne Tür (Mitarbeiter) : kein Knopf", () => expect(html({ saetze: [{ ...satz, anderswo: true }], anderswo: 2 }, { onLage: null })).not.toContain("Lage öffnen"));
  it("der eine Block unten nimmt die Bande nicht mehr weg", () => { const a = fs.readFileSync("src/legacy/App.jsx", "utf8"); expect(a).not.toContain("einBlockFuer(view)?null"); expect(a).toContain('</DispoFalte></div><EinBlock view={view} menue={zaehler(view).zahl}/>'); });
});
