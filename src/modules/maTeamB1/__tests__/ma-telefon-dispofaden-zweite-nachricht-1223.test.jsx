// MA-TELEFON 23.12.2026 — fil Disposition : ce qui est tapé pendant que le message d'avant part encore reste dans le champ.
//  Mesuré à l'écran (tunnel) : « zwei », tapé pendant l'envoi de « eins », était effacé sans être parti.
//  useState et useRef sont tenus ici (pas de DOM dans la suite) ; c'est le vrai corps de DispoFaden qui tourne.
import { it, expect, vi } from "vitest";
import NachrichtFeld from "../NachrichtFeld.jsx";   // 26.12 : das Schreibfeld der Fäden
const H = { z: [], i: 0 };
vi.mock("react", async (orig) => { const R = await orig();
  const useState = (a) => { const i = H.i++; if (!(i in H.z)) H.z[i] = typeof a === "function" ? a() : a; return [H.z[i], (v) => { H.z[i] = typeof v === "function" ? v(H.z[i]) : v; }]; };
  const useRef = (a) => { const i = H.i++; if (!(i in H.z)) H.z[i] = { current: a }; return H.z[i]; };
  const neu = { useState, useRef, useEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f }; return { ...R, ...neu, default: { ...R, ...neu } }; });
const toasts = [];
const { default: DispoFaden } = await import("../DispoFaden.jsx");

const finde = (el, pr) => { if (!el || typeof el !== "object") return null; if (Array.isArray(el)) { for (const e of el) { const r = finde(e, pr); if (r) return r; } return null; } return pr(el) ? el : finde(el.props && el.props.children, pr); };
it("« zwei » reste, avec un mot si l'on appuie trop tôt ; puis il part", async () => {
  const gesendet = []; let fertig; const setMsgs = (f) => { gesendet.push(f([]).at(-1).text); return new Promise((r) => { fertig = r; }); };
  const malen = () => { H.i = 0; return finde(DispoFaden({ me: { id: "ma-13" }, name: "MA-13", msgs: [], setMsgs, toast: (t) => toasts.push(String(t)) }), (e) => e.type === NachrichtFeld && e.props.onKeyDown); };
  const tippen = (t) => malen().props.onChange({ target: { value: t } }), enter = () => malen().props.onKeyDown({ key: "Enter", preventDefault: () => {} });
  tippen("eins"); enter(); tippen("zwei"); enter();
  expect(gesendet).toEqual(["eins"]); expect(toasts.join(" ")).toContain("Dein Text bleibt stehen");
  fertig(true); await new Promise((r) => setTimeout(r, 20)); expect(malen().props.value).toBe("zwei");
  enter(); fertig(true); await new Promise((r) => setTimeout(r, 20)); expect(gesendet).toEqual(["eins", "zwei"]); expect(malen().props.value).toBe("");
});
