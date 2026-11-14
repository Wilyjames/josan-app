// ============================================================
//  P3 P38 · train 41 — AU TÉLÉPHONE, LE PLAN NON ENVOYÉ NE SE VOYAIT PLUS.
//
//  Depuis les dépliants (DispoFalte), la ligne « Plan senden » est REPLIÉE au
//  téléphone : le chiffre des dettes vit derrière un résumé qu'il faut penser
//  à ouvrir. Qui ne l'ouvre pas ne saura jamais que personne n'a reçu sa
//  Schicht — et au téléphone, personne ne l'ouvre.
//
//  DEUX GESTES, une seule clé :
//   ① le dépliant « Plan senden » S'OUVRE SEUL quand quelqu'un attend (n > 0) ;
//   ② un signal « 📨 Plan noch nicht gesendet (n) » se monte EN HAUT du
//      Wochenplan et mène au bouton (ancre `plan.senden-zeile`).
//
//  Source : m1/ba-02-plan-gesendet-1111 @2e4974398f (item 40b030c75c). Je
//  n'en reprends que les deux gestes et les deux ancres : le `useSendeLage`
//  de la source ignore `mae:client` (waSicht, ausser) et son `planSendenLage`
//  est l'ancien — le recopier ferait rendre au signal un autre chiffre que la
//  ligne. Le signal lit donc EXACTEMENT la même lage que la ligne.
//
//  Le montage du signal en haut du Wochenplan est dans App.jsx : il part en
//  lignes (travail/M4/lignes/T41/P38.txt), pas en code de branche.
//
//  Sous `plan:nicht_gesendet_signal`, AUS : sans la clé, l'écran du 41.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanSendenKnopf, { PlanNichtGesendetHinweis } from "../components/PlanSendenKnopf.jsx";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { wKey } from "../../bestaetigung/logic.js";
const B = await import("../../../data/backendFlag.js");
const { PLAN_SIGNAL_SCHALTER } = await import("../planSendenHinweis.js");

const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel (fiktiv)" }] }, weeks: [] };
const week = {
  tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke (fiktiv)"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel (fiktiv)", maId: "m1", funktion: "SAKRA" }] }] }],
};
const gesendet = { [wKey(week.tag, "Max Beispiel (fiktiv)")]: "2026-10-26T08:00:00.000Z" };

const zeile = (opt = {}) => renderToStaticMarkup(h(PlanSendenKnopf, { data, week, wi: 0, hinweise: {},
  drole: "master", toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {}, telefon: true, ...opt }));
const signal = (opt = {}) => renderToStaticMarkup(h(PlanNichtGesendetHinweis, { data, week, waState: {}, drole: "master", ...opt }));

const an = () => B._readFromFuerBank({ [PLAN_SIGNAL_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});

afterEach(() => { setRechteZeilen([]); B._readFromFuerBank(null); });

describe("P3 P38 · le plan non envoyé se voit au téléphone", () => {
  it("AUS (défaut) : le dépliant reste fermé, aucun signal, aucune ancre neuve", () => {
    aus();
    const html = zeile();
    expect(html).toContain("dispo-falte");            // le dépliant est bien monté
    expect(html).not.toMatch(/<details[^>]*\sopen/);  // … et fermé, comme hier
    expect(html).not.toContain("plan.senden-zeile");   // aucune ancre neuve
    expect(signal()).toBe("");
  });

  it("① AN : quelqu'un attend → le dépliant s'ouvre seul", () => {
    an();
    expect(zeile()).toMatch(/<details[^>]*\sopen/);
  });

  it("① AN : plus personne n'attend → le dépliant ne s'ouvre pas tout seul", () => {
    an();
    const html = zeile({ waState: gesendet });
    expect(html).toContain("dispo-falte");
    expect(html).not.toMatch(/<details[^>]*\sopen/);
  });

  it("② AN : le signal nomme la dette, son chiffre, et porte son ancre", () => {
    an();
    const html = signal();
    expect(html).toContain("Plan noch nicht gesendet");
    expect(html).toContain("(1)");
    expect(html).toContain('data-anker="plan.nicht-gesendet"');
  });

  it("② AN : plus de dette, pas de droit, pas de semaine → le signal se tait", () => {
    an();
    expect(signal({ waState: gesendet }), "dette soldée").toBe("");
    expect(signal({ drole: "mitarbeiter" }), "sans le droit d'écrire le plan").toBe("");
    expect(signal({ week: null }), "sans semaine").toBe("");
  });

  it("② AN : la ligne porte l'ancre que le signal vise — le renvoi aboutit", () => {
    an();
    expect(zeile()).toContain('data-anker="plan.senden-zeile"');
  });

  it("le chiffre du signal est CELUI de la ligne (même lage, mae:client compris)", () => {
    an();
    const l = zeile();
    const m = l.match(/Plan an alle senden[^(]*\((\d+)\)/);
    expect(m, "le bouton d'envoi doit porter son chiffre").toBeTruthy();
    expect(signal()).toContain(`(${m[1]})`);
  });

  it("l'interrupteur est AUS par défaut et AN sur « an »", () => {
    aus(); expect(B.schalterAn(PLAN_SIGNAL_SCHALTER)).toBe(false);
    an();  expect(B.schalterAn(PLAN_SIGNAL_SCHALTER)).toBe(true);
  });
});
