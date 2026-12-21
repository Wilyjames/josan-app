// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot plan-chat-sakra (n°70, M6 atju point 5, F3) sur 726322de76 — BANC ROUGE PUIS VERT.
//
//  MA-App › Plan › feuille d'une Schicht dont le Sakra est un autre : sous nurLesen (viewAs : le bureau regarde l'app
//  d'un Mitarbeiter) le bouton « Chat » du Sakra (data-anker ma-plan-sakra-chat) restait rendu et cliquable
//  (Plan.jsx l. 609), alors que la même feuille rend déjà muettes les lignes de l'équipe (l. 619 : !!k.onChat && !nurLesen)
//  et que les boutons d'écriture sont ABSENTS sous nurLesen (mq2-nurlesen-absent). Remède : `!binSakra && k.onChat && !nurLesen`.
//  Rendu statique des VRAIS composants, monde palette de la maison (noms inventés), feuille ouverte par schichtZiel.
//
//  ROUGE : sous nurLesen, « ma-plan-sakra-chat » est dans le rendu.   VERT : absent sous nurLesen.
//  TÉMOINS : présent hors nurLesen (onChat donné) ; absent sans onChat ; « Anrufen » du Sakra inchangé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => { vi.useRealTimers(); });

const JETZT = new Date("2026-11-10T08:00:00");
function blatt(tag, { nurLesen, onChat }) {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  const { week, conf2 } = planPalette(new Date("2026-11-09T00:00:00"), JETZT);
  const basis = weekEinsaetze(week); const eins = basis.filter((x) => x.name === PALETTE_ICH);
  const status = wochenStatus(week, {}, conf2); const e = eins.find((x) => x.tag === tag);
  if (!e) return null;
  // un Sakra TIERS dans la même équipe, ce jour-là (nom inventé) : sakraOf lit k.all
  const all = [{ ...e, id: e.id + "-sakra", name: "MA-77", funktion: "150 SA", zweitfunktion: "" }, ...basis.filter((x) => !(x.block === e.block && x.tag === tag && x.name !== PALETTE_ICH))];
  const k = { data: { weeks: [week], stammdaten: { mitarbeiter: [{ id: "ma-13", name: PALETTE_ICH }] } }, name: PALETTE_ICH,
    me: { id: "ma-13", name: PALETTE_ICH }, week, wi: 0, abs: new Map(), toast: () => {}, nurLesen, wocheFreigegeben: true,
    eins, all, best: { statusVon: (x) => status.get(x.id) || { st: "offen" }, neueSeit: () => ({ neue: [] }), faellige: [] }, bstBusy: false,
    karten: eins, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: () => {}, total: 0, notif: "inaktiv", askNotif: () => {},
    zuWoche: () => {}, hinweise: {}, schichtZiel: { block: e.block, tag, t: 1 }, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {},
    ...(onChat ? { onChat: () => {} } : {}) };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
}
// la première Schicht de MA-13 dans la semaine : la feuille montre le Sakra tiers et son bouton Chat (hors nurLesen)
let TAG;
beforeAll(() => { TAG = [0, 1, 2, 3, 4, 5, 6].find((t) => (blatt(t, { nurLesen: false, onChat: true }) || "").includes('data-anker="ma-plan-sakra-chat"')); vi.useRealTimers(); });   // après le document minimal

describe("n°70 · Plan › Schicht : le « Chat » du Sakra est absent sous nurLesen (viewAs), comme les lignes de l'équipe", () => {
  it("prémisse : le monde palette porte une Schicht au Sakra tiers, son bouton Chat rendu hors nurLesen", () => {
    expect(TAG, "une Schicht avec Sakra tiers").not.toBeUndefined();
  });
  it("sous nurLesen : le bouton Chat du Sakra est ABSENT", () => {
    const html = blatt(TAG, { nurLesen: true, onChat: true });
    expect(html, "la feuille est ouverte").toContain(">Sakra<");
    expect(html).not.toContain('data-anker="ma-plan-sakra-chat"');
  });
  it("témoins : présent hors nurLesen ; absent sans onChat ; « Anrufen » suit sa propre règle", () => {
    const an = blatt(TAG, { nurLesen: false, onChat: true });
    expect(an).toContain('data-anker="ma-plan-sakra-chat"');
    expect(blatt(TAG, { nurLesen: false, onChat: false })).not.toContain('data-anker="ma-plan-sakra-chat"');
    const anrufen = (h) => (h.match(/>Anrufen</g) || []).length;
    expect(anrufen(blatt(TAG, { nurLesen: true, onChat: true })), "Anrufen inchangé par ce lot").toBe(anrufen(an));
  });
});
