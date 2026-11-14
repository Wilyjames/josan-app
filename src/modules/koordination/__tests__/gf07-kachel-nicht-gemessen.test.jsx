// ============================================================
//  GF-07 · K23.16 (train 41, C1a, M2.a2-durch, 14.11.2026) — les Kacheln du GF-Cockpit disent
//  « nicht gemessen » au lieu d'un 0 vert ou de « 0,00 € » quand la mesure manque.
//  Derrière read_from["gf:kachel_nicht_gemessen"] = "an" ; AUS = l'écran d'aujourd'hui, au bit près.
//  Source : fix/cockpit-k23-kachel-luecke @2892a16e9c, réécrite sur la tête du gel 39.
// ============================================================
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const schalter = { an: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an && d === "gf:kachel_nicht_gemessen" }));

const { queryClient } = await import("../../../data/queryClient.js");
const { gfKennzahlen, abteilungsKacheln, NICHT_GEMESSEN_KACHEL, KACHEL_NICHT_GEMESSEN_SCHALTER } = await import("../logic.js");
const { ZahlenCockpit, kachelLuecke, kachelNichtGemessenAn } = await import("../components/GfCockpit.jsx");

const einsatz = (K) => K.find((k) => k.rolle === "einsatzleiter");
const DIGEST = { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 };
const rendre = ({ kacheln, geldFehler }) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(ZahlenCockpit, {
  zahlen: { kennzahlen: { ...gfKennzahlen({ erloese: 10000, lohn: 3000, kraftstoff: 500, kfzKosten: 500, verwaltungKosten: 1000 }) },
    kacheln, stundenJeName: new Map(), fuelModus: {}, geldFehler, lohnFehlt: false, digest: DIGEST },
  mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: null,
})));
const hauptTexte = (html) => [...html.matchAll(/<div class="gf-kachel-haupt">([^<]*)<\/div>/g)].map((m) => m[1]);

beforeEach(() => { schalter.an = false; });

describe("GF-07 · K23.16 — une Kachel non mesurée ne se dit pas « 0 »", () => {
  it("la clé est gf:kachel_nicht_gemessen, AUS par défaut", () => {
    expect(KACHEL_NICHT_GEMESSEN_SCHALTER).toBe("gf:kachel_nicht_gemessen");
    expect(kachelNichtGemessenAn()).toBe(false);
    schalter.an = true;
    expect(kachelNichtGemessenAn()).toBe(true);
  });

  it("AUS : abteilungsKacheln rend ce qu'il rendait (0 Schichten, 0, couleur du compteur)", () => {
    const avant = einsatz(abteilungsKacheln({ einsatz: { schichten: 0, unbestaetigt: 0 } }));
    const sansMesure = einsatz(abteilungsKacheln({ einsatz: {} }));
    expect(sansMesure.haupt).toBe(avant.haupt);
    expect(sansMesure.metriken[0].wert).toBe(0);
    expect(sansMesure.farbe).toBe(avant.farbe);
    // seule la Kachel Statistiker le disait déjà (G15, Gewinn non mesuré) : rien de plus sous AUS
    expect(abteilungsKacheln({}).filter((k) => k.haupt === NICHT_GEMESSEN_KACHEL).map((k) => k.rolle)).toEqual(["statistiker"]);
  });

  it("« an » : semaine pas lue → « nicht gemessen », en gris ; mesurée → le chiffre", () => {
    const k = einsatz(abteilungsKacheln({ nichtGemessen: true, einsatz: { schichten: undefined, unbestaetigt: undefined } }));
    expect(k.haupt).toBe("nicht gemessen");
    expect(k.metriken[0].wert).toBe("nicht gemessen");
    expect(k.farbe).toBe("grau");
    const m = einsatz(abteilungsKacheln({ nichtGemessen: true, einsatz: { schichten: 12, unbestaetigt: 3 } }));
    expect(m.haupt).toBe(einsatz(abteilungsKacheln({ einsatz: { schichten: 12, unbestaetigt: 3 } })).haupt);
    expect(m.metriken[0].wert).toBe(3);
    expect(m.metriken[0].alarm).toBe(true);
  });

  it("kachelLuecke : l'argent non mesuré se tait sur les Kacheln en euro, pas sur l'Einsatzleitung", () => {
    for (const rolle of ["kraftstoff", "fuhrpark", "verwaltung", "lohn", "statistiker"]) expect(kachelLuecke({ rolle, haupt: "0,00 €" }, true)).toBe("nicht gemessen");
    expect(kachelLuecke({ rolle: "einsatzleiter", haupt: "4 Schichten" }, true)).toBeNull();
    expect(kachelLuecke({ rolle: "kraftstoff", haupt: "0,00 €" }, false)).toBeNull();
    expect(kachelLuecke({ rolle: "einsatzleiter", haupt: "nicht gemessen" }, false)).toBe("nicht gemessen");
  });

  it("écran, AUS : avec geldFehler les Kacheln gardent leur montant (comme aujourd'hui)", () => {
    const kacheln = abteilungsKacheln({ kraftstoff: { betrag: 0 } });
    const mitFehler = rendre({ kacheln, geldFehler: true });
    expect(hauptTexte(mitFehler)).toEqual(hauptTexte(rendre({ kacheln, geldFehler: false })));
    expect(hauptTexte(mitFehler).filter((h) => /€/.test(h)).length).toBe(4);
  });

  it("écran, « an » : avec geldFehler les Kacheln en euro disent « nicht gemessen »", () => {
    schalter.an = true;
    const html = rendre({ kacheln: abteilungsKacheln({ nichtGemessen: true, kraftstoff: { betrag: 0 } }), geldFehler: true });
    const haupt = hauptTexte(html);
    expect(haupt.filter((h) => /€/.test(h))).toEqual([]);
    expect(haupt).toContain("nicht gemessen");
  });
});
