// ============================================================
//  AUDIT 08.12.2026 — G2, G3 (impasses QR : le refus de la porte dit AVANT la
//  signature) et G14 (ce que le MA a déclaré, lu par le Fuhrpark, sous clé).
//  Rendu serveur des VRAIES feuilles (FahrzeugProtokollSheet, JosanProtokollSheet).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import FahrzeugProtokollSheet from "../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx";
import JosanProtokollSheet from "../../modules/fuhrpark/josanSheet.jsx";

const MA = { id: "ma-y", name: "Fahrer Y" };
const X = { id: "ma-x", name: "Fahrer X" };
const fp = (protokolle = []) => ({ protokolle, fuehrerscheine: {}, zuordnungen: [], fahrzeuge: [] });
const knopfZu = (h) => /<button[^>]*btn-prim btn-prim-breit[^>]*disabled=""/.test(h) || /<button[^>]*disabled=""[^>]*btn-prim btn-prim-breit/.test(h);

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; });

describe("G2 — Werkstatt / stillgelegt : l'Übernahme se refuse avant la signature", () => {
  for (const status of ["stillgelegt", "werkstatt"]) {
    it(`FahrzeugProtokollSheet, ${status} : le refus se lit et le bouton est fermé`, () => {
      const h = renderToStaticMarkup(<FahrzeugProtokollSheet fahrzeug={{ id: "fz-1", kennzeichen: "SP-JO 1", status }} fp={fp()} selbst maVorgabe={MA} wer={MA.name} />);
      expect(h).toMatch(status === "stillgelegt" ? /Fahrzeug ist stillgelegt/ : /Fahrzeug ist in der Werkstatt/);
      expect(knopfZu(h)).toBe(true);
    });
  }
  it("JosanProtokollSheet, stillgelegt : le refus se lit", () => {
    const h = renderToStaticMarkup(<JosanProtokollSheet fahrzeug={{ id: "fz-1", kennzeichen: "SP-JO 1", status: "stillgelegt" }} fp={fp()} selbst maVorgabe={MA} wer={MA.name} />);
    expect(h).toMatch(/Fahrzeug ist stillgelegt/);
  });
  it("témoin : véhicule verfuegbar — pas de refus", () => {
    const h = renderToStaticMarkup(<FahrzeugProtokollSheet fahrzeug={{ id: "fz-1", kennzeichen: "SP-JO 1", status: "verfuegbar" }} fp={fp()} selbst maVorgabe={MA} wer={MA.name} />);
    expect(h).not.toMatch(/stillgelegt|Werkstatt —/);
  });
});

describe("G3 — QR scanné par un autre que le conducteur courant", () => {
  const fz = { id: "fz-1", kennzeichen: "SP-JO 1", status: "verfuegbar", mitarbeiterId: X.id };
  const prot = [{ id: "p1", fahrzeugId: "fz-1", art: "uebernahme", maId: X.id, maName: X.name, km: 1000, ts: "2026-12-01T08:00:00.000Z" }];
  it("FahrzeugProtokollSheet ne s'ouvre plus sur la Rückgabe d'un autre (refusée à la porte)", () => {
    const h = renderToStaticMarkup(<FahrzeugProtokollSheet fahrzeug={fz} fp={fp(prot)} selbst maVorgabe={MA} wer={MA.name} />);
    expect(h).not.toMatch(/Nur der aktuelle Fahrer oder der Fuhrpark darf die Rückgabe unterschreiben/);
    expect(h).toMatch(/Übernahme-Protokoll|Übernahme/);
    // l'onglet actif est l'Übernahme
    const aktiv = (h.match(/<button[^>]*class="[^"]*\bon\b[^"]*"[^>]*>(.*?)<\/button>/) || [])[1] || "";
    expect(aktiv).not.toMatch(/Rückgabe/);
  });
  it("JosanProtokollSheet : idem", () => {
    const h = renderToStaticMarkup(<JosanProtokollSheet fahrzeug={fz} fp={fp(prot)} selbst maVorgabe={MA} wer={MA.name} />);
    const aktiv = (h.match(/<button[^>]*class="on"[^>]*>(.*?)<\/button>/) || [])[1] || "";
    expect(aktiv).toMatch(/Übergabe/);
  });
  it("le conducteur courant, lui, ouvre sur sa Rückgabe", () => {
    const h = renderToStaticMarkup(<JosanProtokollSheet fahrzeug={fz} fp={fp(prot)} selbst maVorgabe={X} wer={X.name} />);
    const aktiv = (h.match(/<button[^>]*class="on"[^>]*>(.*?)<\/button>/) || [])[1] || "";
    expect(aktiv).toMatch(/Rückgabe/);
  });
});

describe("G14 — la ligne de l'Ereignis montre la déclaration du MA (clé fuhrpark:audit_fix_1208)", () => {
  it("la ligne d'angaben rend sorte, moment, lieu et motif tardif", async () => {
    const { SchadenAngabenZeile } = await import("../../modules/fuhrpark/components/SchadenAngaben.jsx");
    const h = renderToStaticMarkup(<SchadenAngabenZeile e={{ id: "e1", schadenArt: "unfall", zeitpunkt: "2026-12-01T09:30:00.000Z", ort: "Parkplatz Lager", spaetGrund: "Urlaub" }} />);
    expect(h).toMatch(/Unfall/); expect(h).toMatch(/Parkplatz Lager/); expect(h).toMatch(/Urlaub/); expect(h).toMatch(/10:30/);
  });
});
