// ROUGE VOULU : la pastille du Prüfassistent lit « ⚠ 1 schwere Punkte offen » (accord allemand faux au singulier) — à verdir par la correction dans src/modules/lohn/components/PruefassistentPanel.jsx (l.124)
//
// PARCOURS 058 (Lohnbuchhaltung · Lohn › Lohn (automatisch)) — mesuré au navigateur, monde de banc local, novembre 2026 :
// un seul point bloquant (« Stunden ohne Durchführung ») → la pastille rouge dit « 1 schwere Punkte offen ».
// Attendu : « 1 schwerer Punkt offen » ; au pluriel inchangé « 2 schwere Punkte offen ».
// Monde inventé, aucun nom réel.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";

vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sGetViele: vi.fn(async (keys) => Object.fromEntries(keys.map((k) => [k, null]))), sGet: vi.fn(async (k, fb) => fb) };
});
import PruefassistentPanel from "../../modules/lohn/components/PruefassistentPanel.jsx";

const schwer = (n) => Array.from({ length: n }, (_, i) => ({ name: "Erfunden " + i, schwere: "hoch", regel: "kraftstoff", text: "erfunden", typ: "kraftstoff" }));
const chip = (n) => {
  const html = renderToStaticMarkup(h(PruefassistentPanel, { res: { rows: [], summe: {} }, monat: "2026-11", sd: {}, kraftstoffVerbrauch: schwer(n) }));
  const m = /⚠ (\d+ [^<]*offen)/.exec(html);
  return m ? m[1] : html.slice(0, 300);
};

describe("PARCOURS 058 · ③ la pastille du Prüfassistent parle allemand au singulier", () => {
  it("un point : « 1 schwerer Punkt offen »", () => { expect(chip(1)).toBe("1 schwerer Punkt offen"); });
  it("deux points : « 2 schwere Punkte offen » (inchangé)", () => { expect(chip(2)).toBe("2 schwere Punkte offen"); });
});
