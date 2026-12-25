// Z0 25.12 : « Welche Leistungsnachweise sind von … vom … ? » zählte alle Baustellen des Tages als die der Person. Erfundene Welt.
import { expect, it } from "vitest"; import { text } from "./hilfe-neu-1224.js"; import { fragenStellen, freiStellen } from "../index.js"; import { schriftlich } from "../../../gesprochen.js"; import { welt } from "./welt.js";
const K = { drole: "lnb", person: { name: "Muster Büro" } }, P = ["Max Muster", "Beispiel Ben", "Anna Musterfrau"];
const frei = (t) => { const s = schriftlich(t, { personen: P, baustellen: ["Bahnhof Muster", "Gleis Beispiel"] }, "lnb"), w = welt(); return text(fragenStellen(s, K, w, { roh: t }) || freiStellen(s, K, w, { roh: t })); };
it("nur die Baustelle, auf der die Person stand", () => {
  const tag = (p) => frei(`Welche Leistungsnachweise sind von ${p} vom 15.12.2026?`);
  expect(tag(P[0])).toContain("1 Leistungsnachweis."); expect(tag(P[0])).not.toContain("Gleis Beispiel"); expect(tag(P[1])).toContain("1 Leistungsnachweis."); expect(tag(P[1])).toContain("Gleis Beispiel"); expect(tag(P[1])).not.toContain("Bahnhof Muster"); expect(tag(P[2])).toContain("Keine Leistungsnachweise");
});
it("wer nicht selbst abgibt, hört, was für seine Schichten fehlt", () => {
  const hat = (p) => frei(`Hat ${p} seinen Leistungsnachweis abgegeben?`);
  expect(hat(P[0])).toContain("fehlen 5 Leistungsnachweise"); expect(hat(P[1])).toContain("gibt selbst keinen Leistungsnachweis ab. Für die 3 Schichten fehlt 1 Nachweis."); expect(hat(P[2])).toContain("musste keinen");
});
