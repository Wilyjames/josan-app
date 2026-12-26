// A4, 26.12.2026 — in der Lage steht die Wahl der Woche oben bei der Kette (wie am 17.12.), einmal ; der ganze Leitstand bleibt, wie er war. Erfundene Welt.
import { afterEach, describe, expect, it } from "vitest"; import { createElement as h } from "react"; import { renderToStaticMarkup as r } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { Q2_SCHALTER } from "../q2/schalter.js";
import { LeitstandPremiumAnsicht } from "../leitstandPremium/LeitstandPremium.jsx"; import { planWochen, leitstand } from "./hotfix-regler-1213.welt.js";

const HEUTE = "2026-12-16", karte = (k) => { _readFromFuerBank(k || {}); schalterLeserSetzen(k ? () => k : null); };
const AN = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "hotfix:kette_kopf_1215": "an", [Q2_SCHALTER]: "an" };
const daten = (() => { const d = leitstand(HEUTE); return { ...d, weeks: [...planWochen("2026-11-30").filter((w) => w.monday < "2026-12-07"), ...d.weeks] }; })();
const bild = (teil) => r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: HEUTE, jetzt: new Date(`${HEUTE}T10:00:00Z`), teil })), mal = (s, w) => s.split(w).length - 1;
afterEach(() => karte(null));

describe("die Wahl der Woche in der Lage", () => {
  it("oben : vor der Kette, mit « Frühere Woche »", () => {
    karte(AN); const o = bild("oben"); expect(mal(o, 'data-anker="lage.woche-wahl"')).toBe(1); expect(mal(o, 'data-geste="frueher"')).toBe(1);
    expect(o.indexOf("lage.woche-wahl")).toBeLessThan(o.indexOf('<ul class="zpl-zahlen zls-kacheln'));
  });
  it("darunter : keine zweite Wahl, keine zweite Kette ; der Kopfsatz bleibt", () => {
    karte(AN); const u = bild("rest"); expect(mal(u, 'data-geste="frueher"')).toBe(0); expect(mal(u, '<ul class="zpl-zahlen zls-kacheln')).toBe(0); expect(u).toContain("zwilling.leitstand.held");
  });
  it("der ganze Schirm (ohne Teil) : die Wahl steht wie bisher im Kopf", () => { karte(AN); const g = bild(null); expect(mal(g, 'data-geste="frueher"')).toBe(1); expect(g).not.toContain("lage.woche-wahl"); });
});
