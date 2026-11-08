// 08.11.2026 · B.ma2 · MJ-T2 — la hauteur visible de la barre d'onglets fixe, et la saisie collante.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tabbarHoehe, fadenEndeZeigen } from "../useTabbarHoehe.js";

const doc = (rect, position = "fixed") => ({ querySelector: () => (rect ? { getBoundingClientRect: () => rect, _p: position } : null) });
const win = (innerHeight, position = "fixed") => ({ innerHeight, getComputedStyle: () => ({ position }) });

describe("MJ-T2 · tabbarHoehe", () => {
  it("barre fixe en bas : sa hauteur visible", () => {
    expect(tabbarHoehe(doc({ top: 729, bottom: 800 }), win(800))).toBe(71);
  });
  it("pas de barre, barre non fixe, ou barre qui ne touche pas le bas : 0", () => {
    expect(tabbarHoehe(doc(null), win(800))).toBe(0);
    expect(tabbarHoehe(doc({ top: 729, bottom: 800 }), win(800, "static"))).toBe(0);
    expect(tabbarHoehe(doc({ top: 0, bottom: 60 }), win(800))).toBe(0);
  });
  it("fadenEndeZeigen : la liste défile en elle-même, la page juste assez pour la saisie", () => {
    const liste = { scrollHeight: 900, clientHeight: 400, scrollTop: 0 };
    const ende = { parentElement: liste, scrollIntoView: () => { throw new Error("page défilée par la fin du fil"); } };
    let dy = 0; const w = { innerHeight: 800, document: doc({ top: 729, bottom: 800 }), getComputedStyle: () => ({ position: "fixed" }), scrollBy: (o) => { dy += o.top; } };
    fadenEndeZeigen(ende, { getBoundingClientRect: () => ({ top: 640, bottom: 790 }) }, w);
    expect(liste.scrollTop).toBe(900); expect(dy).toBe(61);
    dy = 0; fadenEndeZeigen(ende, { getBoundingClientRect: () => ({ top: 500, bottom: 700 }) }, w);
    expect(dy).toBe(0);
    // passée au-dessus de l'écran (la page gardait la position de la liste des fils) : on remonte
    dy = 0; fadenEndeZeigen(ende, { getBoundingClientRect: () => ({ top: -150, bottom: 0 }) }, w);
    expect(dy).toBe(-729);
  });
  it("le CSS donne la marge de la barre à la saisie MA, et le fil la porte", () => {
    const css = readFileSync("src/styles/baustellenChat.js", "utf8");
    expect(css).toContain(".ma-chat-eingabe{scroll-margin-bottom:calc(var(--ma-tabbar-h,0px) + var(--sp-2))}");
    const jsx = readFileSync("src/modules/chat/components/MaChatSchichten.jsx", "utf8");
    expect(jsx).toContain('className="chat-input big ma-chat-eingabe" ref={eingabeRef}');
    expect(jsx).toContain("fadenEndeZeigen(endRef.current, eingabeEl.current)");
  });
});
