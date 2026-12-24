// 24.12.2026 — ABNAHME-3 : « Stunden ohne LV-Position » stand fünfmal gleich untereinander. Gleiche Zeilen sagen jetzt « 1 von 2 », jede öffnet weiter ihren Fall.
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const fakt = (id, mehr = {}) => ({ id, regel: "beispiel_regel", schwere: "orange", ic: "🧮", text: "Beispielpunkt prüfen", ziel: { view: "projekte" }, ...mehr });
const PUNKTE = [fakt("a"), fakt("b", { baustelle: "Testdorf" }), fakt("c"), fakt("d", { baustelle: "Testdorf" }), fakt("e", { baustelle: "Probeheim" }), fakt("f", { text: "Anderer Punkt", anzahl: 3 })];
vi.mock("../qmLage.js", async (echt) => { const m = await echt(); return { ...m, qmLage: (...a) => ({ ...m.qmLage(...a), ausserhalb: PUNKTE }) }; });
const { default: QmUebersicht } = await import("../components/QmUebersicht.jsx");

it("zwei Zeilen, die nichts unterscheidet, sagen 1 von 2 ; was allein steht, bleibt wie es ist ; keine Zeile fehlt", () => {
  const html = renderToStaticMarkup(<QmUebersicht welt={{ jetzt: "2026-12-24T08:00:00.000Z" }} onGehZu={() => {}} />);
  const teil = html.slice(html.indexOf('data-anker="qm.ausserhalb"')), zeilen = [...teil.matchAll(/<li class="qmu-f .*?<\/li>/gs)].slice(0, PUNKTE.length).map((m) => [/data-entscheidung="([^"]+)"/.exec(m[0])[1], (/qmu-f-n">([^<]*)</.exec(m[0]) || [])[1] || ""]);
  expect(zeilen).toEqual([["a", "1 von 2"], ["b", "Testdorf · 1 von 2"], ["c", "2 von 2"], ["d", "Testdorf · 2 von 2"], ["e", "Probeheim"], ["f", ""]]);
});
