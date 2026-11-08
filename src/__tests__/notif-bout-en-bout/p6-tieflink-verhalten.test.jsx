// ============================================================
//  notif-bout-en-bout · P6 — banc de COMPORTEMENT (réserve 1 de C.aud-notif).
//  Le dépôt n'a pas de DOM (ni jsdom ni happy-dom) : React ne lance pas les
//  effets au rendu serveur. Ici, `useEffect` est exécuté au rendu même (le
//  reste de React est réel) ; la cloche est rendue avec « ?notif=schicht:2 »,
//  et l'on regarde ce qu'elle FAIT : onOpen reçoit l'avis schicht:2, il est
//  marqué lu, l'adresse perd son paramètre — et rien de tout cela sans lien,
//  ni pour un id absent, ni dans la vue empruntée.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  const useEffect = (fn) => { fn(); };
  return { ...R, useEffect, default: { ...R.default, useEffect } };
});
const markGelesen = vi.fn();
let LISTE = [];
let BEREIT = true;
vi.mock("../../modules/notifications/hooks.js", () => ({
  useNotifications: () => ({ list: LISTE, laedt: !BEREIT, bereit: BEREIT, markGelesen,
    markAlleGelesen: () => {}, bestaetigen: () => {}, ablehnen: () => {}, erinnern: () => {}, refresh: () => {},
    markUngelesen: () => {}, quittungZuruecknehmen: () => {}, letzteLesemarkierungZuruecknehmen: () => {},
    ablehnungGrundKorrigieren: () => {}, lesemarkierungOffen: false }),
}));

const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { queryClient } = await import("../../data/queryClient.js");
const NotificationBell = (await import("../../modules/notifications/components/NotificationBell.jsx")).default;

const WHO = { art: "ma", id: "dorian-hellmann" };
const m = (id, titel) => ({ id, an: "ma:dorian-hellmann", typ: "schicht_aenderung", prioritaet: "wichtig", titel,
  text: "", ziel: { tab: "plan" }, created_at: new Date().toISOString(), gelesen_am: null, bestaetigt_am: null });
let replace;
const mitAdresse = (href) => {
  replace = vi.fn();
  vi.stubGlobal("window", { location: { href }, history: { replaceState: replace }, addEventListener: () => {}, removeEventListener: () => {} });
  vi.stubGlobal("document", { title: "Josan", addEventListener: () => {}, removeEventListener: () => {} });
};
const rendere = async (props = {}) => {
  const onOpen = vi.fn();
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(NotificationBell, { who: WHO, toast: () => {}, onOpen, ...props })));
  await Promise.resolve(); await Promise.resolve();
  return onOpen;
};
beforeEach(() => { BEREIT = true; markGelesen.mockClear(); LISTE = [m("schicht:1", "Erste"), m("schicht:2", "Zweite")]; });
afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); });

describe("P6 · le doigt sur le push ouvre CET avis", () => {
  it("?notif=schicht:2 → onOpen(schicht:2), marqué lu, paramètre retiré de l'adresse", async () => {
    mitAdresse("https://app.example/?notif=schicht:2&x=1");
    const onOpen = await rendere();
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].id).toBe("schicht:2");
    expect(markGelesen).toHaveBeenCalledWith("schicht:2");
    expect(replace).toHaveBeenCalledWith(null, "", "/?x=1");
  });
  it("liste pas encore lue : il n'ouvre rien à l'aveugle (il attend la liste)", async () => {
    BEREIT = false;
    mitAdresse("https://app.example/?notif=schicht:2");
    const onOpen = await rendere();
    expect(onOpen).not.toHaveBeenCalled();
    expect(markGelesen).not.toHaveBeenCalled();
  });
  it("id absent de la liste (retiré, résumé) : rien ne s'ouvre, rien n'est lu", async () => {
    mitAdresse("https://app.example/?notif=schicht:9");
    const onOpen = await rendere();
    expect(onOpen).not.toHaveBeenCalled();
    expect(markGelesen).not.toHaveBeenCalled();
  });
  it("sans lien : la cloche n'ouvre rien d'elle-même", async () => {
    mitAdresse("https://app.example/");
    const onOpen = await rendere();
    expect(onOpen).not.toHaveBeenCalled();
    expect(markGelesen).not.toHaveBeenCalled();
  });
  it("vue empruntée (quittiert=false) : l'écran s'ouvre, mais rien n'est marqué lu au nom de l'autre", async () => {
    mitAdresse("https://app.example/?notif=schicht:2");
    const onOpen = await rendere({ quittiert: false });
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(markGelesen).not.toHaveBeenCalled();
  });
  it("déjà lu : il s'ouvre sans être relu", async () => {
    LISTE = [{ ...m("schicht:2", "Zweite"), gelesen_am: "2026-11-06T10:00:00Z" }];
    mitAdresse("https://app.example/?notif=schicht:2");
    const onOpen = await rendere();
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(markGelesen).not.toHaveBeenCalled();
  });
});
