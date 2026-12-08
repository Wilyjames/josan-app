// M3 · 08.12.2026 — rendu du jumeau étendu MA sous la clé zwilling:ma_erweitert_1208.
//  AUS (absente, « aus », autre valeur, carte illisible) : les deux portes rendent RIEN.
//  AN : la porte MA (ligne du menu + « Mein Stand ») et la porte bureau (bouton + fiche « Zwilling » avec ruptures).
//  Les lectures sont bouchonnées (quellen.js) : le banc mesure le rendu, kette-1208 mesure la logique. Données fictives.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const QUELLEN = {
  schichten: { ok: true, daten: { faellige: [{ id: "s1", datum: "2026-12-09", baustelle: "B1" }], bestaetigt: 1 } },
  antraege: { ok: true, daten: { alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-11-28", erstellt: "2026-12-01" }], sonstige: [] } },
  ln: { ok: false, grund: "42501" },
  kraftstoff: { ok: true, daten: { anfragen: [{ id: "a", status: "angenommen", belegFehlt: true }], lohnabzuege: [] } },
  konten: { ok: true, daten: [] },
  glocken: { ok: true, daten: [{ id: 1, seit: "2026-12-05" }] },
  monate: { ok: true, daten: { geschlossen: ["2026-11"] } },
};
vi.mock("../quellen.js", () => ({
  useZwillingQuellen: () => QUELLEN,
  maAusStamm: (sd, id) => ((sd && sd.mitarbeiter) || []).find((m) => m.id === id) || null,
}));

const { MeinStandZeile, MeinStandInhalt, ZwillingKnopf } = await import("../Einstieg.jsx");
const { MeinStand, ZwillingMaFiche, ZWMA_CSS } = await import("../ZwillingMaAnsicht.jsx");
const { maErweitertAn, MA_ERWEITERT_SCHALTER } = await import("../schalter.js");

afterEach(() => { schalterLeserSetzen(null); });
const karte = (k) => schalterLeserSetzen(k === null ? null : () => k);
const welt = { weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA Eins" }] } };

describe("clé AUS : rien", () => {
  for (const [wie, k] of [["sans carte", null], ["absente", {}], ["aus", { [MA_ERWEITERT_SCHALTER]: "aus" }], ["autre valeur", { [MA_ERWEITERT_SCHALTER]: "ein" }]]) {
    it(wie, () => {
      karte(k);
      expect(maErweitertAn()).toBe(false);
      expect(renderToStaticMarkup(<MeinStandZeile onOeffnen={() => {}} />)).toBe("");
      expect(renderToStaticMarkup(<MeinStandInhalt daten={welt} meId="ma-1" name="MA Eins" />)).toBe("");
      expect(renderToStaticMarkup(<ZwillingKnopf maId="ma-1" welt={welt} profil="master" />)).toBe("");
    });
  }
  it("carte illisible (lecteur en panne) : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(maErweitertAn()).toBe(false);
  });
});

describe("clé AN : les deux portes", () => {
  it("porte MA : la ligne « Mein Stand » du menu ; jamais en vue empruntée", () => {
    karte({ [MA_ERWEITERT_SCHALTER]: "an" });
    const h = renderToStaticMarkup(<MeinStandZeile onOeffnen={() => {}} />);
    expect(h).toContain('data-anker="ma-kopf-mein-stand"');
    expect(h).toContain("Mein Stand");
    expect(renderToStaticMarkup(<MeinStandZeile nurLesen onOeffnen={() => {}} />)).toBe("");
  });
  it("vue MA : ses fils, « nicht lesbar » pour la lecture refusée, aucune rupture, aucun montant", () => {
    karte({ [MA_ERWEITERT_SCHALTER]: "an" });
    const h = renderToStaticMarkup(<MeinStand daten={welt} meId="ma-1" name="MA Eins" />);
    expect(h).toContain('data-anker="zwilling-ma.mein-stand"');
    expect(h).toContain("Schicht bestätigen");
    expect(h).toContain("Tankbeleg fehlt");
    expect(h).toContain("Du bist dran");
    expect(h).toMatch(/data-bereich="ln" data-lesbar="nein"/);
    expect(h).toContain("nicht lesbar — 42501");
    expect(h).not.toContain("Kettenbrüche");
    expect(h).not.toContain("€");
  });
  it("porte bureau : le bouton ; la fiche avec ses ruptures en rouge", () => {
    karte({ [MA_ERWEITERT_SCHALTER]: "an" });
    expect(renderToStaticMarkup(<ZwillingKnopf maId="ma-1" welt={welt} profil="master" />)).toContain("Zwilling öffnen");
    expect(renderToStaticMarkup(<ZwillingKnopf maId="" welt={welt} profil="master" />)).toBe("");
    const h = renderToStaticMarkup(<ZwillingMaFiche maId="ma-1" welt={welt} profil="master" kontenOverride={[]} />);
    expect(h).toContain('data-anker="zwilling-ma.fiche"');
    expect(h).toContain("Zwilling · MA Eins");
    expect(h).toContain('data-bruch="konto-fehlt" data-stufe="rot"');
    expect(h).toContain('data-bruch="antrag-monat-zu:u" data-stufe="rot"');
    expect(h).toContain("Am Zug: Geschäftsführung");
  });
  it("feuille locale : jetons de la maison seulement, aucune couleur en dur", () => {
    expect(ZWMA_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
    expect(ZWMA_CSS).toMatch(/var\(--st-gefahr\)/);
  });
});
