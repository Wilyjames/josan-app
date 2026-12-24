// MA-TELEFON 24.12.2026 — « Ansehen » au téléphone : une feuille par-dessus l'écran (la boîte des Anträge coupait la réponse) ; au bureau, à sa place.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FolgenZeile } from "../FolgenVorGeste.jsx";
const SICHT = { art: "folgen", zahl: "22,5 Std.", was: "offen in 1 Schicht", loesung: { da: true, satz: "Beste Lösung: 1 Person springt ein." }, teile: [], wer: ["Einsatzleitung: besetzt die Schicht neu."], nichtGelesen: [] };
const html = () => renderToStaticMarkup(<FolgenZeile sicht={SICHT} auf onAuf={() => {}} onNehmen={() => {}} />);
const alt = { w: globalThis.window, d: globalThis.HTMLDialogElement };
afterEach(() => { globalThis.window = alt.w; globalThis.HTMLDialogElement = alt.d; });
const breite = (px) => { globalThis.window = { matchMedia: (m) => ({ matches: px <= Number(m.match(/\d+/)[0]) }) }; globalThis.HTMLDialogElement = class { showModal() {} }; };

describe("Ansehen", () => {
  it("390 : une feuille, le même contenu, un « Schließen »", () => { breite(390); const h = html(); expect(h).toContain('<dialog class="zfg-blatt"'); expect(h).toContain("besetzt die Schicht neu"); expect(h).toContain('aria-label="Schließen"'); });
  it("1440 : à sa place, pas de feuille", () => { breite(1440); const h = html(); expect(h).not.toContain("<dialog"); expect(h).toContain("besetzt die Schicht neu"); });
});
