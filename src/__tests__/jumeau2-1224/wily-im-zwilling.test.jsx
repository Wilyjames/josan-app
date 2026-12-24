// JUMEAU-2 (24.12.2026) — ordre du Chef, 13:19 : Wily utilisable dans chaque page du Zwilling : une question sur ce qui est ouvert, un ordre, écrit ou parlé.
// La ligne « Wily fragen » ouvre le VRAI assistant avec la phrase dans son champ (la porte de la ville) ; rien n'est envoyé ni exécuté d'ici.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import WilyZeile from "../../modules/zwillingNeu/wily/WilyZeile.jsx";
import { vorschlaegeFuer, frageText, zuWily, VORSCHLAEGE } from "../../modules/zwillingNeu/wily/wily.js";
import { startFrageNehmen } from "../../modules/assistent/startFrage.js";

describe("les phrases de la page", () => {
  it("la première porte sur la chose devant, puis celles de la page ; trois au plus", () => {
    expect(vorschlaegeFuer("mein", { was: "Schicht ohne Besetzung", wo: "Musterstadt Gbf" })).toEqual(["Was soll ich bei „Schicht ohne Besetzung, Musterstadt Gbf“ tun?", "Was ist heute am dringendsten?", "Was wartet auf mein Ja?"]);
    expect(vorschlaegeFuer("ablaeufe")).toEqual([...VORSCHLAEGE.ablaeufe]);
    expect(vorschlaegeFuer("inconnue")).toEqual([...VORSCHLAEGE.mein]);
  });
  it("une phrase trop longue est coupée au dernier mot entier, jamais refusée en silence", () => {
    const t = frageText("Wort ".repeat(100)); expect(t.length).toBeLessThanOrEqual(300); expect(t.endsWith("Wort")).toBe(true);
    expect(frageText("  Wer   fehlt morgen? ")).toBe("Wer fehlt morgen?");
  });
});
describe("la porte : le vrai assistant, la phrase dans son champ", () => {
  const fenster = () => ({ history: { state: null, pushState: vi.fn() }, dispatchEvent: vi.fn(), PopStateEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } } });
  it("avec une phrase : elle est déposée pour l'assistant, et l'assistant s'ouvre", () => {
    const f = fenster(); expect(zuWily("Wer fehlt morgen?", f)).toBe(true);
    expect(f.history.pushState).toHaveBeenCalledTimes(1); expect(String(f.history.pushState.mock.calls[0][2])).toContain("assistent");
    expect(startFrageNehmen()).toBe("Wer fehlt morgen?");
  });
  it("sans phrase (« Sprechen ») : l'assistant s'ouvre, le champ vide", () => {
    const f = fenster(); expect(zuWily("", f)).toBe(true); expect(f.dispatchEvent).toHaveBeenCalledTimes(1); expect(startFrageNehmen()).toBe("");
  });
  it("l'assistant ne s'ouvre pas : false, et l'écran le dit", () => {
    expect(zuWily("x", { history: { pushState() { throw new Error("zu"); } } })).toBe(false);
  });
});
describe("la ligne à l'écran", () => {
  it("fermée : une ligne ; dedans le champ, « An Wily », « Sprechen », les phrases de la page ; pas de second bouton plein", () => {
    const h = renderToStaticMarkup(<WilyZeile seite="ablaeufe" />);
    expect(h).toContain('data-anker="zn.wily"'); expect(h).not.toContain(" open"); expect(h).toContain("Wily fragen");
    expect(h).toContain("Deine Frage oder dein Auftrag an Wily"); expect(h).toContain(">An Wily<"); expect(h).toContain(">Sprechen<");
    for (const v of VORSCHLAEGE.ablaeufe) expect(h).toContain(v);
    expect(h).not.toContain('data-art="haupt"');
    expect(h).toContain("Nichts wird von hier aus ausgeführt.");
  });
  it("dans « Mein digitaler Zwilling » : une tuile fermée comme les autres", () => {
    const h = renderToStaticMarkup(<WilyZeile kachel seite="mein" vorn={{ was: "Niemand eingeteilt", wo: "Musterstadt Gbf" }} />);
    expect(h).toContain('class="zn-mehr zn-zu zw-wily"'); expect(h).toContain("Was soll ich bei „Niemand eingeteilt, Musterstadt Gbf“ tun?");
  });
  it("posée sur les trois pages du Zwilling ; dans la page calme, après ce qui attend un Ja", () => {
    for (const [f, t] of [["mein/MeinZwillingNeu.jsx", '<WilyZeile kachel seite="mein"'], ["ablaeufe/Ablaeufe.jsx", '<WilyZeile seite="ablaeufe" />'], ["steuerung/Steuerung.jsx", '<WilyZeile seite="steuerung" />']])
      expect(fs.readFileSync("src/modules/zwillingNeu/" + f, "utf8")).toContain(t);
    const q = fs.readFileSync("src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx", "utf8");
    expect(q.indexOf("{ruhe ? <>{vorschlaegeZu}{getanZu}")).toBeGreaterThan(0);
  });
});
