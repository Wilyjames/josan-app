// JUMEAU-3 · 24.12 — « Ruhe » de la Zwilling-Steuerung (clé zwilling:ruhe_1224). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Steuerung from "../Steuerung.jsx";
import { daten, JETZT } from "./beispiel.js";
import { ruheAn, aufteilen, themaSatz, RUHE_SCHALTER, THEMEN, OBEN } from "../ruhe1224.js";
import { REIHENFOLGE, BEREICH_NAME } from "../namen.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const html = () => renderToStaticMarkup(<Steuerung d={daten()} jetzt={JETZT} kannZurueck={() => true} />);
const B = (id, mehr = {}) => ({ id, name: BEREICH_NAME[id] || id, zustand: "laeuft", satz: "", faelle: 0, wartend: 0, ...mehr });
const ALLE = () => REIHENFOLGE.map((id) => B(id));
afterEach(() => _readFromFuerBank({}));

describe("Ruhe : les trois Bereiche les plus utiles, le reste par thème", () => {
  it("la clé : exactement « an » ; un lecteur qui lève : éteinte", () => {
    expect(ruheAn()).toBe(false); _readFromFuerBank({ [RUHE_SCHALTER]: "an" }); expect(ruheAn()).toBe(true);
    _readFromFuerBank({ [RUHE_SCHALTER]: "ein" }); expect(ruheAn()).toBe(false);
    expect(ruheAn(() => { throw new Error("kaputt"); })).toBe(false);
  });
  it("chaque Bereich de l'écran a un thème ; trois ou moins : tous en haut, aucun thème", () => {
    for (const id of REIHENFOLGE) expect(THEMEN.filter((t) => t.bereiche.includes(id)), id).toHaveLength(1);
    const drei = ALLE().slice(0, OBEN); expect(aufteilen(drei)).toEqual({ oben: drei, themen: [] });
    expect(aufteilen(null)).toEqual({ oben: [], themen: [] });
  });
  it("rien de mesuré : les trois premiers de l'écran ; aucun Bereich n'est perdu", () => {
    const { oben, themen } = aufteilen(ALLE());
    expect(oben.map((b) => b.id)).toEqual(["plan", "terrain", "res"]);
    expect(themen.map((t) => [t.id, t.liste.map((b) => b.id)])).toEqual([["geld", ["ln", "geld", "projekte", "lohn"]], ["buero", ["verw", "komm", "netz", "notation"]]]);
    expect([...oben, ...themen.flatMap((t) => t.liste)].map((b) => b.id).sort()).toEqual([...REIHENFOLGE].sort());
  });
  it("arrêté d'abord, puis ce qui attend un Ja, puis le plus de cas ; en haut, l'ordre de l'écran reste", () => {
    const l = ALLE().map((b) => (b.id === "lohn" ? { ...b, zustand: "gestoppt" } : b.id === "komm" ? { ...b, wartend: 2, faelle: 2 } : b.id === "ln" ? { ...b, faelle: 9 } : b.id === "plan" ? { ...b, faelle: 5 } : b));
    const { oben, themen } = aufteilen(l);
    expect(oben.map((b) => b.id)).toEqual(["ln", "komm", "lohn"]);
    expect(themen.map((t) => t.id)).toEqual(["einsatz", "geld", "buero"]);
    expect(themen[0].liste.map((b) => b.id)).toEqual(["plan", "terrain", "res"]);
  });
  it("un Bereich inconnu des thèmes va dans « Weitere » ; le thème fermé dit ce qu'il ne faut pas cacher", () => {
    const { themen } = aufteilen([...ALLE(), B("neu", { name: "Neuer Bereich" })]);
    expect(themen.at(-1)).toMatchObject({ id: "weitere", name: "Weitere" }); expect(themen.at(-1).liste.map((b) => b.id)).toEqual(["neu"]);
    expect(themaSatz({ liste: [B("ln"), B("geld")] })).toBe("Leistungsnachweise, Geld");
    expect(themaSatz({ liste: [B("ln", { zustand: "gestoppt" }), B("geld", { wartend: 3 }), B("lohn", { satz: "nicht gelesen" })] })).toBe("Leistungsnachweise, Geld, Lohn · 1 steht still · 3 warten auf dein Ja · 1 nicht gelesen");
  });
});

describe("Ruhe : l'écran", () => {
  it("clé éteinte : aucun thème, les Bereiche l'un sous l'autre, comme hier", () => {
    const h = html(); expect(h).not.toContain("zst-thema"); expect((h.match(/data-bereich=/g) || []).length).toBeGreaterThan(OBEN);
  });
  it("clé allumée : le même nombre de Bereiche, trois en haut, le reste dans des thèmes fermés ; l'arrêt et l'état ne bougent pas", () => {
    const aus = html(); _readFromFuerBank({ [RUHE_SCHALTER]: "an" }); const an = html();
    const n = (h) => (h.match(/data-bereich=/g) || []).length;
    expect(n(an)).toBe(n(aus));
    const erstes = an.indexOf('<details class="zst-thema"'); expect(erstes).toBeGreaterThan(0);
    expect(n(an.slice(0, erstes))).toBe(OBEN);
    expect(an).not.toMatch(/<details[^>]* open/);
    expect(an.indexOf("Alles anhalten")).toBeLessThan(erstes); expect(an.slice(0, an.indexOf("zst-plan"))).toBe(aus.slice(0, aus.indexOf("zst-plan")));
    expect(an.slice(an.indexOf('<details class="zst-unten"'))).toBe(aus.slice(aus.indexOf('<details class="zst-unten"')));
  });
});
