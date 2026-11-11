// ROUGE VOULU : l'état d'une remise ou d'une sortie s'affiche en CODE brut — « Zustand bei Rückgabe: beschaedigt »,
// « unvollstaendig » — au lieu du mot allemand « beschädigt » / « unvollständig ».
// — à verdir par la correction dans src/modules/material/components/MaterialVerfolgung.jsx:1148 (Prüfung) et :1313
//   (Journal) ; mêmes lignes ailleurs : MaterialMaBereich.jsx:228 et :468, src/legacy/App.jsx:15754 (Verlauf).
//
// Parcours 074 (11.11.2026), joué au navigateur au compte QM : une remise déposée par le MA avec l'état
// « Beschädigt » (option `value="beschaedigt"` de MaterialMaBereich.jsx:630) se lit, à l'onglet Prüfung,
// « Zustand bei Rückgabe: beschaedigt ». `tt()` rend la clef telle quelle : le catalogue n'a pas ces codes.
// Le mot juste existe déjà dans le module (baustelleArtikelweise.js:114, `ZUSTAND_WORT`, non exporté).
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import MaterialVerfolgung from "../../modules/material/components/MaterialVerfolgung.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
});

const MA = "Dorian Hellmann";   // personne inventée (demoData)
const jetzt = Date.now();
const mat = () => ({
  inventar: [{ id: "a-lampe", name: "Handlampe LED", kategorie: "signalmittel", einheit: "Stk", bestand: 20, mindest: 1, preis: 10 }],
  bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "a-lampe", name: "Handlampe LED", menge: 3, einheit: "Stk", baustelle: "Baustelle Nord",
    empfaenger: MA, empfaengerId: "dorian-hellmann", wer: "Lager", zustand: "unvollstaendig", ts: new Date(jetzt - 3 * 86400000).toISOString() }],
  rueckgaben: [{ id: "r1", artikelId: "a-lampe", baustelle: "Baustelle Nord", menge: 1, maId: "dorian-hellmann", maName: MA,
    fotoId: null, fotoName: "Material-Rückgabe.jpg", notiz: "Glas gesprungen", zustand: "beschaedigt", status: "pruefung",
    createdAt: new Date(jetzt - 3600000).toISOString() }],
  verbrauch: [], audit: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
});
const rendern = (startTab) => renderToStaticMarkup(createElement(MaterialVerfolgung, {
  mat: mat(), weeks: [], mitarbeiter: [{ id: "dorian-hellmann", name: MA }], wer: "P-Rolle", toast: () => {},
  drole: "qm", startTab, admin: false, darfStorno: false }));

describe("p074-2 · l'état se lit en allemand, pas en code", () => {
  it("Prüfung : « Zustand bei Rückgabe: beschädigt »", () => {
    const html = rendern("pruefung");
    expect(html, "la remise est bien à l'écran").toContain("Glas gesprungen");
    expect(html).toMatch(/Zustand bei Rückgabe: <b>beschädigt<\/b>/i);
    expect(html).not.toMatch(/>beschaedigt</);
  });
  it("Journal : la sortie « unvollständig » ne s'écrit pas « unvollstaendig »", () => {
    const html = rendern("journal");
    expect(html, "la ligne de la sortie est bien au journal").toContain("Handlampe LED");
    expect(html).not.toMatch(/>unvollstaendig</);
    expect(html).toMatch(/>unvollständig</i);
  });
});
