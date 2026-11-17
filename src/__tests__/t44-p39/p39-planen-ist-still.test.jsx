// ============================================================
//  T44 · P3 P39 — « Planen ist still — senden ist dein Klick ».
//  La phrase d'aide vit à côté du libellé du bouton d'envoi, dans sa classe
//  `.plansend-h` (masquée sous 1100 px, rendue au-dessus).
//
//  ELLE PASSE DERRIÈRE UNE CLÉ, `plan:senden_hinweis`, ÉTEINTE — verdict M6
//  20261116T163138Z-M6-M3_ma-b-cfhu, sur écart CTRL nrli. Le premier geste
//  l'avait posée sans clé, « c'est du pur texte » ; CTRL a eu raison : du
//  texte en plus, c'est ce qu'on VOIT qui change, et la règle du 44 est que
//  tout changement de comportement est livré éteint.
//
//  Les trois premiers cas valent clé ALLUMÉE — ils ne perdent pas une
//  assertion, ils disent sous quelle clé. Les deux témoins du bas disent
//  l'autre moitié : AUS = le bouton d'avant, octet pour octet.
//  ROUGE sur la base 8b2c35a640 : ni la phrase ni la classe n'y existent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanSendenZeile from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";
import { sendenHinweisAn, sendenHinweisSetzen } from "../../modules/einsatzsteuerung/sendenHinweisSchalter.js";

const STYLES = readFileSync("src/styles.js", "utf8");
const PHRASE = "Planen ist still — senden ist dein Klick";
const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] }, weeks: [] };
const week = {
  tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }],
};
const props = (x = {}) => ({ data, week, wi: 0, hinweise: {}, drole: "einsatzleiter",
  toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {}, ...x });

describe("P39 · la phrase d'aide du bouton d'envoi, derrière sa clé", () => {
  beforeEach(() => sendenHinweisSetzen(true));
  afterEach(() => sendenHinweisSetzen(null));

  it("elle est rendue à côté du libellé, dans sa classe", () => {
    const html = renderToStaticMarkup(h(PlanSendenZeile, props()));
    expect(html).toContain('class="plansend-h"');
    expect(html).toContain(PHRASE);
    expect(html).toContain("Plan an alle senden");
  });

  it("elle se dit aussi au survol, là où l'écran étroit la masque", () => {
    const html = renderToStaticMarkup(h(PlanSendenZeile, props()));
    expect(html).toMatch(new RegExp(`title="[^"]*${PHRASE.replace(/[-—]/g, (c) => "\\" + c)}`.replace("\\—", "—")));
  });

  it("la classe est définie par la feuille : masquée en étroit, rendue au-dessus de 1100 px", () => {
    expect(STYLES).toContain(".plansend-h{flex:0 0 auto;font-weight:var(--fw-text);opacity:.78;font-size:var(--fs-xxs);display:none}");
    expect(STYLES).toContain("@media(min-width:1100px){.plansend-h{display:inline}}");
  });

  it("témoin : rien d'autre ne bouge — pas de personne à servir, pas de bouton, donc pas de phrase", () => {
    const html = renderToStaticMarkup(h(PlanSendenZeile, props({ week: { tag: "x", monday: week.monday, blocks: [] } })));
    expect(html).not.toContain("plansend-h");
  });

  it("AUS par défaut : sans clé posée, la garde est fermée", () => {
    sendenHinweisSetzen(null);
    expect(sendenHinweisAn()).toBe(false);
  });

  it("AUS : le bouton d'avant, octet pour octet — ni phrase, ni classe, ni title", () => {
    sendenHinweisSetzen(false);
    const html = renderToStaticMarkup(h(PlanSendenZeile, props()));
    expect(html).not.toContain("plansend-h");
    expect(html).not.toContain(PHRASE);
    expect(html).not.toContain("title=");
    //  …et le bouton lui-même n'a pas bougé : le compte et le libellé restent.
    expect(html).toContain("Plan an alle senden");
    expect(html).toContain("(1)");
  });
});
