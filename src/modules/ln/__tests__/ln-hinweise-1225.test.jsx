// 25.12.2026 — Leistungsnachweise : jeder Reiter beginnt mit seinem Inhalt, die Hinweise stehen darunter ; im Büro ist jede Liste ganz.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnHinweise, { hinweiseOben } from "../components/LnHinweise.jsx";
import { LN_ZONEN } from "../lnStruktur.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
describe("LN · Hinweise und ganze Listen", () => {
  it("oben nur bei « Zu prüfen » und « Fehlend », sonst unten ; ohne Struktur wie früher oben", () => {
    const segs = LN_ZONEN.flatMap((z) => z.segs || []);
    expect(segs.length).toBeGreaterThan(10);
    expect(segs.filter((s) => hinweiseOben(s, true)).sort()).toEqual(["fehlend", "pruefen"]);
    expect(segs.every((s) => hinweiseOben(s, false))).toBe(true);
  });
  it("die Sicht zeigt sie genau einmal : oben oder unten", () => {
    const t = lies("../components/LnManagementView.jsx");
    expect(t.split("{hinweiseOben(seg, strukturAn) && ").length - 1).toBe(2);
    expect(t.split("{!hinweiseOben(seg, strukturAn) && <LnHinweise").length - 1).toBe(1);
    expect(t.match(/<LnPruefPanel /g)).toHaveLength(1);
  });
  it("nennt die Zahl und jede Woche einmal", () => {
    const html = renderToStaticMarkup(h(LnHinweise, { andere: [{ weekTag: "01.06-07.06.26" }, { weekTag: "01.06-07.06.26" }, { weekTag: "08.06-14.06.26" }] }));
    expect(html).toMatch(/ 3 Schicht\(en\) ohne LN in ANDEREN Wochen/);
    expect(html).toContain("01.06-07.06.26 · 08.06-14.06.26");
    expect(renderToStaticMarkup(h(LnHinweise, {}))).not.toContain("warn-gross");
  });
  it("im Büro keine Box um die Listen, am Telefon erst über dreißig Zeilen", () => {
    const css = lies("../ln-listen-ganz.css");
    expect(css).toMatch(/min-width: 621px\) \{\s*\.shell \.content \.ln-mgmt \.sec > \.sec-b\.sec-b \{ max-height: none; overflow-y: visible; \}/);
    expect(css).toContain(":not(:has(> :nth-child(33)))");
    expect(lies("../components/PflichtListe.jsx").match(/ganz-buero/g)).toHaveLength(4);
  });
});
