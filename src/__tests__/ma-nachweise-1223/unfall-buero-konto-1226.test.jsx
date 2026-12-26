/* @vitest-environment jsdom */
// 26.12.2026 — ein Büro-Konto in der App des Mitarbeiters : der Server nimmt keine Meldung an, das Blatt sagt es vor dem Ausfüllen. Welt erfunden.
import { it, expect, afterEach } from "vitest"; import { createElement, act } from "react"; import { createRoot } from "react-dom/client";
import MeineUnfaelle, { KONTO_TEXT } from "../../modules/arbeitsunfall/components/MeineUnfaelle.jsx";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, el; afterEach(async () => { await act(async () => root.unmount()); el.remove(); });
const zeigen = async (lesen) => { el = document.body.appendChild(document.createElement("div")); root = createRoot(el); await act(async () => { root.render(createElement(MeineUnfaelle, { lesen })); }); await act(async () => {}); return el.textContent; };
it("Konto ohne dieses Recht (vorab bekannt) : das steht da", async () => { expect(await zeigen(async () => { throw Object.assign(new Error("Nicht freigegeben."), { code: "42501", vorab: true }); })).toBe(KONTO_TEXT); });
it("Netz weg : der Satz von gestern, nicht dieser", async () => { const t = await zeigen(async () => { throw new Error("Netz"); }); expect(t).toContain("gerade nicht lesbar"); expect(t).not.toContain(KONTO_TEXT); });
