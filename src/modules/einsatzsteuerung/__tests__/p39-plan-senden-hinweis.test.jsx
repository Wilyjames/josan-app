// ============================================================
//  P3 P39 · train 41 — « PLANEN IST STILL — SENDEN IST DEIN KLICK ».
//
//  La ligne « Plan senden » compte les dettes et offre le bouton, mais elle ne
//  dit nulle part POURQUOI un plan écrit n'est pas un plan envoyé. La phrase
//  d'aide le dit, à côté du libellé.
//
//  Source : hotfix-plan-senden-ux @f3ed775a8f. Je n'en reprends que la phrase
//  et sa classe `.plansend-h` — le composant de cette branche est l'ANCIEN
//  (un <button class="plansend"> à spans), la ligne d'aujourd'hui est un
//  DispoFalte avec un geld-banner ; le copier serait un retour en arrière.
//
//  LES « 5 LANGUES » DU REGISTRE N'EXISTENT PLUS : depuis le 26.10.2026
//  (décision du propriétaire, en-tête de src/i18n.js) la maison ne parle
//  qu'allemand, `tt()` est l'identité et src/i18n.auto.js a disparu. Ce banc
//  l'épingle, pour qu'on ne cherche pas un travail qui n'a plus d'objet.
//
//  Sous `plan:senden_hinweis`, AUS : sans la clé, la ligne est celle d'hier.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import PlanSendenKnopf from "../components/PlanSendenKnopf.jsx";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
const B = await import("../../../data/backendFlag.js");
const { PLAN_HINWEIS_SCHALTER } = await import("../planSendenHinweis.js");

const SATZ = "Planen ist still — senden ist dein Klick";
const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel (fiktiv)" }] }, weeks: [] };
const week = {
  tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke (fiktiv)"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel (fiktiv)", maId: "m1", funktion: "SAKRA" }] }] }],
};
const knopf = () => renderToStaticMarkup(h(PlanSendenKnopf, { data, week, wi: 0, hinweise: {}, drole: "master",
  toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} }));

const an = () => B._readFromFuerBank({ [PLAN_HINWEIS_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});

afterEach(() => { setRechteZeilen([]); B._readFromFuerBank(null); });

describe("P3 P39 · la phrase d'aide du bouton d'envoi", () => {
  it("AUS (défaut) : la ligne est celle d'hier — aucune phrase, aucune classe", () => {
    aus();
    const html = knopf();
    expect(html).toContain("Plan senden");          // la ligne est bien montée
    expect(html).not.toContain(SATZ);
    expect(html).not.toContain("plansend-h");
  });

  it("AN : la phrase paraît à côté du libellé, dans sa classe", () => {
    an();
    const html = knopf();
    expect(html).toContain(SATZ);
    expect(html).toContain("plansend-h");
  });

  it("AN : le bouton d'envoi la porte aussi en title — la souris la lit sans écran large", () => {
    an();
    const html = knopf();
    const i = html.indexOf("Plan an alle senden");
    expect(i, "le bouton d'envoi doit être rendu").toBeGreaterThan(0);
    expect(html.slice(0, i)).toContain(`title="${SATZ}`);
  });

  it("l'interrupteur est AUS par défaut et AN sur « an »", () => {
    aus(); expect(B.schalterAn(PLAN_HINWEIS_SCHALTER)).toBe(false);
    an();  expect(B.schalterAn(PLAN_HINWEIS_SCHALTER)).toBe(true);
  });

  it("les « 5 langues » du registre n'ont plus d'objet : la maison ne parle qu'allemand", () => {
    const i18n = readFileSync(new URL("../../../i18n.js", import.meta.url), "utf8");
    expect(i18n).toContain("LA MAISON NE PARLE PLUS QU'ALLEMAND");
    expect(i18n).toMatch(/function tt\(str\) \{ return str; \}/);
    let da = true;
    try { readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8"); } catch { da = false; }
    expect(da, "src/i18n.auto.js ne doit plus exister").toBe(false);
  });
});
