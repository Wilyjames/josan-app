// ============================================================
//  08.10.2026 · chaîne 18, lot 522 (Wortlaut 522, « corriger et déployer ») :
//  LA SENTINELLE DU REFUS, VRAIMENT MONTÉE.
//
//  `audit-schirm-rendu` ⑨ compte `notifications/NotifyAbweisung` parmi les
//  écrans qui ne peignent rien : elle rend null par dessein, sa voix est un
//  toast. Une excuse sans contrepartie ne vaut rien (un écran éteint pour de
//  bon aurait la même tête) ; ce banc est la contrepartie : il monte la
//  sentinelle, lance l'événement que `notifyForm.js` émet, et mesure que le
//  toast part avec la phrase, le motif et le statut, une fois, puis plus
//  rien après le démontage. Pas de DOM dans la suite : l'effet est joué par
//  un React réduit à son crochet, sur un EventTarget de Node.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const effets = vi.hoisted(() => ({ liste: [] }));
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return { ...vrai, useEffect: (f) => { effets.liste.push(f); } };
});

import NotifyAbweisung from "../components/NotifyAbweisung.jsx";
import { NOTIFY_ABGEWIESEN, notifyAbweisungMelden, _notifyAbweisungVergessen } from "../notifyForm.js";

let altWindow;
beforeEach(() => {
  effets.liste = [];
  altWindow = globalThis.window;
  globalThis.window = new EventTarget();
  _notifyAbweisungVergessen();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  globalThis.window = altWindow;
  vi.restoreAllMocks();
});

describe("lot 522 · la sentinelle montée parle par le toast", () => {
  it("ne peint rien, écoute le refus, le dit avec motif et statut, et se tait démontée", () => {
    const toast = vi.fn();
    expect(NotifyAbweisung({ toast })).toBeNull();
    expect(effets.liste).toHaveLength(1);
    const abbau = effets.liste[0]();
    window.dispatchEvent(new CustomEvent(NOTIFY_ABGEWIESEN, { detail: { grund: "an/titel fehlen", status: 400 } }));
    expect(toast).toHaveBeenCalledTimes(1);
    const [satz, art] = toast.mock.calls[0];
    expect(satz).toContain("Push-Benachrichtigung nicht zugestellt");
    expect(satz).toContain("an/titel fehlen");
    expect(satz).toContain("HTTP 400");
    expect(art).toBe("warn");
    abbau();
    window.dispatchEvent(new CustomEvent(NOTIFY_ABGEWIESEN, { detail: { grund: "x" } }));
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("le producteur réel (notifyAbweisungMelden) atteint la sentinelle, une fois par motif", () => {
    const toast = vi.fn();
    NotifyAbweisung({ toast });
    effets.liste[0]();
    expect(notifyAbweisungMelden({ grund: "an: unbekanntes Format" }, 1000)).toBe(true);
    expect(notifyAbweisungMelden({ grund: "an: unbekanntes Format" }, 2000)).toBe(false);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toContain("an: unbekanntes Format");
    expect(toast.mock.calls[0][0]).not.toContain("HTTP");
  });

  it("sans toast, la sentinelle n'écoute pas", () => {
    NotifyAbweisung({});
    expect(effets.liste[0]()).toBeUndefined();
  });
});
