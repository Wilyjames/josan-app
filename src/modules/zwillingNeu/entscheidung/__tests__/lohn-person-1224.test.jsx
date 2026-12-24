// « Vertragsstunden eintragen » et « Stundenlöhne öffnen » ouvrent la personne du cas, pas la liste. Noms inventés.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { lohnPerson } from "../lohnPerson.js";
import { VERTRAG_ZIEL, zielNehmen, zielSetzen } from "../../../suche/ziel.js";
import VertragsWochenstunden from "../../../lohn/components/VertragsWochenstunden.jsx";

const LINK = "/?ort=%2Floehne", host = (oeffne, allow = ["loehne"]) => ({ allow, oeffne });
const sd = { mitarbeiter: [{ id: "m1", name: "Alba Test" }, { id: "m2", name: "Zoe Muster" }, { id: "m3", name: "Zoe Muster" }], wochenstunden: {} };
const tafel = () => renderToStaticMarkup(<VertragsWochenstunden sd={sd} setStammdaten={() => true} standard={40} />);
afterEach(() => { zielNehmen(VERTRAG_ZIEL); });

describe("lohnPerson", () => {
  it("Stundenlöhne : la coque reçoit le nom", () => {
    const oeffne = vi.fn(), zeig = vi.fn();
    expect(lohnPerson({ view: "loehne", name: "Stundenlöhne öffnen" }, { name: "Alba Test" }, { von: "/x", host: host(oeffne), zeig })).toBe(true);
    expect(oeffne).toHaveBeenCalledWith({ view: "loehne", name: "Alba Test" }); expect(zeig).not.toHaveBeenCalled(); expect(zielNehmen(VERTRAG_ZIEL)).toBeNull();
  });
  it("Vertragsstunden : la cible attend le tableau, avec le numéro de la personne", () => {
    const oeffne = vi.fn(), zeig = vi.fn();
    expect(lohnPerson({ ziel: LINK, name: "Vertragsstunden eintragen" }, { name: "Zoe Muster", id: "m3" }, { von: "/x", host: host(oeffne), zeig })).toBe(true);
    expect(oeffne).toHaveBeenCalledWith({ view: "loehne" }); expect(zeig).toHaveBeenCalledWith([], { von: "/x", such: [VERTRAG_ZIEL] }); expect(zielNehmen(VERTRAG_ZIEL).schluessel).toBe("m3");
  });
  it("sans personne, sans coque, sans droit ou vers un autre écran : l'ancien chemin", () => {
    const oeffne = vi.fn(), z = { ziel: LINK, name: "Vertragsstunden eintragen" };
    expect(lohnPerson(z, { name: "" }, { host: host(oeffne) })).toBe(false);
    expect(lohnPerson(z, { name: "Alba Test" }, { host: null })).toBe(false);
    expect(lohnPerson(z, { name: "Alba Test" }, { host: host(oeffne, ["plan"]) })).toBe(false);
    expect(lohnPerson({ ziel: "/?ort=%2Fplan", name: "Öffnen" }, { name: "Alba Test" }, { host: host(oeffne) })).toBe(false);
    expect(oeffne).not.toHaveBeenCalled(); expect(zielNehmen(VERTRAG_ZIEL)).toBeNull();
  });
});

const zeilen = (h) => h.split("<tbody>")[1].split("</tbody>")[0].split("<tr").length - 1;
describe("le tableau des Vertragsstunden", () => {
  it("arrivé par le bouton : seule la ligne de la personne, et le bouton pour toute la liste ; prise une seule fois", () => {
    zielSetzen(VERTRAG_ZIEL, "m3"); const h = tafel();
    expect(zeilen(h)).toBe(1); expect(h).toContain(`data-such-key="${VERTRAG_ZIEL}"`); expect(h).toMatch(/vws-alle"[^>]*>[^<]*\(3\)/); expect(zeilen(tafel())).toBe(3);
  });
  it("deux personnes du même nom sans numéro : la liste entière, personne n'est deviné", () => { zielSetzen(VERTRAG_ZIEL, "Zoe Muster"); const h = tafel(); expect(zeilen(h)).toBe(3); expect(h).not.toContain("data-such-key"); });
  it("ouvert par le menu : comme hier", () => { const h = tafel(); expect(zeilen(h)).toBe(3); expect(h).not.toContain("data-such-key"); });
});
