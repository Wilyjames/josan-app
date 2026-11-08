// 08.11.2026 · LAUF 4 · B1-r4 — M-quittung (C.aud-droits mkfv) : le banc EXÉCUTE l'effet de DispoFaden.
//  useEffect est exécuté sur place (pas de DOM dans la suite) : c'est le VRAI corps de l'effet de DispoFaden.jsx qui tourne.
//  ① quittungFaellig (pur) : faux en viewAs, faux sans maId, faux sans message Dispo non lu, vrai sinon ;
//  ② viewAs (quittiert = maAnsichtLesequittung(viewAs).quittiert = false) : setMsgs n'est JAMAIS appelé ;
//  ③ vue propre : setMsgs est appelé une fois, et l'updater marque lus les messages Dispo de CE MA seulement.
//  Mutant M-quittung (retirer `!!quittiert &&` de quittungFaellig) : ①② ROUGES.
import { describe, it, expect, vi } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  const useEffect = (f) => { f(); };
  return { ...R, default: { ...R, useEffect }, useEffect };
});

const { renderToStaticMarkup } = await import("react-dom/server");
const { quittungFaellig } = await import("../dispoFaden.js");
const { default: DispoFaden } = await import("../DispoFaden.jsx");
const { maAnsichtLesequittung } = await import("../../../lib/roles.js");

const ME = { id: "ma-13" };
const MSGS = [{ id: "d1", maId: "ma-13", from: "dispo", text: "KW 47", ts: "2026-11-09T07:10:00Z", rm: false },
  { id: "x", maId: "ma-7", from: "dispo", text: "fremd", ts: "2026-11-09T07:11:00Z", rm: false }];
const rendern = (viewAs) => {
  const setMsgs = vi.fn();
  renderToStaticMarkup(<DispoFaden me={ME} name="MA-13" msgs={MSGS} setMsgs={setMsgs} quittiert={maAnsichtLesequittung(viewAs).quittiert} />);
  return setMsgs;
};

describe("B1-r4 · M-quittung — quittungFaellig, exécutée par l'effet de DispoFaden", () => {
  it("① pur : viewAs / sans maId / tout lu → faux ; vue propre + Dispo non lu → vrai", () => {
    expect(quittungFaellig({ quittiert: false, maId: "ma-13", msgs: MSGS })).toBe(false);
    expect(quittungFaellig({ quittiert: true, maId: null, msgs: MSGS })).toBe(false);
    expect(quittungFaellig({ quittiert: true, maId: "ma-13", msgs: [{ ...MSGS[0], rm: true }, MSGS[1]] })).toBe(false);
    expect(quittungFaellig({ quittiert: true, maId: "ma-13", msgs: MSGS })).toBe(true);
  });
  it("② viewAs : setMsgs n'est jamais appelé", () => {
    expect(rendern({ id: "ma-13", art: "ma" }).mock.calls.length).toBe(0);
  });
  it("③ vue propre : setMsgs appelé, seuls les messages Dispo de ce MA passent lus", () => {
    const s = rendern(null);
    expect(s).toHaveBeenCalledTimes(1);
    const neu = s.mock.calls[0][0](MSGS);
    expect(neu.find((m) => m.id === "d1").rm).toBe(true);
    expect(neu.find((m) => m.id === "x").rm).toBe(false);
  });
});
