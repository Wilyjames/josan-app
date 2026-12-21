// T51 W4 · l'onglet — AUS : rien ; AN : un bloc par Los, la ligne-titre, le Handlungsbedarf, les positions triées.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TrackerAlarm from "../components/TrackerAlarm.jsx";
import { bau, pos, HEUTE } from "./_t51w4.js";

const daten = (ctx) => ({ reg: ctx.reg, zuordnung: ctx.zuordnung, nachtraege: ctx.nachtraege });
describe("T51 W4 · onglet Alarm-Zentrale", () => {
  const { projekt, ctx } = bau({ positionen: [pos("01"), pos("02")], lns: [{ mengen: { "01": 10, "02": 80 } }] });
  it("AUS (défaut) → rien", () => {
    expect(renderToStaticMarkup(<TrackerAlarm projekt={projekt} daten={daten(ctx)} heute={HEUTE} />)).toBe("");
  });
  it("AN → kopf, Handlungsbedarf, 02 avant 01", () => {
    const h = renderToStaticMarkup(<TrackerAlarm projekt={projekt} daten={daten(ctx)} heute={HEUTE} an />);
    expect(h).toContain('data-testid="tracker-alarm-los-los_A"');
    expect(h).toMatch(/Los M-1 · Los Muster · Budget-Rest/);
    expect(h).toContain('data-testid="tracker-handlungsbedarf"');
    expect(h.indexOf("Position 02")).toBeLessThan(h.indexOf("Position 01"));
    expect(h).toContain("kf-chip rot");
  });
  it("sans Los → rien, même AN", () => {
    expect(renderToStaticMarkup(<TrackerAlarm projekt={{ id: "x", lose: [] }} heute={HEUTE} an />)).toBe("");
  });
});
