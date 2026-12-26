// « WILY DAMIT BEAUFTRAGEN » UNTER DER NACHRICHT EINES MITARBEITERS (ZWILLING-SMART-4, 25.12.2026 ; team:wily_aus_chat_1225) : der Knopf, was er dem Fenster gibt, und der Rückweg in denselben Faden. Erfundene Welt.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as React from "react";
const an = vi.hoisted(() => ({ wert: true }));
const glocken = vi.hoisted(() => []);
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sendeAlle: async (l) => { glocken.push(...l); } } }));
vi.mock("../../modules/wilyChat1225/schalter.js", () => ({ ausChatAn: () => an.wert }));
let MaFaden, P;
beforeAll(async () => { MaFaden = (await import("../../modules/dispoteam/komm/MaFaden.jsx")).default; P = await import("../../modules/wilyChat1225/post.js"); });
afterEach(() => { P.chatFrageWeg(); an.wert = true; glocken.length = 0; });

/** Rendu à plat : chaque useState rend la valeur posée par le banc et capte son setter. */
function flach(Comp, props, startWerte) {
  const I = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const alt = I.H; let i = 0; const setter = [];
  const init = (v) => (typeof v === "function" ? v() : v);
  I.H = {
    useState: (v) => { const k = i++; const w = k in startWerte ? startWerte[k] : init(v);
      const box = { wert: w }; const set = (n) => { box.wert = typeof n === "function" ? n(box.wert) : n; }; setter.push(box); return [w, set]; },
    useReducer: (r, a, f) => [f ? f(a) : a, () => {}],
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }),
    useEffect: () => {}, useLayoutEffect: () => {}, useInsertionEffect: () => {},
    useContext: (c) => c._currentValue, useId: () => ":r0:", useDebugValue: () => {},
    useSyncExternalStore: (s, g) => g(), useTransition: () => [false, (f) => f()], useDeferredValue: (v) => v,
  };
  try { return { baum: Comp(props), zustand: setter }; } finally { I.H = alt; }
}
const MA = { id: "ma-7", name: "Testperson Erfunden" }, N = (id, from, text) => ({ id, maId: MA.id, name: MA.name, from, von: from === "dispo" ? "Disposition" : "", topic: "allgemein", text, ts: "2026-12-25T10:00:00.000Z", rd: true, rm: true });
const MSGS = [N("a", "dispo", "Du bist in Testdorf"), N("b", "ma", "Ich brauche dort ein Auto")], alle = (n, test, aus = []) => { if (Array.isArray(n)) n.forEach((x) => alle(x, test, aus)); else if (n && n.props) { if (test(n)) aus.push(n); alle(React.Children.toArray(n.props.children), test, aus); } return aus; };
const zeigen = (mehr = {}, start = {}) => flach(MaFaden, { ma: MA, msgs: MSGS, setMsgs: async () => true, themen: ["allgemein"], von: "Disposition", ...mehr }, start), knoepfe = (b) => alle(b, (n) => n.props["data-anker"] === "team.wily-beauftragen");
describe("der Faden eines Mitarbeiters", () => {
  it("der Knopf nur unter seiner Nachricht ; ohne Fenster, ohne Schalter oder in der Ansicht : keiner", () => {
    expect(knoepfe(zeigen().baum)).toHaveLength(0); const ab = P.chatFensterMelden(); expect(knoepfe(zeigen().baum)).toHaveLength(1); expect(knoepfe(zeigen({ nurLesen: true }).baum)).toHaveLength(0); an.wert = false; expect(knoepfe(zeigen().baum)).toHaveLength(0); ab();
  });
  it("die Frage kennt den Faden ; das Ergebnis geht an ihn zurück, das Feld bleibt ; abgelehnt ist nicht gesendet", async () => {
    const ab = P.chatFensterMelden(); let stand = MSGS; const s = zeigen({ setMsgs: async (f) => { stand = f(stand); return true; } }, { 1: "mein Entwurf" }); knoepfe(s.baum)[0].props.onClick({ stopPropagation() {} });
    const q = P.chatFrage(); expect(q).toMatchObject({ text: "Ich brauche dort ein Auto", von: MA.name, chat: MA.name, mitarbeiter: MA.name, vorher: [{ text: "Du bist in Testdorf", von: "Disposition" }] });
    expect(await q.senden("Erledigt")).toBe(true); expect(stand.at(-1)).toMatchObject({ maId: MA.id, from: "dispo", topic: "allgemein", text: "Erledigt", zitat: { id: "b" } }); expect(s.zustand[1].wert).toBe("mein Entwurf"); await new Promise((r) => setTimeout(r, 5)); expect(glocken).toHaveLength(1);
    knoepfe(zeigen({ setMsgs: async () => false }).baum)[0].props.onClick({ stopPropagation() {} }); expect(await P.chatFrage().senden("Erledigt")).not.toBe(true); ab();
  });
});
