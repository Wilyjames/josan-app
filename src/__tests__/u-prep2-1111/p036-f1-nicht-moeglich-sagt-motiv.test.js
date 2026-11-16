// ROUGE VOULU (A.u-prep2) jusqu'à la pose de PATCHS-APPJSX/P036-F1.md par le porteur d'App.jsx.
// P036-F1 (part App.jsx) — Kasten › panneau « ⛔ Nicht möglich » : « Testschein Pflicht » seul, sans
// « abgelaufen », sans date. La puce doit dire le motif entier (`sperrText`) quand le constat le porte
// (`pt.grund`, livré par einsatzsteuerung/logic.js — autre moitié de la faute, hors App.jsx).
// Le banc EXÉCUTE la vraie ligne de la puce.
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren } from "./_app.js";

const puce = () => zeile('<span className={"wchip "+chip[sek.ebene]}>').trim();
const flach = (k) => (k == null || k === false ? "" : typeof k !== "object" ? String(k) : Array.isArray(k) ? k.map(flach).join("") : (k.kinder || []).map(flach).join(""));
const rendre = (pt) => jsxAusfuehren(puce(), { chip: { A: "rot" }, sek: { ebene: "A" }, pt, tt: (x) => "tt(" + x + ")",
  sperrText: (gruende, tt, datum) => gruende.map((g) => `${g.typ} (${tt(g.zustand)} · ${datum(g.ablaufAm)})`).join(", "), dateLabel: (d) => "D[" + d + "]" });

describe("u-prep2 · P036-F1 — la puce « Nicht möglich » dit l'état et la date", () => {
  it("un constat qui porte son motif : la puce l'écrit par sperrText (avec tt et dateLabel de l'écran)", async () => {
    const el = await rendre({ text: "Testschein Pflicht", grund: { typ: "Testschein Pflicht", zustand: "abgelaufen", ablaufAm: "2026-11-01" } });
    expect(el.props.className).toBe("wchip rot");
    expect(flach(el)).toBe("Testschein Pflicht (tt(abgelaufen) · D[2026-11-01])");
  });
  it("le compte agrégé reste écrit derrière le motif", async () => {
    const el = await rendre({ text: "X", zahl: 3, grund: { typ: "X", zustand: "fehlt", ablaufAm: "" } });
    expect(flach(el).endsWith(" (3)")).toBe(true);
  });
  it("témoin : un constat sans motif s'écrit comme avant — tt(pt.text) et le compte", async () => {
    expect(flach(await rendre({ text: "Unterkunft fehlt" }))).toBe("tt(Unterkunft fehlt)");
    expect(flach(await rendre({ text: "Nachweis", zahl: 2 }))).toBe("tt(Nachweis) (2)");
    expect(puce()).toContain("{tt(pt.text)}");   // forme épinglée par sim5-o1-schulung-…-gesetzte-schicht ⑥
  });
});
