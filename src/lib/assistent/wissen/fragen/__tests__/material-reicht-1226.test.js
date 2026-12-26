// Z1, 26.12.2026 — « Bis wann reicht … ? » : der Plan gegen das Lager, mit der Rechnung des Bildschirms Material. Heute ist Mittwoch, 16.12.2026. Erfundene Namen.
import { expect, it } from "vitest";
import { frag, text } from "./hilfe-neu-1224.js"; import { mitMaterial } from "./welt-material.js"; import { welt } from "./welt.js";
import { alltagWeg } from "../../../alltagWeg1226.js"; import { fragtReichtBis } from "../../../reichtBis1226.js";
const sag = (t, w = mitMaterial(welt()), d = "material") => text(frag(d, `⇢mat-f3 ${t}`, w));
it("ein Artikel : der letzte Tag, der erste Tag, an dem etwas fehlt, wie viel und wo", () => {
  const t = sag("Bis wann reicht das Absperrband?"); expect(t).toContain("Absperrband: reicht bis Mittwoch, 16.12.2026. Ab Donnerstag, 17.12.2026 fehlen 5 Rollen (Gleis Beispiel)."); expect(t).toContain("Im Lager: 3 Rollen"); expect(t).toContain("Was nicht geplant ist, zählt nicht mit");
});
it("reicht er für den ganzen Plan, sagt Wily das ; ohne Plan rät er nicht", () => {
  expect(sag("Wie lange reichen die Warnbaken?")).toContain("Warnbake: reicht für alles, was geplant ist"); expect(sag("Wie lange reicht GSM-R 7?")).toContain("Im Plan steht ab heute nichts davon"); expect(sag("Wie lange reicht das Material?", welt())).toContain("Im Plan steht ab heute kein Material");
});
it("das ganze Lager : der früheste Tag, und was knapp wird", () => { const t = sag("Bis wann reicht das Material?"); expect(t).toContain("Das Material reicht bis Mittwoch, 16.12.2026. 1 Artikel wird knapp."); expect(t).toContain("Absperrband: reicht bis"); expect(t).not.toContain("Warnbake:"); });
it("mehr Tage, mehr Bedarf : erst der Tag, an dem die Summe das Lager übersteigt", () => {
  const w = mitMaterial(welt()), b = w.data.weeks[1].blocks[1]; b.mat = [{ name: "Absperrband", menge: 2, einheit: "Rollen", tag: 2, artikelId: "i3" }, { name: "Absperrband", menge: 3, einheit: "Rollen", tag: 3, artikelId: "i3" }, { name: "Absperrband", menge: 4, einheit: "Rollen", tag: 4, artikelId: "i3" }];
  expect(sag("Bis wann reicht das Absperrband?", w)).toContain("reicht bis Donnerstag, 17.12.2026. Ab Freitag, 18.12.2026 fehlt 1 Rollen");
});
it("der Weg dorthin", () => {
  for (const s of ["Wie lange reicht das Material?", "Bis wann reichen die Absperrgitter?", "Wie lange reichen die Handlampen noch?", "Material reicht bis wann?", "Reichen die Absperrgitter bis Freitag?"]) expect(alltagWeg(s, { drole: "material" }), s).toMatch(/^⇢mat-f3 /u);
  for (const s of ["Wie lange reicht das Budget für Projekt Eins?", "Reichen die Leute bis Freitag?", "Bis wann reicht mein Urlaub?", "Wie lange reicht der Diesel?"]) expect(alltagWeg(s, { drole: "chefin" }), s).not.toMatch(/mat-f3/u);
  expect(fragtReichtBis("Reicht das Material für Montag?")).toBe(false);
});
