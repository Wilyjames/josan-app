// ============================================================
//  T44 · P3 P39 — « Planen ist still — senden ist dein Klick ».
//  La phrase d'aide vit à côté du libellé du bouton d'envoi, dans sa classe
//  `.plansend-h` (masquée sous 1100 px, rendue au-dessus). Elle ne change
//  AUCUN comportement : ni la garde, ni le compte, ni le clic. C'est pourquoi
//  elle ne passe derrière aucune clé (fiche 41-P39, « aucun SI c'est du pur
//  texte » — vérifié : je n'ai repris de la branche ancienne que la phrase
//  et sa classe, pas sa logique d'envoi).
//  ROUGE sur la base 8b2c35a640 : ni la phrase ni la classe n'y existent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanSendenZeile from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";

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

describe("P39 · la phrase d'aide du bouton d'envoi", () => {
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
});
