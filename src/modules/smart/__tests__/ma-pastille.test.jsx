// ============================================================
//  SMART · CH2 (PLAN-SMART-1112) — LA PASTILLE DU BOUTON JOSAN DU MA.
//
//  Rouge avant le chantier : `maPastille` n'existe pas, la coque passe
//  `zahl={null}` et le bouton du MA ne compte rien. Vert après, sous
//  l'interrupteur `smart.ma_pastille` :
//   ① AUS : `null`, le bouton rendu est celui d'aujourd'hui au caractère près ;
//   ② EIN : pastille = nombre de phrases de la bande du MA ;
//   ③ EIN, source non lue : « nicht gelesen », sans chiffre ;
//   ④ EIN, pièce périmée : le bouton est rouge ;
//   ⑤ EIN, rien à dire : pas de pastille, pas de silence menteur (lu, zéro).
//  Monde inventé, aucune personne réelle. Aucun réseau, aucune écriture.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanKnopf from "../components/JosanKnopf.jsx";
import { beifahrerMitarbeiterBand } from "../../../lib/smart/beifahrerMitarbeiter.js";
import { ABLAUF_STAND } from "../../../lib/vorschauAblauf.js";
import { setSmartSchalterLeser } from "../schalter.js";

const MOD = import.meta.glob("../maPastille.js", { eager: true });
const maPastille = (p) => {
  const m = Object.values(MOD)[0];
  return m && typeof m.maPastille === "function" ? m.maPastille(p) : null;
};

const PERSON = { name: "M. Muster (erfunden)", maId: "ma-erfunden-1", drole: "mitarbeiter" };
/** Un monde de file LU, sans fait pour lui : la Mappe est vide mais lue. */
const WELT = {
  jetzt: "2026-09-21T09:00:00.000Z",
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: [],
  materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const stueck = (name, stand, befristet = true) => ({ stueck: { name, stand, befristet } });
const VORSCHAU_ZWEI = { dossiers: [stueck("G25 (erfunden)", ABLAUF_STAND.ABGELAUFEN), stueck("Sicherungsposten (erfunden)", ABLAUF_STAND.GUELTIG)] };
const P = (extra = {}) => ({ data: { antraege: [] }, person: PERSON, welt: WELT, vorschau: VORSCHAU_ZWEI, tab: "heute", ...extra });
const knopf = (zahl) => renderToStaticMarkup(createElement(JosanKnopf, { rolltWeg: true, zahl, beruf: "", onOeffnen: () => {} }));
const EIN = () => setSmartSchalterLeser(() => ({ "smart.ma_pastille": "ein" }));

afterEach(() => setSmartSchalterLeser(null));

describe("SMART · CH2 — la pastille du bouton Josan du Mitarbeiter", () => {
  it("le calcul existe", () => {
    expect(Object.keys(MOD), "src/modules/smart/maPastille.js manque").toHaveLength(1);
  });

  it("① AUS : null, et le bouton est celui d'aujourd'hui", () => {
    setSmartSchalterLeser(() => ({}));
    expect(maPastille(P())).toBeNull();
    expect(knopf(maPastille(P()))).toBe(knopf(null));
    setSmartSchalterLeser(() => ({ "smart.ma_pastille": "an" }));   // seule « ein » allume
    expect(maPastille(P())).toBeNull();
  });

  it("② EIN : la pastille compte les phrases de la bande du MA", () => {
    EIN();
    const z = maPastille(P());
    const band = beifahrerMitarbeiterBand({ ...P(), ohneAntrag: true });
    expect(z).not.toBeNull();
    expect(z.gelesen).toBe(true);
    expect(z.zahl).toBe(band.saetze.length);
    expect(z.zahl).toBe(2);
    const html = knopf(z);
    expect(html).toContain('data-anker="josan-knopf-zahl"');
    expect(html).toContain(">2</i>");
    expect(html).not.toContain("jd-knopf-stumm");
  });

  it("③ EIN : une source non lue se dit « nicht gelesen », sans chiffre", () => {
    EIN();
    for (const p of [P({ vorschau: null }), P({ welt: null }), P({ data: {} })]) {
      const z = maPastille(p);
      expect(z).toEqual({ gelesen: false, zahl: null, dringend: null });
      const html = knopf(z);
      expect(html).not.toContain("josan-knopf-zahl");
      expect(html).toContain("jd-knopf-stumm");
    }
  });

  it("④ EIN : une pièce périmée rend le bouton rouge", () => {
    EIN();
    expect(maPastille(P()).dringend).toBe(1);
    expect(knopf(maPastille(P()))).toContain("jd-knopf-rot");
    const ok = maPastille(P({ vorschau: { dossiers: [stueck("Sicherungsposten (erfunden)", ABLAUF_STAND.GUELTIG)] } }));
    expect(ok.dringend).toBe(0);
    expect(knopf(ok)).not.toContain("jd-knopf-rot");
  });

  it("⑤ EIN : rien à dire = lu, zéro, pas de pastille", () => {
    EIN();
    const z = maPastille(P({ vorschau: { dossiers: [] } }));
    expect(z).toEqual({ gelesen: true, zahl: 0, dringend: 0 });
    const html = knopf(z);
    expect(html).not.toContain("josan-knopf-zahl");
    expect(html).not.toContain("jd-knopf-stumm");
  });

  it("une demande en attente n'entre pas dans la pastille (la bande l'écarte aussi, MA-DESIGN-2c)", () => {
    EIN();
    const avec = maPastille(P({ data: { antraege: [{ typ: "urlaub", status: "eingereicht", mitarbeiterId: PERSON.maId }] } }));
    expect(avec.zahl).toBe(maPastille(P()).zahl);
  });
});
