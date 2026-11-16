// ============================================================
//  PR-dispo-c-07 (M2.p-dispo-c, MAJEUR) — Team › fil Mitarbeiter (MaFaden) : deux Disponenten (ou Dispo + Mitarbeiter)
//  écrivent au même fil au même instant ; le message du perdant était JETÉ, la saisie déjà vidée.
//  ROUGE sur la prod 32b @59df7dbdb8 (sonde d'écran scripts/profils-1111/dispo-c-komm-ma-faden.mjs → 1 :
//  S2 et S3 « message PERDU », saisie restée = "") : la part App.jsx (setMsgs rejoue une FONCTION sur
//  state:msgs relu, banc u-app1-1111/pr-dispo-c-07) est en prod, mais MaFaden.jsx:35 passait un TABLEAU tiré
//  du rendu — l'hôte l'écrit sans rejeu (App.jsx:1965, branche `typeof v!=="function"`).
//  Ici : MaFaden rendu à plat (dispatcher de hooks minimal, comme ln/coquille-app-lnview.test.jsx), l'hôte
//  `setMsgs` joue le contrat d'App.jsx:1965 contre un magasin à version : une FONCTION est rejouée sur l'état
//  frais ; un TABLEAU part sur la version du rendu → collision → refusé (false). MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import * as React from "react";

vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sendeAlle: async () => {} } }));

let MaFaden;
beforeAll(async () => { MaFaden = (await import("../../modules/dispoteam/komm/MaFaden.jsx")).default; });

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
function finde(n, test) {
  if (Array.isArray(n)) { for (const x of n) { const r = finde(x, test); if (r) return r; } return null; }
  if (!n || typeof n !== "object" || !n.props) return null;
  if (test(n)) return n;
  return finde(React.Children.toArray(n.props.children), test);
}

const MA = { id: "ma-7", name: "Testperson Erfunden" };
const FREMD = { id: "fremd-1", maId: "ma-7", name: MA.name, from: "dispo", von: "Disponent B (erfunden)", topic: "allgemein", text: "von B", ts: "2026-11-11T10:00:00.000Z", rd: true, rm: false };

/** L'hôte : contrat d'App.jsx:1965 contre un magasin à version. */
function hoteMitMagasin({ immerRefus = false } = {}) {
  const m = { wert: [], ver: 0 };
  const gerendert = { ver: 0 };                       // la version que le RENDU de A a lue
  const setMsgs = (v) => {
    if (immerRefus) return Promise.resolve(false);
    if (typeof v === "function") { m.wert = v(m.wert.slice()); m.ver += 1; return Promise.resolve(true); }   // rejeu sur l'état frais
    if (gerendert.ver !== m.ver) return Promise.resolve(false);                                               // collision : la page périmée ne réécrit pas
    m.wert = v; m.ver += 1; return Promise.resolve(true);
  };
  return { m, setMsgs };
}
const warte = () => new Promise((r) => setTimeout(r, 5));

describe("PR-dispo-c-07 · MaFaden : le message du perdant n'est jamais jeté", () => {
  it("B a écrit au même fil après le rendu de A : « Senden » de A garde les deux messages", async () => {
    const h = hoteMitMagasin();
    const { baum } = flach(MaFaden, { ma: MA, msgs: [], setMsgs: h.setMsgs, themen: ["allgemein"], von: "Disponent A (erfunden)" }, { 1: "von A" });
    h.m.wert = [FREMD]; h.m.ver = 1;                   // l'écriture de B arrive entre le rendu de A et son envoi
    const form = finde(baum, (n) => n.type === "form");
    form.props.onSubmit({ preventDefault() {} });
    await warte();
    expect(h.m.wert.map((x) => x.text).sort()).toEqual(["von A", "von B"]);
  });

  it("refus définitif de l'hôte : la saisie est rendue (pas de message perdu sans trace)", async () => {
    const h = hoteMitMagasin({ immerRefus: true });
    const { baum, zustand } = flach(MaFaden, { ma: MA, msgs: [], setMsgs: h.setMsgs, themen: ["allgemein"], von: "Disponent A (erfunden)" }, { 1: "von A" });
    const form = finde(baum, (n) => n.type === "form");
    form.props.onSubmit({ preventDefault() {} });
    await warte();
    expect(zustand[1].wert).toBe("von A");
  });
});
