// 26.12.2026 · MA-TELEFON — das Schreibfeld der fünf Team-Fäden wächst ; « Schicht-Chat » auf Heute öffnet den Faden.
import fs from "node:fs"; import { describe, it, expect } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
import NachrichtFeld, { wachsen, HOECHSTENS } from "../NachrichtFeld.jsx";
const lies = (p) => fs.readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const feld = (inhalt) => { const el = { style: { height: "" } }; Object.defineProperty(el, "scrollHeight", { get: () => inhalt }); return el; };
describe("das Feld wächst mit dem Text", () => {
  it("vier Zeilen : ganz zu sehen ; zwanzig : bei HOECHSTENS ist Schluss ; leer : die Höhe aus dem CSS", () => {
    const el = feld(114); wachsen(el, "vier Zeilen"); expect(el.style.height).toBe("114px"); wachsen(el, ""); expect(el.style.height).toBe("");
    const lang = feld(500); wachsen(lang, "lang"); expect(lang.style.height).toBe(`${HOECHSTENS}px`);
    expect(() => wachsen(null, "x")).not.toThrow();
  });
  it("ein mehrzeiliges Feld, mit seinem Namen und seiner Sperre", () => {
    const h = renderToStaticMarkup(<NachrichtFeld value="Hallo" onChange={() => {}} aria-label="Nachricht" disabled />);
    expect(h).toMatch(/^<textarea /); expect(h).toContain('rows="1"'); expect(h).toContain('aria-label="Nachricht"'); expect(h).toContain("disabled"); expect(h).toContain(">Hallo</textarea>");
  });
  it("alle fünf Fäden schreiben damit", () => {
    for (const p of ["modules/maTeamB1/TeamFil.jsx", "modules/maTeamB1/DispoFaden.jsx", "modules/maTeamB2/TeamGruppe.jsx", "modules/maTeamB2/TeamSakra.jsx", "modules/chat/components/AlleMitarbeiterKanal.jsx"]) expect(lies(p), p).toMatch(/<NachrichtFeld /);
  });
});
it("Heute : beide « Schicht-Chat » öffnen den Faden dieser Schicht ; ohne bekannten Faden Team wie zuvor", () => {
  const s = lies("modules/ma-design/MaHeute.jsx");
  expect(s).toContain("schichtFaden && q.onTeamFaden ? q.onTeamFaden({ konvId: schichtFaden.id }) : q.onChat(s0)"); expect(s.split("onChat={zumChat}").length - 1).toBe(2);
});
